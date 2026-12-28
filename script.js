"use strict";
/* ================================================================
   동작 코드 · 실제 문구/이름/날짜/계좌/사진은 config.js에서 수정하세요.
   아래는 자동 달력, 지도, 복사, 스크롤 애니메이션 등의 기능 코드입니다.
   ================================================================ */
// [수정 가능한 기능 설정] 숫자를 변경할 때는 단위에 유의하세요.
const UI = {
  mapZoom: 16,         // 지도 확대 수준 (숫자가 클수록 확대)
  galleryPerPage: 9, // [수정] 한 페이지에 보여줄 썸네일 개수. 전체 사진 수에는 제한 없음
  galleryPageButtons: 5, // [수정] 한 번에 표시할 페이지 번호 버튼 개수 (모바일은 5개 권장)
  toastDuration: 2700, // 복사/저장 안내 메시지 표시 시간 (ms)
  countdownUpdate: 60000, // D-day 정보 갱신 주기 (ms)
  swipeThreshold: 45,  // 갤러리에서 사진이 바뀌는 좌우 스와이프 거리 (px)
};
// [수정] AOS 전체 공통 옵션: data-aos-*가 있는 개별 요소에는 HTML의 설정이 우선 적용됩니다.
const AOS_SETTINGS = {
  duration: 800, // [수정] 기본 재생 시간(ms). 50~3000, 50 단위 권장
  delay: 0, // [수정] 기본 시작 지연(ms). 0~3000, 50 단위
  offset: 40, // [수정] 화면 아래쪽 기준 발동 위치(px). 낮을수록 더 일찍 나타남
  easing: "ease-out-cubic", // [수정] 움직임 속도 곡선: ease, ease-out, ease-out-cubic 등
  once: true, // [수정] true: 최초 1회 / false: 스크롤로 다시 진입하면 반복
  mirror: false, // [수정] true: 스크롤로 지나갈 때 사라지는 효과 / false: 보이는 상태 유지
};
const GALLERY_AOS = {
  effect: "fade-up", // [수정] 갤러리 사진 등장 효과: fade, fade-up, zoom-in 등
  secondColumnDelay: 100, // [수정] 양옆 사진의 추가 지연(밀리초)
  columns: 3, // [수정] CSS 갤러리 열 수와 동일하게 맞춤
};

// config.js의 모든 편집 데이터를 읽어 연결합니다. 아래 연결용 ID들은 HTML과 일치해야 합니다.
const W = window.WEDDING;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const setText = (selector, value) => $$(selector).forEach(node => { node.textContent = value; });

// 1. config.js의 이름, 인사말, 대표 이미지 적용
setText("[data-groom-en]", W.groom.en);
setText("[data-bride-en]", W.bride.en);
setText("[data-groom-ko]", W.groom.ko);
setText("[data-bride-ko]", W.bride.ko);
// [수정] 브라우저 탭에 표시되는 제목 뒤의 영문 문구.
document.title = W.groom.en + " & " + W.bride.en + " — Our Wedding";
// [수정] 사진 경로와 alt, 사진의 중심 위치는 config.js cover / photos에서 변경하세요.
// [기능] 빈 사진 또는 파일을 찾지 못한 경우에도 프레임의 크기는 유지됩니다.
function applyPhoto(frame, photo) {
  const img = frame.querySelector("img");
  const src = photo?.src || "";
  frame.classList.toggle("is-empty", !src);
  img.hidden = !src;
  img.alt = photo?.alt || "";
  if (photo?.position) img.style.objectPosition = photo.position;
  if (!src) { img.removeAttribute("src"); return; }
  img.addEventListener("error", () => {
    img.hidden = true;
    frame.classList.add("is-empty");
  }, { once: true });
  img.src = src;
}
$$("[data-photo]").forEach(frame => {
  const key = frame.dataset.photo;
  applyPhoto(frame, key === "cover" ? W.cover : W.photos?.[key]);
});
setText("[data-venue-name]", W.event.venue);
// [선택] 영상 URL이 있을 때만 실제 영상 표시. 자동 재생하지 않습니다.
if (W.video?.src) {
  const isMp4 = W.video.type === "mp4";
  const video = document.createElement(isMp4 ? "video" : "iframe");
  video.src = W.video.src;
  if (isMp4) { video.controls = true; video.preload = "metadata"; video.playsInline = true; }
  else { video.title = "웨딩 영상"; video.loading = "lazy"; video.allowFullscreen = true; }
  $("#videoFrame").append(video);
  $("#weddingClip").hidden = false;
}
if (Array.isArray(W.greeting)) {
  const greeting = $("#greeting");
  greeting.replaceChildren();
  W.greeting.forEach((line, index) => {
    if (index) greeting.append(document.createElement("br"));
    greeting.append(document.createTextNode(line));
  });
}

