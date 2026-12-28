석현 & 지은 모바일 청첩장 — 빈티지 편지·앨범 버전
==========================================================
[1] 시작
압축을 풀고 index.html을 열어주세요. 편집에는 VS Code 또는 메모장을 사용할 수 있습니다.
기존 AOS 2.3.4, 실제 지도, 달력, 계좌 복사를 유지했습니다. 갤러리 9장 자동 페이징 및 좌우 스와이프 오류 수정, 양문 입장 연출을 추가했습니다.
AOS, 온라인 서체와 지도는 인터넷 연결이 필요합니다. AOS가 연결되지 않아도 내용은 표시됩니다.

[2] 사진, 인사말, 예식 정보 — config.js
• groom / bride : 이름, 계좌 및 혼주 계좌
• event : 예식 날짜/시간, 장소, 홀, 주소, 전화
• shuttle : 셔틀 운영시간과 간격 (11:10~14:10 / 10~15분), 탑승 위치
• cover : 표지 타원 액자 사진
• photos.feature : 첫 번째 전면 사진
• photos.envelope : 봉투 속 사진
• photos.closing : 마지막 전면 사진
• gallery : 갤러리 사진 목록, 원하는 만큼 항목 추가 (9장씩 자동 페이징)
• video : 선택 웨딩 영상. src가 비어 있으면 자동 숨김; YouTube embed URL 또는 MP4
• entrance : 입장 문 열기 사용 여부, 지속 시간 및 1회 재생 설정
• guestbook : 실제 Google Forms 연결 / 로컬 데모 / 숨김 선택
• greeting : 초대 글. 배열 한 항목이 한 줄, ""는 빈 줄

사진 추가 예시:
images 폴더에 wedding-01.webp 저장 후 원하는 사진의 src를 "images/wedding-01.webp"으로 변경.
alt는 사진의 설명, position은 잘리는 중심 위치(예: "50% 35%"는 사진 위쪽)입니다.
src가 ""이면 빈 사진 프레임만 표시됩니다.
갤러리 사진을 추가하는 방법:
1. images 폴더에 사진 파일을 저장합니다. 예: gallery-05.webp.
2. config.js gallery 배열 끝에 아래와 같이 새 항목을 추가합니다. 각 항목 뒤에 쉼표를 붙이세요.
   { src: "images/gallery-05.webp", alt: "다섯 번째 웨딩 사진" },
3. 원하는 만큼 반복하면 9장씩 자동으로 페이지가 생성됩니다. 예: 23장 → 9 / 9 / 5장.
   9장 이하에서는 페이지 버튼이 숨겨집니다. 빈 src의 임시 슬롯도 한 칸으로 계산되니 필요 없으면 삭제하세요.
4. 선택적으로 작은 썸네일 파일을 만들면 더 가볍게 표시할 수 있습니다.
   { src: "images/gallery-05.webp", thumb: "images/thumb-05.webp", alt: "웨딩 사진" },
   썸네일은 400~500px 내외, 확대용은 1000~1600px 내외를 권장합니다.
   thumb을 생략하면 src를 썸네일로도 사용합니다.
   페이지별 썸네일만 지연 로드되며 확대 보기에서는 전체 사진을 넘길 수 있습니다.
5. script.js UI.galleryPerPage의 9를 바꾸면 한 페이지당 사진 수가 달라집니다.
   UI.galleryPageButtons는 한 번에 보이는 페이지 번호 버튼 개수이며 모바일은 5개 권장입니다.
메인 사진 1200px, 갤러리 1000px 내외, WebP 80~85% 품질 권장.
실제 이미지의 파일명과 확장자 대소문자를 정확히 입력하세요. img_01.JPG~img_20.JPG, img_21.jpg~img_23.jpg.
첨부한 모든 사진 파일은 원본 그대로 유지했습니다. 용량이 큰 img_21.jpg / img_22.jpg / closing.png는 필요에 따라 웹용으로 별도 압축하면 좋습니다.

