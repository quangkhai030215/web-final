/* 페이지: 플러스원(pages/trongkhoi3007-hue/index.html)   만든 사람: trongkhoi3007-hue
   맡은 기능: TMDB 영화 검색과 예매처 검색 링크 제공
   수업 밖 문법: 없음
   생성형 AI 사용 기록: 있음 / README.md의 생성형 AI 사용 내역에 기록 */

let searchResults = [];

async function searchMovies(event) {
  if (event) {
    event.preventDefault();
  }

  const result = document.getElementById("result");
  const input = document.getElementById("query");
  const query = input.value.trim();
  const count = document.getElementById("count");

  if (getKey("TMDB_KEY") === "") {
    setState(result, "error", "이 폴더의 keys.js에 TMDB_KEY가 없습니다");
    return;
  }
  if (query === "") {
    setState(result, "empty", "영화 제목을 입력해 주세요.");
    result.innerHTML = "";
    count.textContent = "검색 전";
    return;
  }

  setState(result, "loading", "영화를 검색하는 중입니다.");
  result.innerHTML = "";
  count.textContent = "검색 중";

  try {
    const data = await fetchJSON(tmdbUrl("search/movie", { query: query, include_adult: "false" }));
    searchResults = data.results || [];
    setState(result, "done", "");

    if (searchResults.length === 0) {
      setState(result, "empty", "'" + query + "'에 맞는 영화를 찾지 못했습니다.");
      count.textContent = "0편";
      return;
    }

    renderMovies();
  } catch (err) {
    setState(result, "error", "영화를 불러오지 못했습니다(" + err.message + ")");
    count.textContent = "오류";
  }
}

function renderMovies() {
  const result = document.getElementById("result");
  const sort = document.getElementById("sort").value;
  const count = document.getElementById("count");
  const list = searchResults.slice();

  if (sort === "rating") {
    list.sort(function (a, b) {
      return Number(b.vote_average || 0) - Number(a.vote_average || 0);
    });
  } else if (sort === "newest") {
    list.sort(function (a, b) {
      return String(b.release_date || "").localeCompare(String(a.release_date || ""));
    });
  }

  count.textContent = list.length + "편";
  let html = "";

  for (const movie of list) {
    let poster;
    if (movie.poster_path) {
      poster = `<img class="movie-poster" src="${posterUrl(movie.poster_path, "w342")}" alt="${escapeHTML(movie.title)} 포스터">`;
    } else {
      poster = `<div class="movie-poster poster-fallback" aria-label="포스터 없음">${escapeHTML((movie.title || "영화")[0])}</div>`;
    }

    const rating = Number(movie.vote_average || 0) > 0
      ? Number(movie.vote_average).toFixed(1)
      : "평점 없음";
    const year = movie.release_date ? movie.release_date.slice(0, 4) : "개봉일 미정";
    const overview = movie.overview ? movie.overview : "줄거리 정보가 없습니다.";

    html += `
      <article class="movie-card">
        ${poster}
        <div class="movie-info">
          <h2>${escapeHTML(movie.title || "제목 없음")}</h2>
          <p class="meta"><span>${escapeHTML(year)}</span><span>평점 ${escapeHTML(rating)}</span></p>
          <p class="overview">${escapeHTML(overview)}</p>
          <button class="booking-link" type="button" data-booking-title="${escapeHTML(movie.title || "제목 없음")}">예매</button>
        </div>
      </article>`;
  }

  result.innerHTML = html;
}

function updateBookingPrice() {
  const people = Number(document.getElementById("people").value);
  document.getElementById("bookingPrice").textContent = (people * 120000).toLocaleString("vi-VN") + "đ";
}

const result = document.getElementById("result");
const dialog = document.getElementById("bookingDialog");
const bookingTitle = document.getElementById("bookingTitle");
const paymentResult = document.getElementById("paymentResult");

result.addEventListener("click", function (event) {
  const button = event.target.closest("[data-booking-title]");
  if (!button) {
    return;
  }
  bookingTitle.textContent = button.dataset.bookingTitle + " 예매";
  paymentResult.textContent = "";
  updateBookingPrice();
  dialog.showModal();
});

document.getElementById("closeBooking").addEventListener("click", function () {
  dialog.close();
});

document.getElementById("people").addEventListener("change", updateBookingPrice);

document.getElementById("payButton").addEventListener("click", function () {
  const cinema = document.getElementById("cinema").value;
  const showtime = document.getElementById("showtime").value;
  const people = document.getElementById("people").value;
  paymentResult.textContent = "샘플 결제가 완료되었습니다. " + cinema + " / " + showtime + " / " + people + "명";
});

const form = document.getElementById("searchForm");
form.addEventListener("submit", searchMovies);
document.getElementById("sort").addEventListener("change", function () {
  if (searchResults.length > 0) {
    renderMovies();
  }
});

setState(document.getElementById("result"), "empty", "보고 싶은 영화 제목을 입력해 검색하세요.");
