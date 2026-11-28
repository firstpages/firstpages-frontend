# 첫장 펜 스케치 일러스트 10종

OpenAI 내장 image_gen으로 생성하고 사용자가 승인한 PNG 10종입니다. 사용자가 다시 올린 느슨한 펜 스케치를 기준으로 비대칭 형태·끊긴 선·거친 검정 면을 살렸습니다. 기존 예시 일러스트를 대신해 템플릿 표지와 샘플 보기에 연결했습니다.

- 파일: 각 PNG, 1024×1536, 흰 배경(투명 배경 아님)
- 미리보기: index.html
- 최종 생성 프롬프트와 파일 메타데이터: prompts.json
- 앱 연결: `src/features/templates/sample-images.ts`에 등록된 정확한 `/images/template-samples/monochrome-v2/…` URL만 예시 이미지로 판별합니다. 인물이 잘리지 않도록 `contain`·중앙 정렬·원본 색상을 유지하며 표지에는 웨딩 장면을 사용합니다.
- 새 작성본에는 예시 사진을 자동 입력하지 않습니다. 편집 미리보기에서만 빈 대표 사진과 활성화된 갤러리·방명록의 사진 자리를 안내합니다. 업로드 사진의 URL·초점·확대와 다른 작성·공개 데이터는 보존합니다.

- bouquet-standing.png — 손잡고 꽃다발
- back-to-back.png — 등을 맞댄 두 사람
- wedding-wave.png — 결혼식 인사
- open-arms-walk.png — 팔을 펼치며 걷기
- leaning-bouquet.png — 기대어 선 꽃다발 초상
- bob-bride-bouquet.png — 단발 신부와 꽃다발
- casual-close-embrace.png — 캐주얼 밀착 포즈
- standing-embrace.png — 마주 보고 포옹
- seated-couple.png — 큐브 위에 앉은 두 사람
- cycling-together.png — 꽃바구니 자전거
