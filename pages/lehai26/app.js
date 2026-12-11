// app.js : 한국관광공사 TourAPI(공공데이터포털)로 음식점을 검색하고 평점/리뷰를 남기는 페이지
// - setState, getKey, fetchJSON, escapeHTML 은 ../../common.js 에 있는 공용 함수를 사용
// - contentTypeId = 39 → 음식점
// - 목록: areaBasedList2(처음 화면) / searchKeyword2(검색), 상세: detailIntro2(메뉴·영업시간)
// - 평점/리뷰는 API에 없으므로 브라우저 localStorage에 저장

const BASE = "https://apis.data.go.kr/B551011/KorService2/";
const result = document.getElementById("result");

function buildUrl(operation, params) {
  const key = getKey("DATA_GO_KR_KEY");
  let url = BASE + operation + "?serviceKey=" + key +
    "&MobileOS=ETC&MobileApp=Web&_type=json&contentTypeId=39";
  for (const [name, value] of Object.entries(params)) {
    url += "&" + name + "=" + encodeURIComponent(value);
  }
  return url;
}


async function fetchItems(operation, params) {
  const data = await fetchJSON(buildUrl(operation, params));
  // console.log(data);  // 응답 구조 확인용
  const items = data?.response?.body?.items?.item ?? [];
  return Array.isArray(items) ? items : [items]; 
}

function mapItem(item) {
  const address = item.addr1 || "";
  return {
    id: String(item.contentid),
    name: item.title || "이름 없음",
    address,
    region: address.split(" ")[0] || "기타",
    tel: item.tel || "",
    image: item.firstimage || item.firstimage2 || "",
  };
}

// ===================== 상태 =====================
let restaurants = [];
let currentId = null;
let currentDetail = null;
let selectedStar = 0;
const detailCache = {};

// ===================== 리뷰 (localStorage) =====================
const STORAGE_KEY = "lehai26_reviews";
function loadReviews() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
  catch { return {}; }
}
let reviewsById = loadReviews();
function saveReviews() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(reviewsById)); } catch { /* 저장 불가 시 무시 */ }
}
const getReviews = (r) => reviewsById[r.id] || [];
function avgRating(r) {
  const list = getReviews(r);
  return list.length ? list.reduce((sum, v) => sum + v.rating, 0) / list.length : 0;
}

// ===================== 유틸 =====================
const $ = (id) => document.getElementById(id);
const stars = (n) => "★".repeat(Math.round(n)) + "☆".repeat(5 - Math.round(n));
// API 값 안의 <br> 등 태그 제거
const stripTags = (s) => String(s ?? "").replace(/<br\s*\/?>/gi, ", ").replace(/<[^>]*>/g, "").trim();
// 검색어 하이라이트 (escapeHTML 먼저 → XSS 방지)
function highlight(text, keyword) {
  const safe = escapeHTML(text);
  if (!keyword) return safe;
  const k = escapeHTML(keyword).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(new RegExp(k, "gi"), (m) => `<mark>${m}</mark>`);
}