// 2. 예식일 / 달력 / D-day
// 날짜/시간은 config.js에서 변경하세요. 이 코드는 한국 표준시로 계산합니다.
const [year, month, day] = W.event.date.split("-").map(Number);
const [hour, minute] = W.event.time.split(":").map(Number);
const eventDateUTC = Date.UTC(year, month - 1, day);
const weddingDate = new Date(eventDateUTC);
const weddingInstant = new Date(W.event.date + "T" + W.event.time + ":00+09:00");
const enMonth = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" }).format(weddingDate);
const enWeekday = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(weddingDate).toUpperCase();
const koWeekday = new Intl.DateTimeFormat("ko-KR", { weekday: "long", timeZone: "UTC" }).format(weddingDate);
const period = hour < 12 ? "오전" : "오후";
const hour12 = hour % 12 || 12;
const pad = value => String(value).padStart(2, "0");
// [수정] 날짜와 시간의 표시 형식. 실제 예식 날짜는 config.js에서 변경.
const koDateTime = year + "년 " + month + "월 " + day + "일 " + koWeekday + " " + period + " " + hour12 + "시 " + pad(minute) + "분";
const enDate = enMonth + " " + day + ", " + year;
setText("#coverDate", enDate.toUpperCase());
setText("#coverTime", enWeekday + " · " + hour12 + ":" + pad(minute) + (hour < 12 ? " AM" : " PM"));
// setText("#coverPhotoDate", pad(day) + "." + pad(month) + "." + String(year).slice(-2));
setText("#coverPhotoDate", String(year) + "." + pad(month) + "." + pad(day));
setText("#dateTitle", enDate);
setText("#eventDateText", koDateTime);
setText("#calMonth", enMonth.toUpperCase());
setText("#calYear", year);
// [수정] 마지막 영역 날짜 뒤의 표시 문구.
setText("#footerDate", pad(day) + " " + enMonth.toUpperCase() + " " + year + " · OUR WEDDING");

// 달력 자동 생성: 날짜, 요일, 강조 표시는 이 함수에서 계산.
// 달력의 모양은 CSS .calendar 및 .wedding-day에서 수정하는 것이 안전합니다.
function buildCalendar() {
  const tbody = $("#calendarBody");
  tbody.replaceChildren();
  const firstDay = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const lastDate = new Date(Date.UTC(year, month, 0)).getUTCDate();
  $("#calendar").setAttribute("aria-label", year + "년 " + month + "월 달력, " + day + "일 결혼식");
  for (let week = 0; week < Math.ceil((firstDay + lastDate) / 7); week++) {
    const row = document.createElement("tr");
    for (let weekday = 0; weekday < 7; weekday++) {
      const cell = document.createElement("td");
      const number = week * 7 + weekday - firstDay + 1;
      if (number > 0 && number <= lastDate) {
        if (number === day) {
          const marker = document.createElement("span");
          marker.className = "wedding-day";
          marker.textContent = number;
          marker.setAttribute("aria-label", number + "일 결혼식");
          cell.append(marker);
        } else cell.textContent = number;
      }
      row.append(cell);
    }
    tbody.append(row);
  }
}
buildCalendar();
function updateCountdown() {
  // 한국 표준시 기준으로 자정에 D-day가 변경됩니다.
  const kst = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(new Date());
  const parts = Object.fromEntries(kst.map(p => [p.type, p.value]));
  const today = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
  const diff = Math.round((eventDateUTC - today) / 86400000);
  // [수정] D-day 전후에 표시되는 문구 (D-, D-DAY, D+ 및 영문/한글).
  setText("#days", diff > 0 ? "D-" + diff : diff === 0 ? "D-DAY" : "D+" + Math.abs(diff));
  setText("#countLabel", diff > 0 ? "DAYS TO GO" : diff === 0 ? "TODAY IS THE DAY" : "DAYS TOGETHER");
  setText("#countText", diff >= 0 ? "우리의 결혼식까지" : "우리의 결혼식 이후");
}
updateCountdown();
setInterval(updateCountdown, UI.countdownUpdate);

