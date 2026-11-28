-- Generated from the exact preview content rendered by the frontend.
-- Plain text and JSON_OBJECT/JSON_ARRAY preserve readable Korean content.
-- This script is not executed automatically.
SET NAMES utf8mb4;
-- For existing rows: match by unique code; only preview_body is updated.
START TRANSACTION;

-- 아워 모먼트: our-moment.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '아워 모먼트 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/wedding-wave.png',
        'name', '컬러 예시 · 결혼식 인사',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-bobBride',
          'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
          'name', '컬러 예시 · 단발 신부와 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-casualEmbrace',
          'url', '/images/template-samples/color-transparent-v1/casual-close-embrace.png',
          'name', '컬러 예시 · 캐주얼 밀착 포즈',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-standingEmbrace',
          'url', '/images/template-samples/color-transparent-v1/standing-embrace.png',
          'name', '컬러 예시 · 마주 보고 포옹',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-seated',
          'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
          'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-cycling',
          'url', '/images/template-samples/color-transparent-v1/cycling-together.png',
          'name', '컬러 예시 · 꽃바구니 자전거',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-bouquet',
          'url', '/images/template-samples/color-transparent-v1/bouquet-standing.png',
          'name', '컬러 예시 · 손잡고 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/back-to-back.png',
        'name', '컬러 예시 · 등을 맞댄 두 사람',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'our-moment',
      'templateVersion', 1,
      'font', 'cafe24-oneprettynight',
      'accent', '#212427',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'our-moment';

-- 페이퍼 커버: paper-cover.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '페이퍼 커버 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/bouquet-standing.png',
        'name', '컬러 예시 · 손잡고 꽃다발',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-weddingWave',
          'url', '/images/template-samples/color-transparent-v1/wedding-wave.png',
          'name', '컬러 예시 · 결혼식 인사',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-openArms',
          'url', '/images/template-samples/color-transparent-v1/open-arms-walk.png',
          'name', '컬러 예시 · 팔을 펼치며 걷기',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-leaningBouquet',
          'url', '/images/template-samples/color-transparent-v1/leaning-bouquet.png',
          'name', '컬러 예시 · 기대어 선 꽃다발 초상',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-bobBride',
          'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
          'name', '컬러 예시 · 단발 신부와 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-casualEmbrace',
          'url', '/images/template-samples/color-transparent-v1/casual-close-embrace.png',
          'name', '컬러 예시 · 캐주얼 밀착 포즈',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-standingEmbrace',
          'url', '/images/template-samples/color-transparent-v1/standing-embrace.png',
          'name', '컬러 예시 · 마주 보고 포옹',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
        'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'paper-cover',
      'templateVersion', 1,
      'font', 'cafe24-oneprettynight',
      'accent', '#231B07',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'paper-cover';

-- 포토 레터: photo-letter.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '포토 레터 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/leaning-bouquet.png',
        'name', '컬러 예시 · 기대어 선 꽃다발 초상',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-openArms',
          'url', '/images/template-samples/color-transparent-v1/open-arms-walk.png',
          'name', '컬러 예시 · 팔을 펼치며 걷기',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-bobBride',
          'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
          'name', '컬러 예시 · 단발 신부와 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-casualEmbrace',
          'url', '/images/template-samples/color-transparent-v1/casual-close-embrace.png',
          'name', '컬러 예시 · 캐주얼 밀착 포즈',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-standingEmbrace',
          'url', '/images/template-samples/color-transparent-v1/standing-embrace.png',
          'name', '컬러 예시 · 마주 보고 포옹',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-seated',
          'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
          'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-cycling',
          'url', '/images/template-samples/color-transparent-v1/cycling-together.png',
          'name', '컬러 예시 · 꽃바구니 자전거',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/bouquet-standing.png',
        'name', '컬러 예시 · 손잡고 꽃다발',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'photo-letter',
      'templateVersion', 1,
      'font', 'cafe24-oneprettynight',
      'accent', '#262626',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'photo-letter';

-- 고요한 약속: quiet-vow.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '고요한 약속 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/back-to-back.png',
        'name', '컬러 예시 · 등을 맞댄 두 사람',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-seated',
          'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
          'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-cycling',
          'url', '/images/template-samples/color-transparent-v1/cycling-together.png',
          'name', '컬러 예시 · 꽃바구니 자전거',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-bouquet',
          'url', '/images/template-samples/color-transparent-v1/bouquet-standing.png',
          'name', '컬러 예시 · 손잡고 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-weddingWave',
          'url', '/images/template-samples/color-transparent-v1/wedding-wave.png',
          'name', '컬러 예시 · 결혼식 인사',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-openArms',
          'url', '/images/template-samples/color-transparent-v1/open-arms-walk.png',
          'name', '컬러 예시 · 팔을 펼치며 걷기',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-leaningBouquet',
          'url', '/images/template-samples/color-transparent-v1/leaning-bouquet.png',
          'name', '컬러 예시 · 기대어 선 꽃다발 초상',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
        'name', '컬러 예시 · 단발 신부와 꽃다발',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'quiet-vow',
      'templateVersion', 1,
      'font', 'cafe24-oneprettynight',
      'accent', '#1C262B',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'quiet-vow';

