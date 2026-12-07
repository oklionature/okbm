# Supabase 다운로드 양(Egress) 줄이기

작성 2026-10-25. 다음 창에서 이 문서만 보고 바로 이어서 할 수 있게 적었다.

## 왜 하나
- Supabase 무료 한도: Egress 5GB, Cached Egress 5GB (결제 기간마다, 지금 기간 10/13~11/13).
- 지난 기간에 Cached Egress를 넘어 **유예 기간이 시작됐고 11/20에 끝난다.** 유예는 한 번뿐이라 이후에 또 넘으면 바로 제한된다(모든 요청 402 → 앱이 빈 화면).
- Cached Egress가 넘은 원인(10/16~21 Storage 사진)은 10/21 R2 이전으로 이미 해결됐다. 그 뒤로는 0이다.
- **남은 위험은 일반 Egress다.** 10/25 기준 1.90GB, 하루 평균 약 140MB라서 기간이 끝날 때 4.5GB 안팎으로 예상된다. 다음 기간부터는 5GB를 넘으면 바로 막힐 수 있다.

## 잰 숫자 (2026-10-25, curl gzip 전송 크기)
| 요청 | 크기 | 언제 |
|---|---|---|
| `spots` 목록(SPOTS_GUEST_SELECT, 431곳) | **100KB** (원본 370KB) | 지도 열 때마다 + 홈 첫 방문 |
| └ 그중 `view_brief`만 | **67KB** | |
| └ id·이름·지역 열 | 16KB | |
| └ 나머지 숫자·상태 열 | 약 7KB | |
| 포토맵 피드 목록(photo-map.js `fetchPublicFeeds`) | 22KB | 지도 들어오고 4초 뒤 미리 받기, 같은 방문 동안 sessionStorage 재사용 |
| 홈 피드 `limit=40` | 20KB | 홈 |
| 홈 피드 `likes_count` 순 `limit=30` | 12KB | 홈 |
| 홈 피드 `limit=10` | 5KB | 홈 |
| `lounge_guides` | 18KB | 홈 |
| `lounge_events` | 12KB | 홈 |
| `lounge_deals` | 3.5KB | 홈 |

- 홈 첫 방문 약 180KB, 다시 방문 약 80KB(박지 목록은 localStorage 캐시를 씀).
- **지도는 열 때마다 박지 목록 100KB를 새로 받는다.** 캐시를 안 쓴다. 가장 큰 원인으로 본다.
- `spots`에는 `updated_at` 열이 없다(`created_at`만 있음).

## 코드 위치
- 지도 목록 받기: `map-main.js` `loadSpotsMasterEngine()` (약 216줄) → 늘 `window.okbmFetchSpotRows()`를 부른다. 캐시 없음.
- 공용 목록 받기: `romantic-sync.js` `window.okbmFetchSpotRows` (약 3867줄). 회원은 `SPOTS_MAP_SELECT`(좌표 포함), 비회원은 `SPOTS_GUEST_SELECT` + `okbmFetchSpotPins`(get_spot_pins).
- 캐시를 쓰는 쪽: `romantic-sync.js` `window.fetchMasterSpotsFromSupabase` (약 3924줄). 메모리 5분 → localStorage(`okbm_master_spots`/`okbm_spots_cache`) → IndexedDB. **캐시가 있으면 새로 받지 않고 그대로 쓴다(새로 고침 규칙 없음).** 홈은 `index-main.js` `loadPortalSpotData()` (약 4445줄)에서 이걸 쓴다.
- 선택 열 정의: `romantic-sync.js` `SPOTS_MAP_SELECT`·`SPOTS_GUEST_SELECT` (약 3565줄).
- `view_brief`를 쓰는 곳:
  - 목록 정리: `romantic-sync.js` `stripSpotDetailFields`, `normalizeSpotMapRow` (desc·desc_summary로 복사)
  - 지도 검색: `map-main.js` 약 1895줄 `combinedDesc` (소개 글 속 단어로 찾기)
  - 홈 카드 설명: `index-main.js` 약 845·1922·2667·3750줄 (`desc_summary || desc`)
  - 정보창: `map-main.js` 약 650~665줄에서 박지 하나의 상세를 따로 받아 `desc_summary`를 덮는다 → 목록의 view_brief가 없어도 정보창은 괜찮다.