// 3. 실제 지도 및 길찾기 링크

// [수정] 지도에서 검색할 예식장 이름
const query = "파티웨딩유";
const encodedQuery = encodeURIComponent(query);

// 예식장 기본 정보
setText("#venueName", W.event.venue);
setText("#venueAddress", W.event.address);
setText("#venuePhone", W.event.phone);

$("#venuePhone").href = "tel:" + W.event.phone.replace(/[^0-9+]/g, "");
$("#venuePhone").hidden = !W.event.phone;

setText("#venueRoom", W.event.room || "");
$("#venueRoom").hidden = !W.event.room;

// 청첩장 내부 구글 지도
$("#venueMap").title = W.event.venue + " 지도";
$("#venueMap").src =
  "https://maps.google.com/maps?hl=ko&q=" +
  encodedQuery + "&z=" + UI.mapZoom + "&output=embed";

// 구글 지도 검색
$("#googleMap").href =
  "https://www.google.com/maps/search/?api=1&query=" + encodedQuery;

// 네이버 지도 검색
$("#naverMap").href =
  "https://map.naver.com/p/search/" + encodedQuery;

// 카카오맵 검색
$("#kakaoMap").href =
  "https://map.kakao.com/link/search/" + encodedQuery;

// 예식장 공식 교통 안내
$("#officialDirections").href = W.event.directionsUrl;

// [수정] 셔틀버스 정보는 config.js의 shuttle 객체에서 수정하면 자동 반영됩니다.
// 아래의 "간격 운행", 물결표 등은 화면에 붙는 문구입니다.
if (W.shuttle) {
  setText("#shuttleHours", W.shuttle.start + " ~ " + W.shuttle.end);
  setText("#shuttleInterval", W.shuttle.interval + " 간격 운행");
  setText("#shuttlePickup", W.shuttle.pickup);
  setText("#shuttlePickupDetail", W.shuttle.pickupDetail);
  setText("#shuttleNote", W.shuttle.note);
}

// 4. 공통 안내 메시지 및 복사 기능
const toast = $("#toast");
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), UI.toastDuration);
}
// 공통 복사 기능입니다. [수정] 안내 문구는 copyText를 호출하는 부분에서 변경하세요.
// 클립보드 권한이나 미지원 환경을 위한 대체 복사 방법은 유지하는 것이 안전합니다.
async function copyText(value, successMessage) {
  if (!value) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      notify(successMessage);
      return;
    }
  } catch (_) { /* 구형/권한 제한 브라우저에서 아래 대체 방법을 사용합니다. */ }
  const active = document.activeElement;
  const input = document.createElement("textarea");
  input.value = value;
  input.setAttribute("readonly", "");
  input.style.position = "fixed";
  input.style.opacity = "0";
  input.style.pointerEvents = "none";
  document.body.append(input);
  input.select();
  input.setSelectionRange(0, value.length);
  let copied = false;
  try { copied = document.execCommand("copy"); } catch (_) {}
  input.remove();
  active?.focus();
  if (copied) notify(successMessage);
  // [수정] 자동 복사가 되지 않을 때 보여주는 수동 복사 문구.
  else window.prompt("복사할 내용을 선택해 주세요.", value);
}
// [수정] 주소 복사 성공 시 안내 메시지.
$("#copyAddress").addEventListener("click", () => copyText(W.event.address, "주소를 복사했어요."));

