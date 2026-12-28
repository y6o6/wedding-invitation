/* ================================================================
   Firebase 공유 방명록
   [수정] Firebase 연결 정보와 한 번에 표시할 글 수: config.js
   [수정] 버튼/공개 안내: index.html, 방명록 모양: firebase-guestbook.css
   [주의] 저장 필드나 글자 수를 변경할 때는 Firestore 보안 규칙도 함께 변경.
   ================================================================ */
const settings = window.WEDDING?.guestbook;
const $guest = (selector) => document.querySelector(selector);

if (settings?.mode === "firebase") {
  // [기능] SDK 로딩과 연결 처리. 실패해도 청첩장의 다른 기능은 계속 작동합니다.
  connectGuestbook().catch(error => {
    console.error("Firebase 방명록 초기화 실패", error);
    $guest("#guestSubmitStatus").textContent = "방명록에 연결하지 못했습니다. 잠시 후 페이지를 새로고침해 주세요.";
    $guest("#guestSubmit").disabled = true;
  });
}

async function connectGuestbook() {
  const form = $guest("#guestForm");
  const nameInput = $guest("#guestName");
  const noteInput = $guest("#guestNote");
  const submit = $guest("#guestSubmit");
  const submitStatus = $guest("#guestSubmitStatus");
  const list = $guest("#guestEntries");
  const tools = $guest("#guestListTools");
  const listStatus = $guest("#guestListStatus");
  const refresh = $guest("#guestRefresh");
  const more = $guest("#guestMore");

  // [기능] Firebase 공식 웹 SDK를 불러옵니다. 3개의 버전은 동일하게 유지하세요.
  const [{ initializeApp }, { getAuth, signInAnonymously }, {
    getFirestore, collection, doc, query, orderBy, limit, startAfter,
    getDocsFromServer, getDocFromServer, setDoc, serverTimestamp
  }] = await Promise.all([
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js")
  ]);
  const app = initializeApp(settings.firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app);
  // [주의] 컬렉션 이름은 보안 규칙과 같아야 합니다.
  const entries = collection(db, "guestbook");
  const pageSize = Math.min(9, Math.max(1, Math.floor(Number(settings.pageSize) || 5)));
  let cursor = null;
  let loading = false;
  let writing = false;
  let hasMore = false;
  let listOkay = false;
  const shown = new Set();

  // [수정] 작성 날짜 표시 방식 (한국 시간 기준).
  const dateFormat = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit"
  });

  function status(element, message, isError = false) {
    element.textContent = message;
    element.classList.toggle("is-error", isError);
    element.hidden = !message;
  }

  function updateLayout() {
    // [기능] 메시지 추가에 따라 AOS의 다음 콘텐츠 위치 다시 계산.
    requestAnimationFrame(() => window.AOS?.refresh?.());
  }

  function renderEntry(snapshot) {
    if (shown.has(snapshot.id)) return;
    const data = snapshot.data();
    const article = document.createElement("article");
    article.className = "entry";
    const header = document.createElement("div");
    header.className = "entry-header";
    const name = document.createElement("strong");
    // [보안] 입력 내용은 HTML이 아닌 텍스트로 표시합니다.
    name.textContent = typeof data.name === "string" ? data.name : "";
    const date = document.createElement("time");
    date.className = "guest-entry-date";
    if (data.createdAt?.toDate) {
      const value = data.createdAt.toDate();
      date.dateTime = value.toISOString();
      date.textContent = dateFormat.format(value);
    }
    header.append(name, date);
    const note = document.createElement("p");
    note.textContent = typeof data.note === "string" ? data.note : "";
    article.append(header, note);
    list.append(article);
    shown.add(snapshot.id);
  }

  async function loadEntries(reset = false) {
    if (loading) return;
    loading = true;
    submit.disabled = true;
    refresh.disabled = true;
    more.disabled = true;
    list.setAttribute("aria-busy", "true");
    status(listStatus, "축하 메시지를 불러오는 중입니다.");
    try {
      // [기능] 최신 등록순 / 한 번에 필요한 글만 읽습니다.
      const constraints = [orderBy("createdAt", "desc")];
      if (!reset && cursor) constraints.push(startAfter(cursor));
      constraints.push(limit(pageSize + 1)); // 다음 페이지 존재 확인용 글 1개 포함
      const result = await getDocsFromServer(query(entries, ...constraints));
      if (reset) {
        list.replaceChildren();
        shown.clear();
        cursor = null;
      }
      const page = result.docs.slice(0, pageSize);
      page.forEach(renderEntry);
      if (page.length) cursor = page[page.length - 1];
      hasMore = result.docs.length > pageSize;
      const wasConnected = listOkay;
      listOkay = true;
      if (!wasConnected && !writing) status(submitStatus, "");
      // [수정] 작성된 글이 없을 때 보여줄 안내.
      status(listStatus, shown.size ? "" : "첫 번째 축하 메시지를 남겨주세요.");
    } catch (error) {
      console.error("방명록 조회 실패", error);
      status(listStatus, "메시지를 불러오지 못했습니다. 새로고침을 눌러 다시 시도해 주세요.", true);
    } finally {
      loading = false;
      list.removeAttribute("aria-busy");
      refresh.disabled = writing;
      more.disabled = writing;
      more.hidden = !hasMore;
      submit.disabled = writing || !listOkay;
      updateLayout();
    }
  }

  tools.hidden = false;
  refresh.addEventListener("click", () => loadEntries(true));
  more.addEventListener("click", () => loadEntries(false));

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (writing || loading || !listOkay) return;
    const name = nameInput.value.trim();
    const note = noteInput.value.trim();
    // [수정] 최대 글자 수는 index.html 및 Firestore 규칙에도 동일하게 반영.
    if (!name || !note || name.length > 30 || note.length > 300) {
      status(submitStatus, "이름(30자 이내)과 메시지(300자 이내)를 입력해 주세요.", true);
      return;
    }
    if (navigator.onLine === false) {
      status(submitStatus, "인터넷 연결을 확인한 뒤 다시 시도해 주세요.", true);
      return;
    }
    writing = true;
    submit.disabled = true;
    refresh.disabled = true;
    more.disabled = true;
    nameInput.readOnly = true;
    noteInput.readOnly = true;
    status(submitStatus, "축하 메시지를 저장하고 있습니다.");
    let entryRef;
    try {
      // [기능] 방문할 때가 아닌 실제 작성할 때만 로그인 없이 익명 인증합니다.
      await auth.authStateReady();
      const user = auth.currentUser || (await signInAnonymously(auth)).user;
      entryRef = doc(db, "guestbook", user.uid);
      // 동일한 익명 계정은 하나의 메시지만 작성할 수 있습니다.
      if ((await getDocFromServer(entryRef)).exists()) {
        status(submitStatus, "이미 축하 메시지를 남겨주셨어요. 감사합니다!");
        await loadEntries(true);
        return;
      }
      // [기능] 서버에서 기록한 작성 시간을 사용합니다. 규칙상 수정/삭제는 불가능합니다.
      await setDoc(entryRef, { name, note, createdAt: serverTimestamp() });
      form.reset();
      status(submitStatus, "소중한 축하 메시지가 등록되었습니다. 감사합니다!");
      await loadEntries(true);
    } catch (error) {
      console.error("방명록 등록 실패", error);
      // 여러 탭에서 동시에 등록한 경우에도 이미 저장된 글을 덮어쓰지 않습니다.
      let alreadyWritten = false;
      if (entryRef && error.code === "permission-denied") {
        try { alreadyWritten = (await getDocFromServer(entryRef)).exists(); } catch (_) {}
      }
      if (alreadyWritten) {
        status(submitStatus, "이미 축하 메시지를 남겨주셨어요. 감사합니다!");
        await loadEntries(true);
      } else {
        status(submitStatus, "메시지를 등록하지 못했습니다. 연결을 확인한 뒤 다시 시도해 주세요.", true);
      }
    } finally {
      writing = false;
      nameInput.readOnly = false;
      noteInput.readOnly = false;
      submit.disabled = !listOkay;
      refresh.disabled = false;
      more.disabled = false;
      updateLayout();
    }
  });

  // [기능] 페이지를 열면 먼저 공유 메시지를 불러옵니다. 조회 성공 후 작성 버튼을 활성화.
  await loadEntries(true);
  status(submitStatus, listOkay ? "" : "방명록 연결을 확인해 주세요. 목록 새로고침 후 작성할 수 있습니다.");
}
