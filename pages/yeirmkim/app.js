async function loadTour(keyword = "") {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");
  if (key === "") {
    setState(result, "error", "이 폴더의 keys.js에 DATA_GO_KR_KEY가 없습니다");
    return;
  }
  setState(result, "loading", "관광지 정보를 불러오는 중입니다.");
  try {
    let url = "";
    if (keyword) {
      url = "https://apis.data.go.kr/B551011/KorService2/searchKeyword2?serviceKey=" + key +
        "&MobileOS=ETC&MobileApp=Web&_type=json&numOfRows=12&pageNo=1&keyword=" + encodeURIComponent(keyword);
    } else {
      url = "https://apis.data.go.kr/B551011/KorService2/areaBasedList2?serviceKey=" + key +
        "&MobileOS=ETC&MobileApp=Web&_type=json&numOfRows=12&pageNo=1&areaCode=3";
    }
    const data = await fetchJSON(url);
    const items = data?.response?.body?.items?.item || [];
    if (items.length === 0) {
      result.innerHTML = "";
      setState(result, "empty", "찾은 관광지 결과가 없습니다.");
      return;
    }
    setState(result, "done", "");
    let html = '<div class="tour-grid">';
    for (const item of items) {
      const title = escapeHTML(item.title || "이름 없음");
      const addr = escapeHTML(item.addr1 || "주소 정보 없음");
      const img = item.firstimage
        ? `<img class="tour-img" src="${escapeHTML(item.firstimage)}" alt="${title}">`
        : `<div class="tour-fallback">${escapeHTML((item.title || "?")[0])}</div>`;
      html += `
        <article class="tour-card">
          ${img}
          <div class="tour-info">
            <h2>${title}</h2>
            <p>${addr}</p>
          </div>
        </article>`;
    }
    html += "</div>";
    result.innerHTML = html;
  } catch (err) {
    result.innerHTML = "";
    setState(result, "error", "불러오지 못했습니다(" + err.message + ")");
  }
}

document.getElementById("q").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    loadTour(e.target.value.trim());
  }
});

loadTour();