// 5. 캘린더에 저장: 날짜 및 실제 예식장은 config.js 설정값 사용
const icsEscape = value => String(value).replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
const icsTimestamp = date => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
$("#calendarSave").addEventListener("click", () => {
  // [수정] 캘린더 이벤트 제목 및 장소 표시 형식. 날짜는 config.js에서 자동 연동.
  const calendar = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//KO",
    "BEGIN:VEVENT", "UID:wedding-" + W.event.date + "@invitation",
    "DTSTAMP:" + icsTimestamp(new Date()),
    "DTSTART:" + icsTimestamp(weddingInstant),
    "SUMMARY:" + icsEscape(W.groom.ko + " & " + W.bride.ko + " 결혼식"),
    "LOCATION:" + icsEscape(W.event.venue + " " + W.event.address + " " + W.event.room),
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n") + "\r\n";
  const url = URL.createObjectURL(new Blob([calendar], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  // [수정] 저장할 캘린더 파일 이름. 확장자 .ics는 유지.
  link.href = url; link.download = "wedding.ics";
  document.body.append(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  // [수정] 저장 안내 문구.
  notify("캘린더 파일을 열어 일정을 저장해 주세요.");
});

// 6. 갤러리: 사진 수에 맞춘 자동 페이지 / 확대 팝업 / 스와이프
const galleryGrid = $("#galleryGrid");
const galleryPagination = $("#galleryPagination");
const galleryPageNumbers = $("#galleryPageNumbers");
const galleryPrev = $("#galleryPrev");
const galleryNext = $("#galleryNext");
const lightbox = $("#lightbox");
const availablePhotos = [];
let selected = 0, lastGalleryButton = null, galleryPage = 1;
// [기능] 실제 사진의 전체 순서를 유지하여 확대 보기에서 다른 페이지의 사진도 이동 가능.
const galleryEntries = (Array.isArray(W.gallery) ? W.gallery : []).map((photo, index) => ({
  photo,
  index,
  photoIndex: photo.src ? availablePhotos.push(photo) - 1 : -1,
}));
const photosPerPage = Math.max(1, Math.floor(Number(UI.galleryPerPage) || 9));
const galleryPageCount = Math.max(1, Math.ceil(galleryEntries.length / photosPerPage));

function renderGalleryPage(page, scrollToGallery = false) {
  galleryPage = Math.max(1, Math.min(galleryPageCount, page));
  galleryGrid.replaceChildren();
  const start = (galleryPage - 1) * photosPerPage;
  // [기능] 현재 페이지의 사진만 DOM에 추가하여 모든 사진을 한꺼번에 로드하지 않습니다.
  galleryEntries.slice(start, start + photosPerPage).forEach(({ photo, index, photoIndex }, pageIndex) => {
    const item = document.createElement(photo.src ? "button" : "div");
    item.className = photo.src ? "gallery-item" : "gallery-placeholder";
    // [수정] 스크롤 애니메이션 및 오른쪽 열 지연은 맨 위 GALLERY_AOS에서 변경.
    item.dataset.aos = GALLERY_AOS.effect;
    item.dataset.aosDelay = String((pageIndex % GALLERY_AOS.columns) * GALLERY_AOS.secondColumnDelay);

    if (!photo.src) {
      // [수정] 빈 사진 슬롯 기호와 안내 문구.
      item.innerHTML = '<span class="plus" aria-hidden="true">+</span><span class="placeholder-label">사진 추가</span>';
      item.setAttribute("aria-label", (index + 1) + "번째 갤러리 사진 추가 예정");
    } else {
      item.type = "button";
      item.setAttribute("aria-label", "웨딩 사진 " + (index + 1) + " 확대");
      const image = document.createElement("img");
      // [기능] 선택적 작은 썸네일(thumb)과 지연 로딩으로 이미지 용량 부담을 줄입니다.
      image.alt = photo.alt || "웨딩 사진";
      image.loading = "lazy";
      image.decoding = "async";
      image.draggable = false; // [기능] 마우스 드래그도 사진 저장 대신 스와이프로 인식
      if (photo.position) image.style.objectPosition = photo.position;
      image.src = photo.thumb || photo.src;
      if (photo.thumb) image.addEventListener("error", () => { image.src = photo.src; }, { once: true });
      item.append(image);
      item.addEventListener("click", () => {
        lastGalleryButton = item;
        showPhoto(photoIndex);
        lightbox.showModal();
        document.body.classList.add("lightbox-open");
      });
    }
    galleryGrid.append(item);
  });
  renderGalleryPagination();
  if (scrollToGallery) {
    // [기능] 페이지 이동 후 새 사진 목록의 첫 줄부터 볼 수 있게 이동합니다.
    galleryGrid.focus({ preventScroll: true });
    galleryGrid.scrollIntoView({ block: "start", behavior: "instant" });
  }
  // [기능] 새로 만들어진 썸네일과 변경된 전체 페이지 높이를 AOS에 반영합니다.
  if (document.documentElement.classList.contains("aos-ready") && window.AOS) {
    window.AOS.refreshHard();
  }
}
function renderGalleryPagination() {
  galleryPagination.hidden = galleryPageCount <= 1;
  galleryPrev.disabled = galleryPage === 1;
  galleryNext.disabled = galleryPage === galleryPageCount;
  galleryPageNumbers.replaceChildren();
  // [기능] 사진이 아주 많아도 페이지 번호 버튼은 정해진 개수만 표시합니다.
  // 이전/다음 버튼으로 모든 페이지에 이동할 수 있습니다.
  const count = Math.min(galleryPageCount, Math.max(1, Math.floor(Number(UI.galleryPageButtons) || 5)));
  const first = Math.max(1, Math.min(galleryPage - Math.floor(count / 2), galleryPageCount - count + 1));
  for (let page = first; page < first + count; page++) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = String(page);
    button.setAttribute("aria-label", "갤러리 " + page + " 페이지");
    if (page === galleryPage) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      if (page !== galleryPage) renderGalleryPage(page, true);
    });
    galleryPageNumbers.append(button);
  }
  // [수정] 현재 페이지 / 전체 페이지 안내 형식.
  // [기능] 페이지 안내 요소가 삭제되어도 갤러리 및 이후 기능이 중단되지 않습니다.
  setText("#galleryPageStatus", galleryPage + " / " + galleryPageCount + " 페이지");
}
galleryPrev.addEventListener("click", () => renderGalleryPage(galleryPage - 1, true));
galleryNext.addEventListener("click", () => renderGalleryPage(galleryPage + 1, true));
renderGalleryPage(1);

