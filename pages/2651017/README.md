# 영화 OST·테마곡 및 문화예술공연 찾기 (`2651017`)

- **기능**: 영화 OST 검색과 미리듣기, 문화예술공연 검색 및 작품명 검색 예시
- **API**: iTunes Search API (`https://itunes.apple.com/search`), 문화공공데이터광장 문화예술공연(통합) API (`https://api.kcisa.kr/openapi/CNV_060/request`)
- **문화예술공연 요청**: `serviceKey`, `numOfRows`, `pageNo`, `type=json`, `title` 파라미터를 사용합니다. 검색어는 2자 이상 입력합니다.
- **예시 안내**: 레 미제라블, 캣츠, 비발디 사계, 모네는 검색어/작품 예시입니다. 실제 공연이나 전시 일정이 아닙니다. API 호출 제한(429)이 발생하면 일정 대신 이 예시 작품을 결과 영역에 표시합니다.
- **입력값 행방**: 영화 제목 키워드는 iTunes Search API의 `term`으로, 문화예술공연 검색어는 API의 `title`로 전송합니다. 검색어를 이 사이트에 저장하지 않습니다.
- **저장값**: 이 페이지 자체에서 `localStorage`에 별도로 저장하는 값은 없습니다.