[3] HTML 편집
index.html의 [수정] 주석을 확인하세요. 영문 타이틀, 안내 문구, 교통 안내, 페이지 순서를 바꿀 수 있습니다.
id, data-photo, data-groom-en 등의 연결 속성은 script.js와 연결되어 있으므로 유지하세요.
예식일·장소·이름 등 config.js에 있는 값은 그 파일에서 수정하세요.
data-aos="fade-up", data-aos-duration="800", data-aos-delay="100" 등을 개별 요소에 설정합니다.

[4] CSS 편집
style.css 위 :root에서 색상, 영문/한글 폰트, 전체 폭, 갤러리 폭을 변경할 수 있습니다.
.cover / .oval-frame : 빈티지 표지 및 타원형 액자
.feature-photo / .closing-photo : 전면 사진/문구 위치
.envelope : 봉투 크기 / .envelope-card : 봉투 카드 / .wax-seal : 왁스 실링
.gallery-grid : 사진 간격/열 수 (repeat(2,...) 2열, repeat(3,...) 3열)
.gallery-pagination : 페이지 번호 및 이전/다음 버튼 스타일
.date-section / .calendar : 날짜·달력 / .map-panel iframe : 지도 높이
.shuttle-highlight : 셔틀 강조 / .account-section : 계좌 배경
주석 [수정]은 디자인 변경용, [구조]/[기능]은 표시·위치·작동과 관련됩니다.

[5] JS 편집
script.js의 UI: 지도 확대, 갤러리 페이지당 사진 개수/번호 버튼 개수, 복사 안내 시간 등.
AOS_SETTINGS: 기본 시간, 지연, 발동 위치, 속도 곡선, once(최초 1회).
GALLERY_AOS: 사진 효과와 열별 지연. 스크롤은 AOS만 사용하며 입장 연출은 entrance.js와 CSS transition을 사용합니다.
첨부 파일에서 숨겨 놓은 galleryPageStatus는 시각적으로 숨기되 접근성 안내를 유지하며, 삭제하더라도 JS가 중단되지 않게 수정했습니다.
복사/확대/달력 등 기존 기능은 유지했습니다.

[6] GitHub Pages 게시
압축을 풀고 index.html, style.css, config.js, entrance.js, script.js, images/를 같은 구조로 업로드하세요.
지도는 구글 iframe 및 네이버 지도/카카오맵 바로가기입니다. 별도 카카오/네이버 API 키는 아직 연결하지 않았습니다.
복사 기능은 HTTPS에서 안정적으로 동작합니다.
방명록은 기본값 demo이며 실제 수집에는 아래 [8] Google Forms 연결이 필요합니다.
실제 배포 전 계좌번호·홀 정보·사진을 입력하고 공개 범위를 확인하세요.


[7] 첫 입장 — 문 열기 애니메이션
config.js:
  entrance: {
    enabled: true,        // false면 바로 본문
    oncePerSession: true, // false면 새로고침마다 재생
    holdMs: 450,          // 문이 열리기 전 대기(ms)
    durationMs: 1450,     // 문이 열리는 시간(ms)
  },
색/프레임/이니셜/손잡이 모양은 style.css 하단 .entrance 관련 부분 참고.
제목은 index.html의 .entrance-caption에서 수정, 이니셜/날짜는 config.js 이름과 예식일에서 자동 반영.
같은 탭에서 이미 한 번 재생했다면 새 탭 또는 oncePerSession: false로 확인.
건너뛰기 버튼 및 동작 줄이기 옵션을 지원합니다.

[8] 방명록 — 서버 구매 없이 Google Forms로 축하 메시지 모으기
1. https://forms.google.com/ 에서 빈 설문을 만들고 이름(단답형)/축하 메시지(장문형)를 필수로 추가합니다.
2. 하객이 로그인 없이 작성할 수 있도록 공개 응답 범위를 링크를 받은 모든 사용자로 설정합니다.
   응답 횟수 1회 제한과 이메일 수집을 끄고, 결과 요약 공유를 끕니다. 응답 시트도 비공개로 유지하세요.
   조직 계정 등은 외부 응답 제한이 있을 수 있어 비로그인/시크릿 창에서 직접 테스트하세요.