function showPhoto(index) {
  if (!availablePhotos.length) return;
  selected = (index + availablePhotos.length) % availablePhotos.length;
  $("#fullPhoto").src = availablePhotos[selected].src;
  $("#fullPhoto").draggable = false;
  $("#fullPhoto").alt = availablePhotos[selected].alt || "웨딩 사진";
  // [수정] 확대 보기 사진 번호 표시 형식.
  setText("#photoIndex", (selected + 1) + " / " + availablePhotos.length);
  $("#prevPhoto").hidden = availablePhotos.length < 2;
  $("#nextPhoto").hidden = availablePhotos.length < 2;
}
$("#closePhoto").addEventListener("click", () => lightbox.close());
$("#prevPhoto").addEventListener("click", () => showPhoto(selected - 1));
$("#nextPhoto").addEventListener("click", () => showPhoto(selected + 1));
lightbox.addEventListener("close", () => {
  document.body.classList.remove("lightbox-open");
  lastGalleryButton?.focus();
});
lightbox.addEventListener("keydown", event => {
  if (event.key === "ArrowLeft") showPhoto(selected - 1);
  if (event.key === "ArrowRight") showPhoto(selected + 1);
});
// [기능] 모바일 터치 및 PC 마우스 드래그로 좌우 스와이프.
// 세로 이동은 일반 스크롤로 유지하고, 스와이프 후 발생할 수 있는 탭/클릭은 막습니다.
function attachSwipe(target, onSwipe) {
  let start = null;
  let suppressClickUntil = 0;
  target.addEventListener("pointerdown", event => {
    // [기능] 두 손가락 동작을 사진 넘기기로 잘못 처리하지 않습니다.
    if (!event.isPrimary) { start = null; return; }
    if (event.button !== 0) return;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY };
  });
  target.addEventListener("pointercancel", () => { start = null; });
  target.addEventListener("pointerup", event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < UI.swipeThreshold || Math.abs(dx) <= Math.abs(dy) * 1.3) return;
    suppressClickUntil = Date.now() + 350;
    onSwipe(dx < 0 ? 1 : -1);
  });
  target.addEventListener("click", event => {
    if (event.detail !== 0 && Date.now() < suppressClickUntil) {
      event.preventDefault(); event.stopImmediatePropagation();
    }
  }, true);
  target.addEventListener("dragstart", event => event.preventDefault());
}
// [기능] 썸네일 좌우 밀기: 9장 단위 페이지 이동 / 확대 사진 좌우 밀기: 전체 사진 이동
attachSwipe(galleryGrid, direction => {
  const nextPage = galleryPage + direction;
  if (nextPage >= 1 && nextPage <= galleryPageCount) renderGalleryPage(nextPage, false);
});
attachSwipe($("#fullPhoto"), direction => {
  if (availablePhotos.length > 1) showPhoto(selected + direction);
});