## 진행 상황 (2026-10-25)
- **1번 끝, 배포함** (`c5f525b`, H14 SQL 실행함). 서버에 `get_spots_version()`(바뀐 시각:박지 수)이 있고, `fetchMasterSpotsFromSupabase`가 판 번호를 먼저 물어 같으면 저장 목록을 쓴다. 지도도 이 함수를 쓴다. 판 번호는 localStorage `okbm_spots_ver`.
  - 같이 고친 것: 비회원 핀 rate 실패 때 목록 받기를 끊고, 실패 뒤 1분은 다시 받지 않고, 홈이 목록을 두 번 받던 것을 없앴다.
  - 아직 못 본 것: 실제 사이트에서 지도를 두 번 열 때 두 번째에 `spots` 요청이 없는지(작업 PC가 그날 비회원 핀 한도에 걸려 있었다).
- **2번 코드 준비됨, H15 SQL 실행 뒤 배포**. `SUPABASE_H15_SPOTS_VIEW_BRIEF_SHORT.sql`이 `view_brief_short`(앞 80자 + '…')를 만들고, 목록은 `view_brief:view_brief_short`로 받는다.
  - 홈에서 소개를 전부 보여 주는 세 곳(영상 창·동행 공고·장소 미리보기)은 `okbmSpotBriefAttr`/`okbmHydrateSpotBriefs`로 그 박지 하나의 `view_brief`만 따로 받는다.
  - 관리자가 목록 카드에서 '핀'으로 위치만 옮기면 상세 없이 저장돼 소개·들머리 주소·영상이 지워질 수 있었다. `commitAdminPinMove`가 먼저 상세를 받고, 못 받으면 저장하지 않는다.
  - 잰 크기(비회원 목록, gzip): 80KB → 54KB. 처음 적은 예상(35KB)보다 덜 준다. 더 줄이려면 80자를 줄이면 되지만 지도 목록 카드(세 줄)가 짧아진다.

## 2026-11-18 로그로 잰 하루 전송량 (Supabase 로그 탐색기 edge_logs 24시간 + curl gzip 크기)
- 하루 요청 101,474건, 에러 약 1%. 무한 반복 같은 고장은 없음. 하루 Egress 약 240MB 중 GET 상위 60가지가 약 133MB.
- 큰 것: 포토맵 피드 limit=3000(321회×78KB=25MB), 박지 목록(200회×76KB=15MB), 라운지 가이드(837회×18KB=15MB), 홈 피드 3종(약 35MB), 라운지 혜택·행사·소식·추천 영상(각 약 830회, 합 16MB).
- 잔요청: get_public_profile 하루 6,900회(피드 카드마다 따로 물음), OPTIONS 미리 묻기 1만 건 넘음.

