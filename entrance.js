"use strict";
/* ================================================================
   첫 입장: 양쪽 문이 열리며 청첩장이 시작되는 독립 애니메이션.
   [수정] 재생 여부/시간/반복은 config.js의 entrance.
   [수정] 색상/프레임/움직임은 style.css의 .entrance 섹션.
   ================================================================ */
(() => {
  const W = window.WEDDING;
  const settings = W?.entrance;
  const entrance = document.getElementById("entrance");
  const main = document.querySelector(".invitation");
  if (!settings?.enabled || !entrance || !main || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sessionKey = "wedding-door-seokhyun-jieun-2027";
  try {
    if (settings.oncePerSession && sessionStorage.getItem(sessionKey)) return;
    if (settings.oncePerSession) sessionStorage.setItem(sessionKey, "1");
  } catch (_) { /* [기능] 저장소 사용 불가능한 환경에서도 재생 */ }
  // [수정] 애니메이션 시간 제한. 값이 잘못되어도 화면을 오래 가리지 않도록 합니다.
  const hold = Math.max(0, Math.min(1500, Number(settings.holdMs ?? 450) || 0));
  const duration = Math.max(150, Math.min(3500, Number(settings.durationMs) || 1450));
  document.getElementById("entranceGroom").textContent = W.groom?.en?.charAt(0) || "S";
  document.getElementById("entranceBride").textContent = W.bride?.en?.charAt(0) || "J";
  document.getElementById("entranceDate").textContent = (W.event?.date || "").replaceAll("-", ".");
  entrance.style.setProperty("--door-duration", duration + "ms");
  entrance.hidden = false;
  main.inert = true;
  document.body.classList.add("entrance-active");
  let finished = false, openTimer, closeTimer, safetyTimer;
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(openTimer); clearTimeout(closeTimer); clearTimeout(safetyTimer);
    entrance.hidden = true;
    main.inert = false;
    document.body.classList.remove("entrance-active");
    if (document.documentElement.classList.contains("aos-ready")) window.AOS?.refresh();
  }
  // [기능] 건너뛰기/ESC 및 안전 타이머로 언제든 본문 복귀 가능.
  document.getElementById("entranceSkip").addEventListener("click", finish);
  entrance.addEventListener("keydown", event => { if (event.key === "Escape") finish(); });
  safetyTimer = setTimeout(finish, hold + duration + 700);
  // 첫 프레임이 실제 표시된 후 열어서 새로고침에서도 전환을 보장합니다.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (finished) return;
    openTimer = setTimeout(() => {
      entrance.classList.add("is-opening");
      closeTimer = setTimeout(finish, duration + 80);
    }, hold);
  }));
})();