// [기능] 갤러리 안의 두 손가락 확대 및 트랙패드 핀치 줌을 제한합니다.
// CSS touch-action과 함께 사용하며, 갤러리 밖의 일반 확대는 허용합니다.
// 웹 브라우저 메뉴 확대·화면 캡처·원본 이미지 저장까지 완전히 막을 수는 없습니다.
function restrictGalleryZoom(surface) {
  const preventPinch = event => {
    if (event.touches.length > 1 && event.cancelable) event.preventDefault();
  };
  surface.addEventListener("touchstart", preventPinch, { passive: false });
  surface.addEventListener("touchmove", preventPinch, { passive: false });
  surface.addEventListener("wheel", event => {
    if (event.ctrlKey && event.cancelable) event.preventDefault();
  }, { passive: false });
  surface.addEventListener("dblclick", event => {
    if (event.cancelable) event.preventDefault();
  });
}
restrictGalleryZoom(galleryGrid);
restrictGalleryZoom(lightbox);
// [기능] iOS Safari의 별도 확대 제스처 이벤트 대응.
// 이벤트가 갤러리에서 시작되었거나 확대 팝업이 열린 경우에만 차단합니다.
let galleryPinchActive = false;
document.addEventListener("gesturestart", event => {
  galleryPinchActive = lightbox.open || galleryGrid.contains(event.target);
  if (galleryPinchActive && event.cancelable) event.preventDefault();
}, { passive: false });
document.addEventListener("gesturechange", event => {
  if ((galleryPinchActive || lightbox.open) && event.cancelable) event.preventDefault();
}, { passive: false });
document.addEventListener("gestureend", event => {
  if (galleryPinchActive && event.cancelable) event.preventDefault();
  galleryPinchActive = false;
}, { passive: false });