## 3번 1단계 끝 (2026-11-18)
- `workers/public-cache`(romantic-public-cache.ggumfree.workers.dev)가 lounge_guides·lounge_deals·lounge_events·lounge_news·featured_videos GET을 비회원 열쇠로만 받아 5분 담아 둔다. 사용자 로그인 정보는 넘기지 않는다. workers.dev에서도 Cache API가 HIT으로 동작함을 확인.
- lounge.js `publicRows`: 관리자가 아니면 보관함에서 받고, 안 되면 Supabase로. 관리자 저장·숨김·삭제 뒤 `reloadAdminData`가 `/purge`를 불러 판을 바꾼다(Worker가 okbm_is_admin으로 확인). 추천 영상은 index-main.js가 보관함 먼저.
- 2단계(같은 날): 비회원 박지 목록(romantic-sync.js okbmFetchSpotRows, SPOTS_GUEST_SELECT일 때)과 포토맵 공개 피드(photo-map.js fetchPublicFeeds)도 보관함으로. 박지는 Worker가 get_spots_version을 열쇠에 넣어 박지를 고치면 바로 새 목록이 나간다(하루 보관). 피드는 is_published=eq.true 요청만 받고 5분 보관. 비회원 열쇠로는 좌표(campsite_lat)가 권한 오류라 섞일 수 없음을 확인.
- 11-19 홈 피드 3종 끝: index-main.js가 인기 30·이번 주 40·플로깅 10을 보관함에서 받고(이번 주 기준 시각은 정시로 내려 열쇠를 맞춤), Supabase에는 `select=id,likes_count&id=in.(...)` 한 번만 물어 좋아요 수를 지금 값으로 바꾸고 대답에 없는 글(지움·비공개)은 뺀다. Worker는 그대로(feeds is_published=eq.true 이미 허용). 홈에 남은 Supabase 피드 요청: 플로깅 칸 limit=30·최신 10·id 묶음(author_photo 포함 select).
- (11-18 메모) 다음: 홈 피드 3종(좋아요 수는 실시간 원칙 — 내용과 숫자를 나눠 받기), ~~get_public_profile 묶어 묻기~~ → 11-18 romantic-history.js resolveUserMasterPhoto가 남의 프로필 사진(없음도)을 localStorage okbm_avatar_memo_v1에 하루 기억, '사진 없음' 답은 다시 묻지 않게 고침(하루 7,685회: 페이지를 넘길 때마다 다시 묻고, 사진 없는 사람은 세 번 더 물었다), 내 users 행 덜 자주 받기(하루 3,600회).

## 2026-11-25 확인: 하루 전송량이 절반 아래로 줄었다
Supabase 조직 → Usage → Egress per day 막대 값(모든 종류 합, 약 98%가 PostgREST).
| 날짜 | 하루 양 | 비고 |
|---|---|---|
| 11/13~17 | 185·176·227·373·291MB (평균 약 250MB) | 줄이기 전 |
| 11/18 | 204MB | 1·2단계 배포한 날 |
| 11/19 | 153MB | 홈 피드 3종 배포한 날 |
| 11/20 | 144MB | |
| 11/21~24 | 114·110·116·118MB (평균 약 115MB) | 줄이기 뒤 |
- 그사이 MAU는 258(11/18) → 493(11/25)으로 계속 늘었으니 사람이 줄어서가 아니라 보관함 효과다. 약 54% 줄었다.
- 11/24까지 2.318GB. 남은 19일을 하루 115MB로 잡으면 주기 끝(12/13)에 약 4.5GB로 5GB 안쪽이지만 여유는 0.5GB뿐이다(하루 370MB 같은 날이 며칠 끼면 넘을 수 있음).
- 다음 후보(아직 안 함): 홈 플로깅 칸 limit=30·최신 10, 피드 id 묶음 요청, 내 users 행 조회(하루 3,600회).

## 할 일
### 1. 지도도 박지 목록 캐시를 쓰고, 바뀌었을 때만 새로 받기 (효과 가장 큼) — 끝
- `loadSpotsMasterEngine()`이 `fetchMasterSpotsFromSupabase()` 캐시를 함께 쓰게 한다. 비회원 대략 좌표 캐시를 회원 화면에 쓰지 않는 `okbmSpotListFitsViewer` 규칙은 지킨다.
- 새로 받을지 판단하는 작은 요청을 둔다. 예: `spots`에 `updated_at` 열 + 트리거를 더하고(SQL), `select=updated_at&order=updated_at.desc&limit=1`(수십 바이트)만 먼저 묻는다. 캐시 때와 다르면 전체를 다시 받는다. 지운 박지까지 잡으려면 개수(`count`)도 같이 비교한다.
- 홈 캐시도 같은 판단을 쓰게 해서, 지금처럼 "한 번 받으면 영영 안 바뀌는" 문제도 같이 고친다.
- 관리자가 박지를 고치거나 지우면 바로 반영되는지 확인한다(관리자 기기는 저장 뒤 캐시를 비우거나 강제로 새로 받기).
- 예상: 지도를 다시 열 때 100KB → 거의 0.