-- 세이지 프레임: sage-frame.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '세이지 프레임 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
        'name', '컬러 예시 · 단발 신부와 꽃다발',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-weddingWave',
          'url', '/images/template-samples/color-transparent-v1/wedding-wave.png',
          'name', '컬러 예시 · 결혼식 인사',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-openArms',
          'url', '/images/template-samples/color-transparent-v1/open-arms-walk.png',
          'name', '컬러 예시 · 팔을 펼치며 걷기',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-leaningBouquet',
          'url', '/images/template-samples/color-transparent-v1/leaning-bouquet.png',
          'name', '컬러 예시 · 기대어 선 꽃다발 초상',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-casualEmbrace',
          'url', '/images/template-samples/color-transparent-v1/casual-close-embrace.png',
          'name', '컬러 예시 · 캐주얼 밀착 포즈',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-standingEmbrace',
          'url', '/images/template-samples/color-transparent-v1/standing-embrace.png',
          'name', '컬러 예시 · 마주 보고 포옹',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-seated',
          'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
          'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/cycling-together.png',
        'name', '컬러 예시 · 꽃바구니 자전거',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'sage-frame',
      'templateVersion', 1,
      'font', 'cafe24-oneprettynight',
      'accent', '#1B2116',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'sage-frame';

-- 하트 노트: heart-note.json
UPDATE templates SET preview_body = JSON_OBJECT(
      'managementTitle', '하트 노트 · 지훈과 서연의 결혼식',
      'groomName', '김지훈',
      'brideName', '이서연',
      'date', '2027-05-22',
      'time', '12:30',
      'venueName', '더채플앳청담',
      'hall', '6층 채플홀',
      'address', '서울 강남구 선릉로 757',
      'placeId', 'demo-cheongdam',
      'lat', 37.523402,
      'lng', 127.039139,
      'locationConfirmed', CAST('true' AS JSON),
      'greeting', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '함께 걷는 첫날에 초대해요',
        'body', CONCAT('서로의 계절이 되어준 두 사람이', CHAR(10), '이제 같은 방향으로 걸어가려 합니다.', CHAR(10), CHAR(10), '작은 마음들이 모여 큰 사랑이 된 날,', CHAR(10), '소중한 분들과 그 시작을 함께하고 싶습니다.')
      ),
      'heroPhoto', JSON_OBJECT(
        'id', 'sample-main',
        'url', '/images/template-samples/color-transparent-v1/standing-embrace.png',
        'name', '컬러 예시 · 마주 보고 포옹',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'gallery', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'sample-backToBack',
          'url', '/images/template-samples/color-transparent-v1/back-to-back.png',
          'name', '컬러 예시 · 등을 맞댄 두 사람',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-weddingWave',
          'url', '/images/template-samples/color-transparent-v1/wedding-wave.png',
          'name', '컬러 예시 · 결혼식 인사',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-openArms',
          'url', '/images/template-samples/color-transparent-v1/open-arms-walk.png',
          'name', '컬러 예시 · 팔을 펼치며 걷기',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-leaningBouquet',
          'url', '/images/template-samples/color-transparent-v1/leaning-bouquet.png',
          'name', '컬러 예시 · 기대어 선 꽃다발 초상',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-bobBride',
          'url', '/images/template-samples/color-transparent-v1/bob-bride-bouquet.png',
          'name', '컬러 예시 · 단발 신부와 꽃다발',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        ),
        JSON_OBJECT(
          'id', 'sample-casualEmbrace',
          'url', '/images/template-samples/color-transparent-v1/casual-close-embrace.png',
          'name', '컬러 예시 · 캐주얼 밀착 포즈',
          'status', 'ready',
          'focalX', 50,
          'focalY', 50,
          'zoom', 1
        )
      ),
      'galleryEnabled', CAST('true' AS JSON),
      'parents', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'parent-1',
          'side', 'groom',
          'relation', '아버지',
          'name', '김영수',
          'phone', '010-1386-7259',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-2',
          'side', 'groom',
          'relation', '어머니',
          'name', '박미정',
          'phone', '010-1642-8937',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-3',
          'side', 'bride',
          'relation', '아버지',
          'name', '이정호',
          'phone', '010-1735-6248',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'parent-4',
          'side', 'bride',
          'relation', '어머니',
          'name', '최은희',
          'phone', '010-1927-4638',
          'public', CAST('true' AS JSON)
        )
      ),
      'parentsEnabled', CAST('true' AS JSON),
      'contacts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-groom',
          'side', 'groom',
          'relation', '신랑',
          'name', '김지훈',
          'phone', '010-1428-7365',
          'public', CAST('true' AS JSON)
        ),
        JSON_OBJECT(
          'id', 'complete-bride',
          'side', 'bride',
          'relation', '신부',
          'name', '이서연',
          'phone', '010-1573-8246',
          'public', CAST('true' AS JSON)
        )
      ),
      'contactsEnabled', CAST('true' AS JSON),
      'accounts', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-account-groom',
          'side', 'groom',
          'relation', '신랑',
          'bank', '카카오뱅크',
          'number', '3333-08-4182763',
          'holder', '김지훈'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-father',
          'side', 'groom',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-12-6372048',
          'holder', '김영수'
        ),
        JSON_OBJECT(
          'id', 'complete-account-groom-mother',
          'side', 'groom',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-19-7524816',
          'holder', '박미정'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride',
          'side', 'bride',
          'relation', '신부',
          'bank', '카카오뱅크',
          'number', '3333-21-9361754',
          'holder', '이서연'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-father',
          'side', 'bride',
          'relation', '아버지',
          'bank', '카카오뱅크',
          'number', '3333-04-1946827',
          'holder', '이정호'
        ),
        JSON_OBJECT(
          'id', 'complete-account-bride-mother',
          'side', 'bride',
          'relation', '어머니',
          'bank', '카카오뱅크',
          'number', '3333-16-2857394',
          'holder', '최은희'
        )
      ),
      'accountsEnabled', CAST('true' AS JSON),
      'transport', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'transit', '수인분당선 압구정로데오역 5번 출구에서 도보 약 10분',
        'parking', '예식장 주차장 이용 시 2시간 무료 주차가 가능해요.',
        'shuttle', '예식 당일 오전 11시부터 오후 2시까지 압구정로데오역 5번 출구 앞에서 셔틀이 15분 간격으로 운행돼요. 첫장 안내 표지를 확인해 주세요.'
      ),
      'notices', JSON_ARRAY(
        JSON_OBJECT(
          'id', 'complete-notice-meal',
          'title', '식사 안내',
          'body', '오전 11시 30분부터 오후 2시 30분까지 식사를 준비했어요. 도착하시면 안내 데스크에서 식권을 받아 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-children',
          'title', '아이와 함께 오시는 분께',
          'body', '어린이 의자와 유아 휴게 공간이 준비되어 있어요. 도움이 필요하시면 가까운 안내 직원에게 말씀해 주세요.'
        ),
        JSON_OBJECT(
          'id', 'complete-notice-flowers',
          'title', '마음만으로도 감사해요',
          'body', '축하 화환은 정중히 사양해요. 귀한 걸음과 따뜻한 마음만으로도 두 사람에게 큰 선물이 될 거예요.'
        )
      ),
      'noticesEnabled', CAST('true' AS JSON),
      'interview', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '이야기를 들려드려요',
        'items', JSON_ARRAY(
          JSON_OBJECT(
            'id', 'complete-interview-1',
            'question', '우리는 어떻게 처음 만났나요?',
            'groomAnswer', '비가 내리던 봄날, 우연히 함께 쓰게 된 우산 아래에서 처음 이야기를 나누었어요.',
            'brideAnswer', '사소한 하루를 특별하게 만들어 주는 사람이라는 걸 그날부터 알았어요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-2',
            'question', '함께할 때 가장 행복한 순간은 언제인가요?',
            'groomAnswer', '주말 아침 나란히 커피를 마시며 아무 계획 없이 하루를 시작할 때요. 평범한 시간이 가장 오래 기억에 남아요.',
            'brideAnswer', '하루를 마치고 서로의 이야기를 들어줄 때요. 함께 웃고 고개를 끄덕여 주는 사람이 있다는 게 참 든든해요.'
          ),
          JSON_OBJECT(
            'id', 'complete-interview-3',
            'question', '앞으로 어떤 부부가 되고 싶나요?',
            'groomAnswer', '작은 일에도 고마움을 전하고, 서로의 꿈을 가장 가까이에서 응원하는 사람이 되고 싶어요.',
            'brideAnswer', '서로 다른 속도도 다정하게 기다려 주고 싶어요. 오래도록 친구 같은 부부로 함께 걸어갈게요.'
          )
        )
      ),
      'rsvp', JSON_OBJECT(
        'enabled', CAST('true' AS JSON),
        'title', '참석 여부를 알려주세요',
        'description', '소중한 분들을 더 정성껏 모실 수 있도록 참석 여부를 알려주시면 감사하겠습니다.'
      ),
      'guestbookEnabled', CAST('true' AS JSON),
      'guestbookPhoto', JSON_OBJECT(
        'id', 'sample-guestbook',
        'url', '/images/template-samples/color-transparent-v1/seated-couple.png',
        'name', '컬러 예시 · 큐브 위에 앉은 두 사람',
        'status', 'ready',
        'focalX', 50,
        'focalY', 50,
        'zoom', 1
      ),
      'templateId', 'heart-note',
      'templateVersion', 1,
      'font', 'lee-seoyun',
      'accent', '#BF2942',
      'shareTitle', '지훈과 서연의 첫 장에 초대합니다',
      'shareDescription', '2027년 5월 22일 토요일 낮 12시 30분, 두 사람의 새로운 시작을 함께해 주세요.'
    ) WHERE code = 'heart-note';

COMMIT;