// 7. 신랑/신부 계좌 정보 및 복사 버튼
// 계좌 배열은 config.js에서 편집. [수정] 아래에서 복사 버튼과 계좌 없는 경우 문구 변경 가능.
function renderAccounts(container, accounts) {
  container.replaceChildren();
  (accounts || []).forEach(account => {
    const row = document.createElement("div");
    row.className = "account-row";
    const info = document.createElement("div");
    info.className = "account-info";
    const label = document.createElement("strong");
    // [수정] 관계와 이름 사이 구분 기호.
    label.textContent = [account.relation, account.name].filter(Boolean).join(" · ");
    const number = document.createElement("span");
    const actualNumber = (account.number || "").trim();
    // [수정] 계좌은행/번호 표시 형식과 미입력 문구.
    number.textContent = actualNumber ? [account.bank, actualNumber].filter(Boolean).join("  ") : "계좌번호 입력 예정";
    info.append(label, number);
    const button = document.createElement("button");
    // [수정] 복사 버튼 텍스트 및 아래 복사 성공 안내.
    button.type = "button"; button.className = "copy-account"; button.textContent = "복사";
    button.disabled = !actualNumber;
    button.setAttribute("aria-label", label.textContent + " 계좌번호 복사");
    // 계좌번호만 복사합니다. (은행명/예금주 제외)
    button.addEventListener("click", () => copyText(actualNumber, "계좌번호를 복사했어요."));
    row.append(info, button);
    container.append(row);
  });
  if (!container.children.length) {
    const info = document.createElement("p");
    info.className = "sub";
    info.textContent = "계좌 정보는 추후 안내 예정입니다.";
    container.append(info);
  }
}
renderAccounts($("#groomAccounts"), W.groom.accounts);
renderAccounts($("#brideAccounts"), W.bride.accounts);

// 8. 방명록: Firebase 모드에서는 별도 firebase-guestbook.js가 저장/조회합니다.
// [기능] 기존 localStorage 샘플 이벤트가 Firebase와 중복 실행되지 않도록 분리.
// [수정] 방명록 저장 방식을 변경하려면 config.js의 guestbook.mode를 변경하세요.
if (W.guestbook?.mode === "firebase") {
  // 연결 실패/로딩 중에도 폼이 브라우저에서 기본 제출되어 페이지를 새로고침하지 않게 합니다.
  $("#guestForm").addEventListener("submit", event => event.preventDefault());
} else if (!W.guestbook?.mode || W.guestbook.mode === "demo") {
  $("#guestSubmit").disabled = false;
  $("#guestPrivacy").textContent = "샘플 방명록: 이 기기에만 저장됩니다.";
  $("#guestSubmitStatus").hidden = true;
  const guestKey = "seokhyun-jieun-wedding-guestbook-demo-v1";
  let guests = [];
  try {
    const saved = JSON.parse(localStorage.getItem(guestKey) || "[]");
    if (Array.isArray(saved)) guests = saved.filter(g => typeof g.name === "string" && typeof g.note === "string");
  } catch (_) {}
  function persist() {
    try { localStorage.setItem(guestKey, JSON.stringify(guests)); return true; }
    catch (_) { return false; }
  }
  function renderGuests() {
    const list = $("#guestEntries");
    list.replaceChildren();
    guests.forEach((guest, index) => {
      const article = document.createElement("article"); article.className = "entry";
      const header = document.createElement("div"); header.className = "entry-header";
      const name = document.createElement("strong"); name.textContent = guest.name;
      // [수정] 방명록 삭제 버튼과 삭제 확인 문구.
      const button = document.createElement("button"); button.type = "button"; button.textContent = "삭제";
      button.addEventListener("click", () => {
        if (confirm("이 기기에 저장된 메시지를 삭제할까요?")) { guests.splice(index, 1); persist(); renderGuests(); }
      });
      header.append(name, button);
      const message = document.createElement("p"); message.textContent = guest.note;
      article.append(header, message); list.append(article);
    });
  }
  renderGuests();
  $("#guestForm").addEventListener("submit", event => {
    event.preventDefault();
    const name = $("#guestName").value.trim(), note = $("#guestNote").value.trim();
    // [수정] 필수 입력 안내 및 기록 저장 결과 문구.
    if (!name || !note) { notify("이름과 메시지를 입력해 주세요."); return; }
    guests.unshift({ name, note });
    const saved = persist();
    renderGuests(); event.currentTarget.reset();
    notify(saved ? "이 기기에 메시지를 저장했어요." : "메시지를 표시했지만 이 기기에 저장할 수 없습니다.");
  });
}

