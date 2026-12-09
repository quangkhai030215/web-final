# 영화 예매처 찾기
- 한 줄 소개: 보고 싶은 영화를 TMDB에서 검색하고 샘플 극장·상영 시간·인원으로 예매 모달을 이용합니다.
- 만든 사람: trongkhoi3007-hue

## 쓰는 API
| API 이름 | 제공기관 | 대표 요청 주소(키 자리는 KEY) | 키 이름 | 발급처와 승인 시간 |
|---|---|---|---|---|
| The Movie Database Search | TMDB | https://api.themoviedb.org/3/search/movie?api_key=KEY&language=ko-KR&query=기생충 | TMDB_KEY | TMDB API 발급 키 / 승인 시간은 발급 계정에서 확인 |

## 가져가는 법(받는 사람이 할 일)
1. 이 PR의 Files changed를 확인하고 리뷰 코멘트를 남긴 뒤 Merge합니다.
2. 내 config.js의 PAGES에 한 줄을 더합니다.<br>{ id: "trongkhoi3007-hue", name: "영화 예매처 찾기" },
3. 키는 이 폴더의 keys.js에 있어 따로 할 일이 없습니다.

## 출처
- 영화 데이터와 포스터: The Movie Database(TMBD). 이 제품은 TMDB API를 사용하지만 TMDB가 승인하거나 인증한 것은 아닙니다.
- 이 페이지의 영화 검색과 정렬은 TMDB `search/movie` 응답을 사용하며, 예매 화면의 극장·시간·금액은 데모용 샘플입니다. 결제 정보는 실제로 전송되지 않습니다.

## 생성형 AI 사용 내역
- GitHub Copilot을 사용해 검색 페이지의 HTML, JavaScript, CSS 초안을 작성했습니다.