3. 양식을 게시하고 응답자용 링크를 복사합니다. 편집자 링크가 아닙니다.
4. config.js를 수정합니다:
  guestbook: {
    mode: "google-form",
    formUrl: "https://forms.gle/실제응답자링크",
    embed: false,
  },
   embed: true이면 Google Forms 전체 응답자 링크(https://docs.google.com/forms/d/e/.../viewform)를
   사용해야 청첩장 안에 양식이 표시됩니다. 짧은 링크는 버튼만 표시됩니다.
5. Google Forms의 응답 탭에서 축하 메시지를 확인하거나 Google Sheets에 연결합니다.
   https://support.google.com/docs/answer/2917686?hl=ko
   https://support.google.com/docs/answer/2839588?hl=ko
6. 실제 폼 링크가 입력되기 전에는 실사용 제출을 할 수 없습니다. demo는 현재 기기에만 저장되는 테스트입니다.
   하객들끼리 메시지를 읽는 공개 방명록이 필요하면 Firebase/Supabase 등 DB + 보안 규칙/스팸 방지가 필요합니다.
   공개형 DB의 쓰기/읽기 권한 및 운영자 삭제는 별도로 설계하세요.

[9] 카카오톡 메시지에 청첩장 주소 붙여넣을 때의 미리보기
index.html <head>에 OG 태그를 추가했습니다.
  og:title       : 미리보기 제목
  og:description : 미리보기 설명
  og:url         : 실제 청첩장 공개 주소
  og:image       : 실제 공개 이미지 전체 HTTPS 주소 (예: .../images/img_01.JPG)
실제 배포 주소로 YOUR-ID, YOUR-REPO를 모두 바꿔야 합니다.
og:image는 카카오 서버가 인증 없이 접근하는 HTTPS 이미지여야 합니다.
가로형 1200x630px JPG를 따로 준비하면 공유 카드에 맞추기 좋습니다.
이미지 경로의 대소문자와 공개 접근 여부를 확인하세요.
배포 후 https://developers.kakao.com/tool 에서 카카오톡 URL 메타정보 관리 → OG 태그 조회 → 캐시 초기화.
https://developers.kakao.com/docs/ko/tool/common
새 링크 공유를 테스트하세요. 붙여넣는 링크 카드에는 별도 카카오 API 키가 필요하지 않습니다.
카카오톡 전용 공유 API 메시지를 커스터마이징하는 것은 별도 SDK/API 설정입니다.
현재 OG에는 실제 배포 주소가 아직 없어 예시 URL이 들어 있습니다.
실제 계좌 정보가 포함되어 있으므로 공개 GitHub 저장소/Pages 및 링크 공유 범위를 직접 확인하세요.


[10] 갤러리 과도한 확대 제한
갤러리 썸네일/사진 확대 팝업의 두 손가락 핀치 줌과 트랙패드 핀치 줌을 제한했습니다.
기본 사진 보기·좌우 스와이프·페이지 이동은 유지합니다. 다른 섹션의 확대 기능은 제한하지 않습니다.
사진 확대보기 최대 크기는 style.css의 :root에서 변경할 수 있습니다.
  --gallery-preview-max-width: 460px;
  --gallery-preview-max-height: 640px;
기기의 화면 폭/높이에 맞춰 더 작게 표시되며 사진 비율은 유지됩니다.
웹페이지에서는 브라우저 메뉴의 강제 확대, 화면 캡처, 직접 이미지 파일 열기/저장까지 완전히 방지할 수 없습니다.
더 작은 해상도로 공개하고 싶다면 공개용으로 별도 압축한 사진을 넣고 config.js를 수정하세요.
