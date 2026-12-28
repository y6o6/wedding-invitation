/* ================================================================
   ⭐ 가장 먼저 수정할 파일: config.js
   아래 따옴표 안의 내용만 변경해도 화면에 자동 반영됩니다.
   따옴표와 쉼표는 유지해 주세요. 실제 계좌번호는 본인 확인 후 입력하세요.
   ================================================================ */
window.WEDDING = {
  // 1) 신랑 / 신부 이름
  groom: {
    en: "Seokhyun",
    ko: "유석현",
    // 계좌 추가 예: { relation: "신랑 아버지", name: "성함", bank: "은행명", number: "실제 계좌번호" },
    accounts: [
      { relation: "신랑", name: "유석현", bank: "카카오뱅크", number: "3333-11-6340912" },
      // 필요하면 위와 같은 형식으로 혼주 계좌를 추가하세요.
    ],
  },
  bride: {
    en: "Jieun",
    ko: "송지은",
    accounts: [
      { relation: "신부", name: "송지은", bank: "토스뱅크", number: "1000-4082-5172" },
    ],
  },

  // 2) 예식 날짜, 시간, 장소
  event: {
    date: "2027-04-17",  // 반드시 YYYY-MM-DD 형식
    time: "12:10",       // 반드시 24시간 HH:MM 형식 (한국 시간)
    venue: "파티웨딩유",
    address: "경기도 수원시 권선구 세화로 218",
    room: "",            // 홀/층 정보가 있다면 입력 (예: "2층 ○○홀")
    phone: "031-297-1000",
    // 지도 검색어를 바꾸면 청첩장 내 실제 지도 및 지도 앱 링크가 함께 바뀝니다.
    mapQuery: "파티웨딩유 경기도 수원시 권선구 세화로 218",
    directionsUrl: "https://www.partyweddingyou.co.kr/location/",
  },

  // 3) 예식 당일 셔틀버스: 운영시간, 간격, 탑승장소를 수정하세요.
  //     이번 일정은 12:10 예식에 대해 예식장에서 안내받은 시간입니다.
  //     예식 일시를 바꾸면 셔틀 시간도 새로 확인 후 직접 수정하세요.
  shuttle: {
    start: "11:10",     // 운행 시작 (24시간 HH:MM)
    end: "14:10",       // 운행 종료 (24시간 HH:MM)
    interval: "10~15분", // 배차 간격
    pickup: "수원역 지하상가 13번 출구",
    pickupDetail: "공항 리무진버스 정류장에서 탑승",
    note: "오후 12시 10분 예식 당일 기준",
  },

  // 4) 메인 이미지: images 폴더에 파일을 넣고 아래 경로만 변경하세요.
  cover: {
    src: "images/portrait.webp",
    alt: "함께 촬영한 웨딩 사진",
    position: "50% 45%", // [수정] 타원 프레임에서 사진 중심 위치
  },

  // [수정] 새 빈티지 디자인의 사진 위치. src에 파일 경로를 입력하면 자동 교체됩니다.
  // src: ""이면 해당 자리에는 임시 빈 프레임만 남습니다. position은 사진의 잘리는 중심(예: "50% 35%").
  // 기존 웨딩 촬영본 2장은 임시 사진이며 다른 사진으로 바꾸셔도 됩니다.
  photos: {
    feature:    { src: "images/cover.webp",  position: "50% 48%" },
    envelope:   { src: "images/portrait.webp",  position: "50% 45%" },
    closing:    { src: "images/closing.png",  position: "50% 50%" },
  },

  // [선택] 영상 입력 시 자동 표시. YouTube는 https://www.youtube.com/embed/영상ID 형식.
  // MP4 파일이면 type: "mp4", src: "images/wedding.mp4". 빈 경로이면 영역 숨김.
  video: { type: "youtube", src: "" },

  // 5) 갤러리: 원하는 만큼 추가 가능. 9장마다 페이지가 자동으로 생성됩니다.
  // images 폴더에 사진을 넣고 아래 항목을 복사하여 마지막 줄에 추가하세요.
  // 예: { src: "images/gallery-03.webp", alt: "웨딩 사진 3" },
  // [선택] thumb: "images/thumb-03.webp" 를 추가하면 작은 썸네일만 목록에 로드하고,
  // 확대 시에는 src의 큰 사진을 엽니다. thumb을 생략하면 src를 그대로 사용합니다.
  // 빈 src는 임시 슬롯으로 표시되며 페이지당 개수에 포함됩니다. 필요 없으면 항목을 삭제하세요.
  // 페이지당 개수는 script.js의 UI.galleryPerPage에서 수정 가능합니다.
  gallery: [
    { src: "images/img_01.JPG"},
    { src: "images/img_02.JPG"},
    { src: "images/img_03.JPG"},
    { src: "images/img_04.JPG"},
    { src: "images/img_05.JPG"},
    { src: "images/img_06.JPG"},
    { src: "images/img_07.JPG"},
    { src: "images/img_08.JPG"},
    { src: "images/img_09.JPG"},
    { src: "images/img_10.JPG"},
    { src: "images/img_11.JPG"},
    { src: "images/img_12.JPG"},
    { src: "images/img_13.JPG"},
    { src: "images/img_14.JPG"},
    { src: "images/img_15.JPG"},
    { src: "images/img_16.JPG"},
    { src: "images/img_17.JPG"},
    { src: "images/img_18.JPG"},
    { src: "images/img_19.JPG"},
    { src: "images/img_20.JPG"},
    { src: "images/img_21.jpg"},
    { src: "images/img_22.jpg"},
    { src: "images/img_23.jpg"},
  ],

  // [수정] 입장 도어 애니메이션. 시간 단위는 밀리초(ms).
  entrance: {
    enabled: true,        // false로 변경하면 열리는 연출 없이 바로 청첩장 표시
    oncePerSession: true, // true: 같은 탭의 첫 방문에만 재생, false: 새로고침할 때마다 재생
    holdMs: 450,          // 문이 열리기 전 잠시 멈추는 시간
    durationMs: 1450,     // 문이 열리는 시간
  },

  // [수정] 방명록: Firebase Cloud Firestore에 저장하고 모든 하객에게 공개합니다.
  guestbook: {
    mode: "firebase",     // "firebase": 공유 방명록 / "demo": 이 기기만 저장 / "google-form": 비공개 응답 수집 / "hidden": 숨김
    pageSize: 5,          // [수정] 한 번에 보여줄 메시지 수 (1~9, Firestore 규칙의 limit 10과 함께 사용)
    formUrl: "",          // Google Forms 모드에서만 사용
    embed: false,        // Google Forms 모드에서만 사용
    // [수정] Firebase 프로젝트를 바꿀 때만 아래 웹 앱 구성 정보를 교체하세요.
    // 웹 앱 설정 정보이며 관리자용 비밀키/서비스 계정 키를 여기에 넣으면 안 됩니다.
    firebaseConfig: {
      apiKey: "AIzaSyCULJkqbR7oHQYWCuMpq_GQ1-wR-lBXHuk",
      authDomain: "seokhyun-jieun-wedding.firebaseapp.com",
      projectId: "seokhyun-jieun-wedding",
      storageBucket: "seokhyun-jieun-wedding.firebasestorage.app",
      messagingSenderId: "776441855498",
      appId: "1:776441855498:web:43719ab11a0221888f29f3"
    },
  },

  // 6) 인사말: 배열의 줄마다 줄바꿈됩니다. ""는 빈 줄입니다.
  greeting: [
    "함께한 시간만큼 서로를 아끼며",
    "앞으로의 시간도 함께하려 합니다.",
    "",
    "소중한 걸음으로 함께해 주시면 감사하겠습니다.",
  ],
};
