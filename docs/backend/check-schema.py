#!/usr/bin/env python3
"""Check the MVP DDL in an already-loaded, EMPTY, disposable MySQL schema.

Only firstpage(s)_schema_* schemas are accepted. No CREATE/DROP/TRUNCATE is issued.
Fixtures are inserted/changed/deleted. This does not test Spring, S3 or Redis.
"""
import argparse
import json
from pathlib import Path
import re
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    target = parser.add_mutually_exclusive_group(required=True)
    target.add_argument('--socket', help='Local MySQL Unix socket')
    target.add_argument('--container', help='Disposable firstpages-schema-* container')
    parser.add_argument('--database', required=True)
    parser.add_argument('--user', default='root')
    parser.add_argument('--mysql', default='mysql')
    args = parser.parse_args()
    if not re.fullmatch(r'firstpages?_schema_[A-Za-z0-9_]+', args.database):
        parser.error('Use an empty firstpage(s)_schema_* disposable schema')
    client = [args.mysql, '--no-defaults', f'--user={args.user}',
              f'--database={args.database}', '--batch', '--raw',
              '--skip-column-names', '--default-character-set=utf8mb4', '--unbuffered']
    if args.container:
        if not re.fullmatch(r'firstpages-schema-[A-Za-z0-9_-]+', args.container):
            parser.error('Use a disposable firstpages-schema-* container')
        command = ['docker', 'exec', '-i', args.container] + client
    else:
        socket = Path(args.socket).expanduser().resolve()
        if not socket.is_socket():
            parser.error('--socket must be a local Unix socket')
        command = client + ['--protocol=SOCKET', f'--socket={socket}']
    setup = ("SET SESSION time_zone='+00:00';"
             "SET SESSION sql_mode='STRICT_ALL_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,"
             "ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';")

    def sql(statement, error=None):
        result = subprocess.run(command, input=setup + statement, text=True,
                                capture_output=True, timeout=30, check=False)
        if error is None:
            assert result.returncode == 0, result.stderr
        else:
            assert result.returncode != 0, f'Expected error {error}'
            assert f'ERROR {error} ' in result.stderr, result.stderr
        return result.stdout.strip()

    def expect(statement, value):
        actual = sql(statement)
        assert actual == str(value), f'{statement}\nExpected {value!r}, got {actual!r}'

    def passed(message):
        print('PASS ' + message, flush=True)

    ddl = Path(__file__).with_name('schema.sql').read_text()
    tables = re.findall(r'CREATE TABLE `([a-z_]+)`', ddl)
    expected = {'users', 'templates', 'template_favorites', 'invitations',
                'invitation_documents', 'rsvp_responses', 'guestbook_entries'}
    assert len(tables) == 7 and set(tables) == expected
    assert set(sql('SHOW TABLES;').splitlines()) == expected
    expect('SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=DATABASE();', 44)
    expect('SELECT COUNT(*) FROM information_schema.REFERENTIAL_CONSTRAINTS '
           'WHERE CONSTRAINT_SCHEMA=DATABASE();', 7)
    counts = ' UNION ALL '.join(f'SELECT COUNT(*) n FROM `{name}`' for name in tables)
    expect(f'SELECT SUM(n) FROM ({counts}) AS counts;', 0)
    print('MySQL ' + sql('SELECT VERSION();'), flush=True)
    passed('7 tables, 44 columns, 7 foreign keys, empty schema')

    sql("INSERT INTO users(id,kakao_user_id,nickname) VALUES "
        "(101,'fixture-kakao-101','같은 이름'),(102,'fixture-kakao-102','같은 이름');")
    sql("INSERT INTO users(kakao_user_id,nickname) VALUES ('fixture-kakao-101','중복 계정');", 1062)
    sql("INSERT INTO users(kakao_user_id,nickname) VALUES ('fixture-empty','   ');", 3819)
    passed('Kakao identity uniqueness and nonblank nicknames')

    sql("INSERT INTO templates(id,name,subtitle,description,category,tags,cover_url,default_font_key) "
        "VALUES ('our-moment','아워 모먼트','','','photo',JSON_ARRAY('사진 중심'),"
        "'/images/fixture.png','sans');")
    sql("UPDATE templates SET tags=JSON_OBJECT() WHERE id='our-moment';", 3819)
    sql("INSERT INTO template_favorites(user_id,template_id) VALUES (101,'missing');", 1452)
    sql("INSERT INTO template_favorites(user_id,template_id) VALUES (101,'our-moment');")
    sql("INSERT INTO template_favorites(user_id,template_id) VALUES (101,'our-moment');", 1062)
    passed('string template keys, JSON tags, favorite FK and uniqueness')

    sql("INSERT INTO invitations(id,owner_id,public_id,version) VALUES "
        "(301,101,'00000000000000000000000000000301',7),"
        "(302,102,'00000000000000000000000000000302',0);")
    sql("INSERT INTO invitations(owner_id,public_id) VALUES "
        "(101,'00000000000000000000000000000301');", 1062)
    sql("UPDATE invitations SET status='DELETED' WHERE id=301;", 3819)
    sql("UPDATE invitations SET version=-1 WHERE id=301;", 3819)
    body = json.loads(Path(__file__).with_name('examples').joinpath('invitation-save.request.json').read_text())['body']
    body_hex = json.dumps(body, ensure_ascii=False).encode().hex()
    insert = 'INSERT INTO invitation_documents(invitation_id,kind,template_id,font_key,body) VALUES '
    sql(insert + f"(301,'DRAFT','our-moment','sans',CONVERT(0x{body_hex} USING utf8mb4)),"
        "(301,'PUBLISHED','our-moment','sans',JSON_OBJECT('groomName','공개 이름')),"
        "(302,'DRAFT','our-moment','sans',JSON_OBJECT());")
    sql(insert + "(301,'DRAFT','our-moment','sans',JSON_OBJECT());", 1062)
    sql(insert + "(302,'PUBLISHED','missing','sans',JSON_OBJECT());", 1452)
    sql(insert + "(302,'OLD','our-moment','sans',JSON_OBJECT());", 3819)
    sql("UPDATE invitation_documents SET body=JSON_ARRAY() WHERE invitation_id=302;", 3819)
    expect("SELECT JSON_UNQUOTE(body->'$.heroPhoto.storageKey') FROM invitation_documents "
           "WHERE invitation_id=301 AND kind='DRAFT';", body['heroPhoto']['storageKey'])
    expect("SELECT JSON_UNQUOTE(body->'$.gallery[0].id') FROM invitation_documents "
           "WHERE invitation_id=301 AND kind='DRAFT';", body['gallery'][0]['id'])
    passed('one draft/public document each; photos and ordering remain in JSON')

    sql("START TRANSACTION; UPDATE invitations SET version=8 WHERE id=301;"
        "UPDATE invitation_documents SET body=JSON_ARRAY() WHERE invitation_id=301 AND kind='DRAFT';"
        "COMMIT;", 3819)
    expect('SELECT version FROM invitations WHERE id=301;', 7)
    expect("SELECT JSON_UNQUOTE(body->'$.groomName') FROM invitation_documents "
           "WHERE invitation_id=301 AND kind='DRAFT';", body['groomName'])
    sql("START TRANSACTION; SELECT id FROM invitations WHERE id=301 FOR UPDATE;"
        "UPDATE invitation_documents SET body=JSON_SET(body,'$.groomName','새 작성 이름') "
        "WHERE invitation_id=301 AND kind='DRAFT';"
        "UPDATE invitations SET version=version+1,status='PUBLISHED' WHERE id=301; COMMIT;")
    expect('SELECT version FROM invitations WHERE id=301;', 8)
    expect("SELECT JSON_UNQUOTE(body->'$.groomName') FROM invitation_documents "
           "WHERE invitation_id=301 AND kind='PUBLISHED';", '공개 이름')
    passed('parent/document rollback together; saving draft preserves public snapshot')

    rsvp = 'INSERT INTO rsvp_responses(invitation_id,name,status,side) VALUES '
    sql(rsvp + "(301,'하객','ATTENDING','GROOM');")
    sql(rsvp + "(301,'하객','DECLINING','BRIDE');")
    sql(rsvp + "(301,'하객','ATTENDING','BOTH');", 3819)
    expect('SELECT COUNT(*) FROM rsvp_responses WHERE invitation_id=301;', 2)
    expect("SELECT COUNT(*) FROM rsvp_responses WHERE invitation_id=301 AND status='ATTENDING' AND side='GROOM';", 1)
    sql('DELETE FROM rsvp_responses WHERE invitation_id=301 ORDER BY id LIMIT 1;')
    expect('SELECT COUNT(*) FROM rsvp_responses WHERE invitation_id=301;', 1)
    passed('RSVP submissions remain separate and support owner deletion without editing tokens')

    post = "INSERT INTO guestbook_entries(invitation_id,name,message) VALUES (301,'하객','축하해요');"
    sql(post)
    sql(post)
    expect('SELECT COUNT(*) FROM guestbook_entries WHERE invitation_id=301;', 2)
    expect('SELECT COUNT(DISTINCT id) FROM guestbook_entries WHERE invitation_id=301;', 2)
    sql("INSERT INTO guestbook_entries(invitation_id,name,message) VALUES (301,'   ','축하해요');", 3819)
    sql("INSERT INTO guestbook_entries(invitation_id,name,message) VALUES (301,'하객','   ');", 3819)
    sql('DELETE FROM guestbook_entries WHERE invitation_id=301 ORDER BY id LIMIT 1;')
    expect('SELECT COUNT(*) FROM guestbook_entries WHERE invitation_id=301;', 1)
    sql(post)
    expect('SELECT COUNT(*) FROM guestbook_entries WHERE invitation_id=301;', 2)
    passed('identical guestbook posts are separate rows; individual deletion and reposting work')

    reader = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, text=True, bufsize=1)
    closer = None
    try:
        reader.stdin.write(setup + "START TRANSACTION; SELECT id FROM invitations "
                           "WHERE id=301 FOR UPDATE; SELECT 'LOCK_HELD';\n")
        reader.stdin.flush()
        assert reader.stdout.readline().strip() == '301'
        assert reader.stdout.readline().strip() == 'LOCK_HELD'
        closer = subprocess.Popen(command, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                                  stderr=subprocess.PIPE, text=True)
        closer.stdin.write(setup + "UPDATE invitations SET status='CLOSED',version=version+1 "
                           "WHERE id=301; SELECT 'CLOSED';\n")
        closer.stdin.close()
        closer.stdin = None
        try:
            closer.wait(timeout=.3)
        except subprocess.TimeoutExpired:
            pass
        else:
            raise AssertionError('Another mutation must wait for the invitation lock')
        reader.stdin.write('COMMIT;\n')
        reader.stdin.close()
        reader.stdin = None
        _, reader_error = reader.communicate(timeout=10)
        close_output, close_error = closer.communicate(timeout=10)
        assert reader.returncode == 0, reader_error
        assert closer.returncode == 0, close_error
        assert close_output.strip() == 'CLOSED', close_output
    finally:
        for process in (reader, closer):
            if process and process.poll() is None:
                process.kill()
                process.communicate(timeout=10)
    expect('SELECT version FROM invitations WHERE id=301;', 9)
    passed('the invitation row lock serializes concurrent mutations')

    sql("DELETE FROM templates WHERE id='our-moment';", 1451)
    sql('DELETE FROM invitations WHERE id=301;')
    for table in ('invitation_documents', 'rsvp_responses', 'guestbook_entries'):
        expect(f'SELECT COUNT(*) FROM {table} WHERE invitation_id=301;', 0)
    expect('SELECT COUNT(*) FROM users;', 2)
    sql('DELETE FROM users WHERE id=102;')
    expect('SELECT COUNT(*) FROM invitations WHERE id=302;', 0)
    expect('SELECT COUNT(*) FROM invitation_documents WHERE invitation_id=302;', 0)
    sql('DELETE FROM users WHERE id=101;')
    expect('SELECT COUNT(*) FROM template_favorites;', 0)
    expect('SELECT COUNT(*) FROM templates;', 1)
    passed('invitation/account cascades and template retention')
    print('All MVP schema checks passed. Service authorization/DTO/S3/Redis still require backend tests.')


if __name__ == '__main__':
    main()
