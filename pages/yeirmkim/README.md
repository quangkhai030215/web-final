# 대전·국내 관광지
- 한 줄 소개 : 대전 지역 추천 관광지 및 키워드별 국내 관광지 검색 페이지
- 만든 사람 : yeirmkim

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| 한국관광공사 국문 관광정보 서비스 GW | 한국관광공사 | https://apis.data.go.kr/B551011/KorService2/areaBasedList2?serviceKey=KEY&MobileOS=ETC&MobileApp=Web&_type=json&numOfRows=12&pageNo=1&areaCode=3 | DATA_GO_KR_KEY | 공공데이터포털(자동승인, 즉시) |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다:<br>{ id: "yeirmkim", name: "대전·국내 관광지" },
3. 키는 이 폴더의 keys.js(만든 사람의 키)에 있어 따로 할 일이 없습니다.

## 출처
- 한국관광공사 국문 관광정보 서비스 (공공데이터포털, 이용허락범위 제한 없음)