### 2. 목록에서 긴 소개 글 빼기 — 코드 준비됨(H15 실행 뒤 배포)
- 목록에는 짧은 소개만 넣는다. 방법은 둘 중 하나:
  - SQL로 `view_brief_short`(앞 60~80자) 생성 열을 만들고, `SPOTS_MAP_SELECT`·`SPOTS_GUEST_SELECT`에서 `view_brief` 대신 쓴다.
  - 또는 목록에서 빼고, 홈 카드처럼 꼭 필요한 곳만 따로 받는다.
- 지도 검색(`combinedDesc`)은 짧은 소개 + 이름으로만 찾게 된다. 사용자에게 이미 알렸다.
- 기존 캐시에 긴 글이 들어 있는 기기도 있으니 캐시 판정(`spotCacheHasFullEssay`)과 충돌하지 않는지 본다.
- 예상: 박지 목록 100KB → 약 35KB.
- SQL 파일은 기존 이름 규칙대로 `SUPABASE_H14_...sql`로 만들고, 사용자가 SQL Editor에서 실행한다(파일 링크를 바로 주고 옆 창에 띄운다).

### 3. (나중에) 공개 목록을 Cloudflare가 대신 나눠 주기
- 박지 공개 목록·라운지·홈 피드처럼 누구나 보는 GET 요청을 Cloudflare Worker가 Supabase에서 몇 분에 한 번만 받아 캐시하고 나눠 준다. `workers/`에 upload Worker가 이미 있다.
- 회원 전용 좌표(H9로 막혀 있음)는 캐시하면 안 된다. 회원은 공개 목록(캐시) + 좌표만 담은 작은 목록(Supabase)을 따로 받게 나눈다.
- 효과: 방문자가 늘어도 Supabase Egress는 거의 그대로다.

## 확인할 것
- 각 작업 뒤 브라우저 개발 도구 Network에서 `supabase.co/rest/v1/spots` 요청 횟수와 크기를 본다(지도를 두 번 열어 두 번째에 안 받는지).
- 비회원 확인 주의: 같은 IP로 여러 번 열면 `get_spot_pins`가 하루 한도(400, code `rate`)에 걸린다. 그러면 `okbmFetchSpotRows`가 목록 100KB를 받은 뒤 실패해서 다시 받기를 되풀이한다. 이것도 고칠 거리다(핀이 실패하면 목록 받기를 건너뛰거나, 받은 목록이라도 캐시하기).
- 며칠 뒤 Supabase 사용량 화면(조직 → Usage → Egress per day)에서 하루 양이 줄었는지 본다.

## 날짜
- 11/13: 새 결제 기간 시작. 다음 날쯤 Cached Egress가 0 근처로 돌아갔는지 본다.
- 11/20: 유예 끝. 앱 지도·피드가 정상으로 뜨는지 본다. 막혔으면 Pro로 올리면 바로 풀린다(한 달 25달러, 나중에 내릴 수 있음).

## 2026-11-27 로그 쌓인 양(Log Ingestion) 원인 (로그 탐색기, 11/26 19시~11/27 19시)
- 로그 약 8.4만 줄 중 edge_logs(API 출입구, 요청 한 번에 한 줄, 줄마다 약 2KB 머리 정보)가 7.9만 줄로 94%. 로그 양 = 사람 수가 아니라 요청 수.
- 같은 24시간 접속 IP 557개, 로그인 사용자 187명 → 한 사람이 하루 약 140번 요청.
- 요청 많은 순: feeds OPTIONS 6,531·GET 6,392·HEAD 2,156, users GET 3,262, rpc/okbm_log_home_metrics 2,934, rpc/okbm_unread_direct_count 2,277, rpc/okbm_my_points 2,101, lounge_posts GET 1,862·OPTIONS 1,315, rpc/get_spot_reviews 1,662, feed_reports 1,365, user_blocks 1,332, rpc/get_spots_version 1,318, realtime websocket 1,300, rpc/okbm_spot_bookmark_counts 1,236, ranking_stats 1,172, rpc/okbm_actor_rate_limit 1,098, proposals 1,047, rpc/get_public_profile 1,046, spot_corrections 1,046.
- 하루 Log Ingestion은 11/13~16 약 170MB → 11/21~27 약 85~120MB로 이미 줄어드는 중. 173%는 주기 누적이라 큰 것(하루 무료 몫은 약 33MB).