// [기능] Google Forms 링크를 연결하면 기존 로컬 저장 양식을 자동으로 숨깁니다.
// 수집한 응답은 Forms/Google Sheets에서 확인하며 다른 하객에게 공개하지 않습니다.
function configureGuestbook() {
  const settings = W.guestbook || { mode: "demo" };
  if (settings.mode === "hidden") { $("#guestbook").hidden = true; return; }
  if (settings.mode !== "google-form") return;
  $("#guestForm").hidden = true;
  $("#guestEntries").hidden = true;
  $("#guestbookRemote").hidden = false;
  let url;
  try { url = new URL(settings.formUrl); } catch (_) { return; }
  const isFullForm = url.protocol === "https:" && url.hostname === "docs.google.com" &&
    /^\/forms\/d\/(?:e\/)?[^/]+\/viewform\/?$/.test(url.pathname);
  const isShortForm = url.protocol === "https:" && url.hostname === "forms.gle";
  if (!isFullForm && !isShortForm) {
    setText("#guestbookRemoteStatus", "방명록 링크를 다시 확인해 주세요.");
    return;
  }
  const link = $("#guestbookLink");
  link.href = url.href;
  link.hidden = false;
  setText("#guestbookRemoteStatus", "남겨주신 축하의 마음은 두 사람에게만 전달됩니다.");
  // [선택] 전체 응답자 링크일 때만 임베드. 링크 버튼은 항상 대체 수단으로 유지합니다.
  if (settings.embed && isFullForm) {
    url.searchParams.set("embedded", "true");
    const frame = $("#guestbookEmbed");
    frame.src = url.href;
    frame.hidden = false;
  }
}
configureGuestbook();

// [수정] 공유 제목/내용과 웹에 올리기 전 안내 및 공유 성공 문구.
$("#share").addEventListener("click", async () => {
  if (location.protocol === "file:") {
    notify("웹에 업로드한 후 청첩장 링크를 공유할 수 있어요.");
    return;
  }
  const url = location.href.split("#")[0];
  try {
    if (navigator.share) {
      await navigator.share({ title: W.groom.en + " & " + W.bride.en + "의 결혼식", text: koDateTime, url });
      return;
    }
  } catch (error) { if (error.name === "AbortError") return; }
  await copyText(url, "청첩장 링크를 복사했어요.");
});

// [수정] 청첩장 링크 복사 메시지.
$("#copyLink").addEventListener("click", () => {
  if (location.protocol === "file:") { notify("웹에 업로드한 후 주소를 복사할 수 있어요."); return; }
  copyText(location.href.split("#")[0], "청첩장 주소를 복사했어요.");
});

// 9. AOS 초기화: 동적 갤러리와 다른 콘텐츠 생성이 끝난 후 1회 실행.
// [수정] 전역 애니메이션 옵션은 맨 위 AOS_SETTINGS에서 변경할 수 있습니다.
// [기능] 외부 CDN 오류 또는 동작 감소 설정 시 모든 내용을 정상적으로 표시합니다.
function initializeAOS() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !window.AOS) return;
  try {
    window.AOS.init(AOS_SETTINGS);
    document.documentElement.classList.add("aos-ready");
    // [기능] 계좌 펼침/접힘으로 페이지 높이가 달라지면 AOS의 스크롤 기준을 갱신합니다.
    $$("details").forEach(details => details.addEventListener("toggle", () => window.AOS.refresh()));
  } catch (error) {
    console.warn("AOS 로드 실패: 애니메이션 없이 내용을 표시합니다.", error);
  }
}
initializeAOS();
