/* 페이지: 플러스원(pages/quangkhai030215/index.html)
   만든 사람: quangkhai030215
   맡은 기능: 대전 날씨 조회 및 달리기 추천
   수업 밖 문법: async/await, fetch API
   생성형 AI 사용 기록: 사용하지 않음.
*/

// app.js : 대전 날씨와 달리기 추천

async function loadPlusOne() {
  const result = document.getElementById("result");
  const key = getKey("DATA_GO_KR_KEY");

  if (!key) {
    setState(result, "error", "keys.js에 DATA_GO_KR_KEY가 없습니다.");
    return;
  }

  setState(result, "loading", "대전 날씨를 불러오는 중입니다.");

  try {
    // 기상청 단기예보 발표 시간 계산
    const now = new Date();
    const baseDate = new Date(now);
    baseDate.setMinutes(baseDate.getMinutes() - 10);

    const hour = baseDate.getHours();
    const baseHours = [2, 5, 8, 11, 14, 17, 20, 23];

    let selectedHour = -1;

    for (let i = baseHours.length - 1; i >= 0; i--) {
      if (hour >= baseHours[i]) {
        selectedHour = baseHours[i];
        break;
      }
    }

    if (selectedHour === -1) {
      baseDate.setDate(baseDate.getDate() - 1);
      selectedHour = 23;
    }

    const pad = function (n) {
      return String(n).padStart(2, "0");
    };

    const baseDateText =
      baseDate.getFullYear() +
      pad(baseDate.getMonth() + 1) +
      pad(baseDate.getDate());

    const baseTime = pad(selectedHour) + "00";

    // 기상청 단기예보 API
    const params = new URLSearchParams({
      serviceKey: key,
      pageNo: "1",
      numOfRows: "1000",
      dataType: "JSON",
      base_date: baseDateText,
      base_time: baseTime,
      nx: "67",
      ny: "100"
    });

    const url =
      "https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?" +
      params.toString();

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("서버 연결에 실패했습니다.");
    }

    const data = await response.json();

    if (
      !data.response ||
      data.response.header.resultCode !== "00"
    ) {
      throw new Error(
        data.response?.header?.resultMsg ||
        "날씨 정보를 가져오지 못했습니다."
      );
    }

    const items = data.response.body.items.item;

    if (!items || items.length === 0) {
      throw new Error("날씨 예보 데이터가 없습니다.");
    }

    // 현재 시간 이후 가장 가까운 기온 예보 찾기
    const temperatureItems = items
      .filter(item => item.category === "TMP")
      .sort((a, b) => {
        const dateA = a.fcstDate + a.fcstTime;
        const dateB = b.fcstDate + b.fcstTime;
        return dateA.localeCompare(dateB);
      });

    const currentForecast = temperatureItems.find(item => {
      const forecastDate = new Date(
        Number(item.fcstDate.slice(0, 4)),
        Number(item.fcstDate.slice(4, 6)) - 1,
        Number(item.fcstDate.slice(6, 8)),
        Number(item.fcstTime.slice(0, 2)),
        Number(item.fcstTime.slice(2, 4))
      );

      return forecastDate >= now;
    }) || temperatureItems[0];

    const firstDate = currentForecast.fcstDate;
    const firstTime = currentForecast.fcstTime;

    // 같은 날짜와 시간의 예보값 가져오기
    const getValue = function (category) {
      const found = items.find(item =>
        item.category === category &&
        item.fcstDate === firstDate &&
        item.fcstTime === firstTime
      );

      return found ? found.fcstValue : "-";
    };

    const temperature = Number(getValue("TMP"));
    const rain = getValue("PTY");
    const sky = getValue("SKY");
    const rainAmount = getValue("PCP");

    if (!Number.isFinite(temperature)) {
      throw new Error("기온 정보를 확인할 수 없습니다.");
    }

    // 날씨 상태 판단
    let skyText = "맑음";

    if (rain === "1") {
      skyText = "비";
    } else if (rain === "2") {
      skyText = "비 또는 눈";
    } else if (rain === "3") {
      skyText = "눈";
    } else if (rain === "4") {
      skyText = "소나기";
    } else if (sky === "3") {
      skyText = "구름 많음";
    } else if (sky === "4") {
      skyText = "흐림";
    }

    const hasRain = rain !== "0" && rain !== "-";

    // 달리기 추천
    let recommendation = "";
    let reason = "";

    if (hasRain) {
      recommendation = "실내 운동을 추천합니다.";
      reason = "비나 눈이 예상되어 야외 달리기에 주의가 필요합니다.";
    } else if (temperature < 5) {
      recommendation = "따뜻하게 입고 짧게 달리세요.";
      reason = "기온이 낮아 체온 유지에 주의해야 합니다.";
    } else if (temperature <= 25) {
      recommendation = "오늘은 달리기 좋은 날이에요!";
      reason = "기온이 달리기에 비교적 적당합니다.";
    } else {
      recommendation = "무리하지 말고 실내 운동을 추천합니다.";
      reason = "기온이 높아 더위에 주의해야 합니다.";
    }

    const timeText =
      firstTime.slice(0, 2) + ":" + firstTime.slice(2);

    const dateText =
      firstDate.slice(0, 4) + "-" +
      firstDate.slice(4, 6) + "-" +
      firstDate.slice(6, 8);

    const rainText =
      rainAmount === "강수없음" || rainAmount === "-"
        ? "강수 없음"
        : rainAmount;

    // 결과 출력
    result.innerHTML = `
      <div class="weather-card">
        <p class="card-label">DAEJEON WEATHER</p>
        <h2>현재 예보 날씨</h2>
        <p class="forecast-time">${dateText} ${timeText} 예보</p>

        <div class="weather-main">
          <span class="weather-icon">🌤️</span>
          <span class="temperature">${temperature}℃</span>
        </div>

        <p class="weather-status">${escapeHTML(skyText)}</p>

        <div class="weather-info">
          <p>
            <span>기온</span>
            <strong>${temperature}℃</strong>
          </p>
          <p>
            <span>강수량</span>
            <strong>${escapeHTML(rainText)}</strong>
          </p>
        </div>
      </div>

      <div class="recommend-card">
        <p class="card-label">TODAY'S RUNNING</p>
        <h2>오늘의 달리기 추천</h2>
        <p class="recommendation">${escapeHTML(recommendation)}</p>
        <p class="reason">${escapeHTML(reason)}</p>
      </div>

      <p class="update-info">
        기상청 단기예보 데이터를 기준으로 안내합니다.
      </p>
    `;

    setState(result, "done", "");

  } catch (err) {
    setState(
      result,
      "error",
      "날씨 정보를 불러오지 못했습니다: " + err.message
    );
  }
}

loadPlusOne();
