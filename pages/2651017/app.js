/* 페이지: OST·테마곡(pages/2651017/index.html)   만든 사람: 2651017
   맡은 기능: iTunes Search API로 영화 OST·테마곡 검색, 커버·30초 미리듣기, 상태 안내 + 문화예술공연 플러스원
   수업 밖 문법: 없음
   생성형 AI 사용 기록: README.md의 생성형 AI 사용 내역 참고 */

// iTunes Search API 요청 주소 만들기
function itunesUrl(term) {
  const query = new URLSearchParams();
  query.set("term", term);
  query.set("media", "music");
  query.set("limit", "5");
  return "https://itunes.apple.com/search?" + query.toString();
}

// OST 목록 불러오기
async function loadOst(term, useDemoFallback) {
  const listEl = document.getElementById("ost-list");
  if (!listEl) return;

  const demoNotice = document.getElementById("sample-demo-note");
  if (demoNotice) {
    demoNotice.remove();
  }

  const keyword = String(term || "").trim();
  if (!keyword) {
    listEl.innerHTML = "";
    setState(listEl, "empty", "영화 제목이나 OST 키워드를 입력해 보세요.");
    return;
  }

  setState(listEl, "loading", `"${keyword}" OST를 불러오는 중입니다.`);
  try {
    const data = await fetchJSON(itunesUrl(keyword));
    const tracks = Array.isArray(data.results) ? data.results : [];
    if (useDemoFallback && tracks.length === 0) {
      const demoData = await fetchJSON(itunesUrl("interstellar ost"));
      const demoTracks = Array.isArray(demoData.results) ? demoData.results : [];
      if (demoTracks.length > 0) {
        setState(listEl, "done", "");
        renderOstList(demoTracks);
        showDemoNotice(listEl);
        return;
      }
    }
    setState(listEl, "done", "");
    renderOstList(tracks);
  } catch (err) {
    listEl.innerHTML = "";
    setState(listEl, "error", "OST를 불러오지 못했습니다(" + err.message + ")");
  }
}

function showDemoNotice(listEl) {
  const notice = document.createElement("p");
  notice.id = "sample-demo-note";
  notice.className = "sample-demo-note";
  notice.setAttribute("role", "status");
  notice.textContent = "샘플 영화는 가상 작품이라 실제 OST 대신 인터스텔라 데모 음악을 표시합니다.";
  listEl.before(notice);
}

// 트랙 목록 그리기
function renderOstList(tracks) {
  const listEl = document.getElementById("ost-list");
  if (!listEl) return;

  if (tracks.length === 0) {
    listEl.innerHTML = "";
    setState(listEl, "empty", "검색된 OST 트랙이 없습니다.");
    return;
  }

  let html = "";
  for (const t of tracks) {
    const title = escapeHTML(t.trackName || "제목 없음");
    const artist = escapeHTML(t.artistName || "아티스트 미상");
    const album = escapeHTML(t.collectionName || "앨범 정보 없음");
    const cover = t.artworkUrl100
      ? `<img class="ost-cover" src="${escapeHTML(t.artworkUrl100)}" alt="${title} 앨범 커버">`
      : `<div class="ost-cover ost-cover-empty">${escapeHTML((t.trackName || "?")[0])}</div>`;
    const preview = t.previewUrl
      ? `<audio controls preload="none" src="${escapeHTML(t.previewUrl)}"></audio>`
      : `<span class="no-preview">미리듣기 없음</span>`;

    html += `
      <li class="ost-item">
        ${cover}
        <div class="ost-info">
          <h2>${title}</h2>
          <p class="ost-meta">${artist} · ${album}</p>
          <div class="ost-audio">${preview}</div>
        </div>
      </li>`;
  }
  listEl.innerHTML = html;
}

// 보드에서 ?movie=영화제목 으로 넘어온 경우 자동 검색
function initOstPage() {
  const input = document.getElementById("ost-search-input");
  const btn = document.getElementById("ost-search-btn");

  if (input) {
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        loadOst(input.value);
      }
    });
  }

  if (btn && input) {
    btn.addEventListener("click", function () {
      loadOst(input.value);
    });
  }

  const movieParam = getParam("movie");
  if (movieParam) {
    const initialTerm = movieParam + " ost";
    if (input) {
      input.value = initialTerm;
    }
    loadOst(initialTerm, getParam("sample") === "1");
  } else {
    loadOst("interstellar ost");
  }
}

initOstPage();

// --- 플러스원: 문화체육관광부_문화예술공연(통합) ---

let plusOneRequestId = 0;

function buildPlusOneUrl(keyword) {
  const key = getKey("DATA_GO_KR_KEY");
  if (!key) {
    return "";
  }

  const baseUrl = "https://api.kcisa.kr/openapi/CNV_060/request";
  const params = new URLSearchParams();
  params.set("serviceKey", key);
  params.set("numOfRows", "12");
  params.set("pageNo", "1");
  params.set("type", "json");
  params.set("title", String(keyword || "").trim());

  return baseUrl + "?" + params.toString();
}

