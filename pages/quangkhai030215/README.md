# 플러스원
- 한 줄 소개 : 대전의 날씨를 실시간으로 확인하고 기온과 강수량을 분석하여 오늘 야외 달리기를 해도 좋은지 추천하는 페이지
- 만든 사람 : quangkhai030215

## 쓰는 API

| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| 단기예보 조회 | 기상청 | `https://apis.data.go.kr/1360000/VilageFcstInfoService_2.0/getVilageFcst?serviceKey=KEY&pageNo=1&numOfRows=1000&dataType=JSON&base_date=20261209&base_time=2000&nx=67&ny=100` | `DATA_GO_KR_KEY` | 공공데이터포털(data.go.kr), 자동승인 |

## 가져가는 법(받는 사람이 할 일)

1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:

   `{ id: "quangkhai030215", name: "플러스원" },`

3. 배포 전 만드는 사람이 이 폴더의 keys.js에 기상청 API 일반 인증키를 넣습니다.
4. 공공데이터포털에서 `기상청_단기예보 조회서비스`를 검색하고 활용신청을 통해 API Key를 발급받을 수 있습니다.
5. 기존에 발급받은 기상청 단기예보 API 키가 있으면 재사용할 수 있습니다.

## 주요 기능

- 대전 지역의 단기예보 정보 조회
- 기온, 하늘 상태, 강수량 표시
- 비와 눈이 예상되는 경우 실내 운동 추천
- 기온에 따라 야외 달리기 추천
- 모바일 화면 지원

## 출처

- 날씨 정보: 기상청 단기예보 조회서비스
- API 발급처: [공공데이터포털](https://www.data.go.kr/)
- API 활용 안내: [기상청 단기예보 조회서비스](https://www.data.go.kr/)