// ===================== 목록 불러오기 =====================
async function loadPlusOne(keyword = "") {
  const key = getKey("DATA_GO_KR_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "불러오는 중입니다.");
  result.innerHTML = "";

  try {
    // 지역은 API에 areaCode로 보냄 → 40개 안에 없던 지역(예: 대전)도 검색됨
    const params = { numOfRows: 40, pageNo: 1, arrange: "Q" }; // Q: 이미지 있는 것 우선
    const areaCode = $("regionFilter").value;
    if (areaCode) params.areaCode = areaCode;

    const items = keyword
      ? await fetchItems("searchKeyword2", { ...params, keyword })
      : await fetchItems("areaBasedList2", params);
    restaurants = items.map(mapItem);
    render();
  } catch (err) {
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

// ===================== 4. 화면에 넣기 =====================
function getFiltered() {
  // 지역은 API에서 이미 걸러서 옴 → 여기서는 평점만 거름
  const minR = parseFloat($("ratingFilter").value);
  const list = restaurants.filter((r) => avgRating(r) >= minR);

  const sorters = {
    default: () => 0,
    rating: (a, b) => avgRating(b) - avgRating(a),
    reviews: (a, b) => getReviews(b).length - getReviews(a).length,
    name: (a, b) => a.name.localeCompare(b.name, "ko"),
  };
  return list.sort(sorters[$("sortSelect").value]);
}

function render() {
  const q = $("q").value.trim();
  const list = getFiltered();

  if (list.length === 0) {
    result.innerHTML = "";
    setState(result, "empty", "찾은 결과가 없습니다.");
    return;
  }
  setState(result, "done", q ? `"${q}" 검색 결과 ${list.length}곳` : `추천 음식점 ${list.length}곳`);

  result.innerHTML = `<div class="grid">${list.map((r) => {
    const count = getReviews(r).length;
    const avg = avgRating(r);
    const thumb = r.image
      ? `<img src="${escapeHTML(r.image)}" alt="${escapeHTML(r.name)}" loading="lazy">`
      : `<span>🍽️</span>`;
    return `
      <article class="card" data-id="${escapeHTML(r.id)}" tabindex="0">
        <div class="card-thumb">${thumb}</div>
        <div class="card-body">
          <h3>${highlight(r.name, q)}</h3>
          <p class="meta">${escapeHTML(r.address)}</p>
          <p class="rating">${count ? stars(avg) + " " + avg.toFixed(1) : "☆☆☆☆☆ -"}
            <small>(리뷰 ${count})</small></p>
        </div>
      </article>`;
  }).join("")}</div>`;
}

// 카드 클릭 / Enter → 상세 (이벤트 위임)
result.addEventListener("click", (e) => {
  const card = e.target.closest(".card");
  if (card) openModal(card.dataset.id);
});
result.addEventListener("keydown", (e) => {
  const card = e.target.closest(".card");
  if (card && e.key === "Enter") openModal(card.dataset.id);
});

// ===================== 상세 모달 =====================
async function getDetail(id) {
  if (!detailCache[id]) {
    const [item] = await fetchItems("detailIntro2", { contentId: id });
    detailCache[id] = item || {};
  }
  return detailCache[id];
}

async function openModal(id) {
  currentId = id;
  currentDetail = null;
  resetReviewForm();
  $("modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  renderModal();

  try {
    const detail = await getDetail(id);
    if (currentId === id) { currentDetail = detail; renderModal(); }
  } catch (err) {
    if (currentId === id) { currentDetail = { error: err.message }; renderModal(); }
  }
}

function closeModal() {
  $("modal").classList.add("hidden");
  document.body.style.overflow = "";
  currentId = null;
}

function renderModal() {
  const r = restaurants.find((x) => x.id === currentId);
  if (!r) return;
  const reviews = getReviews(r);
  const avg = avgRating(r);
  const d = currentDetail;

  let info;
  if (d === null) {
    info = `<p class="meta">상세 정보를 불러오는 중입니다.</p>`;
  } else if (d.error) {
    info = `<p class="meta">상세 정보를 불러오지 못했습니다(${escapeHTML(d.error)})</p>`;
  } else {
    const rows = [
      ["대표 메뉴", d.firstmenu],
      ["취급 메뉴", d.treatmenu],
      ["영업 시간", d.opentimefood],
      ["쉬는 날", d.restdatefood],
      ["문의", d.infocenterfood || r.tel],
    ].filter(([, v]) => stripTags(v));
    info = rows.length
      ? `<table class="info-table">${rows.map(([k, v]) =>
          `<tr><th>${k}</th><td>${escapeHTML(stripTags(v))}</td></tr>`).join("")}</table>`
      : `<p class="meta">등록된 상세 정보가 없습니다.</p>`;
  }

  const reviewHTML = reviews.length
    ? reviews.map((v) => `
        <div class="review">
          <div class="review-head"><strong>${escapeHTML(v.user)}</strong>
            <span class="stars">${stars(v.rating)}</span></div>
          <p>${escapeHTML(v.text)}</p>
          <span class="meta">${escapeHTML(v.date)}</span>
        </div>`).join("")
    : `<p class="meta">아직 리뷰가 없습니다. 첫 리뷰를 남겨 주세요!</p>`;

  $("modalBody").innerHTML = `
    ${r.image ? `<img class="modal-img" src="${escapeHTML(r.image)}" alt="${escapeHTML(r.name)}">` : ""}
    <h2>${escapeHTML(r.name)}</h2>
    <p class="meta">${escapeHTML(r.address)}</p>
    <p class="rating">${reviews.length ? stars(avg) + " " + avg.toFixed(1) : "☆☆☆☆☆ -"}
      <small>(리뷰 ${reviews.length}개)</small></p>
    <h3>가게 정보</h3>
    ${info}
    <h3>리뷰</h3>
    ${reviewHTML}`;
}

$("closeModal").addEventListener("click", closeModal);
$("modal").addEventListener("click", (e) => { if (e.target === $("modal")) closeModal(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && currentId) closeModal(); });

// ===================== 리뷰 작성 =====================
const starSpans = document.querySelectorAll("#starInput span");
const paintStars = (n) => starSpans.forEach((s) => s.classList.toggle("on", Number(s.dataset.v) <= n));
starSpans.forEach((s) => {
  s.addEventListener("mouseenter", () => paintStars(Number(s.dataset.v)));
  s.addEventListener("click", () => { selectedStar = Number(s.dataset.v); paintStars(selectedStar); });
});
$("starInput").addEventListener("mouseleave", () => paintStars(selectedStar));

function resetReviewForm() {
  $("reviewForm").reset();
  selectedStar = 0;
  paintStars(0);
  $("formMsg").textContent = "";
}

$("reviewForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const user = $("reviewName").value.trim();
  const text = $("reviewText").value.trim();
  if (!selectedStar) { $("formMsg").textContent = "별점을 선택해 주세요."; return; }
  if (!user || !text) { $("formMsg").textContent = "닉네임과 내용을 입력해 주세요."; return; }

  const review = { user, text, rating: selectedStar, date: new Date().toISOString().slice(0, 10) };
  reviewsById[currentId] = [review, ...(reviewsById[currentId] || [])];
  saveReviews();

  renderModal();
  render();
  resetReviewForm();
  $("formMsg").textContent = "리뷰가 등록되었습니다!";
});


$("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  loadPlusOne($("q").value.trim());
});

["국밥", "칼국수", "갈비", "비빔밥", "떡볶이", "냉면"].forEach((t) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "tag";
  b.textContent = "#" + t;
  b.addEventListener("click", () => { $("q").value = t; loadPlusOne(t); });
  $("popularTags").appendChild(b);
});

// 지역을 바꾸면 API를 다시 부름 (현재 검색어 유지)
$("regionFilter").addEventListener("change", () => loadPlusOne($("q").value.trim()));
$("sortSelect").addEventListener("change", render);
$("ratingFilter").addEventListener("input", () => {
  $("ratingValue").textContent = Number($("ratingFilter").value).toFixed(1);
  render();
});
$("resetBtn").addEventListener("click", () => {
  const regionChanged = $("regionFilter").value !== "";
  $("regionFilter").value = "";
  $("ratingFilter").value = 0;
  $("ratingValue").textContent = "0.0";
  $("sortSelect").value = "default";
  if (regionChanged) loadPlusOne($("q").value.trim());
  else render();
});

loadPlusOne();