function extractPlusOneItems(data) {
  const itemGroups = [
    data && data.response && data.response.body && data.response.body.items,
    data && data.body && data.body.items,
    data && data.items,
  ];

  for (const group of itemGroups) {
    if (!group) continue;

    const raw = group.item !== undefined ? group.item : group;
    if (Array.isArray(raw)) {
      return raw;
    }
    if (
      raw &&
      typeof raw === "object" &&
      (raw.title || raw.TITLE || raw.eventSite || raw.place)
    ) {
      return [raw];
    }
  }

  return [];
}

function renderPlusOneList(listEl, items) {
  if (items.length === 0) {
    listEl.innerHTML = "";
    setState(listEl, "empty", "검색 결과가 없습니다. 다른 작품명이나 공연명으로 다시 검색해 보세요.");
    return;
  }

  let html = "";
  for (const item of items) {
    const title = escapeHTML(item.title || item.TITLE || "제목 정보 없음");
    const place = escapeHTML(item.eventSite || item.place || item.eventplace || "장소 정보 없음");
    const period = escapeHTML(item.period || item.startdate || "");
    const genre = escapeHTML(item.type || item.realmName || item.genre || "");
    const charge = escapeHTML(item.charge || "");
    const imgUrl = item.imageObject || item.imgUrl || item.firstimage || "";

    html +=
      '<article class="plusone-card">' +
      (imgUrl
        ? '<img src="' + escapeHTML(imgUrl) + '" alt="' + title + ' 포스터" loading="lazy">'
        : "") +
      (genre ? '<span class="plusone-genre">' + genre + "</span>" : "") +
      "<h3>" +
      title +
      "</h3>" +
      (period ? "<p>" + period + "</p>" : "") +
      "<p>" +
      place +
      "</p>" +
      (charge ? "<p>" + charge + "</p>" : "") +
      "</article>";
  }

  listEl.innerHTML = html;
}

function renderPlusOneExamples(listEl) {
  renderPlusOneList(listEl, [
    {
      title: "레 미제라블",
      type: "뮤지컬 작품 예시",
      eventSite: "예시 작품 · 실제 공연 일정 아님",
    },
    {
      title: "캣츠",
      type: "뮤지컬 작품 예시",
      eventSite: "예시 작품 · 실제 공연 일정 아님",
    },
    {
      title: "비발디 사계",
      type: "클래식 작품 예시",
      eventSite: "예시 작품 · 실제 공연 일정 아님",
    },
    {
      title: "모네 전시",
      type: "전시 검색 예시",
      eventSite: "예시 작품 · 실제 전시 일정 아님",
    },
  ]);
}

function renderPlusOneSource() {
  const sourceEl = document.getElementById("plusone-source");
  if (!sourceEl) return;

  sourceEl.textContent =
    "데이터 출처: 문화체육관광부 · 문화공공데이터광장 (문화예술공연(통합))";
}

// 2단계: 불러오기 (await fetchJSON, try와 catch)
async function loadPlusOne(keyword) {
  const listEl = document.getElementById("plusone-list");
  if (!listEl) return;

  const requestId = ++plusOneRequestId;
  const searchTerm = String(keyword || "").trim();
  renderPlusOneSource();

  if (searchTerm.length < 2) {
    listEl.innerHTML = "";
    setState(listEl, "empty", "공연·작품명을 2자 이상 입력하거나 예시를 선택해 주세요.");
    return;
  }

  const url = buildPlusOneUrl(searchTerm);
  if (!url) {
    listEl.innerHTML = "";
    setState(
      listEl,
      "error",
      "pages/2651017/keys.js에 DATA_GO_KR_KEY가 없습니다."
    );
    return;
  }

  setState(listEl, "loading", "문화예술공연 정보를 불러오는 중입니다.");
  listEl.innerHTML = "";

  try {
    const data = await fetchJSON(url);
    if (requestId !== plusOneRequestId) return;

    const items = extractPlusOneItems(data);
    setState(listEl, "done", "");
    renderPlusOneList(listEl, items);
  } catch (err) {
    if (requestId !== plusOneRequestId) return;

    listEl.innerHTML = "";
    
    setState(
      listEl,
      "error",
      "문화예술공연 정보를 불러오지 못했습니다(" + err.message + ")"
    );
  }
}

function initPlusOne() {
  const input = document.getElementById("plusone-search-input");
  const btn = document.getElementById("plusone-search-btn");

  if (!input || !btn) return;

  if (input) {
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        loadPlusOne(input.value);
      }
    });
  }

  btn.addEventListener("click", function () {
    loadPlusOne(input.value);
  });

  document.querySelectorAll(".plusone-example").forEach(function (example) {
    example.addEventListener("click", function () {
      const keyword = example.getAttribute("data-query") || "";
      input.value = keyword;
      loadPlusOne(keyword);
    });
  });

  setState(
    document.getElementById("plusone-list"),
    "empty",
    "공연·작품명을 입력하거나 아래 예시를 선택해 주세요."
  );
}

initPlusOne();