## 2026-12-07 하루 전송량이 다시 두 배(약 130 → 250~315MB)
- 조직 사용량 API(organizations/…/usage/daily) 날짜별 REST 전송량: 11/21~29 하루 113~187MB → 11/30 218, 12/1 311, 12/2~6 248~301MB. 요청 수는 오히려 줄었다(11/18 약 10만 → 12/6~7 약 6.8만). 이 기간 커밋에서 조회를 새로 더한 것은 못 찾았다. 무료 로그는 하루만 남아 11/28과 직접 비교할 수 없다.
- 무료 한도 넘음: 12/7 5.13GB/5GB, 유예는 이미 끝남. 대표님이 한 달만 Pro로 올리고, 다음 주기 숫자를 보고 Free로 내릴지 정하기로 함(12/7).
- 로그(24시간, user_agent 없음 = Worker)로 찾은 것: 보관함 Worker가 5분 TTL이라 키마다 하루 약 310번 Supabase에서 다시 받았다. 사진지도 3000개(gzip 98KB·원본 393KB) 185번, 홈 이번 주 40·인기 30·플로깅 10 각 약 310번, 라운지 가이드 313번 등. 새 피드는 하루 16개뿐이라 거의 같은 목록을 되풀이해 받은 셈.
- 고친 것(12/7, Worker 판 b9f7796f): I56 `get_feeds_version`(피드 글이 생기거나 지워지거나 보이는 칸이 바뀌면 오르는 판 번호, 좋아요·댓글 수·updated_at만 바뀌면 안 오름)을 만들고, Worker가 박지·피드 판 번호를 1분 담아 두고 열쇠에 넣는다. 피드는 최대 1시간, 박지는 하루, 라운지 5종은 하루(관리자 저장 때 /purge). 새 글은 1분 안에 보인다.
- 확인: 사진지도 3000 MISS → HIT, 보관함 527개 = 직접 527개 같은 목록. 트리거는 되돌리는 시험으로 좋아요만 바꾸면 그대로, 메모를 바꾸면 오름을 봤다.
- 다음 확인: 12/8~9 하루 막대가 얼마나 줄었는지. 남은 큰 후보(브라우저가 바로 묻는 것, 하루 횟수·gzip 크기): 플로깅 30 전체 칸 608회·8.8KB, 라운지 최신 20 676회·7KB, 피드 숫자 1000 264회·14.7KB, 피드 spot 5000 259회·9.5KB.
- 참고: Supabase가 압축 크기로 세는지 원본 크기로 세는지 확인 못 했다. 원본으로 세면 위 Worker 몫만 하루 100MB를 넘는다.
- 12/7 같은 날 고침(Worker 판 7f0c641a): 라운지 하루 보관 때문에 스킬(spot-news의 REST, lounge-guide-from-link의 SQL)로 넣은 글이 일반 사용자에게 최대 하루 늦게 보이던 문제. I57 `get_lounge_versions`(라운지 5표에 문장 단위 트리거, 표별 바뀐 시각)를 두고 Worker가 1분 담아 열쇠에 넣는다. 관리자 /purge도 그대로 받는다. 확인: SQL로 lounge_deals만 건드리고 65초 뒤 할인은 MISS→HIT, 안 건드린 가이드는 HIT.
