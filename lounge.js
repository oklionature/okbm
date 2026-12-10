// =========================================================================
// 백패커 라운지 (index.html 홈 섹션 + 라운지 창) — 2026-09-29 P3
// 디자인: audit/mockups/lounge-minimal.js v4 (미니멀). DB: SUPABASE_F1_LOUNGE.sql
//
// · 홈(#okbmLoungeHomeBody): 메뉴 "이번 달 행사 · 장비 세일 소식 · 초보 가이드 · 자유게시판 · 박지 후기" + 탭마다 3줄(높이 고정).
//   행사·장비 세트는 그 자리에서 펼치고, 글 줄은 라운지 창에서 그 글을 펼친다.
// · 라운지 창(#loungeWindow): 같은 목록 조각으로 전부. 탭은 가로 스크롤 스냅. 닫기: 뒤로·Esc·기존 가장자리 밀기(index 6930).
// · 시트(#loungeSheet): 관리자 행사·가이드 등록/수정.
// · 인라인 핸들러 없음(data-a 위임) → csp-extract JS_FILES에 넣지 않는다.
// · src/href 보간은 escapeHtml(okbmSafeImageUrl|okbmSafeExternalUrl(...))만 (scripts/check-unsafe-url-interpolation.py).
// · P4에서 추가: 회원 쓰기(글·댓글·좋아요·후기)·신고·차단, P5: 달력·패킹.
// =========================================================================
(function () {
  'use strict';
  if (window.__okbmLoungeLoaded) return;
  window.__okbmLoungeLoaded = true;

  // ---------- 공용 헬퍼 (romantic-sync.js 것을 쓰고, 없을 때만 대체) ----------
  const escapeHtml = typeof window.escapeHtml === 'function' ? window.escapeHtml : function (t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  const okbmSafeImageUrl = typeof window.okbmSafeImageUrl === 'function' ? window.okbmSafeImageUrl : function () { return ''; };
  // 화면에 보여 줄 사진은 img.romanticroute.kr로(romantic-sync.js okbmFastImageUrl)
  const okbmFastImageUrl = function (u, width) { return typeof window.okbmFastImageUrl === 'function' ? window.okbmFastImageUrl(u, width) : okbmSafeImageUrl(u); };
  const okbmSafeExternalUrl = typeof window.okbmSafeExternalUrl === 'function' ? window.okbmSafeExternalUrl : function () { return '#'; };
  const esc = escapeHtml;
  const reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const tick = function () { if (typeof window.triggerHaptic === 'function') { try { window.triggerHaptic(8); } catch (e) {} } };
  const sb = function () { return window.supabaseClient || null; };
  const loggedIn = function () { return typeof window.isUserLoggedIn === 'function' && window.isUserLoggedIn(); };
  const myId = function () { try { return String((window.okbmGetCurrentUserId && window.okbmGetCurrentUserId()) || '').trim(); } catch (e) { return ''; } };
  const hidden = function (row) { return typeof window.isFeedHiddenByUgc === 'function' && window.isFeedHiddenByUgc({ id: row.id, user_id: row.user_id }); };
  const pad = function (n) { return String(n).padStart(2, '0'); };

  const ico = function (d, w) {
    w = w || 18;
    return '<svg viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  };
  const P = {
    back: '<path d="M15 18l-6-6 6-6"/>',
    chevR: '<path d="M9 18l6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>',
    chat: '<path d="M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.8A8.4 8.4 0 1 1 21 11.5z"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    img: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="M21 15l-5-5L5 21"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    pin: '<path d="M12 22s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pack: '<path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M12 2v5M8 2h8M8 15h8v4H8z"/>',
    tent: '<path d="M2 20h20M4 20l8-15 8 15M12 13l-3 7M12 13l3 7"/>',
    ask: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14"/><path d="M12 17.5h.01"/>',
    hill: '<path d="M3 20 9 9l4 6 2-3 6 8Z"/><circle cx="17" cy="6" r="2"/>',
    pack: '<path d="M8 6V5a4 4 0 0 1 8 0v1"/><rect x="5" y="6" width="14" height="15" rx="4"/><path d="M9 14h6M9 6v4h6V6"/>',
    bars: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };

  const TABS = ['이번 달 행사', '초보 가이드', '자유게시판', '박지 후기', '장비 세일 소식', '장비'];
  // 창에 보이는 순서. 번호는 그대로라 ?lounge=2(자유게시판) 같은 기존 링크가 안 밀린다.
  // 대표님 11-09: 자유게시판 · 장비 · 박지 후기 · 이번 달 행사 · 장비 세일 소식 · 초보 가이드
  const TAB_ORDER = [2, 5, 3, 0, 4, 1];
  const TAB_GEAR = 5;
  const TAB_DEAL = 4;
  function trackOf(tab) {
    const i = TAB_ORDER.indexOf(Number(tab));
    return i < 0 ? 0 : i;
  }
  function tabAt(track) {
    const i = Math.max(0, Math.min(TAB_ORDER.length - 1, Math.round(Number(track) || 0)));
    return TAB_ORDER[i];
  }
  // 사는이야기(life)는 글이 없어 투표(poll) 칸으로 바꿨다. 옛 life 글이 남아 있어도 이름은 보인다 (SUPABASE_H25)
  // 장비 글은 라운지 '장비' 탭으로 옮겼다(대표님 11-09). 자유게시판에는 장비 말머리가 없다
  const CATS = [['all', '전체'], ['backpacking', '백패킹이야기'], ['poll', '설문·투표'], ['suggestion', '건의']];
  const CAT_LABEL = { backpacking: '백패킹이야기', life: '사는이야기', gear: '장비', poll: '설문·투표', suggestion: '건의' };
  const GEAR_CAT = { shelter: '텐트', sleep: '침낭', pack: '배낭', food: '식량', kitchen: '조리', wear: '의류', electronics: '전자', camp: '캠프', other: '기타' };
  // 장비 말머리 (SUPABASE_I2): 질문·후기를 나눠 보고, 종류 줄로 거른다
  const GEAR_KIND = [['question', '질문'], ['review', '후기']];
  const GEAR_TABS = [['all', '전체'], ['shelter', '텐트'], ['sleep', '침낭·매트'], ['pack', '배낭'], ['kitchen', '조리'], ['wear', '의류'], ['electronics', '전자'], ['camp', '캠프'], ['food', '식량'], ['other', '기타']];
  const HOME_N = 3;
  const POST_PAGE = 20;
  const AV_COLORS = ['#7dd3fc', '#fda4af', '#86efac', '#fcd34d', '#c4b5fd', '#fdba74', '#a5b4fc', '#f9a8d4', '#99f6e4'];

  // 서버 데이터 (loadAll이 채움)
  const D = {
    status: 'idle', // idle | loading | ready | error
    events: [], pastEvents: null, guides: [], deals: [], posts: [], postsDone: false, top: [],
    recent: null, recentTier: '', recentDone: false, comments: {}, admin: false,
    fail: [false, false, false, false],
    liked: new Set(), likeChecked: new Set(), // 내가 좋아요 누른 글(본인 것만 보임)
    spotRev: null, // 박지 하나의 후기 {spot_id, tier, summary, reviews, mine, done, tipSum, tipRows}
    rank: null, // 박지 랭킹 전체(평점순·후기 많은 순 탭을 열 때 한 번 받는다, SUPABASE_H26). 홈은 D.top 10곳만
    tipsRecent: null, // 최근 팁(칩·한 줄) — 박지 후기 탭에서 별점 후기와 섞는다 (SUPABASE_G4)
    news: [], // 소식(야영 금지·업데이트·공지)·매거진 (SUPABASE_H28 lounge_news). 홈 라운지 맨 위 띠와 아래 매거진 줄
    poll: {}, // 투표 결과 {글id: {total, counts|null, mine, closed}} (SUPABASE_H25 okbm_poll_results)
    top3: {}, // TOP 3 설문 결과 {글id: {total, mine|null, leader|null, top|null, closed}} (SUPABASE_I6 okbm_top3_results)
  };
  // 화면 상태. tab = 홈 탭, wtab = 라운지 창 탭 (서로 따로 기억), revSpot = 후기 탭을 한 박지로 좁힘
  // revView: 박지 후기 창의 작은 탭 'recent'(최근 후기, 처음) | 'top'(평점순) | 'many'(후기 많은 순)
  // revBand: 평점순에서 고른 점수대 'all' | '45'(4.5 이상) | '4'(4점대) | '3'(3점대) | 'low'(3점 미만)
  // hub: 홈 라운지 알약 'board' | 'poll' | 'review' | 'guide'
  // bsort: 자유게시판 정렬 'hot'(추천순, 처음) | 'new'(최신순). 고른 것은 이 휴대폰에 기억 (I28)
  const S = { tab: 2, wtab: 2, cat: 'all', gkind: 'question', gcat: 'all', revSpot: null, revView: 'recent', revBand: 'all', hub: 'board',
    bsort: (function () { try { return localStorage.getItem('okbm_lounge_bsort') === 'new' ? 'new' : 'hot'; } catch (e) { return 'hot'; } })(),
    gt: { kind: 'cmp', cat: 'all', q: '', sort: 'count', open: '',
      ccat: 'shelter', flt: '', csort: 'light', cmpN: 40 } }; // 비교 칸(cmp): ccat 종류 · flt 둘째 줄 거르기 · csort 정렬 · cmpN 그린 줄 수 (TASK_GEAR_COMPARE)
  let timeSig = ''; // 신청·오픈 상태 요약 (renderAll·timeTick)

  // ---------- 날짜 ----------
  const WD = ['일', '월', '화', '수', '목', '금', '토'];
  function todayKey() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseD(s) { const m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function evView(e) {
    const s = parseD(e.start_date) || new Date();
    const en = parseD(e.end_date) || s;
    const today = parseD(todayKey());
    const dd = Math.round((s - today) / 86400000);
    const nights = Math.max(0, Math.round((en - s) / 86400000));
    const past = en < today;
    // 이미 시작해 아직 안 끝난 여러 날 행사: 시작일 대신 종료일 기준으로 보여 준다
    const ongoing = !past && dd < 0;
    const endDd = Math.round((en - today) / 86400000);
    const sinceStart = -dd;
    const totalDays = nights + 1;
    let ddText = 'D-' + dd;
    if (past) ddText = '지남';
    else if (ongoing) ddText = endDd === 0 ? '오늘 종료' : '종료 D-' + endDd;
    else if (dd === 0) ddText = '오늘';
    return {
      d: ongoing ? '~' + en.getDate() : s.getDate(),
      mon: ongoing ? (en.getMonth() + 1) + '월' : (s.getMonth() + 1) + '월',
      wd: ongoing ? '까지' : WD[s.getDay()],
      days: nights === 0 ? '당일' : (nights === 1 ? '1박 2일' : (s.getMonth() + 1) + '.' + s.getDate() + ' – ' + (en.getMonth() + 1) + '.' + en.getDate()),
      dateText: pad(s.getMonth() + 1) + '.' + pad(s.getDate()) + (nights > 0 ? ' – ' + pad(en.getMonth() + 1) + '.' + pad(en.getDate()) : ''),
      ddText: ddText,
      // 상태 꼬리표: 시작 7일 이내 NEW, 끝나기 7일 전부터 곧 마감, 30일 이상 장기
      isNew: !past && dd <= 0 && sinceStart < 7 && nights > 0,
      endingSoon: ongoing && endDd <= 7,
      isLong: !past && totalDays >= 30,
      weekday: WD[s.getDay()],
      start: s, end: en, past: past
    };
  }
  // ---------- 신청·오픈 일시 (SUPABASE_H18) ----------
  // 행사는 신청 시작 7일 전부터 마감까지 맨 위로 올리고, 할인은 시작 7일 전부터 '곧 오픈'으로 올린다.
  const HOT_MS = 7 * 86400000;
  function parseTs(s) { if (!s) return null; const d = new Date(s); return isNaN(d) ? null : d; }
  function hourText(d) {
    const h = d.getHours(), m = d.getMinutes();
    const t = h === 0 ? '밤 12시' : (h < 12 ? '오전 ' + h + '시' : (h === 12 ? '낮 12시' : '오후 ' + (h - 12) + '시'));
    return t + (m ? ' ' + m + '분' : '');
  }
  // 오늘 0시부터 그날 0시까지 날 수
  function dayDiff(d) {
    return Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - parseD(todayKey())) / 86400000);
  }
  function dayText(d, long) {
    const n = dayDiff(d);
    if (n === 0) return '오늘';
    if (n === 1) return '내일';
    return (long ? (d.getMonth() + 1) + '월 ' + d.getDate() + '일' : (d.getMonth() + 1) + '/' + d.getDate()) + '(' + WD[d.getDay()] + ')';
  }
  // '10월 30일(목) 오후 2시' (long) · '10/30(목) 오후 2시' · '오늘 오후 2시'
  function whenText(d, long) { return dayText(d, long) + ' ' + hourText(d); }
  // 마감: 0시 정각이면 전날 밤까지라 시간 없이 '11/14(금)까지'
  function untilText(d, long) {
    if (!d.getHours() && !d.getMinutes()) return dayText(new Date(d - 1), long) + '까지';
    return whenText(d, long) + '까지';
  }
  // 남은 때 꼬리표: 1시간 안이면 '37분 뒤'(minutes일 때만), 아니면 '오늘'·'내일'·'D-3'
  function leftChip(at, minutes) {
    const ms = at - Date.now();
    if (minutes && ms > 0 && ms < 3600000) return Math.max(1, Math.ceil(ms / 60000)) + '분 뒤';
    const n = dayDiff(at);
    return n <= 0 ? '오늘' : (n === 1 ? '내일' : 'D-' + n);
  }
  const isHotChip = function (c) { return c === '오늘' || c === '내일' || /분 뒤$/.test(c); };
  // 행사 신청 상태. 신청 일시가 없으면 null.
  // phase: later(7일 넘게 남음) · soon(7일 안) · open(신청 중, 마감 시각을 앎) · opened(오픈은 지났고 마감을 모름) · closed(마감). hot이면 맨 위.
  // 마감을 모르면 '신청 중'이라 하지 않는다. 티켓은 행사 몇 달 전에 매진되기 일쑤라, 예전엔 마감을 행사 시작일로 잡아
  // 9/11에 열고 9월에 끝난 코리아 백패커스 데이가 '신청 중 · 11/6까지'로 보여 행사 날짜처럼 읽혔다.
  // 그래서 '10월 22일(목) 오후 2시 신청'처럼 신청 날만 적는다. 오픈한 그날 밤 12시까지만 금색으로 맨 위에, 다음 날부터는 회색 한 줄로 날짜순 목록에 남긴다.
  // 신청 일시 칸이 비어 있으면 설명·한 줄 소개·참가 글에서 읽는다.
  // 읽는 말투: '티켓은 10월 26일 월요일 저녁 8시에 오픈' · '일반 신청은 10월 19일 19시부터' · '티켓 오픈 9/11 12:00'
  //           · '신청은 10월 21일부터 27일까지' · '쿠폰 등록은 10월 28일 자정까지' · '10/29까지 사전예매'
  // 신청 말(티켓·신청·접수·예약·예매·모집·등록·응모)이 있는 문장에서만 찾는다. '17시에 공개'처럼 오픈·부터·까지가 안 붙은 날짜는 넘긴다.
  const AP_KEY = /티켓|신청|접수|예약|예매|모집|등록|응모/;
  const AP_DT = /(?:(\d{4})\s*[./년]\s*)?(\d{1,2})\s*(?:월\s*|[./])\s*(\d{1,2})\s*일?(?:\s*\([^)]{1,3}\))?(?:\s*[월화수목금토일]요일)?(?:\s*(오전|오후|저녁|밤|낮|새벽|아침)?\s*(\d{1,2})\s*(?:시(?:\s*(\d{1,2})\s*분)?|:(\d{2}))|\s*(자정|정오))?/g;
  function applyFromText(e) {
    const base = parseD(e.start_date);
    if (!base) return null;
    const text = [e.subtitle, e.fee, e.description].filter(Boolean).join('\n');
    // 연도가 없으면 행사 시작일 해의 그날로 보고, 행사보다 뒤면 한 해 앞으로
    const mk = function (y, mo, d, ap, h, mi, mi2, word) {
      mo = +mo; d = +d;
      if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
      let hh = 0, mm = 0, timed = false;
      if (h != null) {
        hh = +h; mm = +(mi || mi2 || 0); timed = true;
        if (/오후|저녁|밤/.test(ap || '') && hh < 12) hh += 12;
        else if (/오전|새벽|아침/.test(ap || '') && hh === 12) hh = 0;
        else if (ap === '낮' && hh < 6) hh += 12;
        if (hh > 23 || mm > 59) return null;
      } else if (word === '정오') { hh = 12; timed = true; }
      const dt = new Date(y ? +y : base.getFullYear(), mo - 1, d, hh, mm);
      if (!y && dt - base > 86400000) dt.setFullYear(dt.getFullYear() - 1);
      return { d: dt, timed: timed, midnight: word === '자정' };
    };
    // 그날 밤까지: 시간이 없거나 '자정'이면 다음 날 0시
    const endOf = function (t) { return t.timed ? t.d : new Date(t.d.getFullYear(), t.d.getMonth(), t.d.getDate() + 1); };
    const parts = text.split(/[.!?]\s+|\n+/);
    for (let i = 0; i < parts.length; i++) {
      const s = parts[i];
      if (!AP_KEY.test(s)) continue;
      let open = null, close = null, m;
      AP_DT.lastIndex = 0;
      while ((m = AP_DT.exec(s))) {
        const t = mk(m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8]);
        if (!t) continue;
        const before = s.slice(Math.max(0, m.index - 6), m.index);
        const after = s.slice(AP_DT.lastIndex, AP_DT.lastIndex + 10);
        if (!open && (/^\s*(에\s*)?(오픈|부터|시작|open)/i.test(after) || /(오픈|시작)\s*$/.test(before))) {
          open = t.d;
          // '10월 21일부터 27일까지': 같은 달 날짜만 적은 마감
          const r = after.match(/^\s*부터\s*~?\s*(\d{1,2})\s*일\s*까지/);
          if (r) close = endOf(mk(null, t.d.getMonth() + 1, r[1]) || t);
        } else if (!close && /^\s*까지/.test(after)) {
          close = endOf(t);
        }
      }
      if (open || close) return { open: open, close: close };
    }
    return null;
  }
  function applyView(e) {
    let open = parseTs(e.apply_open_at);
    let closeSet = parseTs(e.apply_close_at);
    const fromText = !open && !closeSet;
    if (fromText) {
      const t = applyFromText(e);
      if (!t) return null;
      open = t.open; closeSet = t.close;
    }
    const close = closeSet;
    const now = Date.now();
    const start = parseD(e.start_date);
    let phase = 'closed';
    if (open && now < open) phase = open - now <= HOT_MS ? 'soon' : 'later';
    else if (close && now < close) phase = 'open';
    else if (open && !close && (!start || now < start)) phase = 'opened';
    // 글에서 읽은 신청이 이미 끝났으면 아무것도 안 보인다(대피소 예약처럼 계속 받는 것을 '마감'으로 잘못 보이지 않게)
    if (fromText && phase === 'closed') return null;
    const hot = phase === 'soon' || phase === 'open' || (phase === 'opened' && dayDiff(open) === 0);
    return { open: open, close: close, phase: phase, hot: hot, at: phase === 'open' ? close : open, fromText: fromText };
  }
  // 큰 글씨 한 줄과 오른쪽 꼬리표. open의 마감이 오늘·내일이면 꼬리표를 '오늘 마감'으로.
  function applyLine(a, long) {
    if (a.phase === 'open') return '신청 중 · ' + untilText(a.close, long);
    if (a.phase === 'closed') return '신청 마감';
    if (a.phase === 'opened') return whenText(a.open, long) + ' 신청';
    return whenText(a.open, long) + ' 신청 오픈';
  }
  function applyChip(a, minutes) {
    if (a.phase === 'open') {
      const c = leftChip(new Date(a.close - 1), minutes);
      return isHotChip(c) ? c + ' 마감' : '신청 중';
    }
    if (a.phase === 'closed') return '';
    if (a.phase === 'opened') return '';
    return leftChip(a.open, minutes) + (minutes ? '' : ' 오픈');
  }
  function ago(iso) {
    const t = new Date(iso).getTime();
    if (!t) return '';
    const m = Math.floor((Date.now() - t) / 60000);
    if (m < 1) return '방금';
    if (m < 60) return m + '분';
    const h = Math.floor(m / 60);
    if (h < 24) return h + '시간';
    const d = Math.floor(h / 24);
    if (d === 1) return '어제';
    if (d < 7) return d + '일 전';
    const dt = new Date(t);
    return (dt.getMonth() + 1) + '.' + dt.getDate();
  }
  function thisMonthEvents() {
    const today = parseD(todayKey());
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return D.events.filter(function (e) { const v = evView(e); return v.start <= monthEnd && v.end >= today; });
  }
  // 신청이 7일 안에 열리거나 신청 중인 행사가 맨 위(다음 시각이 가까운 순).
  // 그다음 참가 가능(시작일 오늘 이후), 그중 고정이 위. 이미 시작된 일정은 끝나는 날이 가까운 순.
  function compareEvents(a, b) {
    const t = todayKey();
    const rank = function (e) {
      const ap = applyView(e);
      if (ap && ap.hot) return { group: -1, pin: 0, key: ap.at.toISOString() };
      const start = String(e.start_date || '').slice(0, 10);
      const end = String(e.end_date || e.start_date || '').slice(0, 10);
      const joinable = start >= t;
      return { group: joinable ? 0 : 1, pin: joinable && e.is_pinned ? 0 : 1, key: joinable ? start : end };
    };
    const ka = rank(a), kb = rank(b);
    if (ka.group !== kb.group) return ka.group - kb.group;
    if (ka.pin !== kb.pin) return ka.pin - kb.pin;
    return ka.key.localeCompare(kb.key) || String(a.start_date || '').localeCompare(String(b.start_date || ''));
  }

  // ---------- 박지·장비 ----------
  // 박지 목록: 홈은 registeredSpots, 지도는 window.spots
  const IS_MAP = /map\.html/.test(String(window.location && window.location.pathname || ''));
  function spotList() {
    if (Array.isArray(window.registeredSpots) && window.registeredSpots.length) return window.registeredSpots;
    return Array.isArray(window.spots) ? window.spots : [];
  }
  function spotById(id) {
    const list = spotList();
    const sid = String(id || '').trim();
    for (let i = 0; i < list.length; i++) if (list[i] && String(list[i].id).trim() === sid) return list[i];
    return null;
  }
  function spotName(s) { return String((s && (s.spot_main || s.name)) || '').trim(); }
  function spotRegion(s) { return String((s && (s.cityName || s.region)) || '').trim(); }
  function openSpotOnMap(id) {
    // 지도 페이지에서는 그 자리에서 박지를 연다
    const s = IS_MAP ? spotById(id) : null;
    if (s && typeof window.focusSpotOnMap === 'function') { try { window.focusSpotOnMap(s); return; } catch (e) { console.warn('[lounge.js:openSpotOnMap]', e); } }
    try { sessionStorage.setItem('okbm_entered_via_index', '1'); } catch (e) {}
    const url = 'map.html?id=' + encodeURIComponent(String(id || ''));
    if (typeof window.smoothNavigate === 'function') window.smoothNavigate(url); else window.location.assign(url);
  }
  // 받침 있으면 은/이, 없으면 는/가 (한글이 아니면 앞의 것)
  function josa(word, a, b) {
    const c = String(word || '').charCodeAt(String(word || '').length - 1);
    return (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 0) ? b : a;
  }
  const STAR_LABEL = ['별을 눌러 주세요', '별로예요', '아쉬워요', '괜찮아요', '좋아요', '최고예요'];
  // 로그인이 필요하면 로그인 창을 연다(라운지 층보다 위에 뜬다). 로그인하면 페이지가 새로 열린다
  function needLogin(msg) {
    if (loggedIn() && myId()) return false;
    toast(msg || '로그인하면 쓸 수 있어요');
    if (typeof window.openLoginModal === 'function') window.openLoginModal();
    return true;
  }
  function writeErr(e, fallback) {
    const m = String((e && (e.message || e.details || e.hint)) || e || '');
    if (/rate limit/i.test(m)) return '너무 자주 올렸어요. 잠시 뒤 다시 해 주세요';
    if (/invalid_photos/.test(m)) return '사진을 다시 올려 주세요';
    if (/invalid_poll_end/.test(m)) return '마감을 다시 골라 주세요';
    if (/invalid_poll/.test(m)) return '보기는 2~5개, 서로 다르게 40자 안으로 적어 주세요';
    if (/JWT|not authenticated|401|42501/i.test(m) || (e && (e.code === '42501' || e.code === 'PGRST301'))) return '다시 로그인해 주세요';
    return fallback || '저장하지 못했어요. 잠시 뒤 다시 해 주세요';
  }
  // 사진 줄이기: index.html의 processSinglePhotoSmart(HEIC 포함)를 쓰고, 지도처럼 없으면 캔버스로 줄인다
  async function shrinkPhoto(file, maxDim, quality) {
    if (typeof window.processSinglePhotoSmart === 'function') return window.processSinglePhotoSmart(file, { maxDim: maxDim, quality: quality });
    if (typeof createImageBitmap !== 'function') return null;
    let bmp = null;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { return null; }
    const k = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k));
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { alpha: false });
    if (!ctx) return null;
    ctx.drawImage(bmp, 0, 0, w, h);
    if (typeof bmp.close === 'function') bmp.close();
    return new Promise(function (resolve) { cv.toBlob(function (b) { resolve(b || null); }, 'image/jpeg', quality); });
  }
  async function uploadPhoto(file, maxDim) {
    const blob = await shrinkPhoto(file, maxDim || 1600, 0.85);
    if (!blob) throw new Error('decode_failed');
    const url = typeof window.okbmUploadImageBlob === 'function' ? await window.okbmUploadImageBlob(blob, 'lounge') : '';
    if (!okbmSafeImageUrl(url)) throw new Error('upload_failed');
    return url;
  }
  const photoErr = function (e) {
    return String(e && e.message) === 'decode_failed' ? '이 사진은 열 수 없어요. 다른 사진을 골라 주세요' : '사진을 올리지 못했어요. 로그인 상태를 확인해 주세요';
  };
  function kitItems(k) { return Array.isArray(k.items) ? k.items.filter(function (it) { return it && it.name; }) : []; }
  function avColor(uid) {
    let h = 0; const s = String(uid || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return AV_COLORS[h % AV_COLORS.length];
  }
  function postPhotos(p) { return (Array.isArray(p.photos) ? p.photos : []).map(function (u) { return okbmSafeImageUrl(u); }).filter(Boolean).slice(0, 5); }

  // ---------- 스타일 (미니멀 v4. 홈 섹션 #okbmLoungeHome, 화면 위 층 #okbmLoungeLayer) ----------
  function injectCss() {
    if (document.getElementById('okbmLoungeCss')) return;
    const css = document.createElement('style');
    css.id = 'okbmLoungeCss';
    css.textContent = [
      '#okbmLoungeLayer,#okbmLoungeHome{--bg:var(--bg-1);--tx:var(--tx-1);--sub:var(--tx-3);--faint:var(--tx-3);--div:var(--line);--blue:var(--accent);--pink:var(--like);--star:#ffc342;--ease:cubic-bezier(.32,.72,0,1)}',
      '#okbmLoungeLayer{position:fixed;top:0;left:0;right:0;bottom:calc(56px + env(safe-area-inset-bottom,8px));z-index:2147483640;pointer-events:none;overflow:hidden;color:var(--tx);font-family:var(--font-body,-apple-system,system-ui,sans-serif);letter-spacing:-.02em;word-break:keep-all;overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}',
      '#okbmLoungeHome{word-break:keep-all;overflow-wrap:anywhere}',
      '#okbmLoungeLayer *,#okbmLoungeHome *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}',
      ':where(#okbmLoungeLayer,#okbmLoungeHome) button{font-family:inherit;color:inherit;letter-spacing:inherit;border:0;background:none;cursor:pointer;padding:0;text-align:inherit}',
      ':where(#okbmLoungeLayer,#okbmLoungeHome) input,:where(#okbmLoungeLayer,#okbmLoungeHome) textarea,:where(#okbmLoungeLayer,#okbmLoungeHome) select{font-family:inherit;letter-spacing:inherit}',
      ':is(#okbmLoungeLayer,#okbmLoungeHome) :focus-visible{outline:2px solid var(--blue);outline-offset:2px}',
      '@keyframes lmPop{40%{transform:scale(1.35)}}',
      '@keyframes lmhIn{from{opacity:0;transform:translateX(var(--dx,0))}}',
      '@keyframes lmhOut{to{opacity:0;transform:translateX(var(--dx,0))}}',
      '@keyframes lmShine{from{background-position:100% 50%}to{background-position:0 50%}}',
      '#okbmLoungeHome .lmh-open{font:inherit;color:inherit;display:inline-flex;align-items:center;gap:6px;border-radius:6px}',
      '#okbmLoungeHome .lmh-all{display:inline-flex;align-items:center;gap:1px;font-size:11px;font-weight:800;color:#38bdf8;border-radius:6px}',
      '#okbmLoungeHome .lmh-all:active,#okbmLoungeHome .lmh-open:active{opacity:.6}',
      '#okbmLoungeHome .lmh{padding:0 14px 8px 1px;color:var(--tx);font-family:var(--font-body,-apple-system,system-ui,sans-serif);letter-spacing:-.02em}',
      '#okbmLoungeHome .lmh-row{height:64px;padding:0;align-items:center}',
      '#okbmLoungeHome .lmx>.lmh-row{height:63px}',
      '#okbmLoungeHome .lmx>.lm-faq-q{height:63px;padding:0}',
      '#okbmLoungeHome .lmx>.lm-faq-q>span{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#okbmLoungeHome .lmh-row .lm-rt,#okbmLoungeHome .lmh-row .lm-rs{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#okbmLoungeHome .lmh-row .lm-rs.fx{display:flex;align-items:center;gap:4px}',
      '#okbmLoungeHome .lmh-row .lm-rs.fx>span{min-width:0;overflow:hidden;text-overflow:ellipsis}',
      '#okbmLoungeHome .lmh-row .lm-rs.fx>svg{flex:none}',
      '#okbmLoungeHome .lmh-row .lm-dd{padding-top:0}',
      '#okbmLoungeHome .lmh-av{flex:none;width:48px;display:flex}',
      '#okbmLoungeHome .lmh-meta{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:11px;color:var(--sub);font-variant-numeric:tabular-nums}',
      '#okbmLoungeHome .lmh-pane{min-height:236px}',
      '#okbmLoungeHome .hg{border:1px solid #1f2430;border-radius:14px;overflow:hidden}',
      '#okbmLoungeHome .hg-row{width:100%;display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #161a24;font-size:13px;font-weight:700;color:var(--tx);text-align:left}',
      '#okbmLoungeHome .hg-row:last-child{border-bottom:0}',
      '#okbmLoungeHome .hg-row:active{background:rgba(255,255,255,.04)}',
      '#okbmLoungeHome .hg-t{flex:none;font-size:10px;border:1px solid #f5b93a;color:#f5b93a;border-radius:5px;padding:2px 5px}',
      '#okbmLoungeHome .hg-t.r{border-color:#ff8a65;color:#ff8a65}',
      '#okbmLoungeHome .hg-t.g{border-color:#9ccc65;color:#9ccc65}',
      '#okbmLoungeHome .hg-x{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      // 홈 백패커 라운지 (2026-10-31): 소식 띠 · 알약 네 개 · 매거진 줄. 무채색 카드, 눈에 띄는 색은 소식 띠 왼쪽 줄 하나
      '#okbmHomeNews{display:flex;flex-direction:column;gap:6px;padding:0 14px}',
      '#okbmHomeNews .hn-card{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:4px;width:100%;padding:14px 16px 14px 18px;border-radius:16px;background:#16161a;text-align:left;overflow:hidden;color:var(--tx);animation:lmhIn .35s var(--ease)}',
      '#okbmHomeNews .hn-card:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:#ff6b5e}',
      '#okbmHomeNews .hn-card.k-update:before{background:#5bb8f0}#okbmHomeNews .hn-card.k-notice:before{background:#a1a1a8}',
      '#okbmHomeNews .hn-card:active{background:#1c1c20}#okbmHomeNews .hn-card{touch-action:pan-y}',
      '#okbmHomeNews .hn-card em{font-style:normal;font-size:11.5px;font-weight:800;padding:2px 8px;border-radius:6px;background:rgba(255,107,94,.16);color:#ff8a7e}',
      '#okbmHomeNews .k-update em{background:rgba(91,184,240,.16);color:#8fd0ff}#okbmHomeNews .k-notice em{background:rgba(255,255,255,.08);color:#d1d1d6}',
      '#okbmHomeNews .hn-card b{font-size:15.5px;font-weight:800;line-height:1.35;padding-right:36px}',
      '#okbmHomeNews .hn-card small{font-size:12.5px;color:#a1a1a8;line-height:1.4}',
      '#okbmHomeNews .hn-dots{position:absolute;right:14px;top:17px;display:flex;gap:4px}#okbmHomeNews .hn-dots i{width:5px;height:5px;border-radius:50%;background:#3a3a40}#okbmHomeNews .hn-dots i.on{background:#f2f2f7}',
      '#okbmHomeNews .hn-add{display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font-size:12px;font-weight:800;color:var(--sub);padding:2px 0}',
      '#okbmHomeHub{padding:0 14px}',
      '#okbmHomeHub .hh-chips{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-bottom:4px}',
      '#okbmHomeHub .hh-chips button{display:flex;align-items:center;justify-content:center;min-width:0;padding:0 4px;height:34px;border-radius:17px;background:#1c1c20;color:#c7c7cc;font-size:12.5px;font-weight:700;white-space:nowrap;transition:background .15s,color .15s}',
      '#okbmHomeHub .hh-chips button.on{background:var(--tx);color:#000}',
      '#okbmHomeHub .hh-row{width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 2px;border-top:1px solid rgba(255,255,255,.07);text-align:left;color:var(--tx)}',
      '#okbmHomeHub .hh-row:first-child{border-top:0}',
      '#okbmHomeHub .hh-row:active{opacity:.6}',
      '#okbmHomeHub .hh-x{min-width:0;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#okbmHomeHub .hh-x i{font-style:normal;font-size:11.5px;font-weight:800;color:var(--blue);margin-right:6px}',
      '#okbmHomeHub .hh-x i.gold{color:var(--star)}',
      // 큰 글쓰기 단추 대신 목록 밑 얇은 한 줄: 왼쪽 전체 보기, 오른쪽 작은 글쓰기 (대표님 11-07 A안)
      '#okbmHomeHub .hh-foot{display:flex;justify-content:space-between;align-items:center;height:44px;padding:0 2px;border-top:1px solid rgba(255,255,255,.07)}',
      '#okbmHomeHub .hh-all{display:inline-flex;align-items:center;gap:2px;height:44px;font-size:13px;font-weight:700;color:var(--sub)}',
      '#okbmHomeHub .hh-write{display:inline-flex;align-items:center;gap:4px;height:32px;padding:0 12px;border-radius:16px;background:#1c1c20;font-size:12.5px;font-weight:700;color:var(--tx)}',
      '#okbmHomeHub .hh-write:active,#okbmHomeHub .hh-all:active{opacity:.6}',
      '#okbmHomeHub .hh-row small{flex:none;font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}',
      '#okbmHomeHub .hh-cols{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:8px 0 4px}',
      '#okbmHomeHub .hh-col{min-width:0;padding:10px 8px 4px;border-radius:14px;background:#141417}',
      '#okbmHomeHub .hh-ch{margin-bottom:2px;font-size:11.5px;font-weight:700;color:var(--sub);white-space:nowrap}',
      '#okbmHomeHub .hh-cr{width:100%;display:flex;gap:5px;align-items:flex-start;padding:7px 0;border-top:1px solid rgba(255,255,255,.07);text-align:left;color:var(--tx)}',
      '#okbmHomeHub .hh-ch+.hh-cr{border-top:0}',
      '#okbmHomeHub .hh-cr:active{opacity:.6}',
      '#okbmHomeHub .hh-rk{flex:none;width:12px;font-size:12px;font-weight:800;line-height:18px;color:var(--sub);font-variant-numeric:tabular-nums}',
      '#okbmHomeHub .hh-rk.g1{color:var(--star)}#okbmHomeHub .hh-rk.g2{color:#c9ced8}#okbmHomeHub .hh-rk.g3{color:#d99a62}',
      '#okbmHomeHub .hh-cn{min-width:0;flex:1}',
      '#okbmHomeHub .hh-cn b{display:block;font-size:13px;font-weight:700;line-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#okbmHomeHub .hh-cn small{display:block;margin-top:1px;font-size:11px;color:var(--sub);white-space:nowrap;font-variant-numeric:tabular-nums}',
      '#okbmHomeHub .hh-st{font-style:normal;color:var(--blue)}',
      '#okbmHomeHub .hh-cl{padding:18px 0;text-align:center;font-size:11.5px;color:var(--sub)}',
      '#okbmHomeHub .hh-empty{padding:28px 0 22px;text-align:center;font-size:13px;color:var(--sub)}',
      // 11-17 참여 중심: 설문 칸 빨간 점, 투표 강조 줄, 사진 붙은 글, 장비 사진 카드, 큰 투표 카드
      // (제목 옆 '투표 N명 참여 중'은 바로 밑 투표 줄과 겹치고 과해서 뺐다, 대표님 11-17)
      '#okbmHomeHub .hh-chips button{position:relative}',
      '#okbmHomeHub .hh-dot{position:absolute;top:4px;right:7px;width:6px;height:6px;border-radius:50%;background:#ff5a5f}',
      // 새로 올라온 것 N (12-01): 제목 뒤 빨간 동그라미. 한 줄로 자르는 제목 칸은 제목(.okt)만 줄이고 N은 남긴다
      '.okn{display:inline-grid;place-items:center;flex:none;width:16px;height:16px;margin-left:5px;border-radius:50%;background:#ff4d4f;color:#fff;font-style:normal;font-size:10px;font-weight:900;line-height:1;letter-spacing:0;vertical-align:1px;text-indent:0}',
      ':is(#okbmHomeHub .hh-px b,#okbmHomeHub .hh-x,.lm-pt):has(>.okn){display:flex;align-items:center}',
      ':is(#okbmHomeHub .hh-px b,#okbmHomeHub .hh-x,.lm-pt)>.okt{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '#okbmHomeHub .hh-x>i{flex:none}',
      '#okbmHomeMag .hm-card>.okn,#okbmHomeHub .hh-gph>.okn{position:absolute;z-index:1;top:8px;right:8px;margin:0;width:20px;height:20px;font-size:12px;box-shadow:0 1px 4px rgba(0,0,0,.45)}',
      '#okbmHomeHub .hh-write{background:var(--accent-fill,#2b6fd6);color:#fff}',
      '#okbmHomeHub .hh-poll{width:100%;display:flex;align-items:center;gap:12px;margin-top:6px;padding:10px 10px 10px 14px;border-radius:14px;text-align:left;color:var(--tx);background:linear-gradient(90deg,rgba(255,195,66,.18),rgba(255,195,66,.04));box-shadow:inset 0 0 0 1px rgba(255,195,66,.22)}',
      '#okbmHomeHub .hh-poll:active,#okbmHomeHub .hh-pr:active,#okbmHomeHub .hh-gc:active,#okbmHomeHub .hh-pcard:active{opacity:.7}',
      '#okbmHomeHub .hh-px{flex:1;min-width:0}',
      '#okbmHomeHub .hh-poll em{display:flex;align-items:center;gap:5px;font-style:normal;font-size:11.5px;font-weight:800;color:var(--star);white-space:nowrap;overflow:hidden}',
      '#okbmHomeHub .hh-poll em i{flex:none;width:6px;height:6px;border-radius:50%;background:#ff5a5f}',
      '#okbmHomeHub .hh-px b{display:block;margin-top:3px;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '#okbmHomeHub .hh-go{flex:none;display:flex;align-items:center;height:34px;padding:0 12px;border-radius:17px;background:var(--star);color:#1a1200;font-size:13px;font-weight:800}',
      '#okbmHomeHub .hh-pr{width:100%;display:flex;align-items:center;gap:12px;min-height:52px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.06);text-align:left;color:var(--tx)}',
      '#okbmHomeHub .hh-pr .hh-px b{margin-top:0;font-size:14px;font-weight:600}',
      '#okbmHomeHub .hh-pr small,#okbmHomeHub .hh-gc small{display:flex;align-items:center;gap:8px;margin-top:2px;font-size:12px;color:var(--sub);white-space:nowrap;overflow:hidden}',
      '#okbmHomeHub .hh-pr small span,#okbmHomeHub .hh-gc small span{display:inline-flex;align-items:center;gap:3px;font-variant-numeric:tabular-nums}',
      '#okbmHomeHub .hh-pr img{flex:none;width:36px;height:36px;border-radius:9px;object-fit:cover;background:#1c1c20}',
      '#okbmHomeHub .hh-pr+.hh-foot,#okbmHomeHub .hh-rail+.hh-foot{border-top:0}',
      '#okbmHomeHub .hh-rail{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;margin:8px -14px 0;padding:0 14px;scroll-padding:0 14px;scroll-snap-type:x proximity}',
      '#okbmHomeHub .hh-rail::-webkit-scrollbar{display:none}',
      '#okbmHomeHub .hh-gc{flex:0 0 128px;min-width:0;text-align:left;color:var(--tx);scroll-snap-align:start}',
      '#okbmHomeHub .hh-gph{position:relative;display:grid;place-items:center;width:128px;height:128px;border-radius:14px;overflow:hidden;background:#1c1c20;color:var(--sub)}',
      '#okbmHomeHub .hh-gph img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      '#okbmHomeHub .hh-gph em{position:absolute;left:7px;top:7px;font-style:normal;font-size:11px;font-weight:800;color:var(--star);background:rgba(0,0,0,.6);padding:3px 6px;border-radius:6px}',
      '#okbmHomeHub .hh-gc b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:8px;font-size:13px;font-weight:600;line-height:1.35}',
      '#okbmHomeHub .hh-pcard{width:100%;display:block;margin-top:6px;padding:12px 14px;border-radius:16px;text-align:left;color:var(--tx);background:radial-gradient(120% 140% at 100% 0%,rgba(255,195,66,.2),rgba(255,195,66,0) 60%),#16161a}',
      '#okbmHomeHub .hh-pcard em{font-style:normal;font-size:11.5px;font-weight:800;color:var(--star)}',
      '#okbmHomeHub .hh-pcard>b{display:block;margin-top:5px;font-size:16px;font-weight:800}',
      '#okbmHomeHub .hh-ld{display:flex;align-items:center;gap:10px;margin-top:10px;font-size:12px;color:var(--sub)}',
      '#okbmHomeHub .hh-ld b{display:block;font-size:14px;font-weight:700;color:var(--tx)}',
      '#okbmHomeHub .hh-rk1{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:var(--star);color:#1a1200;font-weight:900}',
      '#okbmHomeHub .hh-cta{display:flex;align-items:center;justify-content:center;height:40px;margin-top:10px;border-radius:12px;background:#fff;color:#000;font-size:14px;font-weight:800}',
      '#okbmHomeHub .hh-pcard+.hh-row{border-top:0}',
      '#okbmHomeMag .hm-head{padding:0 14px;margin-bottom:10px;font-size:var(--fs-title,16px);font-weight:900;color:var(--tx)}',
      '#okbmHomeMag .hm-rail{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:0 14px;scroll-padding:0 14px;scroll-snap-type:x proximity}',
      '#okbmHomeMag .hm-rail::-webkit-scrollbar{display:none}',
      '#okbmHomeMag .hm-card{position:relative;flex:none;width:124px;aspect-ratio:4/5;border-radius:12px;overflow:hidden;background:#1c1c20;scroll-snap-align:start;text-align:left}',
      '#okbmHomeMag .hm-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}',
      '#okbmHomeMag .hm-card span{position:absolute;left:0;right:0;bottom:0;padding:24px 10px 10px;font-size:13px;font-weight:800;line-height:1.35;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.72));display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '#okbmHomeMag .hm-card span em{font-style:normal;display:block;font-size:11px;color:#ff8a7e}',
      '#okbmHomeMag .hm-card.add{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border:1px dashed rgba(255,255,255,.22);background:none;color:var(--sub)}',
      '#okbmHomeMag .hm-card.add span{position:static;padding:0;background:none;color:var(--sub);font-size:12px}',
      '.hm-view{display:flex;gap:8px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:12px -4px 0}',
      '.hm-view::-webkit-scrollbar{display:none}',
      '.hm-view img{flex:none;width:100%;height:auto;border-radius:12px;scroll-snap-align:center;background:#17171b}',
      '.lm-tchips{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.lm-tchips span{font-size:11px;font-weight:700;color:var(--tx);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:2px 8px}',
      '.lm-gpxtag{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:999px;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.06);color:#e5e7eb;font-size:10.5px;font-weight:800;vertical-align:middle}',
      // GPX 등록 랭킹 (대표님 11-09, 시안 .claude/mockups/gpx-ranking): 같은 카드 모양, 1위만 살짝 크게. 4위까지 보이고 5위부터는 칸 안에서 민다
      '.lm-gr-head{margin-top:18px;display:flex;align-items:baseline;justify-content:space-between;gap:8px}',
      '.lm-gr-head b{font-size:16px;font-weight:800;color:var(--tx)}.lm-gr-head small{font-size:12px;color:var(--sub)}',
      '.lm-gr-thanks{margin:6px 0 0;font-size:13px;line-height:1.55;color:var(--tx-2,#d1d1d6);word-break:keep-all}',
      // '+ GPX 등록하기'(대표님 11-09 A안): 감사 문구 오른쪽 두 줄 칸, 글자는 칸 정가운데. 문구는 두 줄을 넘지 않게
      '.lm-gr-top{display:flex;align-items:center;gap:10px;margin-top:6px}.lm-gr-top .lm-gr-thanks{flex:1;min-width:0;margin:0}',
      '.lm-gr-add{flex:none;width:76px;height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;border-radius:12px;border:1px solid var(--line-strong,rgba(255,255,255,.16));background:#1a1a1e;color:var(--tx);font-size:12px;font-weight:700;line-height:1.2;text-align:center}',
      '.lm-gr-add span{display:flex;align-items:center;justify-content:center}.lm-gr-add svg{margin-left:-3px}',
      '.lm-gr-add:active{background:#26262c}',
      '@media (max-width:379px){.lm-gr-top .lm-gr-thanks{font-size:12px}.lm-gr-top{gap:8px}.lm-gr-add{width:70px}}',
      '.lm-gr-list{margin-top:6px;max-height:330px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none}',
      '.lm-gr-list::-webkit-scrollbar{display:none}',
      '.lm-gr{display:flex;align-items:center;gap:12px;height:66px;margin-top:8px;padding:0 14px;border-radius:14px;background:#1a1a1e;border:1px solid var(--div)}',
      '.lm-gr-n{flex:none;width:30px;text-align:center;font-size:14px;font-weight:800;color:var(--sub);font-variant-numeric:tabular-nums}',
      '.lm-gr .lm-av{width:40px;height:40px;font-size:16px}',
      '.lm-gr-who{min-width:0;flex:1}.lm-gr-who>button,.lm-gr-who>b{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:15px;font-weight:800;color:var(--tx)}',
      '.lm-gr-sub{display:flex;align-items:center;gap:3px;margin-top:2px;font-size:11px;font-weight:700;color:var(--warn,#fbbf24)}',
      '.lm-gr-m{flex:none;text-align:right;font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}.lm-gr-m b{display:block;font-size:15px;color:var(--tx)}',
      '.lm-gr.r1{height:76px;border-color:rgba(251,191,36,.4)}.lm-gr.r1 .lm-gr-n{font-size:15.5px;color:var(--warn,#fbbf24)}',
      '.lm-gr.r1 .lm-av{width:46px;height:46px;font-size:18px;box-shadow:0 0 0 2px #1a1a1e,0 0 0 3.5px var(--warn,#fbbf24)}.lm-gr.r1 .lm-gr-who>button,.lm-gr.r1 .lm-gr-who>b{font-size:16.5px}.lm-gr.r1 .lm-gr-m b{font-size:17px}',
      '.lm-gr.r2 .lm-gr-n{font-size:15px;color:#cbd5e1}.lm-gr.r2 .lm-av{width:43px;height:43px;font-size:17px;box-shadow:0 0 0 2px #1a1a1e,0 0 0 3px #cbd5e1}.lm-gr.r2 .lm-gr-m b{font-size:16px}',
      '.lm-gr.r3 .lm-gr-n{color:#d6a77a}.lm-gr.r3 .lm-av{box-shadow:0 0 0 2px #1a1a1e,0 0 0 3px #d6a77a}',
      '.lm-gr-more{margin:6px 0 0;text-align:center;font-size:11.5px;color:var(--sub)}',
      '.lm-gr-sec{margin:22px 0 0;font-size:13px;font-weight:700;color:var(--sub)}',
      '.lm-tchips.lg{margin:4px 0 6px}.lm-tchips.lg span{font-size:12px;padding:3px 9px}',
      '#okbmLoungeHome .lmh-empty{height:192px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;font-size:12.5px;color:var(--sub);text-align:center}',
      '.lm-sk{height:64px;border-bottom:1px solid var(--div);display:flex;align-items:center;gap:16px}',
      '.lm-sk i,.lm-sk b{display:block;border-radius:6px;background:linear-gradient(90deg,#17171b 25%,#222228 37%,#17171b 63%);background-size:400% 100%;animation:lmShine 1.2s ease infinite}',
      '.lm-sk i{width:40px;height:30px}.lm-sk b{flex:1;height:30px}',
      '.lmh-menu{position:relative;display:flex;gap:14px;overflow-x:auto;scrollbar-width:none;padding:4px 0 8px;box-shadow:inset 0 -1px 0 var(--div)}',
      '.lmh-menu::-webkit-scrollbar{display:none}',
      '.lmh-menu button{flex:none;padding:6px 0;font-size:13px;font-weight:800;color:var(--faint);white-space:nowrap;transition:color .2s}',
      '.lmh-menu button.on{color:var(--tx)}',
      '.lmh-menu em{font-style:normal;color:var(--blue)}',
      '.lmh-ind{position:absolute;left:0;bottom:0;width:0;height:2px;border-radius:1px;background:var(--tx);transition:transform .35s var(--ease),width .35s var(--ease)}',
      '.lmh-ind.live{transition:none}',
      '.lmh-panel{position:relative}',
      '.lmh-panel.anim{overflow:hidden;transition:height .38s var(--ease)}',
      '.lmh-pane.in{animation:lmhIn .38s var(--ease) both}',
      '.lmh-pane.out{position:absolute;top:0;left:0;right:0;animation:lmhOut .22s ease forwards;pointer-events:none}',
      '.lmh-cap{margin:20px 0 2px;font-size:11.5px;font-weight:700;color:var(--sub)}',
      // 박지 후기 창의 작은 탭 (최근 후기 | 평점 높은 박지)
      '.lm-seg{display:flex;gap:2px;margin:14px 0 6px;padding:3px;border-radius:12px;background:#1a1a1e}',
      '.lm-seg button{flex:1;display:flex;align-items:center;justify-content:center;height:34px;border-radius:9px;font-size:13px;font-weight:700;color:var(--faint);transition:background .2s,color .2s}',
      '.lm-seg button.on{background:#2c2c32;color:var(--tx)}',
      '.lmh-pane>.lmh-cap:first-child,.lmw-pane>.lmh-cap:first-child{margin-top:14px}',
      '.lmh-more{width:100%;display:flex;align-items:center;justify-content:center;gap:2px;height:44px;padding:6px 0 0;font-size:12px;font-weight:700;color:var(--sub)}',
      '.lmh-more:active{color:var(--tx)}',
      '.lmh-cta{width:100%;height:44px;margin-top:14px;border-radius:12px;display:flex;align-items:center;justify-content:center;gap:6px;background:#1c1c20;font-size:13.5px;font-weight:700;transition:transform .15s,background .15s}',
      '.lmh-cta:active{transform:scale(.98);background:#26262c}',
      '.lmh-cta.adm{color:var(--star)}',
      '.lm-head{margin:18px 0 4px;font-size:17px;font-weight:800;line-height:1.4;letter-spacing:-.03em}',
      '.lm-head em{font-style:normal;color:var(--blue)}',
      '.lmx{border-bottom:1px solid var(--div);scroll-margin:90px 0 90px}',
      '.lmx>.lm-row,.lmx>.lm-post{border-bottom:0}',
      '.lmx-body{display:grid;grid-template-rows:0fr;transition:grid-template-rows .32s var(--ease)}',
      '.lmx.open>.lmx-body{grid-template-rows:1fr}',
      '.lmx.noanim>.lmx-body,.lmx.noanim .lm-chev.rot{transition:none}',
      '.lmx-body>div{overflow:hidden;min-height:0}',
      '.lmx-in{padding:0 0 18px}',
      '.lmx-in.ind{padding-left:44px}',
      '.lm-chev{flex:none;align-self:center;display:inline-flex;color:var(--faint)}',
      '.lm-chev.rot{transform:rotate(90deg);transition:transform .25s var(--ease)}',
      '.lmx.open .lm-chev.rot{transform:rotate(-90deg)}',
      '.lmx.open>.lm-row .lm-rt{color:var(--blue)}',
      '.lmx-btns{display:flex;gap:8px;margin-top:16px}',
      '.lmx-links{display:flex;flex-wrap:wrap;gap:16px;margin-top:12px;font-size:12px;color:var(--sub)}',
      '.lmx-links button{font-weight:600}',
      '.lmx-links .adm{color:var(--star)}',
      '.lmx-links .red{color:#ff6b6b}',
      '.lmx-cm{display:flex;gap:10px;padding:10px 0}',
      '.lmx-note{display:flex;gap:8px;padding-top:4px;font-size:12.5px;line-height:1.6;color:var(--sub)}',
      '.lmx.open .lm-post .lm-bd{display:block;-webkit-line-clamp:unset}',
      '.lm-row{display:flex;gap:14px;align-items:flex-start;width:100%;padding:12px 0;border-bottom:1px solid var(--div);cursor:pointer;text-align:left;transition:opacity .15s}',
      '.lm-row:active,.lm-post[data-a]:active{opacity:.6}',
      '.lm-date{flex:none;width:48px}',
      '.lm-date b{display:block;font-size:18px;font-weight:900;letter-spacing:-.05em;line-height:1}',
      '.lm-date small{display:block;margin-top:4px;font-size:10px;font-weight:700;color:var(--sub)}',
      '.lm-rb{flex:1;min-width:0}',
      '.lm-rt{font-size:14px;font-weight:800;line-height:1.35;transition:color .2s}',
      '.lm-rs{margin-top:3px;font-size:11.5px;color:var(--sub);line-height:1.45}',
      '.lm-dd{flex:none;font-size:11.5px;font-weight:800;color:var(--blue);padding-top:2px;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}',
      '.lm-dd .dd-s{display:block;margin-bottom:2px;font-size:10.5px;font-weight:700;color:var(--sub)}',
      '.lm-dd .dd-e{display:block}',
      '.lm-dd.hot{color:#ff6b6b}',
      // 신청·오픈 일시 한 줄: 금색, 오늘·내일이면 빨강, 마감은 회색
      '.lm-ap{margin-top:5px;font-size:13px;font-weight:800;line-height:1.35;color:var(--star);font-variant-numeric:tabular-nums}',
      '.lm-ap.hot{color:#ff6b6b}',
      '.lm-ap.off{font-size:11.5px;font-weight:700;color:var(--sub)}',
      '.lm-tag{display:inline-block;margin-left:5px;padding:0 5px;border-radius:4px;font-size:9.5px;font-weight:800;vertical-align:1px;color:var(--star);border:1px solid rgba(255,195,66,.4)}',
      '.lm-tag.new{color:#6fa8ff;border-color:rgba(49,130,246,.5)}',
      '.lm-tag.soon{color:#ff8a3d;border-color:rgba(255,138,61,.55)}',
      '.lm-tag.long{color:var(--sub);border-color:rgba(139,139,147,.45)}',
      '.lm-score{flex:none;width:48px;font-size:18px;font-weight:900;letter-spacing:-.05em;line-height:1;font-variant-numeric:tabular-nums}',
      '.lm-score.one{color:var(--sub)}', // 후기 1개짜리 점수는 흐리게
      // 박지 랭킹: 점수대 분포 막대, 점수대 제목, 후기 많은 순 막대
      '.lm-dist{margin:14px 0 0}',
      '.lm-dist-t{font-size:12px;font-weight:700;color:var(--sub)}',
      '.lm-dist-bar{display:flex;gap:2px;height:12px;margin-top:8px;border-radius:6px;overflow:hidden}',
      '.lm-dist i.b45{background:#3d8bff}.lm-dist i.b4{background:#7cb0ff}.lm-dist i.b3{background:#b9d3ff}.lm-dist i.blow{background:#5a5a62}',
      '.lm-dist-l{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:11.5px;color:var(--sub)}',
      '.lm-dist-l span{display:inline-flex;align-items:center;gap:5px}.lm-dist-l i{width:8px;height:8px;border-radius:2px}',
      '.lm-band{display:flex;justify-content:space-between;align-items:baseline;margin:20px 0 2px;font-size:12px;color:var(--sub)}',
      '.lm-band b{font-size:14px;font-weight:800;color:var(--tx)}',
      '.lm-rgn{margin-left:6px;font-size:11.5px;font-weight:600;color:var(--sub)}',
      '.lm-row>.lm-stars{flex:none;align-self:center;margin-left:10px}',
      '.lm-rank{flex:none;width:28px;font-size:15px;font-weight:800;color:var(--sub);font-variant-numeric:tabular-nums}',
      '.lm-cbar{height:5px;margin-top:6px;border-radius:3px;background:#1c1c20;overflow:hidden}.lm-cbar i{display:block;height:100%;border-radius:3px;background:var(--blue)}',
      '.lm-many{flex:none;margin-left:12px;text-align:right;line-height:1.3}.lm-many b{display:block;font-size:14px;font-weight:800}.lm-many small{font-size:11px;color:var(--sub)}',
      '.lm-score small{display:block;margin-top:4px;font-size:10px;font-weight:700;letter-spacing:0;color:var(--sub)}',
      '.lm-post{position:relative;display:flex;gap:12px;padding:14px 0 12px;border-bottom:1px solid var(--div);cursor:pointer;transition:opacity .15s}',
      '.lm-lcol{flex:none;width:32px;display:flex;flex-direction:column;align-items:center}',
      '.lm-av{flex:none;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:12.5px;font-weight:800;color:#000}',
      '.lm-av.sm{width:24px;height:24px;font-size:10px}',
      '.lm-thread{flex:1;width:2px;min-height:16px;margin:6px 0 4px;border-radius:1px;background:#2a2a30}',
      '.lm-who{display:flex;align-items:center;gap:5px;font-size:12.5px;line-height:18px}',
      '.lm-who b{font-weight:700}',
      '.lm-who span{color:var(--faint)}',
      '.lm-tt{margin-top:2px;font-size:14px;font-weight:800;line-height:1.45}',
      '.lm-bd{margin-top:2px;font-size:13.5px;line-height:1.55;color:#d1d1d6;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '.lm-bd a{color:#8eb6ff;font-weight:700;text-decoration:underline;word-break:break-all}',
      '.lm-ig{margin-top:14px;max-width:400px}',
      '.lm-ig iframe{display:block;width:100%;border:0;border-radius:12px;background:#17171b}',
      '.lm-ytap{display:inline}',
      '.lm-ytap iframe{display:block;width:100%;margin-top:8px;border:0;border-radius:12px;background:#17171b;aspect-ratio:16/9}',
      '.lm-ytap.short iframe{width:min(70%,236px);aspect-ratio:9/16}',
      '.lmx-cm .lm-bd{display:block}',
      // 사진은 자르지 않는다(대표님 11-11: 가로 사진이 세로 칸에 잘려 보임). 한 장은 원래 비율로 폭·340px 안에 다 보이게,
      // 여러 장은 칸을 모두 4:5(한 장 폭 85%)로 맞추고 사진은 가운데, 남는 곳은 단색(대표님 11-11 B안). 누르면 크게 본다
      '.lm-photos{display:flex;gap:6px;margin-top:10px;overflow-x:auto;scrollbar-width:none}',
      '.lm-ph{flex:none;display:block;max-width:100%;padding:0;border:0;border-radius:12px;overflow:hidden;background:#17171b;cursor:zoom-in}',
      '.lm-ph img{display:block;width:auto;height:auto;max-width:100%;max-height:340px}',
      '.lm-photos.multi .lm-ph{width:85%;aspect-ratio:4/5;background:#202027}',
      '.lm-photos.multi .lm-ph img{width:100%;height:100%;max-height:none;object-fit:contain}',
      '.lm-acts{display:flex;align-items:center;gap:4px;margin:8px 0 0 -8px}',
      '.lm-act{height:32px;padding:0 8px;border-radius:16px;display:inline-flex;align-items:center;gap:4px;font-size:12px;color:var(--sub);font-variant-numeric:tabular-nums}',
      '.lm-act.on{color:var(--pink)}',
      '.lm-act.on svg{fill:currentColor;animation:lmPop .35s var(--ease)}',
      '.lm-stars{font-size:12px;letter-spacing:1px;color:var(--star)}',
      '.lm-stars span{color:#3a3a40}',
      // 게시판 분류: 위 탭 줄과 헷갈리지 않게 알약 버튼으로, 고른 칸은 흰 바탕
      '.lm-cats{display:flex;gap:8px;overflow-x:auto;margin:16px 0 2px;scrollbar-width:none}',
      '.lm-cats button{flex:none;display:inline-flex;align-items:center;gap:4px;height:34px;padding:0 14px;border-radius:17px;background:#1c1c20;font-size:13.5px;font-weight:700;color:#c7c7cc;transition:background .15s,color .15s}',
      '.lm-cats button.on{background:var(--tx);color:#000}',
      // 장비 말머리 (I2): 질문|후기 두 칸, 그 밑 종류 줄, 글 속 장비 이름표, 장비 모아 보기 시트
      '.lm-seg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;margin-top:12px;padding:3px;border-radius:11px;background:#1c1c20}',
      '.lm-seg button{height:36px;border-radius:8px;font-size:13.5px;font-weight:700;color:var(--sub);transition:background .15s,color .15s}',
      '.lm-seg button.on{background:#2e2e35;color:var(--tx)}',
      '.lm-sheet .lm-seg{background:#26262c}.lm-sheet .lm-seg button.on{background:#3a3a42}',
      '.lm-segn{margin-left:5px;font-variant-numeric:tabular-nums}',
      '.lm-in[hidden]{display:none}',
      '.lm-sheet .lmh-cta{background:#26262c}.lm-sheet .lmh-cta:active{background:#303038}',
      '.lm-gtabs{display:flex;gap:16px;overflow-x:auto;margin-top:8px;padding:0 2px;scrollbar-width:none}',
      '.lm-gtabs::-webkit-scrollbar{display:none}',
      '.lm-gtabs button{flex:none;height:36px;font-size:13px;font-weight:700;color:var(--sub);border-bottom:2px solid transparent}',
      '.lm-gtabs button.on{color:var(--tx);border-bottom-color:var(--tx)}',
      '.lm-gbback{display:inline-flex;align-items:center;gap:4px;min-height:40px;margin:2px 0 6px -4px;font-size:14px;font-weight:700;color:var(--sub)}',
      '.lm-gbsearch{display:flex;align-items:center;gap:8px;height:46px;padding:0 14px;border-radius:14px;background:#1c1c20;border:1px solid rgba(255,255,255,.08);color:var(--sub)}',
      '.lm-gbsearch input{flex:1;min-width:0;height:44px;border:0;background:none;color:var(--tx);font-size:16px;font-weight:600;outline:none;-webkit-appearance:none}',
      '.lm-gbsearch input::placeholder{color:var(--sub);font-weight:500}',
      '.lm-gbcount{display:flex;justify-content:space-between;align-items:center;margin-top:10px;font-size:13px;color:var(--sub);font-weight:600}.lm-gbcount button{color:#d1d1d6;font-weight:700;min-height:32px}',
      '.lm-gbrow{width:100%;display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--div);text-align:left}',
      '.lm-gbrow>i{width:56px;height:56px;border-radius:12px;background:#2a2a30;display:grid;place-items:center;flex:none;color:#d1d1d6;overflow:hidden}.lm-gbrow>i.ph img{width:100%;height:100%;object-fit:cover}',
      '.lm-gbrow>span{flex:1;min-width:0}.lm-gbrow b{display:block;font-size:15px;font-weight:800;line-height:1.35;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-gbrow small{display:block;font-size:12px;color:var(--sub);margin-top:2px}',
      '.lm-gbrow em{display:flex;align-items:center;gap:6px;margin-top:5px;font-style:normal;font-size:12px;font-weight:700;color:var(--star)}.lm-gbrow em strong{color:var(--tx);font-weight:800}.lm-gbrow em span{color:var(--sub)}',
      '.lm-gbrow em u{text-decoration:none;height:20px;padding:0 7px;border-radius:10px;background:rgba(52,211,153,.14);color:#34d399;font-size:11px;display:inline-flex;align-items:center;max-width:150px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
      '.lm-gbrow>svg{flex:none;color:#55555d}',
      // 장비 비교 칸 (TASK_GEAR_COMPARE): 세 칸 단추 · 둘째 줄 거르기 · 한 줄(그림 | 브랜드·이름·사양 | 무게) · 더 보기
      '.lm-seg.lm-seg3{grid-template-columns:repeat(3,minmax(0,1fr))}',
      '.lm-cmpflt{display:flex;gap:6px;overflow-x:auto;margin-top:10px;scrollbar-width:none}.lm-cmpflt::-webkit-scrollbar{display:none}',
      '.lm-cmpflt button{flex:none;height:34px;padding:0 13px;border-radius:999px;background:#1c1c20;font-size:13px;font-weight:700;color:#d1d1d6}',
      '.lm-cmpflt button.on{background:#fff;color:#000}',
      '.lm-cmprow{width:100%;display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--div);text-align:left}',
      '.lm-cmprow>i{width:60px;height:60px;border-radius:12px;background:#1c1c20;display:grid;place-items:center;flex:none;color:#55555d;overflow:hidden}.lm-cmprow>i.ph img{width:100%;height:100%;object-fit:cover}',
      '.lm-cmprow .nm{flex:1;min-width:0}',
      '.lm-cmprow .nm small{display:block;font-size:12px;color:var(--sub);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-cmprow .nm b{display:block;font-size:15px;font-weight:800;line-height:1.35;margin:1px 0 2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-cmprow .nm u{text-decoration:none;margin-left:6px;padding:1px 6px;border-radius:6px;background:#2a2a30;color:#d1d1d6;font-size:11px;font-weight:700}',
      '.lm-cmprow .wt{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:2px;text-align:right}',
      '.lm-cmprow .wt b{font-size:18px;font-weight:900;letter-spacing:-.3px;font-variant-numeric:tabular-nums;color:var(--tx)}.lm-cmprow .wt b i{font-style:normal;font-size:12px;font-weight:800;color:#d1d1d6;margin-left:1px}',
      '.lm-cmprow .wt small{font-size:11px;font-weight:700;color:var(--sub)}.lm-cmprow .wt small.ok{color:#34d399}',
      '.lm-cmprow .wt em{display:inline-flex;align-items:center;gap:3px;font-style:normal;font-size:12px;font-weight:700;color:#d1d1d6}.lm-cmprow .wt em svg{color:var(--star)}',
      '.lm-cmpmore{width:100%;height:46px;margin-top:12px;border-radius:12px;background:#1c1c20;color:#d1d1d6;font-size:14px;font-weight:800}',
      '.lm-gcard{width:100%;margin:8px 0 10px;display:flex;align-items:center;gap:12px;padding:12px;border-radius:14px;background:#1c1c20;border:1px solid rgba(255,255,255,.08);text-align:left}',
      '.lm-gcard>i{width:44px;height:44px;border-radius:10px;background:#2a2a30;display:grid;place-items:center;flex:none;color:#d1d1d6}',
      '.lm-gcard>span{flex:1;min-width:0}.lm-gcard b{display:block;font-size:16px;font-weight:800;line-height:1.35}',
      '.lm-gcard small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:12.5px;color:var(--sub);line-height:1.45}',
      '.lm-gcard>svg{flex:none;color:var(--sub)}',
      '.lm-rvbody{margin-top:4px}.lm-rvbody .sec{margin-top:10px}',
      '.lm-rvbody .sec b{display:block;font-size:15px;font-weight:800;color:var(--tx);letter-spacing:-.02em}',
      '.lm-rvbody .sec p{margin:3px 0 0;font-size:14px;line-height:1.6;color:#d1d1d6;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}',
      '.lm-rvbody .sec+.sec{display:none}',
      '.lmx.open .lm-post .lm-rvbody .sec+.sec{display:block}.lmx.open .lm-post .lm-rvbody .sec p{display:block;-webkit-line-clamp:unset}',
      '.lm-ginfo .row{display:flex;gap:12px;padding:9px 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:14px}',
      '.lm-ginfo .row span{width:84px;flex:none;word-break:keep-all;color:var(--sub);font-weight:600}.lm-ginfo .row em{flex:1;font-style:normal;font-weight:600;line-height:1.5}',
      '.lm-ginfo .row small{color:var(--sub);font-weight:500;margin-left:4px}',
      '.lm-gfav{width:100%;height:46px;margin-top:10px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#2b6fd6;color:#fff;font-size:14.5px;font-weight:800}.lm-gfav.on{background:#26262c;color:var(--sub)}',
      '.lm-ginfo a.lm-out{display:flex;align-items:center;justify-content:space-between;margin-top:10px;height:44px;padding:0 14px;border-radius:12px;background:#26262c;color:var(--tx);text-decoration:none;font-size:14px;font-weight:700}',
      '.lm-gchip{max-width:100%;margin-top:8px;height:32px;padding:0 10px 0 8px;border-radius:8px;background:#17171b;border:1px solid rgba(255,255,255,.12);display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--tx)}',
      '.lm-gchip span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-gchip svg{flex:none;color:var(--sub)}.lm-gchip svg:first-child{color:var(--star)}',
      '.lm-gchip:active{background:#26262c}',
      '.lm-gmeta{margin:0;font-size:13px;color:var(--sub)}',
      '.lm-mkt{display:flex;flex-direction:column;gap:8px;margin-top:10px}',
      '.lm-mkt a.lm-out{height:52px;padding:0 14px;border-radius:12px;background:#26262c;color:var(--tx);text-decoration:none;display:flex;align-items:center;gap:12px}',
      '.lm-mkt a.lm-out:active{background:#303038}',
      '.lm-mkt i{flex:none;width:28px;height:28px;border-radius:8px;display:grid;place-items:center;font-style:normal;font-size:14px;font-weight:800;color:#fff}',
      '.lm-mkt span{flex:1;min-width:0}.lm-mkt b{display:block;font-size:14px;font-weight:700}.lm-mkt small{display:block;font-size:11.5px;color:var(--sub)}',
      '.lm-mkt svg{flex:none;color:var(--sub)}',
      '.lm-gl{width:100%;display:block;text-align:left;padding:12px 0;border-bottom:1px solid var(--div)}',
      '.lm-gl:last-child{border-bottom:0}',
      '.lm-gl b{display:block;font-size:14px;font-weight:800;line-height:1.45}.lm-gl small{display:block;margin-top:2px;font-size:12px;color:var(--sub)}',
      '.lm-gpick{display:flex;align-items:center;gap:10px;margin-top:6px;padding:10px 4px 10px 12px;border-radius:12px;background:#26262c}',
      '.lm-gpick span{flex:1;min-width:0}.lm-gpick b{display:block;font-size:14px;font-weight:700;line-height:1.4}.lm-gpick small{display:block;font-size:11.5px;color:var(--sub)}',
      '.lm-gpick button{flex:none;width:44px;height:44px;display:grid;place-items:center;color:var(--sub)}',
      // 장비 후기 (I7)
      '.lm-rvstars{display:flex;align-items:center;gap:6px;margin-top:2px}.lm-rvstars button{width:40px;height:40px;display:grid;place-items:center;color:#34343b}.lm-rvstars button.on{color:var(--star)}.lm-rvstars em{font-style:normal;margin-left:6px;font-size:15px;font-weight:700;color:var(--sub)}',
      '.lm-rvtags{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}',
      '.lm-rvtags button{min-height:34px;padding:0 12px;border-radius:17px;background:#26262c;font-size:13px;font-weight:700;color:var(--sub)}',
      '.lm-rvtags button.on.pro{background:rgba(52,211,153,.14);color:#34d399;box-shadow:inset 0 0 0 1.5px rgba(52,211,153,.4)}',
      '.lm-rvtags button.on.con{background:rgba(248,113,113,.14);color:#f87171;box-shadow:inset 0 0 0 1.5px rgba(248,113,113,.4)}',
      '.lm-rvtags button.etc{background:none;color:var(--tx);box-shadow:inset 0 0 0 1.5px #3a3a42}',
      '.lm-rvsum{margin-top:8px;display:flex;flex-direction:column;gap:6px}',
      '.lm-rvsum .top{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;color:var(--sub)}',
      '.lm-rvsum .stars{display:flex;gap:2px;color:var(--star)}',
      '.lm-rvsum .tags{display:flex;flex-wrap:wrap;gap:4px}.lm-rvsum .tags span{height:24px;padding:0 9px;border-radius:12px;font-size:12px;font-weight:700;display:inline-flex;align-items:center}',
      '.lm-rvsum .tags .pro{background:rgba(52,211,153,.14);color:#34d399}.lm-rvsum .tags .con{background:rgba(248,113,113,.14);color:#f87171}',
      '.lm-gsum{margin-top:16px}.lm-gsum .score{display:flex;align-items:center;gap:14px}.lm-gsum .score b{font-size:38px;font-weight:800;letter-spacing:-.04em;line-height:1}',
      '.lm-gsum .score small{display:block;margin-top:5px;font-size:12px;color:var(--sub)}',
      '.lm-gcnt{display:flex;align-items:center;gap:10px;padding:5px 0;font-size:14px;font-weight:700}.lm-gcnt span{width:132px;flex:none}.lm-gcnt i{flex:1;height:6px;border-radius:3px;background:#2e2e35;position:relative;overflow:hidden}',
      '.lm-gcnt i i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;opacity:.85}.lm-gcnt b{width:40px;text-align:right;font-weight:800}',
      // 투표: 보기 버튼 → 고른 뒤 막대
      '.lm-poll{margin-top:10px;display:flex;flex-direction:column;gap:6px}',
      '.lm-popt{width:100%;min-height:42px;padding:9px 14px;border-radius:12px;border:1.5px solid #34343a;font-size:14px;font-weight:700;text-align:left;line-height:1.4;transition:border-color .15s,background .15s}',
      '.lm-popt:active{background:#1c1c20;border-color:var(--blue)}',
      'button.lm-pbar{width:100%;text-align:left;cursor:pointer}button.lm-pbar:active{opacity:.75}',
      '.lm-pbar{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:42px;padding:9px 14px;border-radius:12px;background:#1c1c20;overflow:hidden;font-size:14px;line-height:1.4}',
      '.lm-pbar i{position:absolute;left:0;top:0;bottom:0;background:#2e2e34;transition:width .5s var(--ease)}',
      '.lm-pbar.top i{background:color-mix(in srgb,var(--blue) 34%,#1c1c20)}',
      '.lm-pbar span,.lm-pbar b{position:relative;display:inline-flex;align-items:center;gap:5px}',
      '.lm-pbar span{font-weight:600}.lm-pbar.mine span{font-weight:800}',
      '.lm-pbar b{flex:none;font-weight:800;font-variant-numeric:tabular-nums}',
      '.lm-pmeta{margin-top:2px;font-size:11.5px;color:var(--sub)}',
      // TOP 3 설문 (I6): 1·2·3위 칸 → 올린 뒤 순위표
      '.lm-t3{margin-top:10px;display:flex;flex-direction:column;gap:8px;cursor:auto}',
      '.lm-t3r{display:flex;align-items:center;gap:10px}',
      '.lm-t3n{flex:none;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;font-size:13px;font-weight:800;color:#111}',
      '.lm-t3n.n1{background:#f5b93a}.lm-t3n.n2{background:#c7c9d1}.lm-t3n.n3{background:#d08a4e}',
      '.lm-t3in{flex:1;min-width:0;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 4px 0 12px;border-radius:12px;border:1.5px solid #34343a;background:#1c1c20}',
      '.lm-t3in>svg{flex:none;color:var(--sub)}',
      '.lm-t3in span{flex:0 0 auto;min-width:0;max-width:72%;font-size:14px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3in small{flex:1 1 auto;min-width:0;font-size:12px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3in button{flex:none;width:36px;height:36px;display:grid;place-items:center;color:var(--sub)}',
      '.lm-t3in input{flex:1;min-width:0;height:42px;padding:0;background:none;border:0;border-radius:0;outline:none!important;box-shadow:none!important;color:inherit;font:inherit;font-size:16px}',
      '.lm-t3in input::placeholder{color:var(--sub);font-size:14px}',
      '.lm-t3in:focus-within{border-color:var(--blue)}',
      '.lm-t3sg{margin:-2px 0 2px 38px;border-radius:12px;background:#26262c;overflow:hidden}',
      '.lm-t3sg button{width:100%;display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 14px;font-size:13.5px;text-align:left}',
      '.lm-t3sg button+button{border-top:1px solid var(--div)}',
      '.lm-t3sg b{flex:1;min-width:0;font-weight:700}.lm-t3sg small{flex:none;max-width:45%;color:var(--sub);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3sg .own{color:var(--sub);font-size:12.5px}',
      '.lm-t3tease{font-size:12.5px;line-height:1.5;color:var(--sub)}.lm-t3tease b{color:#f5b93a;font-weight:800}',
      '.lm-t3go{display:flex;gap:8px}.lm-t3go .lm-btn{flex:1;margin:0}',
      '.lm-t3mine{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--sub)}',
      '.lm-t3mine b{min-width:0;color:var(--tx);font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3mine button{flex:none;margin-left:auto;min-height:32px;padding:0 4px;color:var(--blue);font-weight:700;font-size:12.5px}',
      '.lm-t3rk{display:flex;align-items:center;gap:10px;padding:9px 2px;border-top:1px solid var(--div)}',
      '.lm-t3rk .no{flex:none;width:22px;text-align:center;font-size:15px;font-weight:800;color:var(--sub);font-variant-numeric:tabular-nums}',
      '.lm-t3rk.r1 .no{color:#f5b93a}.lm-t3rk.r2 .no{color:#c7c9d1}.lm-t3rk.r3 .no{color:#d08a4e}',
      '.lm-t3rk .bd{flex:1;min-width:0}',
      '.lm-t3rk .nm{display:flex;align-items:center;gap:6px;font-size:14px;font-weight:700;min-width:0}',
      '.lm-t3rk .nm span{flex:0 0 auto;min-width:0;max-width:72%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3rk .nm small{flex:0 1 auto;min-width:0;font-weight:500;font-size:12px;color:var(--sub);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.lm-t3rk .me{flex:none;font-size:10.5px;font-weight:800;color:var(--blue);background:color-mix(in srgb,var(--blue) 16%,transparent);border-radius:5px;padding:1px 5px}',
      '.lm-t3rk .bar{height:5px;margin-top:6px;border-radius:3px;background:#26262c;overflow:hidden}',
      '.lm-t3rk .bar i{display:block;height:100%;border-radius:3px;background:var(--blue)}.lm-t3rk.r1 .bar i{background:#f5b93a}',
      '.lm-t3rk .sub{margin-top:4px;font-size:11.5px;color:var(--sub)}',
      '.lm-t3rk .pt{flex:none;font-size:13px;font-weight:800;font-variant-numeric:tabular-nums}',
      '.lm-t3more{min-height:42px;border-radius:12px;border:1px solid #34343a;font-size:13px;font-weight:700}',
      '.lm-popt-in{display:flex;align-items:center;gap:6px}.lm-popt-in .lm-in{flex:1;min-width:0}',
      '.lm-popt-in button{flex:none;width:32px;height:32px;display:grid;place-items:center;color:var(--sub)}',
      '.lm-private{display:inline-flex;align-items:center;gap:4px;margin-top:6px;font-size:11.5px;color:var(--sub)}',
      '.lm-empty{padding:36px 0;text-align:center;font-size:13px;line-height:1.6;color:var(--sub)}',
      '.lm-kv{display:flex;justify-content:space-between;gap:14px;padding:7px 0;font-size:13.5px}',
      '.lm-kv span{flex:none;color:var(--sub)}',
      '.lm-kv b{font-weight:600;text-align:right}',
      '.lm-desc{margin:10px 0 0;font-size:13.5px;line-height:1.65;color:#d1d1d6;white-space:pre-wrap}',
      '.lm-poster{display:block;width:100%;height:auto;object-fit:contain;border-radius:14px;margin:2px 0 10px;background:#17171b}', // 세로로 긴 포스터도 잘리지 않게 원본 비율로
      '.lm-src{flex:none;width:48px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:4px;align-self:center}',
      '.lm-src b{display:grid;place-items:center;width:22px;height:16px;border-radius:4px;background:#2a2a30;color:#fff;font-size:9px;font-weight:800;line-height:1}',
      '.lm-src.yt b{background:#ff0033}',
      '.lm-src.yt b:before{content:"";border-style:solid;border-width:3px 0 3px 5px;border-color:transparent transparent transparent #fff}',
      '.lm-src small{font-size:9px;font-weight:800;letter-spacing:0;color:var(--sub)}',
      '.lm-advisor{margin:2px 0 12px;padding:12px 14px;border-radius:12px;background:#17171b}',
      '.lm-advisor b{display:block;font-size:13.5px;font-weight:800;line-height:1.4}',
      '.lm-advisor p{margin:6px 0 0;font-size:12.5px;line-height:1.6;color:var(--sub);white-space:pre-wrap}',
      '.lm-yt{display:block;margin:0 0 14px;border-radius:14px;overflow:hidden;background:#17171b;color:inherit;text-decoration:none}',
      '.lm-yt img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover}',
      '.lm-yt span{display:block;padding:10px 14px;font-size:13px;font-weight:700}',
      '.lm-tv{width:88%;aspect-ratio:16/9;margin:2px auto 14px;border-radius:14px;overflow:hidden;background:#17171b}',
      '.lm-tv.short{width:min(70%,236px);aspect-ratio:9/16}',
      '.lm-tv-play{position:relative;display:block;width:100%;height:100%;padding:0}',
      '.lm-tv-play img,.lm-tv iframe{display:block;width:100%;height:100%;border:0;object-fit:cover}',
      '.lm-tv-btn{position:absolute;left:50%;top:50%;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;background:rgba(0,0,0,.6);display:grid;place-items:center}',
      '.lm-tv-btn:before{content:"";margin-left:4px;border-style:solid;border-width:10px 0 10px 16px;border-color:transparent transparent transparent #fff}',
      '.lm-blog{display:flex;align-items:center;justify-content:space-between;margin:0 0 14px;padding:14px 16px;border-radius:14px;background:#17171b;color:var(--tx);text-decoration:none;font-size:14px;font-weight:700}',
      '.lm-gcap{margin:16px 0 2px;font-size:11.5px;font-weight:700;color:var(--sub)}',
      '.lm-guide .lm-desc{margin:8px 0 0;font-size:13px;line-height:1.7;color:#8d8d96}',
      '.lm-block{margin-top:28px}',
      '.lm-block .lm-sec{margin:0;font-size:17px;font-weight:800;letter-spacing:-.03em;line-height:1.35;color:#f7f7f8}',
      '.lm-block .lm-desc{margin:8px 0 0}',
      '.lm-gear{margin-top:12px}',
      '.lm-guide .lm-item b{font-size:14.5px;font-weight:700;color:#f2f2f3}',
      '.lm-guide .lm-item small{color:#6f6f78}',
      '.lm-guide .lm-item em{font-size:12px;font-weight:600;color:#9a9aa3}',
      '.lm-gear .lm-item:last-child{border-bottom:0}',
      '.lm-item{display:flex;gap:10px;align-items:center;padding:9px 0;font-size:13.5px;color:inherit;text-decoration:none;border-bottom:1px solid var(--div)}',
      '.lm-item .nm{flex:1;min-width:0}',
      '.lm-item b{display:block;font-weight:600}',
      '.lm-item small{display:block;margin-top:2px;font-size:12px;line-height:1.45;color:var(--sub)}',
      '.lm-item em{flex:none;font-style:normal;font-size:12px;text-align:right;color:var(--tx);font-variant-numeric:tabular-nums}',
      '.lm-item svg{flex:none;color:var(--faint)}',
      '.lm-faq-q{width:100%;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 0;font-size:14px;font-weight:800;line-height:1.4;text-align:left}',
      '.lm-btn{flex:1;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:14px;font-weight:700;background:#2a2a30;color:var(--tx);text-decoration:none;transition:transform .15s,opacity .2s,background .2s}',
      '.lm-btn:active{transform:scale(.97)}',
      '.lm-btn.sm{height:40px;border-radius:12px;font-size:13px}',
      '.lm-btn.main{flex:1.6;background:var(--accent-fill);color:var(--on-accent)}',
      '.lm-btn:disabled{opacity:.35;pointer-events:none}',
      '.lm-hint{margin:8px 0 0;font-size:13px;line-height:1.55;color:var(--sub)}',
      // 자유게시판 추천순·제목 줄 (I28)
      '.lm-bsort{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0 2px}',
      '.lm-bsort>span{font-size:12px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lm-sseg{flex:none;display:flex;background:#1c1c20;border-radius:10px;padding:3px}',
      '.lm-sseg button{font-size:13px;font-weight:700;color:var(--sub);padding:6px 13px;border-radius:8px;transition:background .15s,color .15s}',
      '.lm-sseg button.on{background:#3a3a40;color:#fff}',
      '.lm-pinbox{margin:10px 0 4px;border:1px solid rgba(255,255,255,.08);border-radius:14px;background:#0c0d10;padding:0 14px}',
      '.lm-pinbox>.lmx:last-child{border-bottom:0}',
      '.lm-wait{margin:16px 0 4px}',
      '.lm-wh{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px}',
      '.lm-wh b{font-size:15px;font-weight:800;color:var(--tx)}',
      '.lm-wr{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:0 20px;scroll-padding:0 20px;scroll-snap-type:x proximity}',
      '.lm-wr::-webkit-scrollbar{display:none}',
      '.lm-wc{flex:0 0 250px;display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;background:#16161a;text-align:left;color:var(--tx);scroll-snap-align:start}',
      '.lm-wc:active{opacity:.7}',
      '.lm-wc img,.lm-wc i{flex:none;width:52px;height:52px;border-radius:10px;object-fit:cover;background:#222228;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:700;color:var(--sub);text-align:center;line-height:1.25}',
      '.lm-wx{flex:1;min-width:0}',
      '.lm-wx b{display:block;font-size:13.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lm-wx small{display:block;margin-top:2px;font-size:11.5px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lm-wx em{display:inline-flex;align-items:center;margin-top:6px;height:26px;padding:0 10px;border-radius:13px;background:rgba(76,148,248,.16);color:#7fb2ff;font-style:normal;font-size:12px;font-weight:700}',
      '.lmx.cmp:not(.open)>.lm-post{display:none}',
      '.lmx.cmp.open>.lm-crow{display:none}',
      '.lm-crow{display:flex;align-items:center;gap:12px;padding:13px 0;cursor:pointer;transition:opacity .15s}',
      '.lm-crow:active{opacity:.6}',
      '.lm-crow.pin{gap:8px;padding:12px 0}',
      '.lm-ptag{flex:none;font-style:normal;font-size:11px;font-weight:800;color:var(--star);border:1px solid rgba(255,195,66,.55);border-radius:5px;padding:1px 5px}',
      '.lm-pt{flex:1;min-width:0;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.lm-crow.pin small{flex:none;font-size:12px;font-weight:700;color:#60a5fa}',
      '.lm-rk{flex:none;width:20px;text-align:center;font-size:15px;font-weight:800;color:#5c5c63;font-variant-numeric:tabular-nums}',
      '.lm-rk.top{color:var(--star)}',
      '.lm-ctx{flex:1;min-width:0}',
      '.lm-ct{font-size:15px;font-weight:700;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.lm-cm{display:flex;align-items:center;gap:8px;margin-top:5px;font-size:12px;color:var(--sub);white-space:nowrap;min-width:0}',
      '.lm-cm>span{display:inline-flex;align-items:center;gap:2px}',
      '.lm-cm>span:first-of-type{min-width:0;overflow:hidden;text-overflow:ellipsis;display:block}',
      '.lm-cm em{flex:none;font-style:normal;font-weight:700;color:var(--star)}',
      '.lm-cm .lk svg{color:var(--pink)}',
      '.lm-cth{flex:none;width:56px;height:56px;border-radius:10px;object-fit:cover;background:#1c1c20}',
      '.lm-hotend{margin:18px 0 0;text-align:center;font-size:13px;color:var(--sub)}',
      '.lm-hotend button{font-weight:700;color:#60a5fa}',
      '.lm-fabw{position:sticky;bottom:16px;height:0;display:flex;justify-content:flex-end;pointer-events:none;z-index:2}',
      '.lm-fab{pointer-events:auto;transform:translateY(-100%);display:inline-flex;align-items:center;gap:6px;height:48px;padding:0 20px;border-radius:24px;background:var(--tx);color:#000;font-size:15px;font-weight:800;box-shadow:0 6px 20px rgba(0,0,0,.5)}',
      '.lm-fab:active{transform:translateY(-100%) scale(.97)}',
      '.lm-gl .lk{display:inline-flex;align-items:center;gap:2px;vertical-align:-1px}.lm-gl .lk svg{color:var(--pink)}',
      '.lm-best{display:inline-block;margin-bottom:6px;font-size:11px;font-weight:800;color:var(--star);border:1px solid rgba(255,195,66,.55);border-radius:5px;padding:1px 6px}',
      '.lm-win{position:absolute;top:0;bottom:0;left:0;right:0;z-index:1;max-width:480px;margin:0 auto;display:flex;flex-direction:column;background:var(--bg);box-shadow:-14px 0 34px rgba(0,0,0,.5);pointer-events:auto;transform:translateX(105%);transition:transform .42s var(--ease)}',
      '.lm-win.on{transform:none}',
      '.lmw-top{flex:none;position:relative;z-index:2;padding:calc(4px + env(safe-area-inset-top,0px)) 20px 0;background:var(--bg)}',
      '.lmw-bar{height:48px;display:flex;align-items:center;justify-content:space-between}',
      '.lmw-back{width:40px;height:40px;margin-left:-10px;display:grid;place-items:center;border-radius:50%}',
      '.lmw-back:active{background:rgba(255,255,255,.06)}',
      '.lmw-mini{font-size:15px;font-weight:800;opacity:0;transition:opacity .2s}',
      '.lmw-adm{min-width:40px;font-size:12px;font-weight:700;color:var(--star);text-align:right}',
      '.lmw-big{margin:2px 0 8px;max-height:32px;overflow:hidden;font-size:21px;font-weight:800;letter-spacing:-.03em;line-height:1.3;transition:max-height .3s var(--ease),opacity .2s,margin .3s}',
      '.lm-win.collapsed .lmw-big{max-height:0;opacity:0;margin:0}',
      '.lm-win.collapsed .lmw-mini{opacity:1}',
      '.lm-win .lmh-menu{margin:0 -20px;padding:4px 20px 8px}',
      '.lmw-track{flex:1;min-height:0;display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scrollbar-width:none;overscroll-behavior-x:contain}',
      '.lmw-track::-webkit-scrollbar{display:none}',
      '.lmw-pane{flex:0 0 100%;min-width:0;height:100%;overflow-y:auto;overscroll-behavior-y:contain;scroll-snap-align:start;scroll-snap-stop:always;padding:0 20px calc(40px + env(safe-area-inset-bottom,0px));-webkit-overflow-scrolling:touch}',
      '.lm-scrim{position:absolute;inset:0;z-index:2;background:rgba(0,0,0,.55);opacity:0;transition:opacity .35s;pointer-events:auto}',
      '.lm-scrim.on{opacity:1}',
      '.lm-sheet{position:absolute;left:0;right:0;bottom:0;z-index:3;max-width:480px;max-height:92%;margin:0 auto;overflow-y:auto;overscroll-behavior:contain;padding:0 20px calc(16px + env(safe-area-inset-bottom,0px));background:#1c1c20;border-radius:24px 24px 0 0;transform:translateY(100%);transition:transform .45s var(--ease);pointer-events:auto}',
      '.lm-sheet.on{transform:none}',
      '.lm-sheet.drag{transition:none}',
      '.lm-grab{position:sticky;top:0;z-index:1;display:flex;justify-content:center;padding:10px 0 14px;background:#1c1c20;touch-action:none;cursor:grab}',
      '.lm-grab i{width:36px;height:4px;border-radius:2px;background:#3a3a40}',
      '.lm-sheet h3{margin:4px 0 8px;font-size:20px;font-weight:800;letter-spacing:-.03em;line-height:1.4}',
      '.lm-ssub{margin:0 0 8px;font-size:12.5px;color:var(--sub);line-height:1.5}',
      '.lm-sheet .lm-btn{width:100%;margin-top:18px}',
      '.lm-ta{display:block;width:100%;min-height:96px;padding:10px 0;border:0;border-bottom:2px solid #2e2e34;background:none;color:var(--tx);font-size:16px;line-height:1.6;outline:none;resize:vertical;-webkit-user-select:text;user-select:text}',
      '.lm-in{display:block;width:100%;height:44px;padding:0;border:0;border-bottom:2px solid #2e2e34;background:none;color:var(--tx);font-size:16px;font-weight:600;outline:none;border-radius:0;transition:border-color .2s;color-scheme:dark;-webkit-user-select:text;user-select:text}',
      '.lm-in:focus,.lm-ta:focus{border-color:var(--blue)}',
      '.lm-ta::placeholder,.lm-in::placeholder{color:var(--faint)}',
      '.lm-lbl{display:block;margin:20px 0 4px;font-size:13px;font-weight:700;color:var(--sub)}',
      '.lm-lbl b{color:#ff6b6b;font-weight:700}',
      // 글쓰기 양식 (대표님 11-17: 밑줄 칸이라 고르기 창과 한 흐름으로 안 보인다) 채운 상자 칸, 큰 사진 칸, 아래 고정 단추
      '.lm-pform .lm-in,.lm-pform .lm-ta{border:0;border-radius:12px;background:#26262c;transition:box-shadow .2s}',
      '.lm-pform .lm-in{height:48px;padding:0 14px;font-weight:500}',
      '.lm-pform .lm-ta{padding:12px 14px;resize:none}',
      '.lm-pform .lm-in:focus,.lm-pform .lm-ta:focus{box-shadow:inset 0 0 0 1.5px var(--blue)}',
      '.lm-pform .lm-lbl{margin:18px 0 8px}',
      '.lm-pform .lm-chipline{gap:6px;font-size:13.5px;font-weight:600}',
      '.lm-pform .lm-chipline button{min-height:36px;padding:0 14px;border-radius:18px;background:#26262c;color:#c7c7cc}',
      '.lm-pform .lm-chipline button.on{background:var(--tx);color:#000}',
      '.lm-phrow{display:flex;gap:8px;margin-top:10px;overflow-x:auto;scrollbar-width:none}.lm-phrow::-webkit-scrollbar{display:none}',
      '.lm-phrow .lm-thumbs{flex-wrap:nowrap;margin:0}',
      '.lm-addph{flex:none;width:84px;height:96px;border-radius:12px;background:#26262c;box-shadow:inset 0 0 0 1.5px #34343c;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;color:#c7c7cc;font-size:12.5px;font-weight:700;cursor:pointer}',
      '.lm-addph:active{opacity:.7}.lm-addph b{color:var(--tx)}',
      '.lm-go{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom,0px));z-index:1;margin:20px -20px 0;padding:14px 20px calc(16px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(28,28,32,0),#1c1c20 14px)}',
      '.lm-sheet .lm-go .lm-btn{margin-top:0;transition:opacity .2s}',
      '.lm-go .lm-btn.off{opacity:.4}',
      '.lm-go .lm-hint{text-align:center}',
      '.lm-pform [data-popts]{display:flex;flex-direction:column;gap:10px}',
      '.lm-two{display:flex;gap:12px}.lm-two>*{flex:1;min-width:0}',
      '.lm-chipline{display:flex;flex-wrap:wrap;gap:4px 20px;margin:4px 0 2px;font-size:15.5px;font-weight:700;color:var(--faint)}',
      // 단추는 글꼴을 물려받지 않아 얇고 작게 보였다(대표님 11-07). 누르기 쉽게 높이도 준다
      '.lm-chipline button{font:inherit;color:inherit;min-height:36px;letter-spacing:-.01em}',
      '.lm-chipline button.on{color:var(--blue)}',
      // 글쓰기 고르기·질문하기 (11-17 시안 2·3)
      '.lm-pkgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}',
      '.lm-pk{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:10px;padding:13px;border-radius:16px;background:#1f1f24;text-align:left;color:var(--tx)}',
      '.lm-pk:active{opacity:.75}',
      '.lm-pk i{display:grid;place-items:center;width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.07)}',
      '.lm-pk b{display:block;font-size:15.5px;font-weight:700}',
      '.lm-pk small{display:block;margin-top:4px;font-size:12.5px;color:#a1a1a8;line-height:1.45;word-break:keep-all}',
      '.lm-pk.big{grid-column:span 2;flex-direction:row;align-items:center;gap:14px;background:linear-gradient(120deg,rgba(43,111,214,.3),rgba(43,111,214,.08));box-shadow:inset 0 0 0 1px rgba(76,148,248,.35)}',
      '.lm-pk.big i{width:48px;height:48px;background:var(--accent-fill);color:#fff}',
      '.lm-pk.big span{flex:1;min-width:0}.lm-pk.big b{font-size:17px}',
      '.lm-pk.k-story i{color:#34d399}.lm-pk.k-gear i{color:var(--star)}.lm-pk.k-poll i{color:#7fb2ff}.lm-pk.k-suggestion i{color:#c7c7cc}',
      '.lm-askgo{display:flex;align-items:center;justify-content:center;gap:8px;width:100%}',
      '.lm-switch{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;font-size:13.5px;border-bottom:1px solid var(--div)}',
      '.lm-switch i{flex:none;position:relative;width:44px;height:26px;border-radius:13px;background:#3a3a40;transition:background .2s}',
      '.lm-switch i::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .2s var(--ease)}',
      '.lm-switch.on i{background:var(--accent-fill)}.lm-switch.on i::after{transform:translateX(18px)}',
      '.lm-sugg{margin:4px 0 0;border-radius:12px;background:#26262c;overflow:hidden}',
      '.lm-sugg button{width:100%;display:flex;justify-content:space-between;gap:10px;padding:10px 14px;font-size:13.5px;text-align:left}',
      '.lm-sugg button+button{border-top:1px solid var(--div)}',
      '.lm-sugg small{flex:none;color:var(--sub)}',
      '.lm-picked{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;font-size:12.5px;color:var(--blue)}',
      '.lm-edit-item{padding:10px 0;border-bottom:1px solid var(--div)}',
      '.lm-edit-item .top{display:flex;align-items:center;gap:10px;font-size:13.5px}',
      '.lm-edit-item .top b{flex:1;min-width:0;font-weight:500}',
      '.lm-edit-item .top em{font-style:normal;font-size:11.5px;color:var(--sub)}',
      '.lm-edit-item .lm-in{height:38px;font-size:16px;font-weight:500;border-bottom-width:1px}',
      '.lm-edit-item .top button{flex:none;width:32px;height:32px;display:grid;place-items:center;border-radius:50%;color:var(--sub)}',
      '.lm-edit-item .top button:active{background:rgba(255,255,255,.06)}',
      '.lm-edit-item .wrow{display:flex;gap:12px}.lm-edit-item .wrow>.lm-in{flex:1}',
      '.lm-edit-item .prow{display:flex;gap:12px;margin-top:8px}.lm-edit-item .prow>.lm-in{flex:1}',
      '.lm-btn.main.red{background:#e5484d}',
      '.lmw-edge{position:absolute;top:calc(52px + env(safe-area-inset-top,0px));bottom:0;left:0;z-index:3;width:20px;touch-action:pan-y}',
      '.lmw-big{display:block}',
      '.lm-sheet .lmx-btns .lm-btn{margin-top:0}',
      '.lm-sheet .lmx-btns{margin-top:18px}',
      '.lm-prev{display:block;width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin-top:8px;background:#17171b}',
      '.lm-file{display:inline-flex;align-items:center;gap:6px;margin-top:8px;min-height:40px;font-size:15px;font-weight:700;color:var(--blue)}',
      '.lm-toast{position:absolute;left:50%;bottom:20px;z-index:4;max-width:calc(100% - 40px);display:flex;align-items:center;gap:10px;padding:12px 16px 12px 12px;border-radius:14px;background:#2c2c34;color:var(--tx);font-size:13.5px;font-weight:600;white-space:nowrap;box-shadow:0 8px 30px rgba(0,0,0,.45);pointer-events:none;opacity:0;transform:translate(-50%,16px);transition:transform .4s var(--ease),opacity .3s}',
      '.lm-toast.on{opacity:1;transform:translate(-50%,0)}',
      '.lm-toast i{flex:none;width:20px;height:20px;border-radius:50%;background:var(--blue);display:grid;place-items:center;color:#fff}',
      '.lm-toast.err i{background:#ff5b5b}',
      '.lm-toast span{overflow:hidden;text-overflow:ellipsis}',
      // P4: 회원 쓰기
      '.lm-act:active{background:rgba(255,255,255,.06)}',
      '.lm-act[disabled]{opacity:.5}',
      '.lmx-cm .lm-cm-acts{display:flex;gap:14px;margin-top:4px;font-size:11px;color:var(--faint)}',
      '.lmx-cm .lm-cm-acts button{font-weight:600}',
      '.lmx-cm .lm-cm-acts .red{color:#ff6b6b}',
      '.lmx-compose{display:flex;align-items:center;gap:8px;margin-top:6px;padding-top:8px;border-top:1px solid var(--div)}',
      '.lmx-compose input{flex:1;min-width:0;height:40px;padding:0;border:0;background:none;color:var(--tx);font-size:16px;outline:none;-webkit-user-select:text;user-select:text}',
      '.lmx-compose input::placeholder{color:var(--faint)}',
      '.lmx-compose button{flex:none;height:32px;padding:0 14px;border-radius:16px;background:var(--tx);color:var(--bg);font-size:12.5px;font-weight:700}',
      '.lmx-compose button:disabled{opacity:.4}',
      '.lmx-login{margin-top:8px;font-size:12.5px;font-weight:700;color:var(--blue)}',
      '.lm-bigstars{display:flex;gap:6px;margin:10px 0 6px}',
      '.lm-bigstars button{font-size:38px;line-height:1;color:#2e2e34;transition:color .15s}',
      '.lm-bigstars button.on{color:var(--star);animation:lmPop .35s var(--ease) backwards}',
      '.lm-slabel{margin-bottom:6px;font-size:13.5px;font-weight:600;color:var(--sub)}',
      '.lm-thumbs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}',
      // 글쓰기 미리보기도 원래 비율대로: 높이 96px에 폭은 비율대로(76~180px)
      '.lm-thumb{position:relative;min-width:76px;height:96px;border-radius:12px;overflow:hidden;background:#26262c;display:grid;place-items:center;font-size:11px;color:var(--sub)}',
      '.lm-thumb img{display:block;width:auto;min-width:76px;max-width:180px;height:96px;object-fit:cover}',
      '.lm-thumb .rvp{top:auto;right:auto;left:0;bottom:0;width:100%;height:24px;border-radius:0;background:rgba(0,0,0,.55);font-size:11px;font-weight:800;color:#fff}',
      '.lm-thumb .rvp.on{background:var(--blue-fill,#2b6fd6)}.lm-thumb.rvon{box-shadow:inset 0 0 0 2px var(--blue)}',
      '.lm-gcard>i.ph{width:64px;height:64px;border-radius:12px;overflow:hidden}.lm-gcard>i.ph img{width:100%;height:100%;object-fit:cover}',
      '.lm-gphoto{margin-top:14px;width:100%;height:210px;border-radius:16px;overflow:hidden;background:#26262c;position:relative}.lm-gphoto img{width:100%;height:100%;object-fit:cover}',
      '.lm-gphoto span{position:absolute;left:10px;bottom:10px;height:24px;padding:0 9px;border-radius:12px;background:rgba(0,0,0,.6);color:#fff;font-size:12px;font-weight:700;display:inline-flex;align-items:center}',
      '.lm-gphotos{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}.lm-gphotos img{width:104px;height:104px;border-radius:12px;object-fit:cover;flex:none;background:#26262c}',
      '.lm-thumb button{position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:50%;background:rgba(0,0,0,.65);color:#fff;display:grid;place-items:center}',
      '.lm-chipline button:disabled{opacity:.45;cursor:default}',
      '.lm-revhead{display:flex;align-items:baseline;gap:10px;margin:18px 0 2px}',
      '.lm-revhead b{font-size:26px;font-weight:900;letter-spacing:-.05em;font-variant-numeric:tabular-nums}',
      '.lm-revhead .lm-cnt{font-size:12.5px;color:var(--sub)}',
      '.lm-revhead .lm-stars{font-size:13.5px}',
      '.lm-back-all{display:inline-flex;align-items:center;gap:2px;margin-top:14px;font-size:12.5px;font-weight:700;color:var(--sub)}',
      '.lm-mine{display:inline-block;margin-left:6px;padding:0 5px;border-radius:4px;font-size:9.5px;font-weight:700;color:var(--blue);border:1px solid rgba(49,130,246,.45)}',
      // P5: 달력·패킹 연동 (행사 펼침 안에서 두 가지 고르기)
      '.lm-cal-row{margin-top:8px}',
      '.lm-cal-row>.lm-btn,.lm-kit-row>.lm-btn{width:100%}',
      '.lm-kit-row{margin-top:14px;display:flex;gap:8px}',
      '.lm-btn.ok{background:#1f3a63;color:#cfe0ff}',
      '.lmx-sub{display:grid;grid-template-rows:0fr;transition:grid-template-rows .3s var(--ease)}',
      '.lmx-sub>div{overflow:hidden;min-height:0}',
      '.lmx.cal .lmx-sub{grid-template-rows:1fr}',
      '.lm-pick{width:100%;display:flex;align-items:center;gap:12px;padding:12px 0;text-align:left}',
      '.lm-pick+.lm-pick{border-top:1px solid var(--div)}',
      '.lmx-sub .lm-pick:first-child{margin-top:6px}',
      '.lm-radio{flex:none;width:24px;height:24px;border-radius:50%;border:2px solid #3a3a40;display:grid;place-items:center;color:#fff;transition:background .2s,border-color .2s}',
      '.lm-pick.on .lm-radio{background:var(--blue);border-color:var(--blue)}',
      '.lm-radio svg{opacity:0;transform:scale(.4);transition:.25s var(--ease)}',
      '.lm-pick.on .lm-radio svg{opacity:1;transform:none}',
      '.lm-pick b{display:block;font-size:14px;font-weight:700}',
      '.lm-pick small{display:block;margin-top:3px;font-size:11.5px;line-height:1.45;color:var(--sub)}',
      '.lm-pick[disabled]{opacity:.5}',
      '@media (prefers-reduced-motion:reduce){#okbmLoungeLayer *,#okbmLoungeHome *{animation:none !important;transition:none !important}}',
      // 지도 페이지 하단 독은 safe-area 대체값이 0px(홈은 8px)
      IS_MAP ? '#okbmLoungeLayer{bottom:calc(56px + env(safe-area-inset-bottom,0px))}' : ''
    ].join('\n');
    document.head.appendChild(css);
  }

  // ---------- 데이터 (window.supabaseClient, RLS가 권한을 가른다) ----------
  const POST_COLS = 'id,user_id,nickname,category,title,body,photos,is_private,likes_count,comments_count,created_at,poll_options,poll_ends_at,poll_kind,poll_source,is_pinned,gear_kind,gear_id,gear_name,gear_cat,gear_review';
  const postsBy = {}; // cat → { rows, done, loading }

  async function q(builder) {
    const res = await builder;
    if (res && res.error) throw res.error;
    return res ? res.data : null;
  }
  // 누구에게나 같은 공개 표(행사·가이드·할인·소식)는 Cloudflare 보관함(workers/public-cache)에서 받는다.
  // 관리자는 숨긴 행도 봐야 해서 Supabase를 바로 본다. 보관함이 안 되면 Supabase로 받는다.
  const PUBLIC_CACHE = 'https://romantic-public-cache.ggumfree.workers.dev';
  async function publicRows(table, builder) {
    if (!D.admin && builder.url) {
      try {
        const r = await fetch(PUBLIC_CACHE + '/rest/v1/' + table + builder.url.search, { cache: 'no-store' });
        if (r.ok) return await r.json();
      } catch (e) { console.warn('[lounge.js:publicRows]', table, e); }
    }
    return q(builder);
  }
  // 관리자가 고친 뒤: 보관함 판을 바꿔 다른 사람도 바로 새 내용을 받게 한다
  async function purgePublic(table) {
    try {
      if (typeof window.okbmPublicBearer !== 'function') return;
      await fetch(PUBLIC_CACHE + '/purge', {
        method: 'POST',
        headers: { Authorization: window.okbmPublicBearer(), 'content-type': 'application/json' },
        body: JSON.stringify({ tables: [table] }),
      });
    } catch (e) { console.warn('[lounge.js:purgePublic]', table, e); }
  }
  async function loadEvents() {
    const c = sb();
    if (!c) throw new Error('no_client');
    const t = todayKey();
    const rows = await publicRows('lounge_events', c.from('lounge_events').select('*')
      .or('end_date.gte.' + t + ',and(end_date.is.null,start_date.gte.' + t + ')')
      .order('start_date', { ascending: true }).limit(60));
    D.events = Array.isArray(rows) ? rows : [];
  }
  async function loadPastEvents() {
    const c = sb();
    if (!c) return;
    const rows = await publicRows('lounge_events', c.from('lounge_events').select('*').lt('start_date', todayKey())
      .order('start_date', { ascending: false }).limit(30));
    D.pastEvents = (Array.isArray(rows) ? rows : []).filter(function (e) { return evView(e).past; });
  }
  async function loadGuides() {
    const c = sb();
    if (!c) throw new Error('no_client');
    const rows = await publicRows('lounge_guides', c.from('lounge_guides').select('*')
      .order('sort', { ascending: true }).order('created_at', { ascending: true }).limit(100));
    D.guides = Array.isArray(rows) ? rows : [];
  }
  async function loadDeals() {
    const c = sb();
    if (!c) throw new Error('no_client');
    const rows = await publicRows('lounge_deals', c.from('lounge_deals').select('*')
      .order('sort', { ascending: true }).order('created_at', { ascending: true }).limit(80));
    D.deals = Array.isArray(rows) ? rows : [];
  }
  async function loadNews() {
    const c = sb();
    if (!c) throw new Error('no_client');
    const rows = await publicRows('lounge_news', c.from('lounge_news').select('id,kind,title,body,link_url,images,sort,is_active,created_at')
      .order('sort', { ascending: true }).order('created_at', { ascending: false }).limit(60));
    D.news = Array.isArray(rows) ? rows : [];
  }
  // 게시판 칸 열쇠: 'all' · 분류 · 'gear|질문후기|종류'(장비 말머리) · 'gearof|id:장비id' 또는 'gearof|n:이름'(장비 모아 보기)
  function boardKey() { return S.cat === 'gear' ? 'gear|' + S.gkind + '|' + S.gcat : S.cat; }
  // 자유게시판 목록 열쇠: 추천순이면 'hot|분류'(서버 okbm_lounge_hot, I28). 건의는 늘 최신순
  const hotOn = function () { return S.bsort === 'hot' && S.cat !== 'suggestion' && S.cat !== 'gear'; };
  function listKey() { return hotOn() ? 'hot|' + S.cat : boardKey(); }
  // 장비 이름만 다른 같은 장비(띄어쓰기·대소문자, I28 okbm_gear_board names): 맞춘 이름 → 적힌 이름들
  const GN = {};
  const gnKey = function (name) { return String(name || '').replace(/\s+/g, '').toLowerCase(); };
  function gearOfKey(p) { return 'gearof|' + (p.gear_id ? 'id:' + p.gear_id : 'n:' + p.gear_name); }
  function scopeQuery(b, key) {
    if (key === 'all') return b;
    const k = key.split('|');
    if (k[0] === 'gear' && k.length > 1) {
      b = b.eq('category', 'gear').eq('gear_kind', k[1]);
      return k[2] && k[2] !== 'all' ? b.eq('gear_cat', k[2]) : b;
    }
    if (k[0] === 'gearof') {
      const v = key.slice(7);
      if (v.indexOf('id:') === 0) return b.eq('gear_id', v.slice(3));
      const names = GN[gnKey(v.slice(2))];
      return names && names.length > 1 ? b.eq('category', 'gear').in('gear_name', names) : b.eq('category', 'gear').eq('gear_name', v.slice(2));
    }
    return b.eq('category', key);
  }
  async function loadPosts(cat, more) {
    const c = sb();
    if (!c) throw new Error('no_client');
    const key = cat || 'all';
    if (key.indexOf('hot|') === 0) return loadHot(key);
    const st = postsBy[key] || (postsBy[key] = { rows: [], done: false, loading: false });
    if (st.loading || (more && st.done)) return st;
    st.loading = true;
    try {
      let b = c.from('lounge_posts').select(POST_COLS).order('created_at', { ascending: false }).limit(POST_PAGE);
      b = scopeQuery(b, key);
      // 더 보기 기준은 서버가 준 마지막 줄. 알림으로 끼워 넣은 옛 글·방금 쓴 글이 기준을 옮기지 않게 따로 둔다
      if (more && st.cursor) b = b.lt('created_at', st.cursor);
      const rows = await q(b);
      const list = Array.isArray(rows) ? rows : [];
      if (more) {
        const have = new Set(st.rows.map(function (p) { return p.id; }));
        st.rows = st.rows.concat(list.filter(function (p) { return !have.has(p.id); }));
        st.rows.sort(function (a, b2) { return String(b2.created_at).localeCompare(String(a.created_at)); });
      } else {
        // 새로 받을 때도 끼워 넣은 글(알림으로 연 옛 글)은 남긴다
        const extra = st.rows.filter(function (p) { return p.__extra && !list.some(function (x) { return x.id === p.id; }); });
        // 고정한 글(H52)은 첫 쪽에 없어도 따로 받아 맨 위에 둔다. 더 보기 기준(cursor)은 건드리지 않는다
        let pinB = c.from('lounge_posts').select(POST_COLS).eq('is_pinned', true).order('created_at', { ascending: false }).limit(5);
        pinB = scopeQuery(pinB, key);
        const pinned = (await q(pinB).catch(function () { return []; })) || [];
        const pinExtra = (Array.isArray(pinned) ? pinned : []).filter(function (p) { return !list.some(function (x) { return x.id === p.id; }) && !extra.some(function (x) { return x.id === p.id; }); })
          .map(function (p) { return Object.assign(p, { __extra: true }); });
        st.rows = list.concat(extra, pinExtra);
      }
      if (list.length) st.cursor = list[list.length - 1].created_at;
      st.done = list.length < POST_PAGE;
      await Promise.all([loadMyLikes(list.map(function (p) { return p.id; })), loadPolls(list)]);
    } finally {
      st.loading = false;
    }
    return st;
  }
  // 추천순 (I28): 최근 30일 공개 글을 좋아요 → 댓글 → 최근 순으로 서버가 세운 그대로. 고정 글은 빠지므로
  // 위 고정 칸은 그 분류의 최신순 목록(고정 글을 따로 받아 둠)에서 꺼낸다. 더 보기 없음(최대 50개)
  async function loadHot(key) {
    const c = sb();
    if (!c) throw new Error('no_client');
    const cat = key.slice(4) || 'all';
    const st = postsBy[key] || (postsBy[key] = { rows: [], done: true, loading: false });
    if (st.loading) return st;
    st.loading = true;
    try {
      const both = await Promise.all([
        q(c.rpc('okbm_lounge_hot', { p_cat: cat, p_limit: 50 })),
        postsBy[cat] ? null : loadPosts(cat).catch(function () { return null; })
      ]);
      st.rows = (Array.isArray(both[0]) ? both[0] : []).filter(function (p) { return !p.is_pinned; });
      st.done = true;
      await Promise.all([loadMyLikes(st.rows.map(function (p) { return p.id; })), loadPolls(st.rows)]);
    } finally {
      st.loading = false;
    }
    return st;
  }
  // 내가 누른 좋아요 (RLS: 본인 것만 보임). 실패해도 목록은 그대로 보여 준다
  async function loadMyLikes(ids) {
    const c = sb(), me = myId();
    if (!c || !me || !loggedIn()) return;
    const need = ids.filter(function (id) { return id && !D.likeChecked.has(id); });
    if (!need.length) return;
    try {
      const rows = await q(c.from('lounge_post_likes').select('post_id').eq('user_id', me).in('post_id', need));
      need.forEach(function (id) { D.likeChecked.add(id); });
      (Array.isArray(rows) ? rows : []).forEach(function (r) { D.liked.add(r.post_id); });
    } catch (e) { console.warn('[lounge.js:loadMyLikes]', e); }
  }
  // 투표 결과: 참여 수는 누구나, 보기별 수는 내가 했거나 마감된 투표만 온다. 실패해도 목록은 보여 준다
  // TOP 3 설문은 따로 받는다: 참여 수·1위는 누구나, 전체 순위는 내가 답했거나 마감된 것만 (I6)
  async function loadPolls(rows) {
    const c = sb();
    const polls = rows.filter(function (p) { return p.category === 'poll'; });
    const ids = polls.filter(function (p) { return p.poll_kind !== 'top3'; }).map(function (p) { return p.id; });
    const t3 = polls.filter(function (p) { return p.poll_kind === 'top3'; }).map(function (p) { return p.id; });
    if (!c) return;
    await Promise.all([
      ids.length ? q(c.rpc('okbm_poll_results', { p_ids: ids })).then(function (res) {
        (Array.isArray(res) ? res : []).forEach(function (r) { if (r && r.post_id) D.poll[r.post_id] = r; });
      }).catch(function (e) { console.warn('[lounge.js:loadPolls]', e); }) : null,
      t3.length ? q(c.rpc('okbm_top3_results', { p_ids: t3 })).then(function (res) {
        (Array.isArray(res) ? res : []).forEach(function (r) { if (r && r.post_id) D.top3[r.post_id] = r; });
      }).catch(function (e) { console.warn('[lounge.js:loadTop3]', e); }) : null
    ]);
  }
  // 목록에 없는 글 하나 (알림·신고 검수에서 열 때). 없으면 null
  async function loadPostById(id) {
    const c = sb();
    if (!c || !id) return null;
    const rows = await q(c.from('lounge_posts').select(POST_COLS).eq('id', id).limit(1));
    const p = Array.isArray(rows) && rows[0] ? rows[0] : null;
    if (!p) return null;
    await loadPolls([p]);
    const st = postsBy.all || (postsBy.all = { rows: [], done: false, loading: false, cursor: null });
    if (!st.rows.some(function (x) { return x.id === p.id; })) {
      p.__extra = true; // 더 보기 기준(cursor)에는 안 쓴다
      st.rows.push(p);
      st.rows.sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    }
    await loadMyLikes([p.id]);
    return p;
  }
  // 박지 하나의 후기 (후기 탭을 그 박지로 좁혔을 때, 쓰기 시트의 "내 후기")
  async function loadSpotReviews(spotId, more) {
    const c = sb();
    if (!c) throw new Error('no_client');
    const cur = D.spotRev && D.spotRev.spot_id === spotId ? D.spotRev : null;
    const before = more && cur && cur.reviews.length ? cur.reviews[cur.reviews.length - 1].created_at : null;
    const both = await Promise.all([
      q(c.rpc('get_spot_reviews', { p_spot_id: spotId, p_limit: 20, p_before: before })),
      more ? Promise.resolve(null) : q(c.rpc('okbm_spot_tips_summary', { p_spot_id: spotId })).catch(function () { return null; }),
      more ? Promise.resolve(null) : q(c.rpc('okbm_recent_spot_tips', { p_spot_id: spotId, p_limit: 50, p_before: null })).catch(function () { return null; })
    ]);
    const res = both[0];
    const list = (res && Array.isArray(res.reviews)) ? res.reviews : [];
    const out = {
      spot_id: spotId, tier: (res && res.tier) || 'guest', summary: (res && res.summary) || null,
      mine: (res && res.mine) || (cur && more ? cur.mine : null),
      reviews: more && cur ? cur.reviews.concat(list) : list, done: list.length < 20,
      tipSum: more && cur ? cur.tipSum : both[1],
      tipRows: more && cur ? cur.tipRows : ((both[2] && Array.isArray(both[2].rows)) ? both[2].rows : [])
    };
    // 늦게 온 다른 박지 응답이 지금 보고 있는 박지를 덮지 않게, 좁혀 보는 박지일 때만 저장한다
    if (S.revSpot === spotId) D.spotRev = out;
    return out;
  }
  // 글·댓글 수가 바뀌면 모든 캐시의 같은 글을 같이 고친다
  function forEachPost(id, fn) {
    Object.keys(postsBy).forEach(function (k) { postsBy[k].rows.forEach(function (p) { if (p.id === id) fn(p); }); });
  }
  function dropPost(id) {
    Object.keys(postsBy).forEach(function (k) { postsBy[k].rows = postsBy[k].rows.filter(function (x) { return x.id !== id; }); });
    delete D.comments[id];
  }
  // 홈은 10곳만 받는다. 랭킹 탭을 한 번 열었으면(D.rank) 다시 받을 때도 전체를 받는다 (전송량 아끼기)
  async function loadTop(full) {
    const c = sb();
    if (!c) throw new Error('no_client');
    full = full || D.rank !== null;
    const rows = await q(c.rpc('get_top_reviewed_spots', { p_min_count: 1, p_limit: full ? 500 : 10 }));
    // 점수가 같으면 후기가 많은 박지를 앞에 (후기 1개짜리 5.0이 1등이 되지 않게)
    const list = (Array.isArray(rows) ? rows : []).slice().sort(function (a, b) {
      return (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0) || (Number(b.review_count) || 0) - (Number(a.review_count) || 0);
    });
    D.top = list.slice(0, 10);
    if (full) D.rank = list;
  }
  let rankLoading = false;
  function ensureRank() {
    if (D.rank !== null || rankLoading || D.status !== 'ready') return;
    rankLoading = true;
    loadTop(true).catch(function (e) { console.warn('[lounge.js:ensureRank]', e); D.rank = D.top.slice(); })
      .then(function () { rankLoading = false; rerenderPane(3); });
  }
  async function loadRecentReviews(more) {
    const c = sb();
    if (!c) return;
    const before = more && D.recent && D.recent.length ? D.recent[D.recent.length - 1].created_at : null;
    const res = await q(c.rpc('get_spot_reviews', { p_spot_id: null, p_limit: 20, p_before: before }));
    const list = (res && Array.isArray(res.reviews)) ? res.reviews : [];
    D.recentTier = (res && res.tier) || 'guest';
    D.recent = more ? (D.recent || []).concat(list) : list;
    D.recentDone = list.length < 20;
    if (!more) {
      const t = await q(c.rpc('okbm_recent_spot_tips', { p_spot_id: null, p_limit: 30, p_before: null })).catch(function () { return null; });
      D.tipsRecent = (t && Array.isArray(t.rows)) ? t.rows : [];
      await loadGpxNews(); // GPX 등록 소식도 최근 후기에 섞는다
    }
  }
  // GPX 등록 소식 (SUPABASE_H50): 최근 후기·GPX 등록 랭킹 탭, 홈 후기·랭킹 칸이 같이 쓴다
  async function loadGpxNews() {
    const c = sb();
    if (!c) return;
    const g = await q(c.rpc('okbm_recent_gpx_news', { p_limit: 50 })).catch(function () { return null; });
    D.gpxNews = Array.isArray(g) ? g : [];
  }
  // 홈 후기·랭킹 칸(대표님 11-16 A안: 평점·후기 많은 순·GPX 세 기둥)은 처음 볼 때 박지 랭킹 전체와 GPX 소식을 받는다
  let hubRankLoading = false;
  function ensureHubRank() {
    if (hubRankLoading || D.status !== 'ready' || (D.rank !== null && D.gpxNews)) return;
    hubRankLoading = true;
    Promise.allSettled([D.rank === null ? loadTop(true) : null, D.gpxNews ? null : loadGpxNews()]).then(function (r) {
      r.forEach(function (x) { if (x.status === 'rejected') console.warn('[lounge.js:ensureHubRank]', x.reason); });
      if (D.rank === null) D.rank = D.top.slice();
      if (!D.gpxNews) D.gpxNews = [];
      hubRankLoading = false;
      paintHub();
    });
  }
  async function loadComments(postId) {
    const c = sb();
    if (!c) return [];
    const rows = await q(c.from('lounge_post_comments').select('id,post_id,user_id,nickname,body,created_at')
      .eq('post_id', postId).order('created_at', { ascending: true }).limit(100));
    // 불러오는 사이에 단 내 댓글이 있으면 지우지 않고 합친다
    const list = Array.isArray(rows) ? rows.slice() : [];
    (D.comments[postId] || []).forEach(function (c) { if (!list.some(function (x) { return String(x.id) === String(c.id); })) list.push(c); });
    D.comments[postId] = list;
    return D.comments[postId];
  }
  async function refreshAdmin() {
    if (!loggedIn()) { D.admin = false; return; }
    try {
      D.admin = typeof window.okbmRefreshAdminFlagFromServer === 'function'
        ? !!(await window.okbmRefreshAdminFlagFromServer())
        : !!(typeof window.okbmIsCurrentUserAdmin === 'function' && window.okbmIsCurrentUserAdmin());
    } catch (e) { D.admin = false; }
  }
  // 탭 순서와 같은 순서로 불러온다. D.fail[i] = 그 탭만 실패
  function loadTabs() {
    // 추천순 '전체'(I28)도 같이 받는다: 라운지 첫 화면과 홈 '백패커 라운지' 칸 1위 글
    return Promise.allSettled([loadEvents(), loadGuides(), loadPosts('all'), loadTop(), loadDeals(), loadNews(),
      loadPosts('hot|all').catch(function (e) { console.warn('[lounge.js:loadHot]', e); })]).then(function (r) {
      r = r.slice(0, 6);
      r.forEach(function (x) { if (x.status === 'rejected') console.warn('[lounge.js:loadTabs]', x.reason); });
      D.fail = r.map(function (x) { return x.status === 'rejected'; });
      return r;
    });
  }
  let loadAllPromise = null;
  function loadAll() {
    if (loadAllPromise) return loadAllPromise;
    D.status = 'loading';
    renderAll();
    loadAllPromise = (async function () {
      try {
        await whenClient();
        await refreshAdmin();
        lastUid = myId();
        const r = await loadTabs();
        D.status = r.every(function (x) { return x.status === 'rejected'; }) ? 'error' : 'ready';
      } catch (e) {
        console.warn('[lounge.js:loadAll]', e);
        D.status = 'error';
      } finally {
        loadAllPromise = null;
      }
      renderAll();
      if (win) ensureRecent();
    })();
    return loadAllPromise;
  }
  // supabase 클라이언트는 romantic-sync.js가 만든다. 늦게 준비되면 잠깐 기다린다(최대 10초)
  function whenClient() {
    if (sb()) return Promise.resolve(sb());
    return new Promise(function (resolve, reject) {
      let n = 0;
      const t = setInterval(function () {
        if (sb()) { clearInterval(t); resolve(sb()); } else if (++n > 100) { clearInterval(t); reject(new Error('no_client')); }
      }, 100);
    });
  }
  // 고정한 글(H52)이 맨 위, 나머지는 받은 순서 그대로
  const visiblePosts = function (cat) {
    const st = postsBy[cat || 'all'];
    if (!st) return [];
    const list = st.rows.filter(function (p) { return !hidden(p); });
    return list.filter(function (p) { return p.is_pinned; }).concat(list.filter(function (p) { return !p.is_pinned; }));
  };
  function findPost(id) {
    const keys = Object.keys(postsBy);
    for (let i = 0; i < keys.length; i++) {
      const hit = postsBy[keys[i]].rows.find(function (p) { return p.id === id; });
      if (hit) return hit;
    }
    return null;
  }

  // ---------- 목록 조각 (홈·라운지 창 공용. full = 창에서 전부) ----------
  const chev = function (rot) { return '<span class="lm-chev ' + (rot ? 'rot' : '') + '">' + ico(P.chevR, 18) + '</span>'; };
  const stars = function (n) { n = Math.max(0, Math.min(5, Math.round(Number(n) || 0))); return '<span class="lm-stars">' + '★'.repeat(n) + '<span>' + '★'.repeat(5 - n) + '</span></span>'; };
  // 글·댓글·후기 글쓴이 이름: 누르면 그 사람 정보창(프로필)
  const whoName = function (name, uid) {
    const n = String(name || '백패커');
    if (!uid) return '<b>' + esc(n) + '</b>';
    return '<button type="button" data-a="user" data-v="' + esc(uid) + '" data-n="' + esc(n) + '" style="font:inherit;font-weight:700;color:inherit;padding:0" aria-label="' + esc(n) + ' 정보 보기"><b>' + esc(n) + '</b></button>';
  };
  const av = function (name, uid, cls) {
    const ch = String(name || '낭').trim().charAt(0) || '낭';
    return '<div class="lm-av ' + (cls || '') + '" style="background:' + avColor(uid) + '">' + esc(ch) + '</div>';
  };
  // 라운지 창 글·댓글·후기의 동그라미: 누르면 그 사람 정보창 (홈 목록 줄은 줄 전체가 버튼이라 그냥 av)
  const avUser = function (name, uid, cls) {
    if (!uid) return av(name, uid, cls);
    const n = String(name || '백패커');
    return '<button type="button" data-a="user" data-v="' + esc(uid) + '" data-n="' + esc(n) + '" style="padding:0;border-radius:50%" aria-label="' + esc(n) + ' 정보 보기">' + av(name, uid, cls) + '</button>';
  };
  const fold = function (id, head, body, open) { return '<div class="lmx' + (open ? ' open' : '') + '" data-id="' + esc(id) + '">' + head + '<div class="lmx-body"><div>' + body + '</div></div></div>'; };
  const moreBtn = function (tab, label) { return '<button type="button" class="lmh-more" data-a="lounge" data-v="' + tab + '">' + esc(label) + ico(P.chevR, 14) + '</button>'; };
  const skeleton = function () { return '<div class="lm-sk"><i></i><b></b></div>'.repeat(HOME_N) + '<div class="lmh-more">&nbsp;</div>'; };
  const homeEmpty = function (msg, tab, label) { return '<div class="lmh-empty">' + esc(msg) + '</div>' + moreBtn(tab, label); };
  const errorBox = function () { return '<div class="lmh-empty">라운지를 불러오지 못했어요<button type="button" class="lm-btn sm" style="flex:none;width:auto;padding:0 18px" data-a="retry">다시 시도</button></div>'; };
  const adminLinks = function (pairs) {
    if (!D.admin) return '';
    return '<div class="lmx-links">' + pairs.map(function (p) {
      return '<button type="button" class="' + (p[2] || 'adm') + '" data-a="' + p[0] + '" data-v="' + esc(p[3] || '') + '">' + esc(p[1]) + '</button>';
    }).join('') + '</div>';
  };
  function menuHtml(active, countFirst) {
    return '<div class="lmh-menu" role="tablist">' + TAB_ORDER.map(function (i) {
      let n = '';
      if (countFirst && D.status === 'ready') {
        if (i === 0) n = ' <em>' + thisMonthEvents().length + '</em>';
        else if (i === TAB_DEAL) n = ' <em>' + ongoingDeals().length + '</em>';
      }
      return '<button type="button" role="tab" aria-selected="' + (i === active) + '" class="' + (i === active ? 'on' : '') + '" data-a="tab" data-v="' + i + '">' + esc(TABS[i]) + n + '</button>';
    }).join('') + '<span class="lmh-ind"></span></div>';
  }

  // 행사
  function evTags(e) {
    const v = evView(e);
    let t = '';
    if (v.isNew) t += '<span class="lm-tag new">NEW</span>';
    if (v.endingSoon) t += '<span class="lm-tag soon">곧 마감</span>';
    if (v.isLong) t += '<span class="lm-tag long">장기</span>';
    if (e.is_pinned) t += '<span class="lm-tag">고정</span>';
    if (D.admin && !e.is_active) t += '<span class="lm-tag">숨김</span>';
    return t;
  }
  // ---------- 달력·패킹 연동 (P5, romantic-sync.js okbmSetPlanEvent / romantic-plan.js okbmSetSinglePlanSpotForDate·okbmAddGearsToPack) ----------
  // A1 = 행사로 표시(okbm_plan_events), A2 = 이날 내 일정(okbm_plan_spots에 eventId)
  function calState(e) {
    const marked = typeof window.okbmHasPlanEvent === 'function' && window.okbmHasPlanEvent(e.id);
    let planned = false;
    try {
      const spots = (window.RomanticVault && typeof window.RomanticVault.read === 'function') ? window.RomanticVault.read('okbm_plan_spots', {}) : {};
      Object.keys(spots || {}).forEach(function (k) {
        (Array.isArray(spots[k]) ? spots[k] : []).forEach(function (sp) { if (sp && sp.eventId === e.id) planned = true; });
      });
    } catch (err) {}
    return { marked: !!marked, planned: planned };
  }
  // 이미 시작한 행사는 오늘로, 끝났으면 ''(등록 안 함)
  function planDateOf(e) {
    const v = evView(e);
    if (v.past) return '';
    const t = todayKey();
    return String(e.start_date) < t ? t : String(e.start_date).slice(0, 10);
  }
  function calSlotInner(e) {
    const st = calState(e);
    const on = st.marked || st.planned;
    const pd = planDateOf(e);
    const pdText = pd ? (parseInt(pd.slice(5, 7), 10) + '.' + parseInt(pd.slice(8, 10), 10)) : '';
    return `<button type="button" class="lm-btn sm ${on ? 'ok' : ''}" data-a="cal-open" aria-expanded="false">${ico(on ? P.check : P.cal, 16)}${on ? '내 달력에 있어요' : '내 달력에 추가'}</button>
      <div class="lmx-sub"><div>
        <button type="button" class="lm-pick ${st.marked ? 'on' : ''}" data-a="cal-mark" data-v="${esc(e.id)}" aria-pressed="${st.marked}"><span class="lm-radio">${ico(P.check, 14)}</span><span><b>${st.marked ? '행사로 표시했어요' : '행사로 표시'}</b><small>${st.marked ? '다시 누르면 달력에서 빼요.' : '기간 전체에 띠로 보여요. 내 일정과 따로 보여요.'}</small></span></button>
        <button type="button" class="lm-pick ${st.planned ? 'on' : ''}" data-a="cal-plan" data-v="${esc(e.id)}" aria-pressed="${st.planned}" ${pd ? '' : 'disabled'}><span class="lm-radio">${ico(P.check, 14)}</span><span><b>${st.planned ? '내 일정으로 등록했어요' : '이날 내 일정으로 등록'}</b><small>${pd ? pdText + '에 넣고 패킹 리스트와 이어져요. 그날 일정이 있으면 바꿀지 먼저 물어봐요.' : '끝난 행사라 등록할 수 없어요.'}</small></span></button>
        <button type="button" class="lmx-login" data-a="open-cal" data-v="${esc(pd || String(e.start_date).slice(0, 10))}">내 달력 열기${ico(P.chevR, 14)}</button>
      </div></div>`;
  }
  // 홈·창 양쪽의 같은 항목 칸을 다시 그린다(펼침·고르기 상태는 그대로)
  function repaintSlot(sel, id, html) {
    [home, layer].forEach(function (root) {
      if (!root) return;
      root.querySelectorAll('.lmx').forEach(function (n) {
        if (n.dataset.id !== String(id)) return;
        const slot = n.querySelector(sel);
        if (slot) slot.innerHTML = html;
      });
    });
  }
  function evItem(e) {
    const v = evView(e);
    const spot = e.spot_id ? spotById(e.spot_id) : null;
    const place = String(e.place || '').trim() || spotName(spot);
    // 신청 일시가 있으면 제목 밑에 '10월 30일(목) 오후 2시 신청 오픈'을 크게, 오른쪽엔 행사 D-day 대신 신청 꼬리표
    const ap = v.past ? null : applyView(e);
    const apChip = ap && ap.hot ? applyChip(ap, false) : '';
    const apOff = ap && (ap.phase === 'closed' || (ap.phase === 'opened' && !ap.hot));
    const apHtml = ap ? '<div class="lm-ap' + (apOff ? ' off' : (isHotChip(apChip.split(' ')[0]) ? ' hot' : '')) + '">' + esc(applyLine(ap, true)) + '</div>' : '';
    // 신청 꼬리표를 달아도 행사 날과 헷갈리지 않게 위에 '행사 D-9'를 작게 같이 둔다
    const ddHtml = apChip ? '<span class="dd-s">행사 ' + esc(v.ddText) + '</span><span class="dd-e">' + esc(apChip) + '</span>' : esc(v.ddText);
    const head = `<button type="button" class="lm-row lmh-row" data-a="x" aria-expanded="false"><div class="lm-date"><b>${v.d}</b><small>${esc(v.mon)} ${esc(v.wd)}</small></div>
      <div class="lm-rb"><div class="lm-rt">${esc(e.title)}${nwN(e)}${evTags(e)}</div><div class="lm-rs">${esc([place, v.days].filter(Boolean).join(' · '))}</div>${apHtml}</div><span class="lm-dd${apChip && isHotChip(apChip.split(' ')[0]) ? ' hot' : ''}">${ddHtml}</span></button>`;
    const ig = eventIg(e);
    // 인스타 게시물이 펼쳐지면 같은 포스터가 두 번 보이므로 포스터는 게시물이 없을 때만
    const poster = ig ? '' : okbmSafeImageUrl(e.poster_url);
    const kv = function (k, val) { return val ? '<div class="lm-kv"><span>' + k + '</span><b>' + esc(val) + '</b></div>' : ''; };
    const body = `<div class="lmx-in">
      ${poster ? `<img class="lm-poster" src="${escapeHtml(okbmFastImageUrl(e.poster_url))}" alt="" loading="lazy" decoding="async">` : ''}
      ${e.subtitle ? `<div class="lm-rs" style="margin:0 0 6px">${esc(e.subtitle)}</div>` : ''}
      ${kv('일정', v.dateText + ' (' + v.weekday + ')')}${ap ? kv('신청', [ap.open ? whenText(ap.open, false) + ' 오픈' : '', ap.close ? untilText(ap.close, false) : ''].filter(Boolean).join(' ~ ')) : ''}${kv('장소', place)}${kv('주최', e.host)}${kv('참가', e.fee)}
      ${e.description ? `<p class="lm-desc">${esc(e.description)}</p>` : ''}
      ${ig ? `<div class="lm-ig" data-kind="${esc(ig.kind)}" data-code="${esc(ig.code)}"></div>` : ''}
      ${(eventApplyUrl(e) || e.spot_id) ? `<div class="lmx-btns">
        ${e.spot_id ? `<button type="button" class="lm-btn sm" data-a="spot" data-v="${esc(e.spot_id)}">${ico(P.pin, 16)}지도에서 보기</button>` : ''}
        ${webBtn(eventApplyUrl(e), '신청하기', true)}
      </div>` : ''}
      ${v.past ? '' : `<div class="lm-cal-row" data-cal-slot>${calSlotInner(e)}</div>`}
      ${adminLinks([['edit-event', '수정', 'adm', e.id], ['pin-event', e.is_pinned ? '고정 풀기' : '홈 상단 고정', 'adm', e.id], ['hide-event', e.is_active ? '숨기기' : '다시 보이기', 'adm', e.id], ['del-event', '삭제', 'red', e.id]])}
    </div>`;
    return fold(e.id, head, body);
  }
  // 홈 3줄: 참가 가능한 일정 중 가까운 날부터. 3개보다 적으면 이미 시작된 일정으로 채운다.
  function homeEventList() {
    return D.events.filter(function (e) { return e.is_active !== false; }).slice().sort(compareEvents);
  }
  function paneEvents(full) {
    if (!full) {
      const list = homeEventList().slice(0, HOME_N);
      if (!list.length) return homeEmpty('다가오는 행사가 아직 없어요', 0, '라운지 열기');
      return list.map(evItem).join('') + moreBtn(0, '행사 ' + D.events.length + '개 전체 보기');
    }
    const t = todayKey();
    // 신청이 곧 열리거나 신청 중인 행사는 따로 맨 위에 모은다. 마감되면 아래 날짜순 목록으로 돌아간다.
    const isHot = function (e) { const ap = applyView(e); return !!(ap && ap.hot); };
    const hot = D.events.filter(isHot).sort(compareEvents);
    const rest = D.events.filter(function (e) { return !isHot(e); });
    const open = rest.filter(function (e) { return String(e.start_date || '').slice(0, 10) >= t; }).sort(compareEvents);
    const going = rest.filter(function (e) { return String(e.start_date || '').slice(0, 10) < t; }).sort(compareEvents);
    const now = thisMonthEvents();
    let h = `<div class="lm-head">이번 달 행사<br><em>${now.length}</em>개가 있어요</div>`;
    if (hot.length) h += '<div class="lmh-cap">신청 일정</div>' + hot.map(evItem).join('') + (open.length ? '<div class="lmh-cap">다가오는 행사</div>' : '');
    if (!hot.length && !open.length && !going.length) h += '<div class="lm-empty">이번 달 행사가 없어요</div>';
    else h += open.map(evItem).join('');
    if (going.length) h += '<div class="lmh-cap">이미 시작된 일정</div>' + going.map(evItem).join('');
    if (D.pastEvents === null) {
      h += '<button type="button" class="lmh-more" data-a="past">지난 행사 보기' + ico(P.chevR, 16) + '</button>';
    } else if (D.pastEvents.length) {
      h += '<div class="lmh-cap">지난 행사</div>' + D.pastEvents.map(evItem).join('');
    }
    if (D.admin) h += '<button type="button" class="lmh-cta adm" data-a="new-event">' + ico(P.plus, 18) + '행사 등록</button>';
    return h;
  }

  // 장비 세일 소식. 번호(sort) 순. 끝나는 날이 지나면 빠지고, 끝 날짜가 없는 글은 올린 날부터 14일.
  function addDaysKey(key, days) {
    const d = parseD(key);
    if (!d) return '';
    d.setDate(d.getDate() + days);
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function mdLabel(key) {
    const d = parseD(key);
    return d ? (d.getMonth() + 1) + '/' + d.getDate() : '';
  }
  // 시작·끝 시각: 날짜 + 시간(H18). 시간이 없으면 시작은 그날 0시, 끝은 그날 밤(다음 날 0시).
  function dealAt(date, time, endOfDay) {
    const d = parseD(date);
    if (!d) return null;
    const m = String(time || '').match(/^(\d{1,2}):(\d{2})/);
    if (m) d.setHours(+m[1], +m[2], 0, 0);
    else if (endOfDay) d.setDate(d.getDate() + 1);
    return d;
  }
  function dealStartAt(d) { return dealAt(d.start_date, d.start_time, false); }
  function dealEndAt(d) { return dealAt(d.end_date, d.end_time, true); }
  function dealPhase(d) {
    const s = dealStartAt(d);
    if (s && s > Date.now()) return 'upcoming';
    if (!d.start_date && d.phase === 'upcoming') return 'upcoming';
    return 'ongoing';
  }
  // 시작이 7일 안에 다가온 예정 할인: 진행중보다 위에 둔다
  function dealSoon(d) {
    const s = dealStartAt(d);
    return !!s && dealPhase(d) === 'upcoming' && s - Date.now() <= HOT_MS;
  }
  // 큰 글씨 한 줄: 곧 오픈은 '11월 1일(토) 오전 10시 오픈', 끝 시간이 있고 오늘·내일 끝나면 '오늘 오후 6시 마감'
  function dealLine(d, long) {
    if (dealSoon(d)) return (d.start_time ? whenText(dealStartAt(d), long) : dayText(dealStartAt(d), long)) + ' 오픈';
    const e = d.end_time ? dealEndAt(d) : null;
    if (e && dealPhase(d) === 'ongoing' && dayDiff(e) <= 1) return whenText(e, long) + ' 마감';
    return '';
  }
  function dealAlive(d) {
    if (!d || (d.is_active === false && !D.admin)) return false;
    const t = todayKey();
    const e = dealEndAt(d);
    if (e && e <= Date.now()) return false;
    if (dealPhase(d) === 'ongoing' && !d.end_date && d.posted_on && addDaysKey(d.posted_on, 14) < t) return false;
    return true;
  }
  // 고정한 글이 맨 위. 그다음 진행중은 마감이 가까운 것부터(마감일 없는 글은 아래), 예정은 시작이 가까운 것부터. 같으면 번호(sort) 순.
  function sortDeals(list, key) {
    return list.slice().sort(function (a, b) {
      if (!!a.is_pinned !== !!b.is_pinned) return a.is_pinned ? -1 : 1;
      const ka = a[key] ? String(a[key]) : '9999-99-99';
      const kb = b[key] ? String(b[key]) : '9999-99-99';
      if (ka !== kb) return ka < kb ? -1 : 1;
      return (Number(a.sort) || 0) - (Number(b.sort) || 0);
    });
  }
  function ongoingDeals() {
    return sortDeals((D.deals || []).filter(function (d) { return dealAlive(d) && dealPhase(d) === 'ongoing'; }), 'end_date');
  }
  function upcomingDeals() {
    return sortDeals((D.deals || []).filter(function (d) { return dealAlive(d) && dealPhase(d) === 'upcoming'; }), 'start_date');
  }
  // 홈 칸: 고정한 글(예정 포함)을 먼저, 그다음 곧 오픈·진행중
  function homeDealList() {
    const top = soonDeals().concat(ongoingDeals());
    const pinned = top.concat(upcomingDeals().filter(function (d) { return !dealSoon(d); })).filter(function (d) { return d.is_pinned; });
    return pinned.concat(top.filter(function (d) { return !d.is_pinned; }));
  }
  // 곧 오픈(7일 안)은 시작 시각이 가까운 순
  function soonDeals() {
    return upcomingDeals().filter(dealSoon).sort(function (a, b) {
      if (!!a.is_pinned !== !!b.is_pinned) return a.is_pinned ? -1 : 1;
      return dealStartAt(a) - dealStartAt(b);
    });
  }
  function dealMark(d) {
    const s = String(d.summary || '');
    let m = s.match(/최대\s*(\d+)\s*%/);
    if (m) return m[1] + '%';
    m = s.match(/(\d+)\s*%\s*할인/);
    if (m) return m[1] + '%';
    m = s.match(/~\s*(\d+)\s*%/);
    if (m) return m[1] + '%';
    if (dealPhase(d) === 'upcoming' && d.start_date) return mdLabel(d.start_date);
    if (/플리|중고/.test(d.title)) return '중고';
    if (/오픈/.test(d.title)) return '오픈';
    if (/팝업/.test(d.title)) return '팝업';
    if (/세일|패밀리/.test(d.title)) return '세일';
    return '할인';
  }
  // 오른쪽 칸: 위 줄 시작일(회색 "10/15 ~"), 아래 줄 마감(파랑 "10/31"·"오늘 마감"·"내일 마감").
  // 시작일이 없으면 마감만 "~ 10/31", 마감이 없으면 진행중·예정.
  function dealMetaHtml(d) {
    const t = todayKey();
    const s = d.start_date ? mdLabel(d.start_date) : '';
    let end;
    if (d.end_date) {
      if (String(d.end_date) === t) end = '오늘 마감';
      else if (String(d.end_date) === addDaysKey(t, 1)) end = '내일 마감';
      else end = (s ? '' : '~ ') + mdLabel(d.end_date);
    } else {
      end = dealPhase(d) === 'upcoming' ? '예정' : '진행중';
    }
    return (s ? '<span class="dd-s">' + esc(s) + ' ~</span>' : '') + '<span class="dd-e">' + esc(end) + '</span>';
  }
  function instaPost(url) {
    const safe = okbmSafeExternalUrl(url);
    if (!safe || safe === '#') return null;
    let parsed;
    try { parsed = new URL(safe); } catch (e) { return null; }
    if (parsed.hostname.replace(/^www\./i, '') !== 'instagram.com') return null;
    const m = parsed.pathname.match(/\/(?:[A-Za-z0-9._]{1,30}\/)?(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
    if (!m) return null;
    const raw = m[1].toLowerCase();
    return { kind: raw === 'p' ? 'p' : (raw === 'tv' ? 'tv' : 'reel'), code: m[2] };
  }
  const INSTA_IN_TEXT = /https:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9._]{1,30}\/)?(?:p|reel|reels|tv)\/[A-Za-z0-9_-]+/i;
  function instaInText(text) {
    const m = String(text || '').match(INSTA_IN_TEXT);
    return m ? instaPost(m[0]) : null;
  }
  function webBtn(url, label, primary) {
    const safe = okbmSafeExternalUrl(url);
    if (!url || safe === '#' || instaPost(url)) return '';
    return '<a class="lm-btn sm' + (primary ? ' main' : '') + '" href="' + escapeHtml(safe) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + '</a>';
  }
  // 행사: 신청 링크(홈페이지)와 인스타 게시물을 같이 둔다. 예전 글은 인스타 주소가 신청 링크나 설명에만 있다.
  function eventIg(e) {
    return instaPost(e && e.instagram_url) || instaPost(e && e.apply_url) || instaInText(e && e.description);
  }
  function eventApplyUrl(e) {
    const url = String((e && e.apply_url) || '').trim();
    return url && !instaPost(url) ? url : '';
  }
  function eventIgUrl(e) {
    if (e && instaPost(e.instagram_url)) return String(e.instagram_url).trim();
    if (e && instaPost(e.apply_url)) return String(e.apply_url).trim();
    return '';
  }
  // 할인: 한 줄 요약·본문과, 인스타·글 링크를 같이 둔다. 글 링크만 출처에 있던 예전 행도 버튼으로 연다.
  function dealIg(d) {
    return instaPost(d && d.source_url) || instaPost(d && d.link_url) || instaInText(d && d.body) || instaInText(d && d.summary);
  }
  function dealWebUrl(d) {
    const link = String((d && d.link_url) || '').trim();
    if (link && !instaPost(link)) return link;
    const src = String((d && d.source_url) || '').trim();
    if (src && !instaPost(src)) return src;
    return '';
  }
  function dealIgUrl(d) {
    if (d && instaPost(d.source_url)) return String(d.source_url).trim();
    if (d && instaPost(d.link_url)) return String(d.link_url).trim();
    return '';
  }
  // 게시물 보기: 인스타로 나가지 않고, 화면 위에 창을 띄워 게시물 높이에 맞춰 늘린다.
  function closeDealInsta() {
    const el = document.getElementById('okbmDealInsta');
    if (!el) return;
    el.remove();
    unregister('okbmDealInsta');
  }
  function openDealInsta(kind, code) {
    if (!/^(p|reel|tv)$/.test(kind) || !/^[A-Za-z0-9_-]+$/.test(code)) return;
    closeDealInsta();
    const overlay = document.createElement('div');
    overlay.id = 'okbmDealInsta';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', '인스타그램 게시물');
    overlay.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:calc(56px + env(safe-area-inset-bottom,8px));z-index:2147483646;background:rgba(0,0,0,.72);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(12px + env(safe-area-inset-top,0px)) 12px 12px;box-sizing:border-box';
    overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeDealInsta(); });
    const card = document.createElement('div');
    card.style.cssText = 'width:100%;max-width:400px;max-height:100%;display:flex;flex-direction:column;background:#0c1017;border:1px solid rgba(255,255,255,.12);border-radius:14px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.5)';
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:8px 10px;flex-shrink:0';
    const title = document.createElement('span');
    title.textContent = '인스타그램';
    title.style.cssText = 'font-size:0.76rem;font-weight:900;color:#fbcfe8';
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', '닫기');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'width:30px;height:30px;border-radius:50%;border:none;background:rgba(255,255,255,.10);color:#fff;font-size:0.9rem;font-weight:900;cursor:pointer';
    closeBtn.addEventListener('click', closeDealInsta);
    bar.appendChild(title);
    bar.appendChild(closeBtn);
    const scroller = document.createElement('div');
    scroller.style.cssText = 'flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 8px 8px';
    const frame = document.createElement('iframe');
    frame.title = '인스타그램 게시물';
    frame.setAttribute('scrolling', 'no');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.style.cssText = 'width:100%;height:' + (kind === 'p' ? '560' : '700') + 'px;border:0;border-radius:10px;background:#fff;display:block';
    frame.src = 'https://www.instagram.com/' + kind + '/' + code + '/embed/';
    scroller.appendChild(frame);
    card.appendChild(bar);
    card.appendChild(scroller);
    overlay.appendChild(card);
    document.body.appendChild(overlay);
    register('okbmDealInsta', closeDealInsta);
    closeBtn.focus();
  }
  function onInstaMeasure(e) {
    if (e.origin !== 'https://www.instagram.com') return;
    let data = e.data;
    if (typeof data === 'string') { try { data = JSON.parse(data); } catch (err) { return; } }
    if (!data || data.type !== 'MEASURE' || !data.details) return;
    const h = Number(data.details.height);
    if (!isFinite(h) || h < 200 || h > 4000) return;
    const viewer = document.getElementById('okbmDealInsta');
    const frame = viewer && viewer.querySelector('iframe');
    if (frame && frame.contentWindow === e.source) { frame.style.height = Math.ceil(h) + 'px'; return; }
    // 펼친 할인 안의 게시물: 아래로만 늘어나므로 보고 있던 자리는 그대로다
    document.querySelectorAll('.lm-ig iframe').forEach(function (f) {
      if (f.contentWindow === e.source) { f.style.height = Math.ceil(h) + 'px'; f.parentElement.dataset.h = String(Math.ceil(h)); }
    });
  }
  // 할인을 펼치면 인스타 게시물을 내용 바로 아래에 붙인다(누를 버튼 없이). 펼칠 때만 받는다.
  function mountInsta(box) {
    if (!box || box.querySelector('iframe')) return;
    const kind = box.dataset.kind;
    const code = box.dataset.code;
    if (!/^(p|reel|tv)$/.test(kind) || !/^[A-Za-z0-9_-]+$/.test(code)) return;
    const frame = document.createElement('iframe');
    frame.title = '인스타그램 게시물';
    frame.setAttribute('scrolling', 'no');
    // lazy는 안 쓴다: 홈에서 넘어와 창이 밀려 들어오는 중에 붙이면 브라우저가 보이는 걸 놓쳐 끝내 안 받는다
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.style.height = (box.dataset.h || (kind === 'p' ? '560' : '700')) + 'px';
    frame.src = 'https://www.instagram.com/' + kind + '/' + code + '/embed/';
    box.appendChild(frame);
  }
  // 스크롤되는 가장 가까운 상자(라운지 창 안이면 그 창, 아니면 페이지)
  function scrollBoxOf(el) {
    for (let n = el && el.parentElement; n && n !== document.body; n = n.parentElement) {
      const oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight) return n;
    }
    return null;
  }
  function dealItem(d) {
    const ig = dealIg(d);
    const web = dealWebUrl(d);
    const postText = String(d.body || '').trim();
    const shown = postText || String(d.summary || '').trim();
    const line = dealLine(d, true);
    const head =`<button type="button" class="lm-row lmh-row" data-a="x" aria-expanded="false"><div class="lm-date"><b>${esc(dealMark(d))}</b></div>
      <div class="lm-rb"><div class="lm-rt">${esc(d.title)}${nwN(d)}${d.is_pinned ? '<span class="lm-tag">고정</span>' : ''}${D.admin && !d.is_active ? '<span class="lm-tag">숨김</span>' : ''}</div><div class="lm-rs">${esc(d.summary)}</div>${line ? '<div class="lm-ap' + (dayDiff(dealSoon(d) ? dealStartAt(d) : dealEndAt(d)) <= 1 ? ' hot' : '') + '">' + esc(line) + '</div>' : ''}</div><span class="lm-dd">${dealMetaHtml(d)}</span></button>`;
    const body = `<div class="lmx-in">
      ${shown ? `<p class="lm-desc" style="margin:0">${esc(shown)}</p>` : ''}
      ${ig ? `<div class="lm-ig" data-kind="${esc(ig.kind)}" data-code="${esc(ig.code)}"></div>` : ''}
      ${web ? `<div class="lmx-btns">${webBtn(web, '글 보기', !ig)}</div>` : ''}
      ${adminLinks([['edit-deal', '수정', 'adm', d.id], ['pin-deal', d.is_pinned ? '고정 풀기' : '홈 상단 고정', 'adm', d.id], ['hide-deal', d.is_active ? '숨기기' : '다시 보이기', 'adm', d.id], ['del-deal', '삭제', 'red', d.id]])}
    </div>`;
    return fold(d.id, head, body);
  }
  function paneDeals(full) {
    const now = ongoingDeals();
    const soon = soonDeals();
    const later = upcomingDeals().filter(function (d) { return !dealSoon(d); });
    if (!full) {
      const list = homeDealList().slice(0, HOME_N);
      if (!list.length && !later.length) return homeEmpty('진행중인 할인이 없어요', TAB_DEAL, '라운지 열기');
      return (list.length ? list : later.slice(0, HOME_N)).map(dealItem).join('') + moreBtn(TAB_DEAL, '할인 ' + (now.length + soon.length + later.length) + '개 전체 보기');
    }
    // 고정한 글은 갈래와 상관없이 맨 위에 한 번만
    const pinned = soon.concat(now, later).filter(function (d) { return d.is_pinned; });
    const rest = function (list) { return list.filter(function (d) { return !d.is_pinned; }); };
    let h = `<div class="lm-head">진행중<br><em>${now.length}</em>개가 있어요</div>`;
    if (pinned.length) h += pinned.map(dealItem).join('');
    if (rest(soon).length) h += '<div class="lmh-cap">곧 오픈</div>' + rest(soon).map(dealItem).join('') + '<div class="lmh-cap">진행중</div>';
    else if (pinned.length && rest(now).length) h += '<div class="lmh-cap">진행중</div>';
    h += rest(now).length ? rest(now).map(dealItem).join('') : (pinned.length ? '' : '<div class="lm-empty">진행중인 할인이 없어요</div>');
    if (rest(later).length) h += '<div class="lmh-cap">예정</div>' + rest(later).map(dealItem).join('');
    if (D.admin) h += '<button type="button" class="lmh-cta adm" data-a="new-deal">' + ico(P.plus, 18) + '할인 등록</button>';
    return h;
  }

  // 초보 가이드
  const TIP_NOTES = ['팁', '주의점', '기본상식'];
  const KIT_MAX = 80; // lounge_guides_items_check
  const BODY_MAX = 4000; // lounge_guides_body_check
  function youtubeId(text) {
    const m = String(text || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?[^#\s]*v=|embed\/|shorts\/))([A-Za-z0-9_-]{11})/);
    return m ? m[1] : '';
  }
  // 팁은 본문 맨 끝 줄이 유튜브 주소 하나뿐일 때만 영상으로 본다
  function tipParts(text) {
    const s = String(text || '').trim();
    const i = s.lastIndexOf('\n');
    const last = s.slice(i + 1).trim();
    const yid = /^https:\/\/\S+$/.test(last) ? youtubeId(last) : '';
    if (!yid) return { text: s, url: '', yid: '', short: false };
    return { text: s.slice(0, Math.max(i, 0)).trim(), url: last, yid: yid, short: /\/shorts\//.test(last) };
  }
  function guideSource(text) {
    const urls = String(text || '').match(/https?:\/\/[^\s)]+/g);
    return urls && urls.length ? urls[urls.length - 1] : '';
  }
  function stripGuideUrls(text) {
    return String(text || '')
      .replace(/https?:\/\/[^\s)]+/g, '')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  const GUIDE_SPLIT = /(?:^|\n)-{3,}(?:\n|$)/;
  function guideParts(text) {
    const parts = stripGuideUrls(text).split(GUIDE_SPLIT);
    return { prose: String(parts[0] || '').trim(), channel: parts.slice(1).join('\n\n').trim() };
  }
  function joinGuideBody(prose, source, channel) {
    const p = String(prose || '').trim();
    const c = String(channel || '').trim();
    const s = String(source || '').trim();
    return [c ? (p ? p + '\n---\n' + c : '---\n' + c) : p, s].filter(Boolean).join('\n');
  }
  function priceInName(name) {
    const m = String(name || '').match(/·\s*([\d,]+)\s*원\s*$/);
    return m ? Number(String(m[1]).replace(/,/g, '')) || 0 : 0;
  }
  function stripPriceName(name) {
    return String(name || '').replace(/\s*·\s*[\d,]+\s*원\s*$/, '').trim();
  }
  function itemPrice(it) {
    const n = Number(it && it.price_krw);
    return n > 0 ? Math.round(n) : priceInName(it && it.name);
  }
  function itemName(it) {
    return itemPrice(it) ? stripPriceName(it && it.name) : String((it && it.name) || '');
  }
  function wonLabel(n) {
    const v = Math.round(Number(n) || 0);
    return v > 0 ? v.toLocaleString('ko-KR') + '원' : '';
  }
  function ytBlock(id) {
    const watch = 'https://www.youtube.com/watch?v=' + id;
    const img = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
    return `<a class="lm-yt" href="${escapeHtml(okbmSafeExternalUrl(watch))}" target="_blank" rel="noopener noreferrer"><img src="${escapeHtml(okbmFastImageUrl(img))}" alt="" loading="lazy" decoding="async"><span>YouTube에서 보기</span></a>`;
  }
  function sourceMark(text) {
    const src = guideSource(text);
    if (youtubeId(src)) return '<div class="lm-src yt" aria-hidden="true"><b></b><small>YouTube</small></div>';
    if (src && okbmSafeExternalUrl(src) !== '#') return '<div class="lm-src" aria-hidden="true"><b>글</b><small>블로그</small></div>';
    return '';
  }
  function advisorBlock(k, channel) {
    const name = String(k.note || '').trim();
    const desc = String(channel || '').trim();
    if (!name && !desc) return '';
    return `<div class="lm-advisor">${name ? `<b>${esc(name)}</b>` : ''}${desc ? `<p>${esc(desc)}</p>` : ''}</div>`;
  }
  function sourceBlock(text) {
    const src = guideSource(text);
    const yid = youtubeId(src);
    if (yid) return ytBlock(yid);
    const safe = okbmSafeExternalUrl(src);
    if (!src || safe === '#') return '';
    return `<a class="lm-blog" href="${escapeHtml(okbmSafeExternalUrl(src))}" target="_blank" rel="noopener noreferrer">글 보기${ico(P.chevR, 16)}</a>`;
  }
  function gearRows(items, plain) {
    let cat = null;
    const rows = items.map(function (it) {
      const c = GEAR_CAT[it.category_id] || '장비';
      const cap = !plain && c !== cat ? `<div class="lm-gcap">${esc(c)}</div>` : '';
      cat = c;
      const url = okbmSafeExternalUrl(it.link_url);
      const price = wonLabel(itemPrice(it));
      const g = Number(it.weight_g) || 0;
      const about = String(it.about || '').trim();
      const inner = `<div class="nm"><b>${esc(itemName(it))}</b>${about ? `<small>${esc(about)}</small>` : ''}</div>${price ? `<em>${esc(price)}</em>` : ''}${g ? `<em>${(g / 1000).toFixed(2)}kg</em>` : ''}${url !== '#' ? ico(P.chevR, 14) : ''}`;
      return cap + (url !== '#'
        ? `<a class="lm-item" href="${escapeHtml(okbmSafeExternalUrl(it.link_url))}" target="_blank" rel="noopener noreferrer">${inner}</a>`
        : `<div class="lm-item">${inner}</div>`);
    }).join('');
    return plain && rows ? `<div class="lm-gear">${rows}</div>` : rows;
  }
  function normGear(s) {
    return String(s || '').toLowerCase().replace(/[\s·,./\-_()]/g, '');
  }
  function itemKeys(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    const keys = [];
    function add(s) {
      const k = normGear(s);
      if (k.length >= 3 && keys.indexOf(k) < 0) keys.push(k);
    }
    add(parts.join(''));
    if (parts.length >= 2) {
      add(parts.slice(1).join(''));
      add(parts.slice(-2).join(''));
    }
    parts.forEach(add);
    return keys;
  }
  function gearMatchScore(name, blob) {
    const b = normGear(blob);
    const words = String(blob || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    const norms = words.map(normGear);
    for (let i = 0; i < words.length - 1; i++) norms.push(normGear(words[i] + words[i + 1]));
    let score = 0;
    itemKeys(name).forEach(function (k) {
      if (k.length >= 4 && b.indexOf(k) >= 0) score += k.length * 2;
      else if (k.length >= 3 && ['라이트', '울트라', '프로', '미니'].indexOf(k) < 0 && norms.some(function (w) {
        if (w === k) return true;
        if (!w.startsWith(k)) return false;
        const rest = w.slice(k.length);
        return /^(?:은|는|이|가|을|를|의|에|도|와|과|로|만|에서)$/.test(rest);
      })) score += k.length;
    });
    return score;
  }
  function isGearHead(line) {
    const s = String(line || '').trim();
    if (!s || s.length > 16) return false;
    if (/[.!?。]/.test(s) || /(?:요|다|죠|세요|해요|예요|에요)$/.test(s)) return false;
    return true;
  }
  function proseSections(prose) {
    const intro = [];
    const sections = [];
    let cur = null;
    String(prose || '').split('\n').forEach(function (line) {
      if (isGearHead(line)) {
        cur = { title: line.trim(), lines: [] };
        sections.push(cur);
      } else if (cur) cur.lines.push(line);
      else intro.push(line);
    });
    return {
      intro: intro.join('\n').trim(),
      sections: sections.map(function (sec) {
        return { title: sec.title, text: sec.lines.join('\n').trim() };
      })
    };
  }
  function guideWithGear(prose, items) {
    const parsed = proseSections(prose);
    if (!parsed.sections.length) {
      return `<div class="lm-guide">${prose ? `<p class="lm-desc" style="margin:0">${esc(prose)}</p>` : ''}${gearRows(items)}</div>`;
    }
    const buckets = parsed.sections.map(function () { return []; });
    const leftover = [];
    items.forEach(function (it) {
      let best = -1;
      let bestScore = 0;
      parsed.sections.forEach(function (sec, i) {
        const score = gearMatchScore(itemName(it), sec.title + '\n' + sec.text);
        if (score > bestScore) { bestScore = score; best = i; }
      });
      if (best >= 0) buckets[best].push(it);
      else leftover.push(it);
    });
    let outro = '';
    const last = parsed.sections.length - 1;
    const paras = parsed.sections[last].text.split(/\n{2,}/);
    if (paras.length >= 2) {
      const tail = paras[paras.length - 1].trim();
      const mentioned = buckets[last].some(function (it) { return gearMatchScore(itemName(it), tail) > 0; });
      if (!mentioned) {
        outro = tail;
        parsed.sections[last].text = paras.slice(0, -1).join('\n\n').trim();
      }
    }
    let html = parsed.intro ? `<p class="lm-desc" style="margin:0">${esc(parsed.intro)}</p>` : '';
    parsed.sections.forEach(function (sec, i) {
      html += `<div class="lm-block"><div class="lm-sec">${esc(sec.title)}</div>${sec.text ? `<p class="lm-desc">${esc(sec.text)}</p>` : ''}${gearRows(buckets[i], true)}</div>`;
    });
    html += gearRows(leftover);
    if (outro) html += `<p class="lm-desc">${esc(outro)}</p>`;
    return `<div class="lm-guide">${html}</div>`;
  }
  // 같은 영상을 다룬 웹 가이드(romanticroute.kr/guide/)가 있으면 "자세히 보기" 단추를 붙인다
  const WEB_GUIDE_BY_YT = {
    l6qrayW5wKs: 'sleeping-bag-temperature', yYl7w7JkNLk: 'backpacking-tent-guide',
    '8MvNgtWJiiE': 'winter-backpacking-budget-set', IpIuffqLSBw: 'where-can-i-camp-in-mountains',
    rRtzM9yEBZQ: 'toilet-in-the-mountains', HiN4TCmfvE8: 'what-to-eat-backpacking',
    '9TPkBxnQuqQ': 'winter-backpacking-budget-set', p08x3cRpiKI: 'ultralight-budget-set'
  };
  const WEB_GUIDE_BY_ID = { '32f7d535-18c0-48ea-b922-071dfee19e36': 'three-season-starter-set' };
  function webGuideBtn(g) {
    const slug = WEB_GUIDE_BY_YT[youtubeId(guideSource(g && g.body))] || WEB_GUIDE_BY_ID[g && g.id];
    if (!slug) return '';
    return `<a class="lm-blog" style="margin:12px 0 14px" href="${escapeHtml(okbmSafeExternalUrl('https://romanticroute.kr/guide/' + slug + '/'))}" target="_blank" rel="noopener noreferrer">웹 가이드에서 자세히 보기${ico(P.chevR, 16)}</a>`;
  }
  function kitItem(k, open) {
    const items = kitItems(k);
    const shown = !!(open && guideSource(k.body));
    const mark = sourceMark(k.body) || `<div class="lm-score">${items.length}<small>가지</small></div>`;
    const head = `<button type="button" class="lm-row lmh-row" data-a="x" aria-expanded="${shown}">${mark}
      <div class="lm-rb"><div class="lm-rt">${esc(k.title)}${nwN(k)}${D.admin && !k.is_active ? '<span class="lm-tag">숨김</span>' : ''}</div><div class="lm-rs">${esc([k.note, items.length + '가지'].filter(Boolean).join(' · '))}</div></div>${chev(true)}</button>`;
    const parts = guideParts(k.body);
    const intro = `${advisorBlock(k, parts.channel)}${sourceBlock(k.body)}${guideWithGear(parts.prose, items)}${webGuideBtn(k)}`;
    const body = `<div class="lmx-in">
      ${intro}
      ${adminLinks([['edit-guide', '수정', 'adm', k.id], ['hide-guide', k.is_active ? '숨기기' : '다시 보이기', 'adm', k.id], ['del-guide', '삭제', 'red', k.id]])}
    </div>`;
    return fold(k.id, head, body, shown);
  }
  function tipPoster(yid) {
    const img = 'https://i.ytimg.com/vi/' + yid + '/hqdefault.jpg';
    return `<button type="button" class="lm-tv-play" data-a="tip-play" aria-label="영상 재생"><img src="${escapeHtml(okbmFastImageUrl(img))}" alt="" loading="lazy" decoding="async"><span class="lm-tv-btn" aria-hidden="true"></span></button>`;
  }
  function resetTipVideo(item) {
    const box = item && item.querySelector('[data-yt]');
    if (box && box.querySelector('iframe')) box.innerHTML = tipPoster(box.dataset.yt);
  }
  function tipItem(t) {
    const tag = TIP_NOTES.indexOf(t.note) >= 0 ? '<span class="lm-tag" style="margin:0 6px 0 0">' + esc(t.note) + '</span>' : '';
    const tp = tipParts(t.body);
    const video = tp.yid ? `<div class="lm-tv${tp.short ? ' short' : ''}" data-yt="${esc(tp.yid)}">${tipPoster(tp.yid)}</div>` : '';
    return fold(t.id,
      `<button type="button" class="lm-faq-q" data-a="x" aria-expanded="false"><span>${tag}${esc(t.title)}${nwN(t)}${D.admin && !t.is_active ? '<span class="lm-tag">숨김</span>' : ''}</span>${chev(true)}</button>`,
      `<div class="lmx-in">${video}${tp.text ? `<p class="lm-desc" style="margin:0">${esc(tp.text)}</p>` : ''}${webGuideBtn(t)}
        ${adminLinks([['edit-guide', '수정', 'adm', t.id], ['hide-guide', t.is_active ? '숨기기' : '다시 보이기', 'adm', t.id], ['del-guide', '삭제', 'red', t.id]])}</div>`);
  }
  const kits = function () { return D.guides.filter(function (g) { return g.kind === 'kit' && (D.admin || g.is_active !== false); }); };
  const tips = function () { return D.guides.filter(function (g) { return g.kind === 'tip' && (D.admin || g.is_active !== false); }); };
  function paneGuide(full) {
    const list = kits();
    const tipList = tips();
    if (!full) {
      // 홈 3줄은 날마다 다른 팁 (index-main.js okbmDailyOrder, 같은 날엔 같은 순서)
      const dailyTips = typeof window.okbmDailyOrder === 'function' ? window.okbmDailyOrder(tipList, function (t) { return t.id; }, 'guides') : tipList;
      const homeTips = dailyTips.slice(0, HOME_N);
      const homeKits = list.slice(0, HOME_N - homeTips.length);
      if (!homeTips.length && !homeKits.length) return homeEmpty('초보 가이드를 준비하고 있어요', 1, '라운지 열기');
      return homeTips.map(tipItem).join('') + homeKits.map(function (k) { return kitItem(k); }).join('') +
        moreBtn(1, '첫 백패킹 가이드 ' + (tipList.length + list.length) + '개 보기');
    }
    let h = '<div class="lm-head">처음 백패킹이라면<br><em>여기서</em> 시작해요</div>';
    if (tipList.length || D.admin) {
      h += '<div class="lmh-cap">성공적인 첫 백패킹을 위한 팁</div>' + (tipList.length ? tipList.map(tipItem).join('') : '<div class="lm-empty">팁을 준비하고 있어요</div>');
    }
    h += '<div class="lmh-cap">입문 장비 추천</div>' + (list.length ? list.map(function (k) { return kitItem(k); }).join('') : '<div class="lm-empty">장비 세트를 준비하고 있어요</div>');
    h += '<p class="lm-hint" style="margin-top:20px">가이드는 운영팀이 올려요. 더 궁금한 건 자유게시판에 물어봐요.</p>';
    if (D.admin) h += '<button type="button" class="lmh-cta adm" data-a="new-guide">' + ico(P.plus, 18) + '가이드 올리기</button>';
    return h;
  }

  // 자유게시판 (P3는 읽기. 쓰기·좋아요·댓글 쓰기는 P4)
  const catLabel = function (p) {
    if (p.category === 'poll' && p.poll_kind === 'top3') return '설문·TOP 3';
    if (p.category !== 'gear') return CAT_LABEL[p.category] || '';
    const k = GEAR_KIND.find(function (x) { return x[0] === p.gear_kind; });
    // 장비를 안 고른 글은 이름표가 없으니 종류를 같이 적는다 (I3)
    return '장비 ' + (k ? k[1] : '') + (!p.gear_name && GEAR_CAT[p.gear_cat] ? ' · ' + GEAR_CAT[p.gear_cat] : '');
  };
  // 장비 이름: 목록 이름 끝의 영문 괄호를 떼고 보여 준다. 검색어는 '초경량·텐트' 같은 흔한 말도 뗀다
  const gearShort = function (name) {
    const s = String(name || '').replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
    return s || String(name || '').trim();
  };
  const gearNoSpace = function (s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); };
  // 적기만 한 장비 이름이 목록 장비 하나와 띄어쓰기 빼고 같으면 그 장비(브랜드를 빼고 적어도). 둘 이상이면 못 정한다
  function gearByTypedName(typed) {
    const key = gearNoSpace(typed);
    if (!key) return null;
    const hit = (window.GEARS_MASTER || []).filter(function (x) {
      if (!x || !x.item_name) return false;
      const full = gearNoSpace(x.item_name), short = gearNoSpace(gearShort(x.item_name)), brand = gearNoSpace(x.brand);
      return full === key || short === key
        || (brand && short.indexOf(brand) === 0 && short.slice(brand.length) === key);
    });
    return hit.length === 1 ? hit[0] : null;
  }
  const GEAR_STOP = new Set(['초경량', '백패킹', '백패킹텐트', '텐트', '1인용', '2인용', '3인용', '4인용', '3계절용', '4계절용', '3-4계절용']);
  const gearTerm = function (name) {
    const s = gearShort(name);
    return s.split(' ').filter(function (w) { return !GEAR_STOP.has(w); }).join(' ') || s;
  };
  // 장비 정보: 보이는 글의 장비만 gears 표에서 받는다(전체 목록 2,540개는 무거워 안 받음). 자립은 gear_facts까지 본다
  const GI = { info: {}, facts: {}, want: new Set(), timer: 0 };
  const gearParen = function (name) { return (String(name || '').match(/\(([^)]*)\)/g) || []).map(function (x) { return x.slice(1, -1).trim(); }).filter(Boolean).join(' · '); };
  function gearInfoWant(id) {
    if (!id || GI.info[id] || GI.want.has(id)) return;
    GI.want.add(id);
    if (!GI.timer) GI.timer = setTimeout(gearInfoFetch, 0);
  }
  function gearInfoFetch() {
    GI.timer = 0;
    const ids = Array.from(GI.want).filter(function (id) { return !GI.info[id]; }).slice(0, 100);
    GI.want.clear();
    const c = sb();
    if (!c || !ids.length) return;
    Promise.all([
      q(c.from('gears').select('id,item_name,brand,weight_g,weight_type,specs_detail,evidence,category_id').in('id', ids)),
      q(c.from('gear_facts').select('gear_id,stand').in('gear_id', ids)).catch(function () { return []; })
    ]).then(function (res) {
      (res[0] || []).forEach(function (g) { GI.info[g.id] = g; });
      (res[1] || []).forEach(function (f) { GI.facts[f.gear_id] = f.stand; });
      ids.forEach(function (id) { if (!GI.info[id]) GI.info[id] = { id: id, missing: true }; });
      document.querySelectorAll('[data-gid]').forEach(function (el) {
        const p = findPost(el.dataset.v);
        const m = el.querySelector('small');
        if (p && m && ids.indexOf(el.dataset.gid) >= 0) m.textContent = gearMetaText(p);
      });
      if (SH && SH.kind === 'gear' && SH.post && ids.indexOf(SH.post.gear_id) >= 0) paintGearInfo(SH);
    }).catch(function (err) { console.warn('[lounge.js:gearInfoFetch]', err); });
  }
  function gearStandOf(id, review) {
    if (review && review.stand) return review.stand;
    if (GI.facts[id]) return GI.facts[id];
    const g = GI.info[id];
    if (!g || g.missing) return '';
    const t = String(g.item_name || '') + ' ' + String(g.specs_detail || '');
    if (/비자립|non-?free-?standing|트레킹 ?폴|trekking ?pole/i.test(t)) return 'non';
    if (/반자립|세미 ?자립|semi/i.test(t)) return '';
    return /자립|free-?standing/i.test(t) ? 'free' : '';
  }
  function gearKindLabel(p) {
    if (p.gear_cat !== 'sleep') return GEAR_CAT[p.gear_cat] || '';
    const k = p.gear_review && p.gear_review.kind;
    return k === 'mat' || (!k && isMatName(p.gear_name)) ? '매트' : '침낭';
  }
  function gearMetaText(p) {
    const g = GI.info[p.gear_id] || {};
    const stand = p.gear_cat === 'shelter' ? ({ free: '자립', non: '비자립' })[gearStandOf(p.gear_id, p.gear_review)] : '';
    return [gearKindLabel(p), Number(g.weight_g) ? (Number(g.weight_g) / 1000).toFixed(2) + 'kg' : '', stand || '',
      String(g.specs_detail || '').trim() || gearParen(p.gear_name)].filter(Boolean).join(' · ');
  }
  // 글 위쪽(닉네임 밑) 장비 카드. 누르면 장비 정보 창
  function gearCardHtml(p) {
    if (p.gear_id) gearInfoWant(p.gear_id);
    const photo = p.gear_review && okbmSafeImageUrl(p.gear_review.photo);
    return `<button type="button" class="lm-gcard" data-a="gear-open" data-v="${esc(p.id)}"${p.gear_id ? ` data-gid="${esc(p.gear_id)}"` : ''} aria-label="${esc(gearShort(p.gear_name) + ', 장비 정보와 후기 보기')}">${photo ? `<i class="ph"><img src="${escapeHtml(okbmFastImageUrl(photo))}" alt="" loading="lazy" decoding="async"></i>` : `<i>${ico(P.tent, 22)}</i>`}<span><b>${esc(gearShort(p.gear_name))}</b><small>${esc(gearMetaText(p))}</small></span>${ico(P.chevR, 18)}</button>`;
  }
  // 장비 후기 본문: 안내 칸 제목을 크게. 접힌 글은 첫 칸 세 줄만
  function rvBodyHtml(body) {
    const titles = RV_TEXTS.map(function (d) { return d[1]; });
    const secs = String(body || '').split(/\n{2,}/).map(function (blk) {
      const nl = blk.indexOf('\n');
      const head = nl > 0 ? blk.slice(0, nl).trim() : '';
      return titles.indexOf(head) >= 0 ? { h: head, t: blk.slice(nl + 1).trim() } : { h: '', t: blk.trim() };
    }).filter(function (x) { return x.t; });
    if (!secs.length) return '';
    return '<div class="lm-rvbody">' + secs.map(function (x) { return '<div class="sec">' + (x.h ? '<b>' + esc(x.h) + '</b>' : '') + '<p>' + bodyHtml(x.t) + '</p></div>'; }).join('') + '</div>';
  }
  const gearChip = function (p) {
    return `<button type="button" class="lm-gchip" data-a="gear-open" data-v="${esc(p.id)}" aria-label="${esc(gearShort(p.gear_name) + ', 이 장비 글과 중고 시세 보기')}">${ico(P.tent, 15)}<span>${esc(gearShort(p.gear_name))}</span>${ico(P.chevR, 14)}</button>`;
  };
  function postRow(p) {
    return `<button type="button" class="lm-row lmh-row" data-a="lounge" data-v="2" data-id="${esc(p.id)}" aria-label="${esc(p.title + ', 라운지에서 열기')}">
      <div class="lmh-av">${av(p.nickname, p.user_id)}</div>
      <div class="lm-rb"><div class="lm-rt">${p.is_private ? ico(P.lock, 13) + ' ' : ''}${esc(p.title)}${nwN(p)}${p.is_pinned ? '<span class="lm-tag">고정</span>' : ''}</div>
        <div class="lm-rs fx"><span>${esc([p.nickname, ago(p.created_at), catLabel(p)].filter(Boolean).join(' · '))}</span>${postPhotos(p).length ? ico(P.img, 13) : ''}</div></div>
      <span class="lmh-meta">${p.is_private ? ico(P.lock, 14) : ico(P.chat, 15) + (Number(p.comments_count) || 0)}</span></button>`;
  }
  // 본인 판단은 romantic-sync.js isCurrentUserId(아이디 표기 차이를 맞춤)
  function isMine(uid) {
    if (!uid) return false;
    if (typeof window.isCurrentUserId === 'function') { try { return !!window.isCurrentUserId(uid); } catch (e) {} }
    return String(uid) === myId();
  }
  // ----- 새로 올라온 것 N 표시 (대표님 12-01, 시안 .claude/mockups/new-badge A안) -----
  // 올라온 지 24시간 안이고 이 폰에서 아직 안 열어 본 것에 빨간 N. 내가 쓴 글엔 안 붙인다.
  // 연 것은 localStorage에 id → 연 시각으로 기억(로그인 없어도 됨). 이틀 지난 기록은 지운다.
  // 매거진·소식·행사·할인·가이드·게시글 id는 모두 uuid라 한 곳에 섞어 둬도 겹치지 않는다.
  const NEW_MS = 24 * 3600 * 1000, SEEN_KEY = 'okbm_lounge_seen';
  const SEEN = (function () {
    let o = {};
    try { o = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}') || {}; } catch (e) { o = {}; }
    const cut = Date.now() - 2 * NEW_MS;
    Object.keys(o).forEach(function (k) { if (!(Number(o[k]) > cut)) delete o[k]; });
    return o;
  })();
  function isNew(r) {
    if (!r || !r.id || !r.created_at || SEEN[r.id]) return false;
    const at = new Date(r.created_at).getTime();
    if (!(Date.now() - at < NEW_MS)) return false;
    return !(r.user_id && isMine(r.user_id));
  }
  // 글 제목 뒤에 붙는 N. 누르면(markSeen) 같은 id의 N이 화면에서 모두 빠진다
  function nwN(r) { return isNew(r) ? '<i class="okn" data-okn="' + esc(r.id) + '" aria-label="새 글">N</i>' : ''; }
  function markSeen(id) {
    if (!id || SEEN[id]) return;
    SEEN[id] = Date.now();
    try { localStorage.setItem(SEEN_KEY, JSON.stringify(SEEN)); } catch (e) {}
    document.querySelectorAll('[data-okn]').forEach(function (n) { if (n.dataset.okn === String(id)) n.remove(); });
    paintNewDots();
  }
  // 신고·차단 버튼 (romantic-sync.js openUgcSafetyMenu: 라운지 층보다 위에 뜸)
  const ugcBtn = function (type, id, uid, nick, cls) {
    return '<button type="button" class="' + (cls || '') + '" data-a="ugc" data-type="' + type + '" data-v="' + esc(id) + '" data-uid="' + esc(uid || '') + '" data-nick="' + esc(nick || '') + '">신고·차단</button>';
  };
  function commentsHtml(p) {
    const list = D.comments[p.id];
    if (list === undefined) return '<div class="lmx-note" data-comments="' + esc(p.id) + '">댓글 불러오는 중…</div>';
    const shown = list.filter(function (c) { return !hidden(c); });
    if (!shown.length) return '<div class="lmx-note" data-comments="' + esc(p.id) + '">' + (p.is_private ? '운영팀 답변을 기다리고 있어요' : '아직 댓글이 없어요') + '</div>';
    return '<div data-comments="' + esc(p.id) + '">' + shown.map(function (c) {
      const own = isMine(c.user_id);
      const acts = own || D.admin
        ? `<button type="button" class="red" data-a="del-comment" data-v="${esc(c.id)}" data-post="${esc(p.id)}">삭제${D.admin && !own ? ' (운영팀)' : ''}</button>`
        : '';
      const report = own ? '' : ugcBtn('lounge_comment', c.id, c.user_id, c.nickname);
      return `<div class="lmx-cm">${avUser(c.nickname, c.user_id, 'sm')}<div class="lm-rb"><div class="lm-who" style="font-size:12px">${whoName(c.nickname, c.user_id)}<span>${esc(ago(c.created_at))}</span></div><div class="lm-bd">${esc(c.body)}</div>
        ${acts || report ? `<div class="lm-cm-acts">${acts}${report}</div>` : ''}</div></div>`;
    }).join('') + '</div>';
  }
  const likeBtn = function (p) {
    const on = D.liked.has(p.id);
    return `<button type="button" class="lm-act ${on ? 'on' : ''}" data-a="like" data-v="${esc(p.id)}" aria-pressed="${on}" aria-label="좋아요 ${Number(p.likes_count) || 0}개">${ico(P.heart, 17)}<span>${Number(p.likes_count) || 0}</span></button>`;
  };
  // 투표: 하기 전엔 보기 버튼, 한 뒤(또는 마감)엔 막대와 %. 마감 전엔 막대를 눌러 바꾼다 (SUPABASE_H27). 누가 뭘 골랐는지는 안 보인다
  function pollLeft(p, closed) {
    if (closed) return '마감';
    if (!p.poll_ends_at) return '';
    const ms = new Date(p.poll_ends_at) - Date.now();
    if (ms <= 0) return '마감';
    const h = Math.ceil(ms / 3600000);
    return h >= 24 ? Math.ceil(h / 24) + '일 남음' : h + '시간 남음';
  }
  function pollHtml(p) {
    const opts = Array.isArray(p.poll_options) ? p.poll_options : [];
    if (!opts.length) return '';
    const r = D.poll[p.id] || {};
    const closed = !!r.closed || (p.poll_ends_at && new Date(p.poll_ends_at) <= Date.now());
    const counts = Array.isArray(r.counts) ? r.counts : null;
    const total = Number(r.total) || 0;
    const mine = r.mine == null ? -1 : Number(r.mine);
    let rows;
    if (counts) {
      const max = Math.max.apply(null, counts.concat([0]));
      rows = opts.map(function (o, i) {
        const n = Number(counts[i]) || 0;
        const pct = total ? Math.round(n * 100 / total) : 0;
        const cls = 'lm-pbar' + (i === mine ? ' mine' : '') + (n && n === max ? ' top' : '');
        const inner = `<i style="width:${pct}%"></i><span>${esc(o)}${i === mine ? ico(P.check, 14) : ''}</span><b>${pct}%</b>`;
        return closed || i === mine ? `<div class="${cls}">${inner}</div>`
          : `<button type="button" class="${cls}" data-a="poll-vote" data-v="${esc(p.id)}" data-i="${i}" aria-label="${esc(o)}로 바꾸기">${inner}</button>`;
      }).join('');
    } else if (closed) {
      rows = '<div class="lm-pmeta" style="margin:0">마감된 투표예요</div>';
    } else {
      rows = opts.map(function (o, i) {
        return `<button type="button" class="lm-popt" data-a="poll-vote" data-v="${esc(p.id)}" data-i="${i}">${esc(o)}</button>`;
      }).join('');
    }
    const meta = [total + '명 참여', pollLeft(p, closed)].filter(Boolean).join(' · ');
    const tail = closed ? '' : counts ? (mine >= 0 ? ' · 다른 보기를 누르면 바꿔요' : '') : ' · 고르면 결과가 보여요';
    return `<div class="lm-poll" data-poll="${esc(p.id)}">${rows}<div class="lm-pmeta">${esc(meta)}${tail}</div></div>`;
  }
  function paintPoll(id) {
    const p = findPost(id);
    if (!p || !layer) return;
    layer.querySelectorAll('[data-poll]').forEach(function (el) { if (el.dataset.poll === String(id)) el.outerHTML = pollHtml(p); });
    paintPinMeta(id);
  }
  const pollBusy = new Set();
  async function votePoll(id, i) {
    if (needLogin('로그인하면 투표할 수 있어요')) return;
    const c = sb();
    if (!c || pollBusy.has(id)) return;
    pollBusy.add(id);
    tick();
    try {
      const r = await q(c.rpc('okbm_poll_vote', { p_post_id: id, p_choice: i }));
      if (r && r.post_id) D.poll[id] = r;
      paintPoll(id);
      if (window.okbmPoints) window.okbmPoints.check('vote'); // 낭만 포인트 알림 (H32)
    } catch (e) {
      console.warn('[lounge.js:votePoll]', e);
      const m = String((e && e.message) || e || '');
      if (/poll_closed/.test(m)) { D.poll[id] = Object.assign({}, D.poll[id], { closed: true }); paintPoll(id); }
      toast(/poll_closed/.test(m) ? '마감된 투표예요' : /login_required/.test(m) ? '로그인하면 투표할 수 있어요' : writeErr(e, '투표하지 못했어요. 잠시 뒤 다시 해 주세요'), true);
    } finally {
      pollBusy.delete(id);
    }
  }
  // ----- TOP 3 설문 (I6) -----
  // 올린 사람은 질문만, 참여자가 1·2·3위를 박지·장비 목록에서 고르거나 직접 적는다. 1위만 적어도 된다.
  // 답하기 전엔 참여 수와 지금 1위만, 올리면 1위 3점·2위 2점·3위 1점 합으로 매긴 순위표가 보인다.
  // T3: 글마다 화면 상태 {edit: 내 답 고치는 중, slots: 고른 답 [{key,label}|null]×3, q: 칸에 친 글 ×3, all: 순위 다 보기}
  const T3 = {};
  const T3_SHOW = 7;
  function t3State(id) {
    return T3[id] || (T3[id] = { edit: false, slots: [null, null, null], q: ['', '', ''], all: false });
  }
  // 답 열쇠 → 화면 이름. 박지는 지역을 앞에, 부제(개머리언덕 등)를 옆에 붙인다
  function t3Item(key, label) {
    const k = String(key || '');
    if (k.indexOf('s:') === 0) {
      const s = spotById(k.slice(2));
      const region = s ? spotRegion(s) : '';
      return { name: (region ? region + ' ' : '') + label, sub: s ? String(s.spot_sub || '').trim() : '' };
    }
    if (k.indexOf('g:') === 0) return { name: gearShort(label), sub: '' };
    return { name: String(label || ''), sub: '' };
  }
  function t3Short(x) { return String(x.key || '').indexOf('g:') === 0 ? gearShort(x.label) : String(x.label || ''); }
  function top3Html(p) {
    const r = D.top3[p.id] || {};
    const st = t3State(p.id);
    const closed = !!r.closed || !!(p.poll_ends_at && new Date(p.poll_ends_at) <= Date.now());
    const mine = Array.isArray(r.mine) && r.mine.length ? r.mine : null;
    const inner = !closed && (!mine || st.edit) ? t3FormHtml(p, r, st, mine) : t3RankHtml(p, r, st, mine, closed);
    return `<div class="lm-t3" data-t3="${esc(p.id)}">${inner}</div>`;
  }
  function t3FormHtml(p, r, st, mine) {
    const id = esc(p.id), src = p.poll_source;
    const icon = src === 'gear' ? P.tent : P.pin;
    const rows = [0, 1, 2].map(function (i) {
      const n = `<span class="lm-t3n n${i + 1}">${i + 1}</span>`;
      const sl = st.slots[i];
      if (sl) {
        const it = t3Item(sl.key, sl.label);
        return `<div class="lm-t3r">${n}<div class="lm-t3in">${sl.key ? ico(icon, 16) : ''}<span>${esc(it.name)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}<button type="button" data-a="t3-clear" data-v="${id}" data-i="${i}" aria-label="${i + 1}위 지우기">${ico(P.x, 16)}</button></div></div>`;
      }
      const ph = src === 'free' ? (i ? '안 적어도 돼요' : '1위를 적어 주세요')
        : (src === 'gear' ? '장비 찾기' : '박지 찾기') + (i ? ' · 안 적어도 돼요' : '');
      return `<div class="lm-t3r">${n}<div class="lm-t3in">${src === 'free' ? '' : ico(P.search, 16)}<input data-t3-q data-post="${id}" data-i="${i}" maxlength="40" value="${esc(st.q[i])}" placeholder="${esc(ph)}" aria-label="${i + 1}위" enterkeyhint="done" autocomplete="off"></div></div><div class="lm-t3sg" data-t3-sg="${i}" hidden></div>`;
    }).join('');
    const total = Number(r.total) || 0;
    const left = pollLeft(p, false);
    const lead = r.leader ? t3Item(r.leader.key, r.leader.label).name : '';
    const tease = mine ? '고친 답은 바로 순위에 들어가요'
      : lead ? `지금 1위는 <b>${esc(lead)}</b> · ${total}명 참여${left ? ' · ' + esc(left) : ''} · 올리면 전체 순위가 보여요`
        : `첫 답을 남겨 주세요. 올리면 순위가 보여요${left ? ' · ' + esc(left) : ''}`;
    return `${rows}<div class="lm-t3tease">${tease}</div>
      <div class="lm-t3go">${mine ? `<button type="button" class="lm-btn sm" data-a="t3-cancel" data-v="${id}">취소</button>` : ''}<button type="button" class="lm-btn sm main" data-a="t3-submit" data-v="${id}">${mine ? '고치기' : '올리기'}</button></div>`;
  }
  function t3RankHtml(p, r, st, mine, closed) {
    const id = esc(p.id);
    const total = Number(r.total) || 0;
    const myRank = {};
    (mine || []).forEach(function (m) { myRank[m.key] = m.rank; });
    const mineLine = mine ? `<div class="lm-t3mine">내 답 <b>${mine.map(function (m) { return m.rank + ' ' + esc(t3Short(m)); }).join(' · ')}</b>${closed ? '' : `<button type="button" data-a="t3-edit" data-v="${id}">고치기</button>`}</div>` : '';
    const meta = `<div class="lm-pmeta">${esc([total + '명 참여', pollLeft(p, closed)].filter(Boolean).join(' · '))} · 1위 3점, 2위 2점, 3위 1점으로 매겨요</div>`;
    const top = Array.isArray(r.top) ? r.top : null;
    if (!top) return mineLine + meta;
    if (!top.length) return mineLine + '<div class="lm-pmeta">아직 답이 없어요</div>' + meta;
    const max = Math.max(1, Number(top[0].score) || 1);
    const rows = (st.all ? top : top.slice(0, T3_SHOW)).map(function (x, i) {
      const it = t3Item(x.key, x.label);
      const me = myRank[x.key];
      const firsts = Number(x.firsts) || 0;
      return `<div class="lm-t3rk r${i + 1}"><span class="no">${i + 1}</span><div class="bd">
        <div class="nm"><span>${esc(it.name)}</span>${it.sub ? `<small>${esc(it.sub)}</small>` : ''}${me ? `<span class="me">내 ${me}위</span>` : ''}</div>
        <div class="bar"><i style="width:${Math.max(4, Math.round((Number(x.score) || 0) * 100 / max))}%"></i></div>${firsts ? `<div class="sub">${firsts}명이 1위로 꼽음</div>` : ''}</div><span class="pt">${Number(x.score) || 0}점</span></div>`;
    }).join('');
    const more = !st.all && top.length > T3_SHOW
      ? `<button type="button" class="lm-t3more" data-a="t3-more" data-v="${id}">전체 순위 보기 · ${top.length}${p.poll_source === 'spot' ? '곳' : '개'}</button>` : '';
    return mineLine + rows + more + meta;
  }
  function paintTop3(id, focusI) {
    const p = findPost(id);
    if (!p || !layer) return;
    layer.querySelectorAll('[data-t3]').forEach(function (el) { if (el.dataset.t3 === String(id)) el.outerHTML = top3Html(p); });
    paintPinMeta(id);
    if (focusI == null) return;
    layer.querySelectorAll('[data-t3]').forEach(function (el) {
      if (el.dataset.t3 !== String(id) || !el.offsetParent) return;
      const inp = el.querySelector('[data-t3-q][data-i="' + focusI + '"]') || el.querySelector('[data-t3-q]');
      if (inp) inp.focus();
    });
  }
  // 칸에 치면 목록에서 찾아 아래에 띄운다. 목록에 없으면 친 글 그대로 적을 수 있다
  function t3Suggest(input) {
    const id = input.dataset.post, i = Number(input.dataset.i);
    const p = findPost(id);
    const st = t3State(id);
    st.q[i] = input.value;
    const box = input.closest('.lm-t3') && input.closest('.lm-t3').querySelector('[data-t3-sg="' + i + '"]');
    if (!p || !box) return;
    const qv = input.value.trim();
    if (p.poll_source === 'free' || !qv) { box.hidden = true; box.innerHTML = ''; return; }
    const pick = function (key, label, name, sub, icon) {
      return `<button type="button" data-a="t3-pick" data-v="${esc(id)}" data-i="${i}" data-k="${esc(key)}" data-l="${esc(label)}">${ico(icon, 15)}<b>${esc(name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
    };
    const own = `<button type="button" data-a="t3-pick" data-v="${esc(id)}" data-i="${i}" data-k="" data-l="${esc(qv)}"><span class="own">목록에 없어요 · "${esc(qv)}"로 적기</span></button>`;
    if (p.poll_source === 'spot') {
      const needle = qv.toLowerCase().replace(/\s+/g, '');
      const hits = spotList().filter(function (s) {
        return s && s.id != null && spotName(s) && (spotRegion(s) + spotName(s) + String(s.spot_sub || '')).toLowerCase().replace(/\s+/g, '').indexOf(needle) !== -1;
      }).slice(0, 6);
      box.innerHTML = hits.map(function (s) {
        return pick('s:' + s.id, spotName(s), (spotRegion(s) ? spotRegion(s) + ' ' : '') + spotName(s), String(s.spot_sub || '').trim(), P.pin);
      }).join('') + own;
      box.hidden = false;
      return;
    }
    const words = qv.toLowerCase().split(/\s+/).filter(Boolean);
    if (!(Array.isArray(window.GEARS_MASTER) && window.GEARS_MASTER.length)) { box.innerHTML = '<button type="button" disabled><span class="own">장비 목록을 불러오는 중…</span></button>'; box.hidden = false; }
    ensureGears().then(function (all) {
      if (!box.isConnected || input.value.trim() !== qv) return; // 그 사이 검색어가 바뀜
      const hits = [];
      for (let k = 0; k < all.length && hits.length < 6; k++) {
        const g = all[k];
        if (!g || !g.item_name || g.id == null) continue;
        const hay = gearNoSpace(String(g.item_name) + String(g.brand || '')); // 띄어쓰기 빼고 맞춘다(11-16)
        if (words.every(function (w) { return hay.indexOf(w) !== -1; })) hits.push(g);
      }
      box.innerHTML = hits.map(function (g) {
        return pick('g:' + g.id, String(g.item_name), gearShort(g.item_name), GEAR_CAT[g.category_id] || '', P.tent);
      }).join('') + own;
      box.hidden = false;
    });
  }
  function t3Pick(id, i, key, label) {
    const st = t3State(id);
    const norm = function (x) { return x.key || 't:' + String(x.label).toLowerCase().replace(/\s+/g, ''); };
    const cand = { key: String(key || ''), label: String(label || '').trim().slice(0, 40) };
    if (!cand.label) return;
    if (st.slots.some(function (x, j) { return x && j !== i && norm(x) === norm(cand); })) { toast('이미 적은 답이에요', true); return; }
    st.slots[i] = cand;
    st.q[i] = '';
    const next = [0, 1, 2].find(function (j) { return !st.slots[j]; });
    paintTop3(id, next == null ? null : next);
  }
  const t3Busy = new Set();
  async function submitTop3(id) {
    if (needLogin('로그인하면 답할 수 있어요')) return;
    const c = sb();
    if (!c || t3Busy.has(id)) return;
    const st = t3State(id);
    const answers = [];
    [0, 1, 2].forEach(function (i) {
      const sl = st.slots[i];
      const typed = String(st.q[i] || '').trim().slice(0, 40);
      if (sl) answers.push({ key: sl.key, label: sl.label });
      else if (typed) answers.push({ key: '', label: typed }); // 목록에서 안 고르고 친 글은 직접 적은 답으로
    });
    if (!answers.length) { toast('1위를 적어 주세요', true); return; }
    const keys = answers.map(function (x) { return x.key || 't:' + x.label.toLowerCase().replace(/\s+/g, ''); });
    if (new Set(keys).size !== keys.length) { toast('같은 답이 두 번 있어요', true); return; }
    t3Busy.add(id);
    tick();
    try {
      const r = await q(c.rpc('okbm_top3_submit', { p_post_id: id, p_answers: answers }));
      if (r && r.post_id) D.top3[id] = r;
      T3[id] = { edit: false, slots: [null, null, null], q: ['', '', ''], all: false };
      paintTop3(id);
      paintHub();
      if (window.okbmPoints) window.okbmPoints.check('vote'); // 처음 답하면 투표 참여 포인트 (H32·I6)
    } catch (e) {
      console.warn('[lounge.js:submitTop3]', e);
      const m = String((e && e.message) || e || '');
      if (/poll_closed/.test(m)) { D.top3[id] = Object.assign({}, D.top3[id], { closed: true }); paintTop3(id); }
      toast(/poll_closed/.test(m) ? '마감된 설문이에요' : /login_required/.test(m) ? '로그인하면 답할 수 있어요'
        : /duplicate_answer/.test(m) ? '같은 답이 두 번 있어요' : /invalid_answer/.test(m) ? '답을 다시 확인해 주세요'
          : writeErr(e, '올리지 못했어요. 잠시 뒤 다시 해 주세요'), true);
    } finally {
      t3Busy.delete(id);
    }
  }
  function editTop3(id) {
    const r = D.top3[id] || {};
    const st = t3State(id);
    st.edit = true;
    st.slots = [null, null, null];
    st.q = ['', '', ''];
    (Array.isArray(r.mine) ? r.mine : []).forEach(function (m) {
      const i = Number(m.rank) - 1;
      if (i < 0 || i > 2) return;
      const p = findPost(id);
      if (p && p.poll_source === 'free') st.q[i] = String(m.label || '');
      else st.slots[i] = { key: String(m.key || '').indexOf('t:') === 0 ? '' : String(m.key || ''), label: String(m.label || '') };
    });
    paintTop3(id);
  }
  // 댓글 입력: 회원만. 건의 글은 작성자·운영팀만 보이므로 RLS가 나머지를 막는다
  function composeHtml(p) {
    if (!loggedIn()) return '<button type="button" class="lmx-login" data-a="need-login">로그인하고 댓글 달기</button>';
    return `<form class="lmx-compose" data-form="comment" data-post="${esc(p.id)}" novalidate autocomplete="off">
      <input name="body" maxlength="500" placeholder="${p.is_private ? '답변 달기' : '댓글 달기'}" aria-label="댓글 입력" enterkeyhint="send">
      <button type="submit">등록</button></form>`;
  }
  // 본문 주소는 글자만 둔다. 유튜브·인스타는 눌렀을 때만 불러 온다.
  function bodyHtml(text) {
    const s = String(text || '');
    const re = /https?:\/\/[^\s<>"']+/g;
    let html = '';
    let i = 0;
    let m;
    while ((m = re.exec(s))) {
      html += esc(s.slice(i, m.index));
      let raw = m[0];
      let tail = '';
      const cut = raw.match(/[),.]+$/);
      if (cut) { tail = cut[0]; raw = raw.slice(0, -tail.length); }
      html += bodyLink(raw) + esc(tail);
      i = m.index + m[0].length;
    }
    return html + esc(s.slice(i));
  }
  function bodyLink(url) {
    const safe = okbmSafeExternalUrl(url);
    if (!safe || safe === '#') return esc(url);
    const ig = instaPost(url);
    if (ig) {
      return '<a class="lm-link" data-a="deal-ig" data-kind="' + esc(ig.kind) + '" data-code="' + esc(ig.code) + '" href="' + escapeHtml(okbmSafeExternalUrl(url)) + '">' + esc(url) + '</a>';
    }
    const yid = youtubeId(url);
    if (yid) {
      // 챕터 타임스탬프(?t=24, &t=1m43s, &start=103)가 있으면 iframe에서 그 지점부터 재생 (대표님 11-06: 한 영상 두 챕터로 '만든 이유'·'사용방법' 고정글)
      const tm = String(url).match(/[?&](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?/);
      let tSec = 0;
      if (tm) tSec = (Number(tm[1]) || 0) * 3600 + (Number(tm[2]) || 0) * 60 + (Number(tm[3]) || 0);
      return '<a class="lm-link" data-a="body-yt" data-yt="' + esc(yid) + '" data-short="' + (/\/shorts\//.test(url) ? '1' : '0') + '"' + (tSec > 0 ? ' data-t="' + tSec + '"' : '') + ' href="' + escapeHtml(okbmSafeExternalUrl(url)) + '">' + esc(url) + '</a>';
    }
    return '<a class="lm-out" href="' + escapeHtml(okbmSafeExternalUrl(url)) + '" target="_blank" rel="noopener noreferrer">' + esc(url) + '</a>';
  }
  // 자유게시판 줄 (I28): 접혀 있을 땐 제목 줄, 누르면 그 자리에서 지금 큰 카드로 펼친다. 다시 누르면 접힘
  //   o.rank: 추천순 순위(1~3 금색) · o.pin: 위 고정 칸 한 줄(꼬리표·제목·참여 수)
  function pinMeta(p) {
    if (p.category !== 'poll') return '보기 ›';
    const r = p.poll_kind === 'top3' ? D.top3[p.id] : D.poll[p.id];
    const n = r ? Number(r.total) || 0 : 0;
    return (n ? n + '명 참여' : '참여하기') + ' ›';
  }
  function paintPinMeta(id) {
    const p = findPost(id);
    if (!p || !layer) return;
    layer.querySelectorAll('[data-pmeta]').forEach(function (el) { if (el.dataset.pmeta === String(id)) el.textContent = pinMeta(p); });
  }
  function postRowHead(p, o) {
    if (o.pin) {
      const top3 = p.category === 'poll' && p.poll_kind === 'top3';
      return `<div class="lm-crow pin" data-a="x" role="button" tabindex="0" aria-expanded="false"><i class="lm-ptag">${top3 ? 'TOP 3' : p.category === 'poll' ? '설문' : '고정'}</i><b class="lm-pt"><span class="okt">${esc(p.title)}</span>${nwN(p)}</b><small data-pmeta="${esc(p.id)}">${esc(pinMeta(p))}</small></div>`;
    }
    const ph = postPhotos(p)[0];
    const cc = Number(p.comments_count) || 0;
    return `<div class="lm-crow" data-a="x" role="button" tabindex="0" aria-expanded="false">${o.rank ? `<span class="lm-rk${o.rank <= 3 ? ' top' : ''}">${o.rank}</span>` : ''}<div class="lm-ctx"><div class="lm-ct">${p.is_private ? ico(P.lock, 13) + ' ' : ''}${esc(p.title)}${nwN(p)}</div>`
      + `<div class="lm-cm">${p.category === 'gear' ? '<em>장비 후기</em>' : ''}<span>${esc([p.nickname, ago(p.created_at)].filter(Boolean).join(' · '))}</span>`
      + (p.is_private ? '' : `<span class="lk" data-lk="${esc(p.id)}">${ico(P.heart, 13)}${Number(p.likes_count) || 0}</span>`)
      + (cc ? `<span>${ico(P.chat, 13)}${cc}</span>` : '') + `</div></div>`
      + (ph ? `<img class="lm-cth" src="${escapeHtml(okbmFastImageUrl(ph, 160))}" alt="" loading="lazy" decoding="async">` : '') + `</div>`;
  }
  function postItem(p, o) {
    const photos = postPhotos(p);
    const cc = Number(p.comments_count) || 0;
    const own = isMine(p.user_id);
    const head = `<div class="lm-post" data-a="x" role="button" tabindex="0" aria-expanded="false">
      <div class="lm-lcol">${avUser(p.nickname, p.user_id)}${cc ? '<div class="lm-thread"></div>' : ''}</div>
      <div class="lm-rb">
        <div class="lm-who">${whoName(p.nickname, p.user_id)}<span>${esc(ago(p.created_at))}</span><span>· ${esc(catLabel(p))}</span></div>
        ${p.category === 'gear' && p.gear_name ? gearCardHtml(p) : ''}
        <div class="lm-tt">${p.is_private ? ico(P.lock, 13) + ' ' : ''}${esc(p.title)}${nwN(p)}${p.is_pinned ? '<span class="lm-tag">고정</span>' : ''}</div>${p.gear_review ? rvSumHtml(p.gear_review) : ''}${p.body ? (p.gear_review ? rvBodyHtml(p.body) : `<div class="lm-bd">${bodyHtml(p.body)}</div>`) : ''}
        ${p.category === 'poll' ? (p.poll_kind === 'top3' ? top3Html(p) : pollHtml(p)) : ''}
        ${photos.length ? `<div class="lm-photos ${photos.length > 1 ? 'multi' : ''}">${photos.map(function (u, i) { return `<button type="button" class="lm-ph" data-a="photo-view" data-v="${i}" aria-label="사진 ${i + 1} 크게 보기"><img src="${escapeHtml(okbmFastImageUrl(u))}" alt="" loading="lazy" decoding="async"></button>`; }).join('')}</div>` : ''}
        ${p.is_private ? `<div class="lm-private">${ico(P.lock, 13)}나와 운영팀만 볼 수 있어요 · 댓글 ${cc}</div>`
          : `<div class="lm-acts">${likeBtn(p)}<span class="lm-act">${ico(P.chat, 17)}<span>${cc}</span></span></div>`}
      </div></div>`;
    const links = [];
    if (own) links.push(`<button type="button" data-a="edit-post" data-v="${esc(p.id)}">수정</button>`);
    if (D.admin && !p.is_private) links.push(`<button type="button" data-a="pin-post" data-v="${esc(p.id)}">${p.is_pinned ? '고정 풀기' : '게시판 맨 위 고정'}</button>`);
    if (own || D.admin) links.push(`<button type="button" class="red" data-a="del-post" data-v="${esc(p.id)}">삭제${D.admin && !own ? ' (운영팀)' : ''}</button>`);
    if (!own) links.push(ugcBtn('lounge_post', p.id, p.user_id, p.nickname));
    const body = `<div class="lmx-in ind">${commentsHtml(p)}${composeHtml(p)}
      <div class="lmx-links">${links.join('')}</div></div>`;
    if (o && (o.pin || o.list)) return '<div class="lmx cmp' + (o.pin ? ' pin' : '') + '" data-id="' + esc(p.id) + '">' + postRowHead(p, o) + head + '<div class="lmx-body"><div>' + body + '</div></div></div>';
    return fold(p.id, head, body);
  }
  // 게시판 '전체': 고정 글 → 설문·투표 → 백패킹이야기 → 그 밖. 장비 글은 '장비' 탭에서 연다(대표님 11-09, openGearPost)
  function allOrder(list) {
    const pin = [], poll = [], story = [], gear = [], etc = [];
    list.forEach(function (p) {
      if (p.is_pinned) pin.push(p);
      else if (p.category === 'poll') poll.push(p);
      else if (p.category === 'backpacking' || p.category === 'life') story.push(p);
      else if (p.category === 'gear') gear.push(p);
      else etc.push(p);
    });
    return pin.concat(poll, story, etc);
  }
  // 첫 댓글을 기다리는 글 (대표님 11-17 시안 1): 고정 칸 바로 밑 가로 카드. 지난 14일 댓글 단 사람이 16명뿐이라
  // 댓글 0개인 남의 최근 글(21일 안)을 사진 있는 것부터 보여 주고, 누르면 그 글을 펼친다(장비 글은 장비 탭에서)
  const WAIT_DAYS = 21, WAIT_N = 6;
  function waitPosts() {
    const since = Date.now() - WAIT_DAYS * 864e5, seen = {};
    const pool = visiblePosts('all').concat(postsBy.gear ? visiblePosts('gear') : []).filter(function (p) {
      if (seen[p.id]) return false;
      seen[p.id] = 1;
      return !p.is_private && p.category !== 'poll' && p.category !== 'suggestion' && !(Number(p.comments_count) > 0)
        && !isMine(p.user_id) && new Date(p.created_at).getTime() >= since;
    }).sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    const withPh = function (p) { return !!postPhotos(p)[0]; };
    return pool.filter(withPh).concat(pool.filter(function (p) { return !withPh(p); })).slice(0, WAIT_N);
  }
  function waitHtml() {
    const list = waitPosts();
    if (!list.length) return '';
    return '<div class="lm-wait"><div class="lm-wh"><b>첫 댓글을 기다리는 글</b></div><div class="lm-wr">' + list.map(function (p) {
      const ph = postPhotos(p)[0];
      const tag = p.category === 'gear' ? (p.gear_kind === 'review' ? '장비 후기' : '장비 질문') : '이야기';
      return `<button type="button" class="lm-wc" data-a="lounge" data-v="${p.category === 'gear' ? TAB_GEAR : 2}" data-id="${esc(p.id)}">${ph ? `<img src="${escapeHtml(okbmFastImageUrl(ph, 160))}" alt="" loading="lazy" decoding="async">` : `<i>${esc(tag)}</i>`}<span class="lm-wx"><b>${esc(p.title)}</b><small>${esc([p.nickname || '낭만루터', ago(p.created_at)].join(' · '))}</small><em>첫 댓글 달기</em></span></button>`;
    }).join('') + '</div></div>';
  }
  // 자유게시판 목록 (I28): 위 고정 칸 → 추천순(순위)이나 최신순(올린 순서대로) 제목 줄. 장비 글은 '장비' 탭에서
  //   (추천순 '전체'에는 장비 후기가 서버 규칙대로 위 10개 안에 3개까지 섞인다)
  function boardListHtml() {
    const hot = hotOn();
    const key = listKey(), st = postsBy[key];
    if (!st || (hot && !postsBy[S.cat])) return '<div class="lm-empty">불러오는 중…</div>';
    const pins = visiblePosts(S.cat).filter(function (p) { return p.is_pinned; });
    let list = visiblePosts(key).filter(function (p) { return !p.is_pinned; });
    if (!hot) {
      if (key === 'all') list = list.filter(function (p) { return p.category !== 'gear'; });
      list.sort(function (a, b) { return String(b.created_at).localeCompare(String(a.created_at)); });
    }
    const empty = S.cat === 'suggestion' ? '내가 쓴 건의가 없어요' : hot ? '최근 30일 동안 올라온 글이 없어요' : '첫 글을 기다리고 있어요';
    let h = pins.length ? '<div class="lm-pinbox">' + pins.map(function (p) { return postItem(p, { pin: true }); }).join('') + '</div>' : '';
    if (S.cat === 'all') h += waitHtml();
    h += list.length ? list.map(function (p, i) { return postItem(p, { list: true, rank: hot ? i + 1 : 0 }); }).join('') : '<div class="lm-empty">' + empty + '</div>';
    if (hot) h += '<p class="lm-hotend">30일이 지난 글은 <button type="button" data-a="bsort" data-v="new">최신순</button>에서 볼 수 있어요</p>';
    else if (!st.done && st.rows.length) h += '<button type="button" class="lmh-more" data-a="more-posts">더 보기' + ico(P.chevR, 16) + '</button>';
    return h;
  }
  const bsortHtml = function () {
    const hot = S.bsort === 'hot';
    return '<div class="lm-bsort" data-bsort' + (S.cat === 'suggestion' ? ' hidden' : '') + '><span data-bsort-lbl>' + (hot ? '최근 30일 · 좋아요 많은 순' : '올린 순서대로') + '</span>'
      + '<div class="lm-sseg" role="radiogroup" aria-label="정렬">' + [['hot', '추천순'], ['new', '최신순']].map(function (x) {
        return '<button type="button" role="radio" aria-checked="' + (S.bsort === x[0]) + '" class="' + (S.bsort === x[0] ? 'on' : '') + '" data-a="bsort" data-v="' + x[0] + '">' + x[1] + '</button>';
      }).join('') + '</div></div>';
  };
  // 장비 말머리를 고르면 '질문|후기' 두 칸과 종류 줄이 나온다 (I2)
  const segHtml = function (a, cur, label, counts) {
    return '<div class="lm-seg" role="radiogroup" aria-label="' + label + '">' + GEAR_KIND.map(function (k) {
      const on = k[0] === cur;
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="' + a + '" data-v="' + k[0] + '">' + esc(k[1]) + (counts ? '<span class="lm-segn" data-gn="' + k[0] + '">' + (counts[k[0]] == null ? '' : counts[k[0]]) + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  };
  function gearSubHtml() {
    return '<div data-gear-sub' + (S.cat === 'gear' ? '' : ' hidden') + '>' + segHtml('gkind', S.gkind, '질문·후기')
      + '<div class="lm-gtabs" role="radiogroup" aria-label="장비 종류">' + GEAR_TABS.map(function (c) {
        const on = c[0] === S.gcat;
        return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="gcat" data-v="' + c[0] + '">' + esc(c[1]) + '</button>';
      }).join('') + '</div></div>';
  }
  const ctaLabel = function () {
    if (S.cat !== 'gear') return '글쓰기';
    return S.gkind === 'review' ? '장비 후기 쓰기' : '장비 질문하기';
  };
  function paneBoard(full) {
    if (!full) {
      const list = allOrder(visiblePosts('all')).slice(0, HOME_N);
      if (!list.length) return homeEmpty('첫 글을 기다리고 있어요', 2, '라운지 열기');
      return list.map(postRow).join('') + moreBtn(2, '자유게시판 전체 보기');
    }
    return '<div class="lm-cats">' + CATS.map(function (c) {
      return '<button type="button" data-a="cat" data-v="' + c[0] + '" class="' + (S.cat === c[0] ? 'on' : '') + '">' + (c[0] === 'suggestion' ? ico(P.lock, 13) : '') + esc(c[1]) + '</button>';
    }).join('') + '</div>'
      + gearSubHtml()
      + bsortHtml()
      + '<div class="lmh-list">' + boardListHtml() + '</div>'
      + '<p class="lm-hint" style="margin-top:20px">건의는 나와 운영팀만 볼 수 있어요. 답변이 달리면 알림으로 알려 드려요.</p>'
      + '<div class="lm-fabw"><button type="button" class="lm-fab" data-a="new-post">' + ico(P.plus, 18) + '<span data-cta-lbl>' + esc(ctaLabel()) + '</span></button></div>';
  }

  // 박지 후기
  // 홈: 누르면 지도에서 박지. 창: 그 박지 후기만 보기
  function bestRow(r, full) {
    const s = spotById(r.spot_id);
    if (!s) return '';
    return `<button type="button" class="lm-row lmh-row" data-a="${full ? 'rev-spot' : 'spot'}" data-v="${esc(r.spot_id)}"><div class="lm-score">${Number(r.avg_rating || 0).toFixed(1)}</div>
      <div class="lm-rb"><div class="lm-rt">${esc(spotName(s))}</div><div class="lm-rs">${esc([spotRegion(s), '후기 ' + (Number(r.review_count) || 0) + '개'].filter(Boolean).join(' · '))}</div></div>${chev(false)}</button>`;
  }
  // 점수대: 4.5 이상 / 4점대 / 3점대 / 3점 미만
  const BANDS = [['45', '4.5점 이상'], ['4', '4점대'], ['3', '3점대'], ['low', '3점 미만']];
  function bandOf(r) {
    const a = Number(r.avg_rating) || 0;
    return a >= 4.5 ? '45' : a >= 4 ? '4' : a >= 3 ? '3' : 'low';
  }
  function starsHtml(a) {
    const n = Math.round(Number(a) || 0);
    return '<span class="lm-stars">' + '★'.repeat(n) + '<span>' + '★'.repeat(5 - n) + '</span></span>';
  }
  // 평점순 줄: 점수·이름·지역·후기 수·별. 후기 1개는 흐리게 표시해 여러 명이 준 점수와 구분한다
  function rankRow(r) {
    const s = spotById(r.spot_id);
    if (!s) return '';
    const n = Number(r.review_count) || 0;
    return `<button type="button" class="lm-row lmh-row" data-a="rev-spot" data-v="${esc(r.spot_id)}"><div class="lm-score${n < 2 ? ' one' : ''}">${Number(r.avg_rating || 0).toFixed(1)}</div>
      <div class="lm-rb"><div class="lm-rt">${esc(spotName(s))}</div><div class="lm-rs">${esc([spotRegion(s), '후기 ' + n + '개'].filter(Boolean).join(' · '))}</div></div>${starsHtml(r.avg_rating)}</button>`;
  }
  function paneRankTop(list) {
    const cnt = {};
    list.forEach(function (r) { const b = bandOf(r); cnt[b] = (cnt[b] || 0) + 1; });
    const bands = BANDS.filter(function (b) { return cnt[b[0]]; });
    const band = S.revBand !== 'all' && cnt[S.revBand] ? S.revBand : 'all';
    let h = '<div class="lm-dist"><div class="lm-dist-t">후기 남은 박지 ' + list.length + '곳</div><div class="lm-dist-bar">' + bands.map(function (b) {
      return '<i class="b' + b[0] + '" style="flex:' + cnt[b[0]] + '"></i>';
    }).join('') + '</div><div class="lm-dist-l">' + bands.map(function (b) {
      return '<span><i class="b' + b[0] + '"></i>' + esc(b[1]) + ' ' + cnt[b[0]] + '</span>';
    }).join('') + '</div></div>';
    h += '<div class="lm-cats" style="margin-top:12px">' + [['all', '전체']].concat(bands).map(function (b) {
      return '<button type="button" data-a="rev-band" data-v="' + b[0] + '" class="' + (band === b[0] ? 'on' : '') + '">' + esc(b[1]) + '</button>';
    }).join('') + '</div>';
    bands.forEach(function (b) {
      if (band !== 'all' && band !== b[0]) return;
      const rows = list.filter(function (r) { return bandOf(r) === b[0]; });
      h += '<div class="lm-band"><b>' + esc(b[1]) + '</b><span>' + rows.length + '곳</span></div>' + rows.map(rankRow).join('');
    });
    return h;
  }
  // 후기 많은 순: 같으면 평점 높은 순. 위 20곳만(뒤는 거의 후기 1개라 순서가 의미 없다)
  function paneRankMany(list) {
    const rows = list.slice().sort(function (a, b) {
      return (Number(b.review_count) || 0) - (Number(a.review_count) || 0) || (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0);
    }).slice(0, 20);
    const max = rows.length ? Number(rows[0].review_count) || 1 : 1;
    let i = 0;
    return '<div class="lm-dist-t" style="margin:14px 0 2px">다녀온 사람이 많은 박지</div>' + rows.map(function (r) {
      const s = spotById(r.spot_id);
      if (!s) return '';
      const n = Number(r.review_count) || 0;
      i += 1;
      return `<button type="button" class="lm-row lmh-row" data-a="rev-spot" data-v="${esc(r.spot_id)}"><div class="lm-rank">${i}</div>
        <div class="lm-rb"><div class="lm-rt">${esc(spotName(s))}<small class="lm-rgn">${esc(spotRegion(s))}</small></div><div class="lm-cbar"><i style="width:${Math.max(4, Math.round(n * 100 / max))}%"></i></div></div>
        <div class="lm-many"><b>${n}개</b><small>★ ${Number(r.avg_rating || 0).toFixed(1)}</small></div></button>`;
    }).join('');
  }
  const tipChips = function (tips) {
    return (Array.isArray(tips) && tips.length) ? '<div class="lm-tchips">' + tips.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>' : '';
  };
  const tipKey = function (spotId, uid) { return String(spotId) + '|' + String(uid); };
  // 팁만 남긴 사람(별점 없음): 칩과 한 줄
  function tipRowItem(t, inSpot) {
    const s = spotById(t.spot_id);
    if ((!s && !inSpot) || hidden({ id: 'tip_' + t.spot_id + '_' + t.user_id, user_id: t.user_id })) return '';
    const own = isMine(t.user_id);
    return `<div class="lm-post" style="cursor:default"><div class="lm-lcol">${avUser(t.nickname, t.user_id)}</div><div class="lm-rb">
      <div class="lm-who">${whoName(t.nickname, t.user_id)}${own ? '<span class="lm-mine">내 후기</span>' : ''}<span>${esc(ago(t.updated_at))}</span></div>
      ${inSpot ? '' : `<div class="lm-rs" style="margin-top:1px"><button type="button" data-a="rev-spot" data-v="${esc(t.spot_id)}" style="color:var(--sub)">${esc(spotName(s))}</button></div>`}
      ${tipChips(t.tips)}${t.note ? `<div class="lm-bd">${esc(t.note)}</div>` : ''}
      <div class="lm-cm-acts" style="display:flex;gap:14px;margin-top:6px;font-size:11px;color:var(--faint)">${own
        ? `<button type="button" data-a="review" data-v="${esc(t.spot_id)}" style="font-weight:600">수정</button>`
        : (D.admin ? `<button type="button" style="font-weight:600;color:#ff6b6b" data-a="del-tip" data-v="${esc(t.spot_id)}" data-uid="${esc(t.user_id)}">삭제 (운영팀)</button>` : '')}</div>
      </div></div>`;
  }
  // GPX 등록 소식 (대표님 11-05: 자유게시판 대신 박지 후기에). 누르면 그 박지를 지도에서 연다
  function gpxNewsItem(g) {
    const s = spotById(g.spot_id);
    if (!s || hidden({ id: 'gpx_' + g.id, user_id: g.user_id })) return '';
    const nick = String(g.nickname || '').trim() || '낭만루터';
    return `<div class="lm-post" style="cursor:default"><div class="lm-lcol">${avUser(g.nickname, g.user_id)}</div><div class="lm-rb">
      <div class="lm-who">${whoName(g.nickname, g.user_id)}<span>${esc(ago(g.reviewed_at))}</span></div>
      <div class="lm-rs" style="margin-top:1px"><button type="button" data-a="spot" data-v="${esc(g.spot_id)}" style="color:var(--sub)">${esc(spotName(s))}</button> <span class="lm-gpxtag">GPX 등록</span></div>
      <div class="lm-bd">${esc(nick)}님이 ${esc(spotName(s))} GPX를 등록해 주셨어요. 이제 정보창에서 자세한 GPX 경로를 확인할 수 있어요.</div>
      </div></div>`;
  }
  // GPX 등록 랭킹 (대표님 11-09): 승인돼 지금 박지에 붙은 GPX를 사람마다 센다. 많이 올린 순, 같으면 길이 긴 순, 그래도 같으면 먼저 올린 사람.
  // okbm_recent_gpx_news가 최근 50개까지만 주므로 승인 GPX가 50개를 넘으면 랭킹 전용 RPC로 바꿔야 한다(TASK_GPX.md).
  const GPX_CROWN = '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 7l4.5 4L12 4l4.5 7L21 7l-2 12H5L3 7z"/></svg>';
  function gpxRankRows(news) {
    const by = {};
    (news || []).forEach(function (g) {
      if (!g || !g.user_id || !spotById(g.spot_id) || hidden({ id: 'gpx_' + g.id, user_id: g.user_id })) return;
      const r = by[g.user_id] || (by[g.user_id] = { uid: g.user_id, nick: '', n: 0, km: 0, first: g.reviewed_at, last: '' });
      r.n += 1;
      r.km += Number(g.km) || 0;
      if (String(g.reviewed_at) > r.last) { r.last = String(g.reviewed_at); r.nick = String(g.nickname || '').trim(); }
      if (String(g.reviewed_at) < String(r.first)) r.first = g.reviewed_at;
    });
    return Object.keys(by).map(function (k) { return by[k]; }).sort(function (a, b) {
      return b.n - a.n || b.km - a.km || String(a.first).localeCompare(String(b.first));
    });
  }
  function gpxRankHtml(news) {
    const rows = gpxRankRows(news);
    if (!rows.length) return '';
    const cards = rows.map(function (r, i) {
      const n = i + 1;
      const nick = r.nick || '낭만루터';
      return '<div class="lm-gr' + (n <= 3 ? ' r' + n : '') + '"><span class="lm-gr-n">' + n + '위</span>' + avUser(nick, r.uid)
        + '<div class="lm-gr-who">' + whoName(nick, r.uid) + (n === 1 ? '<div class="lm-gr-sub">' + GPX_CROWN + '가장 많이 올렸어요</div>' : '') + '</div>'
        + '<div class="lm-gr-m"><b>' + r.n + '개</b>' + (r.km > 0 ? '길 ' + r.km.toFixed(1) + 'km' : '') + '</div></div>';
    }).join('');
    return '<div class="lm-gr-head"><b>GPX를 올려 주신 분들 감사합니다</b><small>승인된 GPX 기준</small></div>'
      + '<div class="lm-gr-top"><p class="lm-gr-thanks">GPX를 올려 주신 덕분에 많은 낭만루터분들이<br>길을 헤매지 않고 박지까지 안전하게 가게 되었어요.</p>'
      + '<button type="button" class="lm-gr-add" data-a="gpx-add" aria-label="GPX 등록하기"><span>' + ico(P.plus, 12) + 'GPX</span><span>등록하기</span></button></div>'
      + '<div class="lm-gr-list">' + cards + '</div>'
      + (rows.length > 4 ? '<p class="lm-gr-more">' + (rows.length - 4) + '명 더 있어요 · 밀어서 보기</p>' : '');
  }
  // 별점 후기 + 팁을 날짜순으로 섞는다. 같은 사람·같은 박지면 별점 후기 밑에 그 사람 칩을 붙인다
  function mixedReviewList(reviews, tipRows, inSpot, gpxNews) {
    const byKey = {};
    (tipRows || []).forEach(function (t) { byKey[tipKey(t.spot_id, t.user_id)] = t; });
    const used = {};
    const items = (reviews || []).map(function (r) {
      const t = byKey[tipKey(r.spot_id, r.user_id)];
      if (t) used[tipKey(t.spot_id, t.user_id)] = true;
      return { at: r.created_at, html: reviewItem(r, inSpot, t ? t.tips : null) };
    });
    (tipRows || []).forEach(function (t) {
      if (used[tipKey(t.spot_id, t.user_id)]) return;
      items.push({ at: t.updated_at, html: tipRowItem(t, inSpot) });
    });
    (gpxNews || []).forEach(function (g) { items.push({ at: g.reviewed_at, html: gpxNewsItem(g) }); });
    return items.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); }).map(function (x) { return x.html; }).join('');
  }
  function reviewItem(r, inSpot, chips) {
    const s = spotById(r.spot_id);
    if ((!s && !inSpot) || hidden(r)) return '';
    const own = isMine(r.user_id);
    const edited = r.updated_at && r.created_at && (new Date(r.updated_at) - new Date(r.created_at) > 60000);
    return `<div class="lm-post" style="cursor:default"><div class="lm-lcol">${avUser(r.nickname, r.user_id)}</div><div class="lm-rb">
      <div class="lm-who">${whoName(r.nickname, r.user_id)}${own ? '<span class="lm-mine">내 후기</span>' : ''}<span>${esc(ago(r.created_at))}${edited ? ' · 수정됨' : ''}</span></div>
      <div class="lm-rs" style="margin-top:1px">${inSpot ? '' : `<button type="button" data-a="rev-spot" data-v="${esc(r.spot_id)}" style="color:var(--sub)">${esc(spotName(s))}</button> `}${stars(r.rating)}</div>
      ${tipChips(chips)}${r.text ? `<div class="lm-bd">${esc(r.text)}</div>` : ''}
      <div class="lm-cm-acts" style="display:flex;gap:14px;margin-top:6px;font-size:11px;color:var(--faint)">${own
        ? `<button type="button" data-a="review" data-v="${esc(r.spot_id)}" style="font-weight:600">수정</button>`
        : ugcBtn('spot_review', r.id, r.user_id, r.nickname) + (D.admin ? `<button type="button" style="font-weight:600;color:#ff6b6b" data-a="del-review" data-v="${esc(r.id)}" data-spot="${esc(r.spot_id)}">삭제 (운영팀)</button>` : '')}</div>
      </div></div>`;
  }
  // 후기 탭을 박지 하나로 좁혔을 때 (지도 정보창 "후기 N개 모두 보기", 창의 평점 높은 박지)
  function paneSpotReviews() {
    const sid = S.revSpot;
    const s = spotById(sid);
    const name = spotName(s) || '이 박지';
    const R = D.spotRev && D.spotRev.spot_id === sid ? D.spotRev : null;
    let h = `<button type="button" class="lm-back-all" data-a="rev-all">${ico(P.back, 16)}전체 후기</button>`;
    h += `<div class="lm-head">${esc(name)}<br><em>후기</em></div>`;
    if (!R) return h + '<div class="lm-empty">불러오는 중…</div>';
    if (R.error) return h + '<div class="lm-empty">후기를 불러오지 못했어요<br><button type="button" class="lm-btn sm" style="margin:14px auto 0;width:100%;max-width:180px" data-a="rev-spot" data-v="' + esc(sid) + '">다시 시도</button></div>';
    const cnt = R.summary ? Number(R.summary.review_count) || 0 : 0;
    const avg = R.summary ? Number(R.summary.avg_rating) || 0 : 0;
    const visits = R.tipSum ? Number(R.tipSum.visits) || 0 : 0;
    const tipMap = (R.tipSum && R.tipSum.tips) || {};
    const topTips = Object.keys(tipMap).sort(function (a, b) { return tipMap[b] - tipMap[a]; }).slice(0, 10);
    if (cnt || visits) h += `<div class="lm-revhead">${cnt ? `<b>${avg.toFixed(1)}</b>${stars(avg)}<span class="lm-cnt">후기 ${cnt}개</span>` : ''}${visits ? `<span class="lm-cnt" style="color:#6ee7b7">${visits}명 다녀옴</span>` : ''}</div>`;
    if (topTips.length) h += '<div class="lm-tchips lg">' + topTips.map(function (t) { return '<span>' + esc(t) + ' ' + tipMap[t] + '</span>'; }).join('') + '</div>';
    h += `<div class="lmx-btns">${s ? `<button type="button" class="lm-btn sm" data-a="spot" data-v="${esc(sid)}">${ico(P.pin, 16)}지도에서 보기</button>` : ''}
      <button type="button" class="lm-btn sm main" data-a="review" data-v="${esc(sid)}">${R.mine ? '내 후기 고치기' : '후기 쓰기'}</button></div>`;
    if (R.tier !== 'member') {
      h += (cnt || visits)
        ? '<div class="lm-empty">후기 글은 로그인하면 볼 수 있어요<br><button type="button" class="lm-btn sm main" style="margin:14px auto 0;width:100%;max-width:220px" data-a="login">로그인</button></div>'
        : '<div class="lm-empty">아직 후기가 없어요</div>';
      return h;
    }
    const items = mixedReviewList(R.reviews, R.tipRows, true);
    h += items || '<div class="lm-empty">아직 후기가 없어요.<br>다녀왔다면 첫 후기를 남겨 주세요</div>';
    if (!R.done && R.reviews.length) h += '<button type="button" class="lmh-more" data-a="more-spot-reviews">더 보기' + ico(P.chevR, 16) + '</button>';
    return h;
  }
  function paneReviews(full) {
    if (full && S.revSpot) return paneSpotReviews();
    const top = D.top.filter(function (r) { return spotById(r.spot_id); });
    if (!full) {
      if (!top.length) return homeEmpty('아직 박지 후기가 없어요', 3, '라운지 열기');
      return top.slice(0, HOME_N).map(function (r) { return bestRow(r, false); }).join('') + moreBtn(3, '최근 후기까지 전체 보기');
    }
    // 작은 탭 네 개: 처음엔 최근 후기. 랭킹이 화면을 다 채워 최근 후기가 묻혔다. GPX 등록은 대표님 11-05에 더함, 11-09 'GPX 등록 랭킹'으로
    const view = S.revView === 'top' || S.revView === 'many' || S.revView === 'gpx' ? S.revView : 'recent';
    let h = '<div class="lm-seg" role="tablist">' + [['recent', '최근 후기'], ['top', '평점순'], ['many', '후기 많은 순'], ['gpx', 'GPX 등록 랭킹']].map(function (t) {
      return '<button type="button" role="tab" data-a="rev-view" data-v="' + t[0] + '" class="' + (view === t[0] ? 'on' : '') + '" aria-selected="' + (view === t[0]) + '">' + t[1] + '</button>';
    }).join('') + '</div>';
    if (view === 'gpx') {
      // GPX 등록 소식은 최근 후기와 같이 받는다(loadRecentReviews, SUPABASE_H50 okbm_recent_gpx_news)
      // 위에 랭킹(4위까지, 5위부터 칸 안에서 밀기), 그 밑에 최근 등록 소식
      if (D.recent === null) h += '<div class="lm-empty" data-recent>불러오는 중…</div>';
      else {
        const news = (D.gpxNews || []).map(gpxNewsItem).join('');
        h += news ? gpxRankHtml(D.gpxNews) + '<div class="lm-gr-sec">최근 등록</div>' + news : '<div class="lm-empty">아직 등록된 GPX가 없어요</div>';
      }
      return h;
    } else if (view !== 'recent') {
      const rank = (D.rank || []).filter(function (r) { return spotById(r.spot_id); });
      if (D.rank === null) h += '<div class="lm-empty">불러오는 중…</div>';
      else if (!rank.length) h += '<div class="lm-empty">아직 박지 후기가 없어요</div>';
      else h += view === 'top' ? paneRankTop(rank) : paneRankMany(rank);
    } else if (D.recent === null) {
      h += '<div class="lm-empty" data-recent>불러오는 중…</div>';
    } else if (D.recentTier !== 'member') {
      h += '<div class="lm-empty">후기는 로그인하면 볼 수 있어요<br><button type="button" class="lm-btn sm main" style="margin:14px auto 0;width:100%;max-width:220px" data-a="login">로그인</button></div>';
    } else {
      const items = mixedReviewList(D.recent, D.tipsRecent || [], false, D.gpxNews || []);
      h += items || '<div class="lm-empty">아직 후기가 없어요</div>';
      if (!D.recentDone && D.recent.length) h += '<button type="button" class="lmh-more" data-a="more-reviews">더 보기' + ico(P.chevR, 16) + '</button>';
    }
    h += '<p class="lm-hint" style="margin-top:20px">후기는 박지마다 한 사람에 하나예요. 별점 없이 팁만 남겨도 돼요. 지도에서 박지를 열거나 「평점순」에서 박지를 눌러 남길 수 있어요.</p>';
    return h;
  }
  const PANES = [paneEvents, paneGuide, paneBoard, paneReviews, paneDeals, paneGear];

  async function openGearPost(id) {
    markSeen(id);
    try {
      if (loadAllPromise) await loadAllPromise;
      let p = findPost(id);
      if (!p) p = await loadPostById(id);
      if (!p) { toast('글을 찾을 수 없어요. 지워졌거나 볼 수 없는 글이에요', true); return; }
      S.gt.open = String(p.id);
      S.gt.kind = p.gear_kind === 'question' ? 'question' : 'review';
      if (win) { winTo(TAB_GEAR); rerenderPane(TAB_GEAR); } else openLoungeWindow(TAB_GEAR, null, null);
      const pane = paneByTab(TAB_GEAR);
      if (pane) pane.scrollTop = 0;
      focusItem(TAB_GEAR, p.id, false);
    } catch (e) {
      console.warn('[lounge.js:openGearPost]', e);
      toast('글을 불러오지 못했어요', true);
    }
  }
  // ----- 라운지 '장비' 탭 (I10): 검색 · 후기|질문(후기 먼저) · 종류 · 장비 하나에 한 줄 -----
  const GB_CATS = [['all', '전체'], ['shelter', '텐트'], ['bag', '침낭'], ['mat', '매트'], ['pack', '배낭'], ['kitchen', '조리'], ['wear', '의류'], ['electronics', '전자'], ['camp', '캠프'], ['food', '식량'], ['other', '기타']];
  const GB_SORTS = [['count', '후기 많은 순'], ['rating', '별점 높은 순'], ['recent', '최근 후기 순']];
  const GB = { key: '', rows: null, err: false, timer: 0 };

  // ===== 장비 비교: 순수 함수 시작 (TASK_GEAR_COMPARE.md, node로 이 표시 사이만 떼어 시험한다) =====
  // 비교 칸은 종류끼리만 줄 세운다('전체' 없음). 침낭·매트는 장비 목록에서 한 묶음(sleep)이라 사양·이름으로 가른다
  const CMP_CATS = [['shelter', '텐트'], ['bag', '침낭'], ['mat', '매트'], ['pack', '배낭'], ['kitchen', '조리'], ['wear', '의류'], ['electronics', '전자'], ['camp', '캠프'], ['food', '식량'], ['other', '기타']];
  const CMP_SORTS = [['light', '가벼운 순'], ['count', '후기 많은 순'], ['rating', '별점 높은 순']];
  const CMP_FILTERS = {
    shelter: [['p1', '1P'], ['p2', '2P'], ['p3', '3P 이상']],
    pack: [['l40', '40L 아래'], ['l60', '40~60L'], ['l99', '60L 넘게']],
    bag: [['t0', '0℃ 위'], ['t10', '0~-10℃'], ['t99', '-10℃ 아래']]
  };
  // 장비 하나의 사양 표를 {항목: 값}으로. 정리 형식(spec_list)이 없으면 '항목 값 · 항목 값' 글에서 뽑는다
  function cmpSpecs(g) {
    const out = {};
    const list = g && Array.isArray(g.spec_list) ? g.spec_list : null;
    if (list) list.forEach(function (kv) { if (Array.isArray(kv) && kv[0] && kv[1] != null) out[String(kv[0])] = String(kv[1]); });
    return out;
  }
  // 침낭 묶음 가르기: 베개·라이너·걸이는 'etc'(비교에서 뺀다), 매트, 나머지는 침낭
  function cmpSleepKind(g) {
    const s = cmpSpecs(g);
    const text = [g && g.name, g && g.name_en, s['종류'], s['형태']].join(' ');
    if (/베개|필로|pillow|라이너|liner|걸이/i.test(text)) return 'etc';
    // 니모 오라·조르는 사양이 비어 있어 이름으로 넣는다
    if (/매트|패드|\bpads?\b|mattress|\bmat\b|neoair|z ?lite|ridgerest|sleeping ?pad|니모 (오라|조르)|nemo (aura|zor)/i.test(text) || s['R-Value'] || s['두께']) return 'mat';
    return 'bag';
  }
  // 텐트 칸에는 팩·폴·풋프린트·이너·플라이 같은 소품도 들어 있다. 비교는 텐트·타프·쉘터·비비 본체만.
  // 인원·형태 사양이 있으면 본체. 없으면 이름으로: 소품 낱말이 있으면 빼고, 본체 낱말이 있어야 넣는다.
  // 80g 아래는 무게가 잘못 적힌 것(예: 텐트 2g)이라 뺀다
  const CMP_TENT_RE = /텐트|tent|타프|tarp|쉘터|shelter|비비|bivy|bivvy|젤트|zelt|돔|dome|미드|\bmid\b|해먹|hammock|판초|poncho/i;
  const CMP_TENT_PART_RE = /풋프린트|footprint|그라운드 ?시트|groundsheet|그라운드 ?클로스|리빙 ?시트|매트 ?시트|루프 ?시트|스테이크|stake|펙|팩|페그|\bpegs?\b|\bpoles?\b|폴 ?세트|메인 폴|서브 폴|타프 폴|행아웃 폴|폴 슬링|로프트|loft|코드|cord|앵커|anchor|수리|repair|패치|patch|커넥터|connector|포켓|pocket|지퍼|zipper|카라비너|스트랩|strap|키트|킷\b|kit\b|아치|와이어|로프|rope|가이 ?라인|러너|디스크|해머|hammer|케이스|파우치|패드|pad\b|매트|선반|쉘프|shelf|컴퍼스|캐노피|옵셔널|플라이|fly\b|이너|inner|인서트|insert|베스티블|vestibule|루프|데이지|동헤드|스틸 ?웨이트|교체용/i;
  function cmpTentMain(g) {
    if (!g || (Number(g.weight) || 0) < 80) return false;
    if (/펫|\bpet/i.test([g.name, g.name_en].join(' '))) return false; // 반려동물용 텐트
    const s = cmpSpecs(g);
    if (s['인원'] || s['형태']) return true;
    const text = [g.name, g.name_en].join(' ');
    return !CMP_TENT_PART_RE.test(text) && CMP_TENT_RE.test(text);
  }
  // 장비 목록 한 줄이 비교 칸 ccat에 들어가는지. 내가 직접 등록한 장비(custom_…)는 뺀다
  function cmpInGroup(g, ccat) {
    if (!g || !/^gear_/.test(String(g.id || ''))) return false;
    const cat = String(g.category_id || '');
    if (ccat === 'bag' || ccat === 'mat') return cat === 'sleep' && cmpSleepKind(g) === ccat;
    if (ccat === 'shelter') return cat === 'shelter' && cmpTentMain(g);
    return cat === ccat;
  }
  // '2P' → [2], '1~2P'·'1~2인' → [1, 2], '1.5P' → [1], 'P5' → [5], 없으면 []
  function cmpPeople(v) {
    const m = String(v || '').match(/(\d+(?:\.\d+)?)\s*(?:[~\-]\s*(\d+))?/);
    if (!m) return [];
    const a = Math.floor(Number(m[1])), b = m[2] ? Number(m[2]) : a;
    const out = [];
    for (let n = a; n <= Math.max(a, b) && out.length < 10; n++) out.push(n);
    return out;
  }
  // '40L (외부 포켓 포함)' → 40, '55L' → 55. 첫 숫자
  function cmpLiters(v) {
    const m = String(v || '').match(/(\d+(?:\.\d+)?)/);
    return m ? Number(m[1]) : null;
  }
  // '-7℃' → -7, '12℃' → 12. 부호 붙은 첫 숫자
  function cmpTemp(v) {
    const m = String(v || '').replace(/[−–]/g, '-').match(/(-?\s*\d+(?:\.\d+)?)/);
    return m ? Number(m[1].replace(/\s+/g, '')) : null;
  }
  // 둘째 줄 거르기. flt가 비면 모두 통과, 사양이 없으면 걸리지 않는다
  function cmpMatch(g, flt) {
    if (!flt) return true;
    const s = cmpSpecs(g);
    if (flt.charAt(0) === 'p') {
      const ps = cmpPeople(s['인원']);
      if (flt === 'p3') return ps.some(function (n) { return n >= 3; });
      return ps.indexOf(flt === 'p1' ? 1 : 2) >= 0;
    }
    if (flt.charAt(0) === 'l') {
      const l = cmpLiters(s['용량']);
      if (l == null) return false;
      return flt === 'l40' ? l < 40 : flt === 'l60' ? (l >= 40 && l <= 60) : l > 60;
    }
    if (flt.charAt(0) === 't') {
      const t = cmpTemp(s['리밋 온도']);
      if (t == null) return false;
      return flt === 't0' ? t > 0 : flt === 't10' ? (t <= 0 && t >= -10) : t < -10;
    }
    return true;
  }
  // 줄 가운데 핵심 사양 한 줄
  function cmpLine(g, ccat) {
    const s = cmpSpecs(g);
    const cut = function (v) { v = String(v || '').replace(/\s*\(.*$/, '').trim(); return v.length > 18 ? v.slice(0, 17) + '…' : v; };
    let parts = [];
    if (ccat === 'shelter') {
      const st = /비자립/.test(s['구조'] || '') ? '비자립' : (/자립/.test(s['구조'] || '') ? '자립' : '');
      parts = [s['인원'], st, s['형태']];
    } else if (ccat === 'pack') {
      const fr = s['프레임'] ? (/^없음/.test(s['프레임']) ? '프레임 없음' : '프레임 있음') : '';
      parts = [cut(s['용량']), fr];
    } else if (ccat === 'bag') {
      parts = [s['리밋 온도'] ? '리밋 ' + s['리밋 온도'] : '', cut(s['충전재'])];
    } else if (ccat === 'mat') {
      parts = [s['R-Value'] ? 'R ' + cut(s['R-Value']) : '', cut(s['두께']), cut(s['종류'] || s['형태'])];
    } else {
      const k = Object.keys(s)[0];
      parts = k ? [k + ' ' + cut(s[k])] : [];
    }
    return parts.filter(Boolean).slice(0, 2).join(' · ');
  }
  // 정렬. stats = {gear_id: {n, avg, photo}} (후기 없는 장비는 없음)
  function cmpSort(list, sort, stats) {
    const st = stats || {};
    const n = function (g) { return Number((st[g.id] || {}).n) || 0; };
    const avg = function (g) { return Number((st[g.id] || {}).avg) || 0; };
    const w = function (g) { return Number(g.weight) || 0; };
    return list.slice().sort(function (a, b) {
      if (sort === 'count' && n(a) !== n(b)) return n(b) - n(a);
      if (sort === 'rating') {
        if ((n(a) > 0) !== (n(b) > 0)) return n(a) > 0 ? -1 : 1;
        if (avg(a) !== avg(b)) return avg(b) - avg(a);
        if (n(a) !== n(b)) return n(b) - n(a);
      }
      if (w(a) !== w(b)) return w(a) - w(b);
      return String(a.name).localeCompare(String(b.name), 'ko');
    });
  }
  // ===== 장비 비교: 순수 함수 끝 =====

  // ----- 장비 비교 칸 (TASK_GEAR_COMPARE.md): 장비 목록(gears/종류.json)을 가벼운 순으로, 후기 숫자는 okbm_gear_board에서 붙인다 -----
  const CMP_STEP = 40; // 한 번에 그리는 줄 수. 텐트 본체만 600개가 넘는다
  const CM = { key: '', list: null, stats: {}, err: false, view: '' };
  const cmpSrcCat = function (ccat) { return ccat === 'bag' || ccat === 'mat' ? 'sleep' : ccat; };
  const cmpCatLabel = function (ccat) { return (CMP_CATS.find(function (c) { return c[0] === ccat; }) || ['', '장비'])[1]; };
  // 종류 하나를 받는다. 낭만플랜(romantic-plan.js)이 장비 목록을 종류별로 받아 두는 캐시를 같이 쓴다
  function cmpEnsureCat(src) {
    const ensurePlan = typeof window.okbmEnsurePlan === 'function' ? window.okbmEnsurePlan() : Promise.resolve();
    return Promise.resolve(ensurePlan).then(function () {
      return typeof window.ensureGearCategoryLoaded === 'function' ? window.ensureGearCategoryLoaded(src) : null;
    }).then(function () {
      const cache = window.__memoryStore && window.__memoryStore.okbm_master_gears_cache;
      return (cache && Array.isArray(cache[src])) ? cache[src] : [];
    });
  }
  // 이미 받아 둔 장비 목록에서 id로 찾는다(사양 표·링크·사이즈별 무게가 여기 있다)
  function gearFull(id) {
    const cache = window.__memoryStore && window.__memoryStore.okbm_master_gears_cache;
    if (!cache || !id) return null;
    for (const k in cache) {
      const arr = cache[k];
      if (!Array.isArray(arr)) continue;
      for (let i = 0; i < arr.length; i++) if (arr[i] && String(arr[i].id) === String(id)) return arr[i];
    }
    return null;
  }
  function cmpLoad() {
    const ccat = S.gt.ccat, c = sb();
    CM.key = ccat; CM.list = null; CM.err = false; CM.stats = {};
    cmpEnsureCat(cmpSrcCat(ccat)).then(function (rows) {
      if (CM.key !== ccat) return;
      if (!rows.length) throw new Error('empty_gears');
      CM.list = rows.filter(function (g) { return cmpInGroup(g, ccat); });
      gbPaintList();
    }).catch(function (err) {
      console.warn('[lounge.js:cmpLoad]', err);
      if (CM.key === ccat) { CM.err = true; gbPaintList(); }
    });
    // 별점·후기 수·낭만루터 실물 사진. 못 받아도 목록은 그대로 보인다
    if (c) q(c.rpc('okbm_gear_board', { p_q: '', p_cat: ccat, p_sort: 'count', p_limit: 200 })).then(function (rows) {
      if (CM.key !== ccat) return;
      const m = {};
      (Array.isArray(rows) ? rows : []).forEach(function (r) { if (r && r.gear_id) m[r.gear_id] = r; });
      CM.stats = m;
      if (CM.list) gbPaintList();
    }).catch(function (err) { console.warn('[lounge.js:cmpStats]', err); });
  }
  const cmpHay = function (g) { return [g.name, g.brand, g.name_en, g.brand_en].concat(Array.isArray(g.alias_names) ? g.alias_names : []).join(' ').toLowerCase(); };
  function cmpRows() {
    const words = S.gt.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const list = (CM.list || []).filter(function (g) {
      if (!cmpMatch(g, S.gt.flt)) return false;
      if (!words.length) return true;
      const hay = cmpHay(g);
      return words.every(function (w) { return hay.indexOf(w) >= 0; });
    });
    return cmpSort(list, S.gt.csort, CM.stats);
  }
  const cmpWeight = function (w) {
    w = Number(w) || 0;
    return w >= 1000 ? (w / 1000).toFixed(2).replace(/0$/, '') + '<i>kg</i>' : w + '<i>g</i>';
  };
  function cmpRowHtml(g) {
    const st = CM.stats[g.id];
    const photo = st && okbmSafeImageUrl(st.photo);
    const brand = String(g.brand || '').replace(/\s*\(.*\)$/, '').trim();
    const full = String(g.name || '');
    const name = brand && full.indexOf(brand + ' ') === 0 ? full.slice(brand.length + 1) : full;
    const line = cmpLine(g, S.gt.ccat);
    const n = st ? Number(st.n) || 0 : 0;
    return `<button type="button" class="lm-cmprow" data-a="cmp-open" data-v="${esc(g.id)}">
      ${photo ? `<i class="ph"><img src="${escapeHtml(okbmFastImageUrl(photo))}" alt="" loading="lazy" decoding="async"></i>` : `<i>${ico(S.gt.ccat === 'pack' ? P.pack : P.tent, 24)}</i>`}
      <span class="nm">${brand ? `<small>${esc(brand)}</small>` : ''}<b>${esc(name)}</b>${line || g.discontinued ? `<small>${esc(line)}${g.discontinued ? '<u>단종</u>' : ''}</small>` : ''}</span>
      <span class="wt"><b>${cmpWeight(g.weight)}</b><small class="${g.verified ? 'ok' : ''}">${g.verified ? '공식 확인' : '미확인'}</small>${n ? `<em><svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${STAR_PATH}"/></svg>${Number(st.avg || 0).toFixed(1)} · ${n}</em>` : ''}</span>
    </button>`;
  }
  function cmpListHtml() {
    // 장비 목록은 무겁다(텐트만 780KB + 낭만플랜 코드). 라운지 창은 모든 칸을 미리 그리므로, 장비 칸을 볼 때만 받는다
    if (CM.key !== S.gt.ccat) { if (S.wtab === TAB_GEAR) cmpLoad(); return '<div class="lm-empty">장비 목록을 불러오는 중…</div>'; }
    if (CM.err) return '<div class="lm-empty">장비 목록을 불러오지 못했어요<br><button type="button" class="lm-btn sm" style="margin:14px auto 0;width:100%;max-width:180px" data-a="cmp-retry">다시 시도</button></div>';
    if (!CM.list) return '<div class="lm-empty">장비 목록을 불러오는 중…</div>';
    // 종류·거르기·정렬·검색이 바뀌면 처음 40줄부터
    const view = [S.gt.ccat, S.gt.flt, S.gt.csort, S.gt.q.trim().toLowerCase()].join('|');
    if (CM.view !== view) { CM.view = view; S.gt.cmpN = CMP_STEP; }
    const rows = cmpRows();
    const shown = rows.slice(0, S.gt.cmpN);
    const sortLbl = (CMP_SORTS.find(function (x) { return x[0] === S.gt.csort; }) || CMP_SORTS[0])[1];
    const empty = S.gt.q.trim() ? '찾는 장비가 없어요' : (S.gt.flt ? '이 조건에 맞는 장비가 없어요' : '아직 장비가 없어요');
    return '<div class="lm-gbcount"><span>' + esc(cmpCatLabel(S.gt.ccat)) + ' ' + rows.length + '개</span><button type="button" data-a="cmp-sort">' + esc(sortLbl) + ' ▾</button></div>'
      + (rows.length ? shown.map(cmpRowHtml).join('') : '<div class="lm-empty">' + empty + '</div>')
      + (rows.length > shown.length ? '<button type="button" class="lm-cmpmore" data-a="cmp-more">더 보기 · ' + (rows.length - shown.length) + '개 남음</button>' : '');
  }
  // 낭만플랜 장비관리 칸 이름(shelter·sleep·pack…)을 비교 칸 종류로
  function cmpCatFrom(cat) {
    const v = cat === 'sleep' ? 'bag' : String(cat || '');
    return CMP_CATS.some(function (c) { return c[0] === v; }) ? v : '';
  }
  const gbKey = function () { return [S.gt.q.trim().toLowerCase(), S.gt.cat, S.gt.sort].join('|'); };
  // 질문은 게시판 글 목록을 그대로 쓴다. 침낭·매트 칸은 같은 'sleep' 묶음
  const gbQuestionKey = function () { const c = S.gt.cat === 'bag' || S.gt.cat === 'mat' ? 'sleep' : S.gt.cat; return 'gear|question|' + c; };
  function gbLoad() {
    const key = gbKey(), c = sb();
    if (!c) return;
    GB.key = key; GB.rows = null; GB.err = false;
    q(c.rpc('okbm_gear_board', { p_q: S.gt.q.trim(), p_cat: S.gt.cat, p_sort: S.gt.sort, p_limit: 100 })).then(function (rows) {
      if (GB.key !== key) return;
      GB.rows = Array.isArray(rows) ? rows : [];
      gbPaintList();
    }).catch(function (err) {
      console.warn('[lounge.js:gbLoad]', err);
      if (GB.key === key) { GB.err = true; gbPaintList(); }
    });
  }
  function gbReset() { GB.key = ''; GB.rows = null; }
  function gbRowHtml(g, i) {
    const photo = okbmSafeImageUrl(g.photo);
    const kind = g.gear_cat === 'sleep' ? (g.kind === 'mat' ? '매트' : '침낭') : (GEAR_CAT[g.gear_cat] || '');
    const meta = [kind, Number(g.weight_g) ? (Number(g.weight_g) / 1000).toFixed(2) + 'kg' : ''].filter(Boolean).join(' · ');
    return `<button type="button" class="lm-gbrow" data-a="gb-open" data-v="${i}">
      ${photo ? `<i class="ph"><img src="${escapeHtml(okbmFastImageUrl(photo))}" alt="" loading="lazy" decoding="async"></i>` : `<i>${ico(P.tent, 22)}</i>`}
      <span><b>${esc(gearShort(g.gear_name))}</b><small>${esc(meta)}</small>
      <em><svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${STAR_PATH}"/></svg><strong>${Number(g.avg || 0).toFixed(1)}</strong><span>후기 ${Number(g.n) || 0}</span>${g.top_pro ? `<u>${esc(g.top_pro)}</u>` : ''}</em></span>
      ${ico(P.chevR, 18)}</button>`;
  }
  function gbListHtml() {
    if (S.gt.kind === 'cmp') return cmpListHtml();
    if (S.gt.kind === 'question') {
      const key = gbQuestionKey(), st = postsBy[key];
      if (!st) { loadPosts(key).then(gbPaintList).catch(function (err) { console.warn('[lounge.js:gb-question]', err); delete postsBy[key]; }); return '<div class="lm-empty">불러오는 중…</div>'; }
      const words = S.gt.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const list = visiblePosts(key).filter(function (p) {
        if (S.gt.cat === 'bag' && isMatName(p.gear_name)) return false;
        if (S.gt.cat === 'mat' && !isMatName(p.gear_name)) return false;
        const hay = [p.title, p.gear_name, p.body].join(' ').toLowerCase();
        return words.every(function (w) { return hay.indexOf(w) >= 0; });
      });
      return '<div class="lm-gbcount"><span>장비 질문 ' + list.length + '개</span></div>' + (list.length ? list.map(postItem).join('') : '<div class="lm-empty">' + (words.length ? '찾는 질문이 없어요' : '아직 장비 질문이 없어요') + '</div>');
    }
    if (GB.key !== gbKey()) { gbLoad(); return '<div class="lm-empty">불러오는 중…</div>'; }
    if (GB.err) return '<div class="lm-empty">불러오지 못했어요</div>';
    if (!GB.rows) return '<div class="lm-empty">불러오는 중…</div>';
    const qv = S.gt.q.trim();
    const sortLbl = (GB_SORTS.find(function (x) { return x[0] === S.gt.sort; }) || GB_SORTS[0])[1];
    return '<div class="lm-gbcount"><span>' + (qv ? '\'' + esc(qv) + '\' 찾은 장비 ' : '후기 있는 장비 ') + GB.rows.length + '개</span><button type="button" data-a="gb-sort">' + esc(sortLbl) + ' ▾</button></div>'
      + (GB.rows.length ? GB.rows.map(gbRowHtml).join('') : '<div class="lm-empty">' + (qv ? '찾는 장비 후기가 없어요.<br>첫 후기를 남겨 주세요' : '아직 장비 후기가 없어요') + '</div>');
  }
  function gbPaintList() {
    const pane = paneByTab(TAB_GEAR);
    const box = pane && pane.querySelector('[data-gb-list]');
    if (box) keepOpen(box, function () { box.innerHTML = gbListHtml(); });
  }
  function paneGear(full) {
    const open = full && S.gt.open ? findPost(S.gt.open) : null;
    if (open) {
      return '<button type="button" class="lm-gbback" data-a="gb-back">' + ico(P.back, 20) + '<span>' + (open.gear_kind === 'question' ? '장비 질문' : '장비 후기') + ' 목록</span></button>'
        + '<div class="lmh-list">' + postItem(open) + '</div>';
    }
    if (!full) { // 홈(창 아닌 곳): 후기 많은 장비 세 줄
      if (GB.key !== gbKey()) gbLoad();
      const rows = (GB.rows || []).slice(0, 3);
      return (rows.length ? '<div class="lm-gbmini">' + rows.map(gbRowHtml).join('') + '</div>' : '<div class="lm-empty">아직 장비 후기가 없어요</div>') + moreBtn(TAB_GEAR, '장비 전체 보기');
    }
    const cmp = S.gt.kind === 'cmp';
    return '<div class="lm-gbsearch">' + ico(P.search, 18) + '<input type="search" data-gb-q value="' + esc(S.gt.q) + '" placeholder="장비 이름·브랜드로 찾기" enterkeyhint="search" autocomplete="off" aria-label="장비 이름이나 브랜드로 찾기"></div>'
      + '<div class="lm-seg lm-seg3" role="radiogroup" aria-label="비교·후기·질문" style="margin-top:12px">' + [['cmp', '비교'], ['review', '후기'], ['question', '질문']].map(function (k) {
        const on = k[0] === S.gt.kind;
        return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="gb-kind" data-v="' + k[0] + '">' + k[1] + '</button>';
      }).join('') + '</div>'
      + (cmp
        ? '<div class="lm-gtabs" role="radiogroup" aria-label="비교할 장비 종류">' + CMP_CATS.map(function (c) {
          const on = c[0] === S.gt.ccat;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="cmp-cat" data-v="' + c[0] + '">' + esc(c[1]) + '</button>';
        }).join('') + '</div>'
          + (CMP_FILTERS[S.gt.ccat] ? '<div class="lm-cmpflt" role="group" aria-label="조건으로 거르기">' + CMP_FILTERS[S.gt.ccat].map(function (f) {
            const on = f[0] === S.gt.flt;
            return '<button type="button" aria-pressed="' + on + '" class="' + (on ? 'on' : '') + '" data-a="cmp-flt" data-v="' + f[0] + '">' + esc(f[1]) + '</button>';
          }).join('') + '</div>' : '')
        : '<div class="lm-gtabs" role="radiogroup" aria-label="장비 종류">' + GB_CATS.map(function (c) {
          const on = c[0] === S.gt.cat;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="gb-cat" data-v="' + c[0] + '">' + esc(c[1]) + '</button>';
        }).join('') + '</div>'
          // 쓰기 단추는 자유게시판처럼 목록 위에 둔다(목록 끝이면 장비가 늘수록 밀려 내려간다, 대표님 11-09)
          + '<button type="button" class="lmh-cta" data-a="gb-write">' + ico(P.plus, 18) + '<span>' + (S.gt.kind === 'question' ? '장비 질문하기' : '장비 후기 쓰기') + '</span></button>')
      + '<div data-gb-list>' + gbListHtml() + '</div>';
  }

  // 로딩·실패 상태를 거쳐 탭 내용을 고른다 (i = 탭 번호, full = 라운지 창)
  function paneHtml(i, full) {
    if (full && i === 3 && S.revSpot) return paneSpotReviews(); // 전체 목록 로딩과 따로 불러온다
    if (D.status === 'idle' || D.status === 'loading') return full ? '<div class="lm-empty">불러오는 중…</div>' : skeleton();
    if (D.status === 'error' || D.fail[i]) {
      return full
        ? '<div class="lm-empty">불러오지 못했어요<br><button type="button" class="lm-btn sm" style="margin:14px auto 0;width:100%;max-width:180px" data-a="retry">다시 시도</button></div>'
        : errorBox();
    }
    return PANES[i](full);
  }

  // =====================================================================
  // 화면: 홈 섹션 · 라운지 창 · 시트 · 토스트
  // =====================================================================
  let layer = null, win = null, wtrack = null, wmenu = null, wpanes = [], opener = null;
  let sheet = null, scrim = null, SH = {};
  let home = null, hmenu = null, hpanel = null;
  let toastTimer = 0, hTimer = 0, swapTimer = 0, winTimer = 0, searchTimer = 0, reloadTimer = 0;
  let lastUid = null, recentLoading = false;
  const commentLoading = {};

  // 화면 위 층 (평소엔 비어 있고 누르기를 막지 않음). 전역 토스트·로그인 창보다 위라서 토스트도 여기 둔다
  function ensureLayer() {
    if (layer && layer.isConnected) return layer;
    injectCss();
    layer = document.createElement('div');
    layer.id = 'okbmLoungeLayer';
    layer.innerHTML = '<div class="lm-toast" role="status" aria-live="polite"><i>' + ico(P.check, 13) + '</i><span></span></div>';
    document.body.appendChild(layer);
    layer.addEventListener('click', onClick);
    layer.addEventListener('keydown', onItemKey);
    layer.addEventListener('scroll', onLayerScroll, true);
    layer.addEventListener('pointerdown', onPointerDown);
    layer.addEventListener('input', onInput);
    layer.addEventListener('change', onChange);
    layer.addEventListener('submit', onSubmit);
    return layer;
  }
  function toast(msg, err) {
    ensureLayer();
    const t = layer.querySelector('.lm-toast');
    t.classList.toggle('err', !!err);
    t.querySelector('i').innerHTML = ico(err ? P.x : P.check, 13);
    t.querySelector('span').textContent = String(msg || '');
    t.classList.remove('on');
    void t.offsetWidth;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, err ? 3200 : 2200);
  }
  const lockScroll = function () {
    if (typeof window.lockHomeScrollForTripModal === 'function') window.lockHomeScrollForTripModal();
    else document.documentElement.style.overflow = 'hidden';
  };
  const unlockScroll = function () {
    if (typeof window.unlockHomeScrollForTripModal === 'function') window.unlockHomeScrollForTripModal();
    else document.documentElement.style.overflow = '';
  };
  const register = function (id, fn) { if (typeof window.registerModalOpen === 'function') window.registerModalOpen(id, fn); };
  const unregister = function (id) { if (typeof window.unregisterModalClose === 'function') window.unregisterModalClose(id); };

  // ----- 메뉴 밑줄 (r = 탭 번호, 소수면 두 탭 사이) -----
  function placeInd(menuEl, r) {
    if (!menuEl) return;
    const btns = menuEl.querySelectorAll('button'), ind = menuEl.querySelector('.lmh-ind');
    if (!btns.length || !ind) return;
    const i = Math.max(0, Math.min(btns.length - 1, Math.floor(r))), f = Math.max(0, Math.min(1, r - i));
    const a = btns[i], b = btns[Math.min(i + 1, btns.length - 1)];
    ind.style.width = (a.offsetWidth + (b.offsetWidth - a.offsetWidth) * f) + 'px';
    ind.style.transform = 'translateX(' + (a.offsetLeft + (b.offsetLeft - a.offsetLeft) * f) + 'px)';
  }
  function setMenuOn(menuEl, tabId) {
    menuEl.querySelectorAll('button').forEach(function (b) {
      const on = Number(b.getAttribute('data-v')) === Number(tabId);
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', String(on));
    });
  }
  function revealBtn(menuEl, tabId) {
    const b = menuEl.querySelector('button[data-v="' + tabId + '"]');
    if (!b) return;
    if (b.offsetLeft < menuEl.scrollLeft || b.offsetLeft + b.offsetWidth > menuEl.scrollLeft + menuEl.clientWidth) {
      menuEl.scrollTo({ left: Math.max(0, b.offsetLeft - 20), behavior: reduce ? 'auto' : 'smooth' });
    }
  }
  // 메뉴 글자(이번 달 행사 개수)만 새로 쓴다
  function refreshMenu(menuEl, active) {
    if (!menuEl) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = menuHtml(active, true);
    const fresh = tmp.querySelectorAll('.lmh-menu button');
    menuEl.querySelectorAll('button').forEach(function (b, i) { if (fresh[i]) b.innerHTML = fresh[i].innerHTML; });
    placeInd(menuEl, trackOf(active));
  }

  // ----- 펼치기 (같은 목록에서는 하나만) -----
  function findLmx(scope, id) {
    const list = scope ? scope.querySelectorAll('.lmx') : [];
    for (let i = 0; i < list.length; i++) if (list[i].dataset.id === String(id)) return list[i];
    return null;
  }
  function setOpen(item, open) {
    item.classList.toggle('open', open);
    if (open) markSeen(item.dataset.id);
    // 인스타 게시물은 어떻게 펼치든(직접 누름·홈에서 넘어옴·다시 그림) 펼칠 때 붙인다
    if (open) item.querySelectorAll('.lm-ig').forEach(mountInsta);
    if (!open) {
      item.classList.remove('cal');
      resetTipVideo(item);
      item.querySelectorAll('.lm-ytap iframe').forEach(function (f) { f.remove(); });
      // 접히는 동안은 그대로 두고, 다 접힌 뒤에 게시물을 뗀다(다시 펼치면 새로 받는다)
      if (item.querySelector('.lm-ig iframe')) {
        setTimeout(function () {
          if (!item.classList.contains('open')) item.querySelectorAll('.lm-ig iframe').forEach(function (f) { f.remove(); });
        }, 400);
      }
    }
    const h = item.querySelector('[data-a="x"]');
    if (h) h.setAttribute('aria-expanded', String(open));
  }
  function toggleItem(item) {
    if (!item) return;
    const open = !item.classList.contains('open');
    // 인스타 게시물이 붙는 항목: 누른 줄이 화면에서 움직이지 않게 한다.
    // 위에 펼쳐 둔 항목은 바로 접고, 그만큼 스크롤을 되돌린다. 게시물은 아래로만 늘어난다.
    const hold = open && item.querySelector('.lm-ig');
    const head = item.querySelector('[data-a="x"]');
    const before = hold && head ? head.getBoundingClientRect().top : 0;
    Array.prototype.forEach.call(item.parentElement.children, function (n) {
      if (n !== item && n.classList && n.classList.contains('lmx') && n.classList.contains('open')) {
        if (hold) { n.classList.add('noanim'); requestAnimationFrame(function () { n.classList.remove('noanim'); }); }
        setOpen(n, false);
      }
    });
    setOpen(item, open);
    tick();
    if (hold && head) {
      const moved = head.getBoundingClientRect().top - before;
      if (moved) { const box = scrollBoxOf(item); if (box) box.scrollTop += moved; else window.scrollBy(0, moved); }
    }
    if (open) {
      afterOpen(item);
      if (!hold) setTimeout(function () { if (item.isConnected) item.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }, 340);
    }
  }
  // 다시 그려도 펼쳐 둔 항목은 그대로
  function keepOpen(el, render) {
    const ids = Array.prototype.map.call(el.querySelectorAll('.lmx.open'), function (n) { return n.dataset.id; });
    render();
    ids.forEach(function (id) {
      const n = findLmx(el, id);
      if (n) { n.classList.add('noanim'); setOpen(n, true); requestAnimationFrame(function () { n.classList.remove('noanim'); }); }
    });
  }
  // 글을 펼치면 댓글을 그때 불러온다 (라운지 창에서만 글이 펼쳐짐)
  function afterOpen(item) {
    const p = findPost(item.dataset.id);
    if (p && D.comments[p.id] === undefined) fetchComments(p);
  }
  async function fetchComments(p) {
    if (commentLoading[p.id]) return;
    commentLoading[p.id] = true;
    let failed = false;
    try { await loadComments(p.id); } catch (e) { failed = true; console.warn('[lounge.js:fetchComments]', e); }
    commentLoading[p.id] = false;
    if (!layer) return;
    layer.querySelectorAll('[data-comments]').forEach(function (n) {
      if (n.dataset.comments !== String(p.id)) return;
      if (failed) n.textContent = '댓글을 불러오지 못했어요';
      else n.outerHTML = commentsHtml(p);
    });
  }

  // ---------- 홈 섹션 (원정대 아래): 탭마다 3줄 ----------
  function animateHeight(mutate) {
    if (reduce || !hpanel) { mutate(); return; }
    const h0 = hpanel.offsetHeight;
    hpanel.classList.remove('anim');
    hpanel.style.height = '';
    mutate();
    const h1 = hpanel.offsetHeight;
    if (h0 === h1) return;
    hpanel.style.height = h0 + 'px';
    void hpanel.offsetHeight;
    hpanel.classList.add('anim');
    hpanel.style.height = h1 + 'px';
    clearTimeout(hTimer);
    hTimer = setTimeout(function () { if (!hpanel) return; hpanel.classList.remove('anim'); hpanel.style.height = ''; }, 420);
  }
  // 홈 개편(2026-10-31): 히어로 밑 바로가기 세 칸 다음 '백패커 라운지' 한 덩어리 (index.html #okbmLoungeHome)
  //   소식 띠(#okbmHomeNews) → 알약 네 개(#okbmHomeHub: 게시판·설문·투표·후기·랭킹·초보 가이드) → 행사|할인(#homeDealStrip) → 매거진(#okbmHomeMag)
  const isSplit = function () { return !!document.getElementById('okbmHomeHub'); };
  function paintQuickCounts() {
    if (D.status !== 'ready') return;
    const g = document.getElementById('hqGuideCount');
    const e = document.getElementById('hqEventCount');
    const gn = tips().length + kits().length;
    const en = thisMonthEvents().length;
    if (g) g.textContent = gn ? gn + '편' : '\u00a0';
    if (e) e.textContent = en ? en + '개' : '\u00a0';
  }
  // 이번 달 소식 (11-21 대표님 정리안 5번): 두 칸으로 나눠 제목이 잘리던 행사·할인을 한 칸으로 합치고, 위에서 행사·할인을 골라 본다. 3줄, '전체 ›'는 고른 쪽 탭을 연다.
  // (전: 2026-10-21 왼쪽 이달의 행사, 오른쪽 할인 소식 두 칸)
  // 행사는 참가할 수 있는 가까운 날부터(homeEventList), 할인은 진행중을 마감이 가까운 순(ongoingDeals).
  // 제목 밑 금색 한 줄(신청·오픈 일시). 제목 두 줄 자르기가 깨지지 않게 감싸서 따로 둔다
  function hdText(title, line, hot, row) {
    if (!line) return '<span class="hd-x">' + esc(title) + nwN(row) + '</span>';
    return '<span class="hd-xw"><span class="hd-x">' + esc(title) + nwN(row) + '</span><em class="hd-ap' + (hot ? ' hot' : '') + '">' + esc(line) + '</em></span>';
  }
  // 왼쪽 날짜 칸: '~'(까지)는 작게 앞에 붙여 '~11/20'도 칸 안에 들어가게 한다
  function hdDate(d, until) {
    return '<b>' + (until ? '<i class="hd-tl">~</i>' : '') + (d.getMonth() + 1) + '/' + d.getDate() + '</b>';
  }
  function hdEvRow(e) {
    const v = evView(e);
    // 신청이 곧 열리거나 신청 중이면: 왼쪽에 신청 날, 꼬리표에 남은 때(1시간 안은 'N분 뒤'), 제목 밑에 시각
    const ap = applyView(e);
    if (ap && ap.hot) {
      const at = ap.phase === 'open' ? new Date(ap.close - 1) : ap.open;
      const chip = ap.phase === 'open' ? applyChip(ap, true).replace(' 마감', '') : (ap.phase === 'opened' ? '행사 ' + v.ddText : leftChip(ap.open, true));
      const hot = isHotChip(chip);
      return '<button type="button" class="hd-row" data-a="lounge" data-v="0" data-id="' + esc(e.id) + '"><span class="hd-k">' + hdDate(at, ap.phase === 'open') + '<small' + (hot ? ' class="hot"' : '') + '>' + esc(chip) + '</small></span>' + hdText(e.title, applyLine(ap, false), hot, e) + '</button>';
    }
    // 이미 시작한 행사는 끝나는 날(~10/31)과 남은 날, 아니면 시작일과 D-n. 오늘·내일이면 빨갛게
    const going = v.start < parseD(todayKey());
    let chip = v.ddText.replace('종료 ', '');
    if (chip === 'D-1') chip = '내일';
    const hot = chip === '오늘' || chip === '오늘 종료' || chip === '내일';
    return '<button type="button" class="hd-row" data-a="lounge" data-v="0" data-id="' + esc(e.id) + '"><span class="hd-k">' + hdDate(going ? v.end : v.start, going) + '<small' + (hot ? ' class="hot"' : '') + '>' + esc(chip) + '</small></span><span class="hd-x">' + esc(e.title) + nwN(e) + '</span></button>';
  }
  function hdDealRow(d) {
    const t = todayKey();
    let chip = '진행중', hot = false;
    if (dealSoon(d)) {
      chip = leftChip(dealStartAt(d), true);
      hot = isHotChip(chip);
    } else if (d.end_date) {
      const left = Math.round((parseD(d.end_date) - parseD(t)) / 86400000);
      chip = left <= 0 ? '오늘' : (left === 1 ? '내일' : 'D-' + left);
      hot = left <= 1;
    }
    return '<button type="button" class="hd-row" data-a="lounge" data-v="' + TAB_DEAL + '" data-id="' + esc(d.id) + '"><span class="hd-k"><b>' + esc(dealMark(d)) + '</b><small' + (hot ? ' class="hot"' : '') + '>' + esc(chip) + '</small></span>' + hdText(d.title, dealLine(d, false), hot, d) + '</button>';
  }
  let hdTab = 'ev';   // 이번 달 소식에서 고른 쪽: 'ev' 행사, 'deal' 할인
  function paintDealSurfaces() {
    const strip = document.getElementById('homeDealStrip');
    if (!strip) return;
    if (D.status !== 'ready') { strip.hidden = true; strip.innerHTML = ''; return; }
    const evs = D.fail[0] ? [] : homeEventList();
    // 고정한 할인, 곧 오픈, 진행중 순
    const now = D.fail[TAB_DEAL] ? [] : homeDealList();
    const dealN = now.length;
    if (!evs.length && !dealN) { strip.hidden = true; strip.innerHTML = ''; return; }
    strip.hidden = false;
    // 고른 쪽이 비었으면 다른 쪽을 보여 준다
    const tab = hdTab === 'deal' ? (dealN ? 'deal' : 'ev') : (evs.length ? 'ev' : 'deal');
    const evN = thisMonthEvents().length || evs.length;
    const tabBtn = function (key, label, n) {
      return '<button type="button" role="tab" class="hd-tab" data-a="hd-tab" data-v="' + key + '" aria-selected="' + (tab === key) + '">' + label + '<i>' + n + '</i></button>';
    };
    const rows = tab === 'ev'
      ? evs.slice(0, HOME_N).map(hdEvRow).join('')
      : now.slice(0, HOME_N).map(hdDealRow).join('');
    strip.innerHTML =
      '<div class="hd-h"><b>이번 달 소식</b><button type="button" data-a="lounge" data-v="' + (tab === 'ev' ? 0 : TAB_DEAL) + '">전체 ›</button></div>'
      + '<div class="hd-tabs" role="tablist">' + tabBtn('ev', '행사', evN) + tabBtn('deal', '할인', dealN) + '</div>'
      + '<div class="hd-list" role="tabpanel">' + rows + '</div>';
  }
  function renderSplit() {
    paintNews();
    paintHub();
    paintMag();
    paintQuickCounts();
    paintDealSurfaces();
  }

  // ----- 소식 띠: 야영 금지·업데이트·공지. 여러 개면 8초마다 넘어간다(대표님 10-31: 5초는 너무 빠름)
  //       좌우로 밀면 바로 다음·이전 소식으로 넘어가고, 8초 시계는 그때부터 다시 잰다 -----
  const NEWS_KIND = { closure: '야영 금지', update: '업데이트', notice: '공지', magazine: '매거진' };
  const newsList = function () { return D.news.filter(function (n) { return n.kind !== 'magazine' && (n.is_active !== false || D.admin); }); };
  const magList = function () { return D.news.filter(function (n) { return n.kind === 'magazine' && (n.is_active !== false || D.admin); }); };
  const newsImgs = function (n) { return (Array.isArray(n && n.images) ? n.images : []).filter(function (u) { return okbmSafeImageUrl(u); }); };
  const firstLine = function (t) { return String(t || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean)[0] || ''; };
  let newsAt = 0, newsTimer = null;
  function newsSlide(n, i, len, dx) {
    const sub = firstLine(n.body);
    return `<button type="button" class="hn-card k-${esc(n.kind)}" data-a="news" data-v="${esc(n.id)}"${dx ? ` style="--dx:${dx}px"` : ''}>
      ${len > 1 ? `<span class="hn-dots" aria-hidden="true">${Array.from({ length: len }, function (_, j) { return '<i' + (j === i ? ' class="on"' : '') + '></i>'; }).join('')}</span>` : ''}
      <em>${esc(NEWS_KIND[n.kind] || '소식')}${n.is_active === false ? ' · 숨김' : ''}</em><b>${esc(n.title)}${nwN(n)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  }
  // step: +1 다음, -1 이전. 손으로 민 쪽에서 들어오게 --dx를 준다
  function newsGo(el, step) {
    const l = newsList();
    if (l.length < 2) return;
    newsAt = (newsAt + step + l.length) % l.length;
    const card = el.querySelector('.hn-card');
    if (card) card.outerHTML = newsSlide(l[newsAt], newsAt, l.length, reduce ? 0 : step * 24);
  }
  function newsAuto(el) {
    clearInterval(newsTimer);
    if (newsList().length < 2 || reduce) return;
    newsTimer = setInterval(function () {
      if (!document.hidden) newsGo(el, 1);
    }, 8000);
  }
  // 밀기: 가로로 40px 넘게, 세로보다 많이 움직였을 때만. 민 뒤 따라오는 누름은 소식 열기로 치지 않는다
  function bindNewsSwipe(el) {
    if (el.__okbmSwipe) return;
    el.__okbmSwipe = true;
    let x0 = null, y0 = 0, swiped = 0;
    el.addEventListener('pointerdown', function (ev) {
      if (!ev.target.closest('.hn-card')) return;
      x0 = ev.clientX; y0 = ev.clientY;
    });
    el.addEventListener('pointerup', function (ev) {
      if (x0 === null) return;
      const dx = ev.clientX - x0, dy = ev.clientY - y0;
      x0 = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.2 || newsList().length < 2) return;
      swiped = Date.now();
      newsGo(el, dx < 0 ? 1 : -1);
      newsAuto(el);
    });
    el.addEventListener('pointercancel', function () { x0 = null; });
    el.addEventListener('click', function (ev) {
      if (Date.now() - swiped < 400 && ev.target.closest('.hn-card')) { ev.stopPropagation(); ev.preventDefault(); }
    }, true);
  }
  function paintNews() {
    const el = document.getElementById('okbmHomeNews');
    if (!el) return;
    const list = D.status === 'ready' ? newsList() : [];
    clearInterval(newsTimer);
    const add = D.admin && D.status === 'ready' ? '<button type="button" class="hn-add" data-a="new-news" data-v="closure">' + ico(P.plus, 14) + '소식 올리기 (운영팀)</button>' : '';
    if (!list.length) {
      el.innerHTML = add;
      el.hidden = !add;
      return;
    }
    el.hidden = false;
    newsAt = newsAt % list.length;
    el.innerHTML = newsSlide(list[newsAt], newsAt, list.length) + add;
    bindNewsSwipe(el);
    newsAuto(el);
  }

  // ----- 알약 네 개: 게시판 · 설문·투표 · 후기·랭킹 · 초보 가이드. 칸마다 세 줄 -----
  const HUB = [['board', '게시판'], ['gear', '장비'], ['poll', '설문·투표'], ['review', '후기·랭킹'], ['guide', '초보 가이드']];
  const HUB_N = 5; // 홈 알약 칸 줄 수 (대표님 11-07: 3 → 5)
  const hubFoot = function (allAttrs, allLabel, writeV, writeLabel) {
    return '<div class="hh-foot"><button type="button" class="hh-all" ' + allAttrs + '>' + esc(allLabel) + ico(P.chevR, 15) + '</button>'
      + (writeLabel ? '<button type="button" class="hh-write" data-a="new-post" data-v="' + writeV + '">' + ico(P.plus, 14) + esc(writeLabel) + '</button>' : '') + '</div>';
  };
  function hubRow(attrs, tag, title, meta, row) {
    const gold = tag === '후기' || tag === '장비' || tag === 'TOP 3';
    return `<button type="button" class="hh-row" ${attrs}><span class="hh-x">${tag ? `<i${gold ? ' class="gold"' : ''}>${esc(tag)}</i>` : ''}<span class="okt">${esc(title)}</span>${nwN(row)}</span>${meta ? `<small>${esc(meta)}</small>` : ''}</button>`;
  }
  // 후기·랭킹 칸: 평점 높은 · 후기 많은 · GPX 올린 세 기둥을 나란히, 기둥마다 5위까지 (대표님 11-16 A안)
  // 박지 이름 바로 밑에 작게 숫자. 지역은 뺐다(이름 옆 오른쪽 끝까지 길게 늘이지 않게)
  function hubColRow(i, attrs, name, meta) {
    return '<button type="button" class="hh-cr" ' + attrs + '><span class="hh-rk' + (i < 3 ? ' g' + (i + 1) : '') + '">' + (i + 1) + '</span>'
      + '<span class="hh-cn"><b>' + esc(name) + '</b><small>' + meta + '</small></span></button>';
  }
  function hubCol(title, rows) {
    return '<div class="hh-col"><div class="hh-ch">' + title + '</div>'
      + (rows === null ? '<div class="hh-cl">불러오는 중…</div>' : rows.length ? rows.join('') : '<div class="hh-cl">아직 없어요</div>') + '</div>';
  }
  function hubRankBody() {
    ensureHubRank();
    const star = '<i class="hh-st">★</i>';
    const spots = (D.rank || D.top).filter(function (r) { return spotById(r.spot_id); });
    const spotRow = function (r, i, many) {
      const n = Number(r.review_count) || 0, a = Number(r.avg_rating || 0).toFixed(1);
      return hubColRow(i, 'data-a="spot" data-v="' + esc(r.spot_id) + '"', spotName(spotById(r.spot_id)), many ? n + '개 · ' + star + a : star + a + ' · ' + n + '개');
    };
    const rate = spots.slice(0, HUB_N).map(function (r, i) { return spotRow(r, i, false); });
    const many = D.rank === null ? null : spots.slice().sort(function (a, b) {
      return (Number(b.review_count) || 0) - (Number(a.review_count) || 0) || (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0);
    }).slice(0, HUB_N).map(function (r, i) { return spotRow(r, i, true); });
    const gpx = !D.gpxNews ? null : gpxRankRows(D.gpxNews).slice(0, HUB_N).map(function (r, i) {
      const nick = r.nick || '낭만루터';
      return hubColRow(i, 'data-a="user" data-v="' + esc(r.uid) + '" data-n="' + esc(nick) + '"', nick, r.n + '개' + (r.km > 0 ? ' · ' + r.km.toFixed(1) + 'km' : ''));
    });
    if (!spots.length && gpx && !gpx.length) return '<div class="hh-empty">아직 박지 후기가 없어요</div>' + hubFoot('data-a="lounge" data-v="3"', '후기·랭킹 전체 보기', '', '');
    return '<div class="hh-cols">' + hubCol('평점 높은', rate) + hubCol('후기 많은', many) + hubCol('GPX 올린', gpx) + '</div>'
      + hubFoot('data-a="lounge" data-v="3"', '후기·랭킹 전체 보기', '', '');
  }
  // 홈 라운지가 눈에 띄고 참여하고 싶게 (대표님 11-17, 시안 mockups/ui-polish-1117 라운지짧게).
  // 높이는 그대로: 게시판 칸은 투표 강조 한 줄 + 글 세 줄(작은 사진·좋아요·댓글), 장비 칸은 사진 카드, 설문 칸은 큰 투표 카드.
  // 지난 14일 투표는 98명, 댓글은 16명이라 한 번 누르는 투표를 앞에 세운다. 점수 표시는 노골적이라 넣지 않는다(대표님 11-17)
  const HUB_BOARD_N = 3;
  // 맨 위에 세울 투표: 게시판 글 중 가장 최근 설문, 없으면 설문 칸의 첫 글 (게시판 칸 규칙 11-05 그대로)
  function hubPoll() {
    const open = function (p) { return p.category === 'poll' && !p.is_private; };
    const p = (postsBy.all ? visiblePosts('all').find(open) : null) || (postsBy.poll ? visiblePosts('poll').find(open) : null);
    if (!p) return null;
    const top3 = p.poll_kind === 'top3';
    const r = (top3 ? D.top3[p.id] : D.poll[p.id]) || {};
    const voted = top3 ? Array.isArray(r.mine) && r.mine.length > 0 : r.mine != null;
    const closed = !!r.closed || !!(p.poll_ends_at && new Date(p.poll_ends_at) <= Date.now());
    return { p: p, top3: top3, total: Number(r.total) || 0, leader: top3 && r.leader ? t3Short(r.leader) : '', firsts: top3 && r.leader ? Number(r.leader.firsts) || 0 : 0, voted: voted, closed: closed };
  }
  const hubCounts = function (p) {
    const l = Number(p.likes_count) || 0, c = Number(p.comments_count) || 0;
    return (l ? '<span>' + ico(P.heart, 12) + l + '</span>' : '') + (c ? '<span>' + ico(P.chat, 12) + c + '</span>' : '');
  };
  const hubThumb = function (p) {
    const ph = !p.is_private && Array.isArray(p.photos) ? p.photos.find(function (u) { return okbmSafeImageUrl(u); }) : '';
    return ph ? escapeHtml(okbmFastImageUrl(ph, 240)) : '';
  };
  function hubPollRow(h) {
    const head = h.closed ? '투표 마감' : '<i></i>지금 투표 중';
    const sub = [h.total ? h.total + '명' : '', h.leader ? '1위 ' + esc(h.leader) : ''].filter(Boolean).join(' · ');
    const go = h.closed || h.voted ? '결과 보기' : '참여하기';
    return `<button type="button" class="hh-poll" data-a="lounge" data-v="2" data-id="${esc(h.p.id)}"><span class="hh-px"><em>${head}${sub ? ' · ' + sub : ''}</em><b><span class="okt">${esc(h.p.title)}</span>${nwN(h.p)}</b></span><span class="hh-go">${go}</span></button>`;
  }
  function hubPostRow(p) {
    const th = hubThumb(p);
    return `<button type="button" class="hh-pr" data-a="lounge" data-v="2" data-id="${esc(p.id)}"><span class="hh-px"><b><span class="okt">${esc(p.title)}</span>${nwN(p)}</b><small>${esc(p.nickname || '낭만루터')}${hubCounts(p)}</small></span>${th ? `<img src="${th}" alt="" loading="lazy" decoding="async">` : ''}</button>`;
  }
  function hubPollCard(h) {
    const line = h.top3 && h.leader
      ? `<span class="hh-rk1">1</span><span><b>${esc(h.leader)}</b>${h.firsts ? h.firsts + '명이 1등으로 골랐어요 · ' : ''}${h.voted || h.closed ? '2·3위는 결과에서 보여요' : '2·3위는 투표하면 보여요'}</span>`
      : `<span><b>${h.total}명 참여</b>${esc(pollLeft(h.p, h.closed))}</span>`;
    const cta = h.closed || h.voted ? '결과 보기' : (h.top3 ? '나도 3곳 고르기' : '투표하기');
    return `<button type="button" class="hh-pcard" data-a="lounge" data-v="2" data-id="${esc(h.p.id)}"><em>${h.closed ? '투표 마감' : '지금 투표 중'}${h.total ? ' · ' + h.total + '명 참여' : ''}</em><b>${esc(h.p.title)}${nwN(h.p)}</b><span class="hh-ld">${line}</span><span class="hh-cta">${cta}</span></button>`;
  }
  function hubGearCard(p) {
    const th = hubThumb(p);
    return `<button type="button" class="hh-gc" data-a="lounge" data-v="${TAB_GEAR}" data-id="${esc(p.id)}"><span class="hh-gph">${th ? `<img src="${th}" alt="" loading="lazy" decoding="async">` : ico(P.tent, 26)}<em>${p.gear_kind === 'review' ? '후기' : '질문'}</em>${nwN(p)}</span><b>${esc(p.title)}</b><small>${esc(p.nickname || '낭만루터')}${hubCounts(p)}</small></button>`;
  }
  function hubBody(key) {
    if (D.status !== 'ready') return '<div class="hh-empty">불러오는 중…</div>';
    if (key === 'gear') {
      if (!postsBy.gear) return '<div class="hh-empty">불러오는 중…</div>';
      const gear = visiblePosts('gear').filter(function (p) { return !p.is_private; });
      // 사진 있는 후기를 앞에 (사진 칸이 비면 텐트 그림이라 덜 눈에 띈다), 그 안에서는 최신순 그대로
      const cards = gear.filter(hubThumb).concat(gear.filter(function (p) { return !hubThumb(p); })).slice(0, 8).map(hubGearCard).join('');
      return (cards ? '<div class="hh-rail">' + cards + '</div>' : '<div class="hh-empty">첫 장비 후기를 올려 보세요</div>')
        + hubFoot('data-a="hub-all" data-v="gear"', '장비 전체 보기', 'gear', '후기 쓰기');
    }
    if (key === 'board') {
      if (!postsBy.all) return '<div class="hh-empty">불러오는 중…</div>';
      const h = hubPoll();
      // 장비 후기가 몰려도 장비는 한 줄만, 백패킹이야기를 앞에(대표님 11-09)
      const rest = allOrder(visiblePosts('all').filter(function (p) { return !p.is_private && p.category !== 'poll'; })).slice(0, HUB_BOARD_N);
      const body = (h ? hubPollRow(h) : '') + rest.map(hubPostRow).join('');
      return (body || '<div class="hh-empty">첫 글을 기다리고 있어요</div>') + hubFoot('data-a="hub-all" data-v="all"', '게시판 전체 보기', 'ask', '질문하기');
    }
    if (key === 'poll') {
      if (!postsBy.poll) return '<div class="hh-empty">불러오는 중…</div>';
      const h = hubPoll();
      const others = visiblePosts('poll').filter(function (p) { return !p.is_private && (!h || p.id !== h.p.id); }).slice(0, 1).map(function (p) {
        const r = (p.poll_kind === 'top3' ? D.top3[p.id] : D.poll[p.id]) || {};
        return hubRow('data-a="lounge" data-v="2" data-id="' + esc(p.id) + '"', p.poll_kind === 'top3' ? 'TOP 3' : '설문', p.title, Number(r.total) ? r.total + '명 참여' : '참여하기', p);
      }).join('');
      return (h ? hubPollCard(h) + others : '<div class="hh-empty">첫 설문을 올려 보세요</div>')
        + hubFoot('data-a="hub-all" data-v="poll"', '설문 전체 보기', 'poll', '설문 만들기');
    }
    if (key === 'review') return hubRankBody();
    const tipList = tips();
    const daily = typeof window.okbmDailyOrder === 'function' ? window.okbmDailyOrder(tipList, function (t) { return t.id; }, 'guides') : tipList;
    const rows = daily.slice(0, HUB_N).concat(kits().slice(0, Math.max(0, HUB_N - daily.length)));
    const html = rows.map(function (t) {
      const note = t.kind === 'kit' ? '장비' : (TIP_NOTES.indexOf(t.note) >= 0 ? t.note : '팁');
      return hubRow('data-a="lounge" data-v="1" data-id="' + esc(t.id) + '"', note, t.title, '', t);
    }).join('');
    return (html || '<div class="hh-empty">초보 가이드를 준비하고 있어요</div>')
      + hubFoot('data-a="lounge" data-v="1"', '가이드 ' + (tips().length + kits().length) + '편 전체 보기', '', '');
  }
  function paintHub() {
    const el = document.getElementById('okbmHomeHub');
    if (!el) return;
    const key = HUB.some(function (h) { return h[0] === S.hub; }) ? S.hub : 'board';
    const poll = D.status === 'ready' ? hubPoll() : null;
    const dot = poll && !poll.closed && !poll.voted ? 'poll' : '';
    el.innerHTML = '<div class="hh-chips" role="tablist" aria-label="라운지">' + HUB.map(function (h) {
      return '<button type="button" role="tab" data-a="hub" data-v="' + h[0] + '" class="' + (h[0] === key ? 'on' : '') + '" aria-selected="' + (h[0] === key) + '">' + esc(h[1]) + (h[0] === dot ? '<b class="hh-dot" aria-label="참여할 투표 있음"></b>' : '') + '</button>';
    }).join('') + '</div><div class="hh-body" role="tabpanel">' + hubBody(key) + '</div>';
    paintNewDots();
  }
  // 알약에 빨간 점: 그 칸에 안 열어 본 새 글(24시간 안)이 남아 있으면. 투표 점(hh-dot)이 이미 있으면 그대로 둔다
  function paintNewDots() {
    const el = document.getElementById('okbmHomeHub');
    if (!el || D.status !== 'ready') return;
    const pub = function (p) { return !p.is_private; };
    const all = visiblePosts('all').filter(pub);
    const has = {
      board: all.filter(function (p) { return p.category !== 'poll'; }).some(isNew),
      gear: (postsBy.gear ? visiblePosts('gear').filter(pub) : all.filter(function (p) { return p.category === 'gear'; })).some(isNew),
      poll: (postsBy.poll ? visiblePosts('poll').filter(pub) : all.filter(function (p) { return p.category === 'poll'; })).some(isNew),
      guide: tips().concat(kits()).some(isNew)
    };
    el.querySelectorAll('.hh-chips button[data-v]').forEach(function (b) {
      const want = !!has[b.dataset.v];
      const nd = b.querySelector('.okd');
      if (b.querySelector('.hh-dot:not(.okd)')) { if (nd) nd.remove(); return; }
      if (want && !nd) b.insertAdjacentHTML('beforeend', '<b class="hh-dot okd" aria-label="새 글 있음"></b>');
      else if (!want && nd) nd.remove();
    });
  }

  // ----- 매거진 줄: 카드뉴스 표지. 누르면 한 장씩 넘겨 본다 -----
  function paintMag() {
    const el = document.getElementById('okbmHomeMag');
    if (!el) return;
    const list = D.status === 'ready' ? magList() : [];
    if (!list.length && !D.admin) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    el.innerHTML = '<div class="hm-head">낭만 매거진</div><div class="hm-rail">' + list.map(function (n) {
      const cover = newsImgs(n)[0];
      return `<button type="button" class="hm-card" data-a="news" data-v="${esc(n.id)}" aria-label="${esc(n.title)}">${nwN(n)}${cover ? `<img src="${escapeHtml(okbmFastImageUrl(cover, 320))}" alt="" loading="lazy" decoding="async">` : ''}${cover ? (n.is_active === false ? '<span><em>숨김</em></span>' : '') : `<span>${n.is_active === false ? '<em>숨김</em>' : ''}${esc(n.title)}</span>`}</button>`;
    }).join('') + (D.admin ? '<button type="button" class="hm-card add" data-a="new-news" data-v="magazine">' + ico(P.plus, 20) + '<span>매거진 올리기</span></button>' : '') + '</div>';
  }
  // 소식·매거진 보기 (아래에서 올라오는 창). 사진이 여러 장이면 옆으로 넘긴다
  // fromEl: 홈 매거진 줄에서 누른 표지. 표지가 커져 첫 장이 되고, 닫으면 표지 자리로 돌아간다(okbm-motion.js, 11-17)
  function openNews(id, fromEl) {
    const n = D.news.find(function (x) { return String(x.id) === String(id); });
    if (!n) return;
    markSeen(n.id);
    // 기능 사용 세기 (H8, 11-16 대표님): 매거진은 전체(feat_mag_open)와 한 편마다(feat_mag_ + id 앞 8자리), 소식은 feat_news_open.
    // 홈·지도 첫 알림창·라운지 어디서 열어도 여기를 지난다. 관리자는 home-metrics.js가 세지 않는다.
    if (typeof window.okbmMetric === 'function') {
      if (n.kind === 'magazine') {
        window.okbmMetric('feat_mag_open');
        const key = String(n.id).replace(/[^0-9a-f]/gi, '').slice(0, 8).toLowerCase();
        if (key.length === 8) window.okbmMetric('feat_mag_' + key);
      } else window.okbmMetric('feat_news_open');
    }
    const coverImg = fromEl && fromEl.classList.contains('hm-card') ? fromEl.querySelector('img') : null;
    const coverRect = coverImg ? coverImg.getBoundingClientRect() : null;
    const imgs = newsImgs(n);
    const link = n.link_url && HTTPS_RE.test(n.link_url) ? n.link_url : '';
    // 본문 끝 줄이 유튜브 주소면 표지 밑에 '영상 속 그 장소' 창처럼 유튜브 플레이어를 바로 띄우고 설명은 그 밑으로 (대표님 11-06)
    const tp = tipParts(n.body);
    const player = tp.yid ? `<div style="width:100%;aspect-ratio:${tp.short ? '9/16' : '16/9'};${tp.short ? 'max-width:300px;margin:0 auto;' : ''}border-radius:12px;overflow:hidden;background:#000"><iframe title="YouTube 영상" src="https://www.youtube-nocookie.com/embed/${esc(tp.yid)}?playsinline=1&rel=0&autoplay=0" style="display:block;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>` : '';
    const bodyText = tp.yid ? tp.text : (n.body || '');
    openSheet(`<p class="lm-ssub" style="margin:0 0 4px">${esc(NEWS_KIND[n.kind] || '소식')} · ${esc(ago(n.created_at))}</p><h3 id="loungeSheetTitle">${esc(n.title)}</h3>
      ${imgs.length ? `<div class="hm-view">${imgs.map(function (u, i) { return `<img src="${escapeHtml(okbmFastImageUrl(u))}" alt="${esc(n.title)} ${i + 1}/${imgs.length}" loading="lazy" decoding="async">`; }).join('')}</div>${imgs.length > 1 ? `<p class="lm-hint" style="text-align:center">옆으로 넘겨 보세요 · ${imgs.length}장</p>` : ''}` : ''}
      ${player ? `<div style="margin-top:12px">${player}</div>` : ''}
      ${bodyText ? `<p class="lm-desc" style="margin-top:14px">${bodyHtml(bodyText)}</p>` : ''}
      ${link ? `<a class="lm-btn main" style="display:flex;align-items:center;justify-content:center;margin-top:16px;text-decoration:none" href="${escapeHtml(okbmSafeExternalUrl(link))}" target="_blank" rel="noopener noreferrer">자세히 보기</a>` : ''}
      ${D.admin ? `<div class="lmx-links" style="margin-top:14px"><button type="button" data-a="edit-news" data-v="${esc(n.id)}">수정</button><button type="button" class="red" data-a="del-news" data-v="${esc(n.id)}">삭제</button></div>` : ''}`,
    { kind: 'news-view', id: n.id });
    const motion = window.okbmMotion;
    const view = sheet && sheet.querySelector('.hm-view');
    const book = motion && n.kind === 'magazine' && view ? motion.bookify(view) : null;
    const cover = coverRect && coverRect.bottom > 0 && coverRect.top < window.innerHeight ? coverImg : null;
    if (motion && cover && view && sheet) {
      sheet.style.transition = 'none';
      void sheet.offsetHeight;
      requestAnimationFrame(function () { if (sheet) sheet.style.transition = ''; });
      motion.flyIn(cover, book ? book.current() : view.querySelector('img'), sheet, { r1: '12px', fromRect: coverRect });
      SH.okmBack = { cover: cover, page: book ? book.current : function () { return view.querySelector('img'); } };
    }
  }
  // 운영팀 올리기·고치기
  function newsFormHtml(n, kind) {
    return `<h3 id="loungeSheetTitle">${n ? '고치기' : (kind === 'magazine' ? '매거진 올리기' : '소식 올리기')}</h3><p class="lm-ssub">관리자에게만 보이는 화면이에요. 매거진은 첫 사진이 표지예요(1080×1350 세로 카드뉴스, 12장까지).</p>
      <form data-form="news" novalidate autocomplete="off">
        <div class="lm-chipline" role="radiogroup" aria-label="종류">${Object.keys(NEWS_KIND).map(function (k) {
          const on = k === kind;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="news-kind" data-v="' + k + '">' + esc(NEWS_KIND[k]) + '</button>';
        }).join('')}</div>
        ${field('lmNwTitle', '제목', inp('lmNwTitle', 'title', n && n.title, 'maxlength="80" required data-autofocus placeholder="예: 굴업도 개머리언덕, 11월 한 달 야영 금지"'), true)}
        ${field('lmNwBody', '내용', '<textarea class="lm-ta" id="lmNwBody" name="body" maxlength="3000" placeholder="첫 줄은 띠 아래 한 줄로 보여요. 예: 옹진군 공고 · 12월 1일부터 다시 열려요">' + esc(n && n.body) + '</textarea>')}
        ${field('lmNwLink', '자세히 보기 링크', inp('lmNwLink', 'link_url', n && n.link_url, 'type="url" inputmode="url" maxlength="500" placeholder="https:// 공고·안내 글 (선택)"'))}
        <span class="lm-lbl">사진 <span data-pcount>${(SH.photos || []).length}</span>/12</span>
        <div class="lm-thumbs" data-thumbs>${thumbsHtml()}</div>
        <label class="lm-file">${ico(P.img, 18)}<span>사진 추가</span><input type="file" accept="image/*,.heic,.heif" multiple data-post-files hidden></label>
        ${field('lmNwSort', '순서 (작을수록 앞)', inp('lmNwSort', 'sort', n ? n.sort : 0, 'type="number" inputmode="numeric" min="-999" max="999"'))}
        <div style="margin-top:10px">${sw('is_active', '모두에게 보이기', n ? n.is_active !== false : true)}</div>
        <button type="submit" class="lm-btn main">${n ? '저장' : '올리기'}</button>
      </form>`;
  }
  function openNewsForm(n, kind) {
    if (!D.admin) return;
    const k = n ? n.kind : (NEWS_KIND[kind] ? kind : 'closure');
    const st = { kind: 'news', id: n ? n.id : null, nkind: k, photos: newsImgs(n || {}).map(function (u) { return { url: u }; }), sw: { is_active: n ? n.is_active !== false : true } };
    const prev = SH;
    SH = st; // thumbsHtml이 SH를 읽는다
    const html = newsFormHtml(n, k);
    SH = prev;
    openSheet(html, st);
  }
  async function saveNews(f) {
    const st = SH;
    const val = function (n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
    const images = st.photos.map(function (ph) { return ph.url; }).filter(function (u) { return okbmSafeImageUrl(u); }).slice(0, 12);
    const row = {
      kind: st.nkind, title: val('title'), body: val('body'), link_url: val('link_url'), images: images,
      sort: Math.max(-999, Math.min(999, parseInt(val('sort'), 10) || 0)), is_active: !!st.sw.is_active
    };
    const bad = function (name, msg) { toast(msg, true); if (name && f.elements[name]) f.elements[name].focus(); };
    if (!row.title) return bad('title', '제목을 적어 주세요');
    if (row.link_url && !HTTPS_RE.test(row.link_url)) return bad('link_url', '링크는 https://로 시작해야 해요');
    if (st.photos.some(function (ph) { return ph.uploading; })) return toast('사진을 올리는 중이에요. 잠시 뒤 다시 눌러 주세요', true);
    if (row.kind === 'magazine' && !images.length) return bad('', '매거진은 사진(표지)을 한 장 이상 올려 주세요');
    await submitRow(f, 'lounge_news', st.id, row, st.id ? '고쳤어요' : (row.kind === 'magazine' ? '매거진을 올렸어요' : '소식을 올렸어요'));
  }
  function renderHome() {
    if (isSplit()) { renderSplit(); return; }
    const body = document.getElementById('okbmLoungeHomeBody');
    if (!body) return;
    if (!hpanel || !body.contains(hpanel)) {
      body.innerHTML = menuHtml(S.tab, true) + '<div class="lmh-panel" role="tabpanel" aria-label="' + esc(TABS[S.tab]) + '"><div class="lmh-pane">' + paneHtml(S.tab, false) + '</div></div>';
      hmenu = body.querySelector('.lmh-menu');
      hpanel = body.querySelector('.lmh-panel');
      placeInd(hmenu, trackOf(S.tab));
      return;
    }
    refreshMenu(hmenu, S.tab);
    animateHeight(function () {
      hpanel.querySelectorAll('.lmh-pane.out').forEach(function (n) { n.remove(); });
      const p = hpanel.querySelector('.lmh-pane');
      if (!p) return;
      p.classList.remove('in');
      keepOpen(p, function () { p.innerHTML = paneHtml(S.tab, false); });
    });
  }
  // 홈 메뉴 → 아래 내용이 옆으로 밀리며 바뀐다 (홈에서는 손가락 밀기로 바꾸지 않음: 가로 레일과 겹침)
  function switchTab(i) {
    if (!hpanel || i === S.tab || i < 0 || i >= TABS.length) return;
    const dir = i > S.tab ? 1 : -1;
    S.tab = i;
    setMenuOn(hmenu, i);
    placeInd(hmenu, trackOf(i));
    revealBtn(hmenu, i);
    hpanel.setAttribute('aria-label', TABS[i]);
    tick();
    animateHeight(function () {
      hpanel.querySelectorAll('.lmh-pane.out').forEach(function (n) { n.remove(); });
      const old = hpanel.querySelector('.lmh-pane');
      const neu = document.createElement('div');
      neu.className = 'lmh-pane';
      neu.innerHTML = paneHtml(i, false);
      if (old && !reduce) { old.classList.remove('in'); old.style.setProperty('--dx', (-dir * 28) + 'px'); old.classList.add('out'); }
      else if (old) old.remove();
      if (!reduce) { neu.style.setProperty('--dx', (dir * 28) + 'px'); neu.classList.add('in'); }
      hpanel.appendChild(neu);
    });
    clearTimeout(swapTimer);
    swapTimer = setTimeout(function () { if (hpanel) hpanel.querySelectorAll('.lmh-pane.out').forEach(function (n) { n.remove(); }); }, 260);
    if (home && home.getBoundingClientRect().top < 0) home.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
  }

  // ---------- 라운지 창 (오른쪽에서 밀려 들어옴) ----------
  function winHtml(tab) {
    return `<div class="lm-win collapsed" id="loungeWindow" role="dialog" aria-modal="true" aria-label="백패커 라운지">
      <div class="lmw-top">
        <div class="lmw-bar"><button type="button" class="lmw-back" data-a="wclose" aria-label="라운지 닫기">${ico(P.back, 24)}</button><span class="lmw-mini" aria-hidden="true">백패커 라운지</span><span class="lmw-adm">${D.admin ? '관리자' : ''}</span></div>
        <h2 class="lmw-big">백패커 라운지</h2>
        ${menuHtml(tab, true)}
      </div>
      <div class="lmw-track">${TAB_ORDER.map(function (i) { return `<section class="lmw-pane" data-tab="${i}" role="tabpanel" aria-label="${esc(TABS[i])}">${paneHtml(i, true)}</section>`; }).join('')}</div>
      <div class="lmw-edge" aria-hidden="true"></div></div>`;
  }
  function paneByTab(tab) {
    if (!wpanes || !wpanes.length) return null;
    for (let i = 0; i < wpanes.length; i++) {
      if (Number(wpanes[i].dataset.tab) === Number(tab)) return wpanes[i];
    }
    return null;
  }
  function rerenderPane(i) {
    if (!win) return;
    const p = paneByTab(i);
    if (!p) return;
    keepOpen(p, function () { p.innerHTML = paneHtml(i, true); });
  }
  function rerenderWindow() {
    if (!win) return;
    refreshMenu(wmenu, S.wtab);
    const adm = win.querySelector('.lmw-adm');
    if (adm) adm.textContent = D.admin ? '관리자' : '';
    for (let i = 0; i < wpanes.length; i++) rerenderPane(i);
  }
  function renderAll() { timeSig = timeSigNow(); renderHome(); paintDealSurfaces(); rerenderWindow(); }
  // 신청·오픈 시각이 지나면 순서와 글씨가 바뀐다. 1분마다 상태(맨 위로·제자리)가 바뀌었으면 전부 다시 그리고,
  // 아니면 홈 두 칸('37분 뒤' 같은 꼬리표)만 다시 그린다. 펼친 글·인스타 게시물은 상태가 바뀔 때만 다시 그려진다.
  function timeSigNow() {
    return todayKey() + '|' + D.events.map(function (e) { const ap = applyView(e); return ap ? ap.phase : ''; }).join() + '|'
      + (D.deals || []).map(function (d) { return dealAlive(d) ? dealPhase(d) + (dealSoon(d) ? 's' : '') + dealLine(d, true) : 'x'; }).join();
  }
  function timeTick() {
    if (D.status !== 'ready' || document.hidden) return;
    if (timeSigNow() !== timeSig) renderAll(); else paintDealSurfaces();
  }
  setInterval(timeTick, 60000);
  document.addEventListener('visibilitychange', timeTick);
  // 자유게시판만 바뀐 경우(댓글·글 쓰기/삭제): 홈은 게시판 탭일 때만, 창은 게시판 칸만 다시 그린다
  const BOARD_TAB = 2;
  function renderBoard() {
    if (S.gt.open) rerenderPane(TAB_GEAR);
    if (isSplit()) renderSplit(BOARD_TAB);
    else if (S.tab === BOARD_TAB) renderHome();
    rerenderPane(BOARD_TAB);
  }
  function renderBoardList() {
    const boardPane = paneByTab(2);
    if (!win || !boardPane) return;
    const l = boardPane.querySelector('.lmh-list');
    if (l) keepOpen(l, function () { l.innerHTML = boardListHtml(); });
  }
  // 최근 후기(회원만 본문)는 창을 열 때 한 번 불러온다
  function ensureRecent() {
    if (D.recent !== null || recentLoading || D.status !== 'ready') return;
    recentLoading = true;
    loadRecentReviews(false).catch(function (e) {
      console.warn('[lounge.js:ensureRecent]', e);
      D.recent = []; D.recentTier = loggedIn() ? 'member' : 'guest'; D.recentDone = true;
    }).then(function () { recentLoading = false; rerenderPane(3); });
  }
  // 창 안의 항목을 펼치고 보이는 곳까지 내린다 (홈 글 줄, 나중에 ?lounge=탭&id= 딥링크)
  function focusItem(tab, id, animate) {
    const pane = paneByTab(tab);
    if (!pane || !id) return null;
    let t = findLmx(pane, id);
    if (!t && tab === 2 && S.cat !== 'all') { S.cat = 'all'; rerenderPane(2); t = findLmx(pane, id); }
    // 추천순에 없는 글(30일 지남·좋아요 적음)은 이번만 최신순으로 바꿔 연다(기억한 정렬은 그대로, I28)
    if (!t && tab === 2 && hotOn()) { S.bsort = 'new'; rerenderPane(2); t = findLmx(pane, id); }
    if (!t) return null;
    if (!animate) t.classList.add('noanim');
    Array.prototype.forEach.call(t.parentElement.children, function (n) {
      if (n !== t && n.classList && n.classList.contains('open')) setOpen(n, false);
    });
    setOpen(t, true);
    afterOpen(t);
    if (animate) {
      setTimeout(function () { if (t.isConnected) t.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }, 340);
    } else {
      pane.scrollTop += t.getBoundingClientRect().top - pane.getBoundingClientRect().top - 8;
      requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.remove('noanim'); }); });
    }
    return t;
  }
  // 목록에 아직 없는 글(첫 로딩 중, 오래된 글, 알림·신고 검수에서 열 때): 불러온 뒤 펼친다
  async function focusPostWhenReady(id) {
    try {
      if (loadAllPromise) await loadAllPromise;
      if (!win) return;
      if (!findPost(id)) {
        const p = await loadPostById(id);
        if (!p) { toast('글을 찾을 수 없어요. 지워졌거나 볼 수 없는 글이에요', true); return; }
      }
      if (!win) return;
      const fp = findPost(id);
      if (fp && fp.category === 'gear') { openGearPost(id); return; }
      if (S.cat !== 'all') S.cat = 'all';
      rerenderPane(2);
      // 신고했거나 차단한 사람의 글이면 목록에서 빠져 있다
      if (!focusItem(2, id, true)) toast('신고했거나 차단한 사람의 글이라 보이지 않아요', true);
    } catch (e) {
      console.warn('[lounge.js:focusPostWhenReady]', e);
      toast('글을 불러오지 못했어요', true);
    }
  }
  // i는 탭 번호(TABS). 칸은 TAB_ORDER 순이라 화면 위치는 trackOf로 바꾼다.
  function winTo(i) { if (wtrack) wtrack.scrollTo({ left: trackOf(i) * wtrack.clientWidth, behavior: reduce ? 'auto' : 'smooth' }); }
  function openLoungeWindow(tab, itemId, from) {
    tab = Number(tab);
    if (!(tab >= 0 && tab < TABS.length)) tab = S.tab;
    ensureLayer();
    if (D.status === 'idle') loadAll();
    if (win) {
      winTo(tab);
      if (itemId && tab === TAB_GEAR) { setTimeout(function () { openGearPost(itemId); }, reduce ? 0 : 360); return; }
      if (itemId) setTimeout(function () { if (win && !focusItem(tab, itemId, true) && tab === 2) focusPostWhenReady(itemId); }, reduce ? 0 : 360);
      return;
    }
    closeSheet(true);
    clearTimeout(winTimer);
    layer.querySelectorAll('.lm-win').forEach(function (n) { n.remove(); }); // 닫히는 중이던 창
    const post = itemId && findPost(itemId);
    if (post && post.category === 'gear' && (tab === 2 || tab === TAB_GEAR)) { S.gt.open = String(post.id); S.gt.kind = post.gear_kind === 'question' ? 'question' : 'review'; tab = TAB_GEAR; }
    if (post && S.cat !== 'all' && post.category !== S.cat) S.cat = 'all';
    S.wtab = tab;
    layer.insertAdjacentHTML('afterbegin', winHtml(tab));
    win = layer.querySelector('.lm-win');
    wtrack = win.querySelector('.lmw-track');
    wmenu = win.querySelector('.lmh-menu');
    wpanes = Array.prototype.slice.call(win.querySelectorAll('.lmw-pane'));
    wmenu.querySelector('.lmh-ind').classList.add('live'); // 창 안 밑줄은 가로 스크롤을 그대로 따라감
    wtrack.scrollLeft = trackOf(tab) * wtrack.clientWidth;
    placeInd(wmenu, trackOf(tab));
    revealBtn(wmenu, tab);
    const target = itemId ? focusItem(tab, itemId, false) : null;
    if (itemId && !target && tab === 2) focusPostWhenReady(itemId);
    if (itemId && !target && tab === TAB_GEAR) openGearPost(itemId);
    opener = from || document.activeElement;
    lockScroll();
    register('loungeWindow', closeLoungeWindow);
    void win.offsetWidth;
    win.classList.add('on');
    tick();
    ensureRecent();
    const w = win;
    const focusEl = (target && target.querySelector('[data-a="x"]')) || w.querySelector('.lmw-back');
    setTimeout(function () { if (win === w && focusEl) focusEl.focus({ preventScroll: true }); }, reduce ? 0 : 430);
  }
  // instant === true: 애니메이션 없이 바로 (하단 탭 이동, 지도·로그인으로 넘어갈 때)
  function closeLoungeWindow(instant) {
    if (!win) return;
    const now = instant === true || reduce;
    closeSheet(true);
    const w = win;
    win = null; wtrack = null; wmenu = null; wpanes = [];
    S.revSpot = null; // 다음에 열 때는 전체 후기부터
    // 닫히는 동안 뒤로 가기·잠금 판정에 안 잡히게 id를 먼저 뗀다
    w.removeAttribute('id');
    w.removeAttribute('role');
    w.setAttribute('aria-hidden', 'true');
    unregister('loungeWindow');
    unlockScroll();
    if (now) w.remove();
    else { w.classList.remove('on'); winTimer = setTimeout(function () { w.remove(); }, 440); }
    if (instant !== true) {
      // 연 버튼으로 포커스를 돌려준다 (그 사이 홈이 다시 그려졌으면 "전체")
      const back = (opener && opener.isConnected && opener !== document.body) ? opener : (home && home.querySelector('.lmh-all'));
      if (back && typeof back.focus === 'function') { try { back.focus({ preventScroll: true }); } catch (e) {} }
    }
    opener = null;
  }
  // 창 안: 가로 스크롤(브라우저 기본 스냅)에 메뉴가 따라온다. 제목은 탭마다 같은 작은 글씨로 둔다.
  function onLayerScroll(e) {
    if (!win) return;
    const t = e.target;
    if (t === wtrack) {
      const r = wtrack.scrollLeft / Math.max(1, wtrack.clientWidth);
      placeInd(wmenu, r);
      const i = tabAt(r);
      if (i !== S.wtab && paneByTab(i)) {
        S.wtab = i;
        setMenuOn(wmenu, i);
        revealBtn(wmenu, i);
        if (i === TAB_GEAR && S.gt.kind === 'cmp' && CM.key !== S.gt.ccat) gbPaintList(); // 장비 칸에 처음 오면 그때 목록을 받는다
        tick();
      }
    }
  }

  // ---------- 시트 (아래에서 올라옴: 관리자 등록·수정, 확인) ----------
  function openSheet(html, state) {
    ensureLayer();
    closeSheet(true);
    SH = state || {};
    SH.opener = document.activeElement;
    layer.insertAdjacentHTML('beforeend', '<div class="lm-scrim" data-a="shut"></div><div class="lm-sheet" id="loungeSheet" role="dialog" aria-modal="true" aria-labelledby="loungeSheetTitle"><div class="lm-grab" aria-hidden="true"><i></i></div><div class="lm-sb">' + html + '</div></div>');
    sheet = layer.querySelector('.lm-sheet');
    scrim = layer.querySelector('.lm-scrim');
    if (!win) lockScroll();
    register('loungeSheet', closeSheet);
    void sheet.offsetHeight;
    sheet.classList.add('on');
    scrim.classList.add('on');
    tick();
    const s = sheet;
    setTimeout(function () {
      if (sheet !== s) return;
      const f = s.querySelector('[data-autofocus]') || s.querySelector('h3');
      if (f) { if (!f.hasAttribute('tabindex') && f.tagName === 'H3') f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); }
    }, reduce ? 0 : 460);
    return sheet;
  }
  function closeSheet(instant) {
    if (!sheet) return;
    const s = sheet, sc = scrim, st = SH;
    sheet = null; scrim = null; SH = {};
    s.removeAttribute('id');
    s.removeAttribute('role');
    unregister('loungeSheet');
    if (typeof st.resolve === 'function') { try { st.resolve(false); } catch (e) {} }
    // 스크롤 잠금을 풀기 전에 재야 표지 자리가 맞다
    if (instant !== true && st.okmBack && window.okbmMotion) window.okbmMotion.flyBack(st.okmBack.page(), st.okmBack.cover, { r1: '12px' });
    if (!win) unlockScroll();
    if (instant === true || reduce) { s.remove(); if (sc) sc.remove(); }
    else {
      s.classList.remove('drag', 'on');
      s.style.transform = '';
      if (sc) sc.classList.remove('on');
      setTimeout(function () { s.remove(); if (sc) sc.remove(); }, 450);
    }
    if (instant !== true && st.opener && st.opener.isConnected && typeof st.opener.focus === 'function') {
      try { st.opener.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  // 확인 시트 → Promise<boolean>
  function confirmSheet(title, msg, okLabel) {
    return new Promise(function (resolve) {
      openSheet(`<h3 id="loungeSheetTitle">${esc(title)}</h3>${msg ? `<p class="lm-ssub">${esc(msg)}</p>` : ''}
        <div class="lmx-btns"><button type="button" class="lm-btn" data-a="shut">취소</button><button type="button" class="lm-btn main red" data-a="ok" data-autofocus>${esc(okLabel || '삭제')}</button></div>`,
      { kind: 'confirm', resolve: resolve });
    });
  }
  // 시트 손잡이를 아래로 끌어 닫기
  function onPointerDown(e) {
    if (!sheet || !e.target.closest('.lm-grab')) return;
    const el = sheet, y0 = e.clientY, t0 = performance.now();
    let d = 0;
    el.classList.add('drag');
    const move = function (ev) { d = Math.max(0, ev.clientY - y0); el.style.transform = 'translateY(' + d + 'px)'; };
    const up = function () {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      const v = d / Math.max(1, performance.now() - t0);
      if (sheet === el && (d > Math.min(110, el.offsetHeight * 0.35) || (v > 0.6 && d > 30))) closeSheet();
      else { el.classList.remove('drag'); el.style.transform = ''; }
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  // =====================================================================
  // 관리자: 행사·가이드 등록/수정/고정/숨김/삭제 (RLS lounge_*_admin_write가 최종 판단)
  // =====================================================================
  const HTTPS_RE = /^https:\/\/[^\s<>"']+$/;
  function findEvent(id) {
    return D.events.concat(D.pastEvents || []).find(function (e) { return String(e.id) === String(id); }) || null;
  }
  function findGuide(id) { return D.guides.find(function (g) { return String(g.id) === String(id); }) || null; }
  const sw = function (key, label, on) {
    return '<button type="button" class="lm-switch ' + (on ? 'on' : '') + '" role="switch" aria-checked="' + (!!on) + '" data-a="switch" data-k="' + key + '">' + esc(label) + '<i></i></button>';
  };
  const field = function (id, label, input, req) {
    return '<label class="lm-lbl" for="' + id + '">' + esc(label) + (req ? ' <b aria-hidden="true">*</b>' : '') + '</label>' + input;
  };
  const inp = function (id, name, value, attrs) {
    return '<input class="lm-in" id="' + id + '" name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (attrs || '') + '>';
  };

  // ----- 행사 -----
  // 일시 칸(datetime-local) ↔ 서버 timestamptz. 칸은 이 기기 시각(한국)으로 보이고 쓴다
  function localDT(iso) {
    const d = parseTs(iso);
    return d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) : '';
  }
  function dtToIso(v) {
    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v)) return null;
    const d = new Date(v);
    return isNaN(d) ? null : d.toISOString();
  }
  function eventFormHtml(e) {
    const spot = e && e.spot_id ? spotById(e.spot_id) : null;
    // 신청 일시 칸이 비어 있으면 설명 글에서 읽은 값을 미리 채운다(저장하면 그 값이 칸에 들어간다)
    const guess = e && !e.apply_open_at && !e.apply_close_at ? applyFromText(e) : null;
    if (guess) e = Object.assign({}, e, {
      apply_open_at: guess.open ? guess.open.toISOString() : null,
      apply_close_at: guess.close ? guess.close.toISOString() : null
    });
    return `<h3 id="loungeSheetTitle">${e ? '행사 수정' : '행사 등록'}</h3><p class="lm-ssub">관리자에게만 보이는 화면이에요.</p>
      <form data-form="event" novalidate autocomplete="off">
        ${field('lmEvTitle', '행사 이름', inp('lmEvTitle', 'title', e && e.title, 'maxlength="80" required data-autofocus placeholder="예: 클린 백패킹 페스티벌"'), true)}
        ${field('lmEvSub', '한 줄 소개', inp('lmEvSub', 'subtitle', e && e.subtitle, 'maxlength="80"'))}
        <div class="lm-two"><div>${field('lmEvStart', '시작일', inp('lmEvStart', 'start_date', e && e.start_date, 'type="date" required'), true)}</div>
          <div>${field('lmEvEnd', '끝나는 날', inp('lmEvEnd', 'end_date', e && e.end_date, 'type="date"'))}</div></div>
        ${field('lmEvPlace', '장소', inp('lmEvPlace', 'place', e && e.place, 'maxlength="80" placeholder="직접 쓰거나 등록 박지에서 골라요"'))}
        <div class="lm-sugg" data-sugg hidden></div>
        <div class="lm-picked" data-picked ${spot ? '' : 'hidden'}><span>${spot ? '지도 연결: ' + esc(spotName(spot)) : ''}</span><button type="button" data-a="unpick-spot">연결 해제</button></div>
        <div class="lm-two"><div>${field('lmEvHost', '주최', inp('lmEvHost', 'host', e && e.host, 'maxlength="60"'))}</div>
          <div>${field('lmEvFee', '참가', inp('lmEvFee', 'fee', e && e.fee, 'maxlength="60" placeholder="무료 · 선착순 80팀"'))}</div></div>
        <div class="lm-two"><div>${field('lmEvOpen', '신청 시작', inp('lmEvOpen', 'apply_open_at', e && localDT(e.apply_open_at), 'type="datetime-local"'))}</div>
          <div>${field('lmEvClose', '신청 마감', inp('lmEvClose', 'apply_close_at', e && localDT(e.apply_close_at), 'type="datetime-local"'))}</div></div>
        <p class="lm-hint">${guess ? '설명 글에서 읽어 채웠어요. 틀리면 고쳐 주세요. ' : ''}신청 시작 7일 전부터 마감까지 행사 목록 맨 위에 '몇 월 며칠 몇 시 신청 오픈'으로 크게 떠요. 비워 두면 설명 글('10월 26일 저녁 8시에 오픈', '10월 27일까지')에서 읽어요. 마감을 모르면 '신청 중' 대신 '10월 22일 신청'으로만 떠요. 매진·마감되면 마감 칸에 그 시각을 적어 주세요.</p>
        ${field('lmEvUrl', '신청 링크', inp('lmEvUrl', 'apply_url', e && eventApplyUrl(e), 'type="url" inputmode="url" placeholder="https://"'))}
        ${field('lmEvIg', '인스타 게시물 링크', inp('lmEvIg', 'instagram_url', e && eventIgUrl(e), 'type="url" inputmode="url" maxlength="300" placeholder="https://www.instagram.com/p/…"'))}
        <p class="lm-hint">신청 페이지와 인스타 게시물은 같이 넣을 수 있어요. 인스타는 앱 안에서 열려요.</p>
        <span class="lm-lbl">포스터</span>
        <img class="lm-prev" data-prev alt="포스터 미리보기" ${e && okbmSafeImageUrl(e.poster_url) ? `src="${escapeHtml(okbmFastImageUrl(e.poster_url))}"` : 'hidden'}>
        <div style="display:flex;gap:18px;align-items:center"><label class="lm-file">${ico(P.img, 18)}<span data-poster-label>${e && e.poster_url ? '다른 사진으로' : '사진 고르기'}</span><input type="file" accept="image/*,.heic,.heif" data-file hidden></label>
          <button type="button" class="lm-file" style="color:var(--sub)" data-a="poster-clear" ${e && e.poster_url ? '' : 'hidden'}>빼기</button></div>
        ${field('lmEvDesc', '설명', '<textarea class="lm-ta" id="lmEvDesc" name="description" maxlength="2000" placeholder="어떤 행사인가요? 준비물·주의할 점도 적어 주세요">' + esc(e && e.description) + '</textarea>')}
        <div style="margin-top:10px">${sw('is_pinned', '홈 맨 위에 고정', e ? e.is_pinned : false)}${sw('is_active', '모두에게 보이기', e ? e.is_active !== false : true)}</div>
        <button type="submit" class="lm-btn main">${e ? '저장' : '등록하기'}</button>
      </form>`;
  }
  function openEventForm(e) {
    if (!D.admin) return;
    openSheet(eventFormHtml(e), {
      kind: 'event', id: e ? e.id : null, spot_id: e && e.spot_id ? e.spot_id : null,
      poster_url: e && e.poster_url ? e.poster_url : '', uploading: false,
      sw: { is_pinned: e ? !!e.is_pinned : false, is_active: e ? e.is_active !== false : true }
    });
  }
  function spotSuggest(qv) {
    const box = sheet && sheet.querySelector('[data-sugg]');
    if (!box) return;
    const needle = String(qv || '').trim().toLowerCase();
    const list = needle ? (Array.isArray(window.registeredSpots) ? window.registeredSpots : []).filter(function (s) {
      return s && s.id != null && spotName(s).toLowerCase().indexOf(needle) !== -1;
    }).slice(0, 6) : [];
    box.hidden = !list.length;
    box.innerHTML = list.map(function (s) {
      return '<button type="button" data-a="pick-spot" data-v="' + esc(s.id) + '"><span>' + esc(spotName(s)) + '</span><small>' + esc(spotRegion(s)) + '</small></button>';
    }).join('');
  }
  function setPickedSpot(s) {
    if (!sheet) return;
    SH.spot_id = s ? String(s.id) : null;
    const box = sheet.querySelector('[data-picked]');
    box.hidden = !s;
    box.querySelector('span').textContent = s ? '지도 연결: ' + spotName(s) : '';
    const sg = sheet.querySelector('[data-sugg]');
    sg.hidden = true; sg.innerHTML = '';
  }
  async function onPosterFile(input) {
    const file = input.files && input.files[0];
    input.value = '';
    if (!file || !sheet || SH.kind !== 'event') return;
    const st = SH, s = sheet;
    const label = s.querySelector('[data-poster-label]');
    const prev = s.querySelector('[data-prev]');
    st.uploading = true;
    label.textContent = '올리는 중…';
    try {
      const url = await uploadPhoto(file, 1600);
      if (SH !== st) return; // 그 사이 시트를 닫음
      st.poster_url = url;
      prev.src = okbmSafeImageUrl(url);
      prev.hidden = false;
      s.querySelector('[data-a="poster-clear"]').hidden = false;
    } catch (e) {
      console.warn('[lounge.js:onPosterFile]', e);
      if (SH === st) toast(photoErr(e), true);
    } finally {
      st.uploading = false;
      if (SH === st) label.textContent = st.poster_url ? '다른 사진으로' : '사진 고르기';
    }
  }
  async function saveEvent(f) {
    const st = SH;
    const val = function (n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
    let apply = val('apply_url');
    let ig = val('instagram_url');
    if (!ig && instaPost(apply)) { ig = apply; apply = ''; }
    if (apply && ig && apply === ig) apply = '';
    const row = {
      title: val('title'), subtitle: val('subtitle'), start_date: val('start_date'), end_date: val('end_date') || null,
      place: val('place'), spot_id: st.spot_id || null, host: val('host'), fee: val('fee'), apply_url: apply, instagram_url: ig,
      poster_url: st.poster_url || '', description: val('description'), is_pinned: !!st.sw.is_pinned, is_active: !!st.sw.is_active,
      apply_open_at: dtToIso(val('apply_open_at')), apply_close_at: dtToIso(val('apply_close_at'))
    };
    const bad = function (name, msg) { toast(msg, true); if (f.elements[name]) f.elements[name].focus(); };
    if (!row.title) return bad('title', '행사 이름을 적어 주세요');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.start_date)) return bad('start_date', '시작일을 골라 주세요');
    if (row.end_date && row.end_date < row.start_date) return bad('end_date', '끝나는 날이 시작일보다 빨라요');
    if (val('apply_open_at') && !row.apply_open_at) return bad('apply_open_at', '신청 시작 날짜와 시간을 다시 골라 주세요');
    if (val('apply_close_at') && !row.apply_close_at) return bad('apply_close_at', '신청 마감 날짜와 시간을 다시 골라 주세요');
    if (row.apply_open_at && row.apply_close_at && row.apply_close_at <= row.apply_open_at) return bad('apply_close_at', '신청 마감이 신청 시작보다 빨라요');
    if (row.apply_open_at && !row.apply_close_at && new Date(row.apply_open_at) >= parseD(row.start_date)) return bad('apply_open_at', '신청 시작이 행사 날보다 늦어요. 신청 마감도 같이 적어 주세요');
    if (row.apply_url && !HTTPS_RE.test(row.apply_url)) return bad('apply_url', '신청 링크는 https://로 시작해야 해요');
    if (row.apply_url && instaPost(row.apply_url)) return bad('apply_url', '인스타 게시물 주소는 인스타 칸에 넣어 주세요');
    if (row.instagram_url && !(HTTPS_RE.test(row.instagram_url) && instaPost(row.instagram_url))) return bad('instagram_url', '인스타 게시물 주소만 넣을 수 있어요');
    if (st.uploading) return toast('포스터를 올리는 중이에요. 잠시 뒤 다시 눌러 주세요', true);
    await submitRow(f, 'lounge_events', st.id, row, st.id ? '행사를 고쳤어요' : '행사를 등록했어요');
  }

  // ----- 할인 (본문 + 인스타 + 글 링크) -----
  function findDeal(id) {
    return (D.deals || []).find(function (d) { return String(d.id) === String(id); }) || null;
  }
  function dealFormHtml(d) {
    return `<h3 id="loungeSheetTitle">${d ? '할인 수정' : '할인 등록'}</h3><p class="lm-ssub">관리자에게만 보이는 화면이에요. 본문과 인스타, 글 링크는 같이 넣을 수 있어요.</p>
      <form data-form="deal" novalidate autocomplete="off">
        ${field('lmDlTitle', '제목', inp('lmDlTitle', 'title', d && d.title, 'maxlength="80" required data-autofocus placeholder="예: 코베아 일산직영점 폐점 세일"'), true)}
        ${field('lmDlSum', '한 줄 요약', inp('lmDlSum', 'summary', d && d.summary, 'maxlength="400" placeholder="목록에 보이는 한 줄"'))}
        <div class="lm-two"><div>${field('lmDlStart', '시작일', inp('lmDlStart', 'start_date', d && d.start_date, 'type="date"'))}</div>
          <div>${field('lmDlEnd', '끝나는 날', inp('lmDlEnd', 'end_date', d && d.end_date, 'type="date"'))}</div></div>
        <div class="lm-two"><div>${field('lmDlStartT', '시작 시간', inp('lmDlStartT', 'start_time', d && d.start_time ? String(d.start_time).slice(0, 5) : '', 'type="time"'))}</div>
          <div>${field('lmDlEndT', '끝나는 시간', inp('lmDlEndT', 'end_time', d && d.end_time ? String(d.end_time).slice(0, 5) : '', 'type="time"'))}</div></div>
        <p class="lm-hint">끝나는 날이 없으면, 올린 날부터 14일 뒤에 목록에서 빠져요. 시작 7일 전부터 '곧 오픈'으로 맨 위에 떠요. 시간은 비워도 돼요.</p>
        ${field('lmDlIg', '인스타 게시물 링크', inp('lmDlIg', 'source_url', d && dealIgUrl(d), 'type="url" inputmode="url" maxlength="300" placeholder="https://www.instagram.com/p/…"'))}
        ${field('lmDlLink', '글 링크', inp('lmDlLink', 'link_url', d && dealWebUrl(d), 'type="url" inputmode="url" maxlength="500" placeholder="https:// 블로그·안내 글"'))}
        ${field('lmDlBody', '내용', '<textarea class="lm-ta" id="lmDlBody" name="body" maxlength="2000" placeholder="펼치면 보이는 안내. 비워 두면 한 줄 요약만 보여요.">' + esc(d && d.body) + '</textarea>')}
        ${field('lmDlSort', '순서 (작을수록 위)', inp('lmDlSort', 'sort', d ? d.sort : 0, 'type="number" inputmode="numeric" min="-999" max="999"'))}
        <div style="margin-top:10px">${sw('is_pinned', '홈 맨 위에 고정', d ? !!d.is_pinned : false)}${sw('is_active', '모두에게 보이기', d ? d.is_active !== false : true)}</div>
        <button type="submit" class="lm-btn main">${d ? '저장' : '등록하기'}</button>
      </form>`;
  }
  function openDealForm(d) {
    if (!D.admin) return;
    openSheet(dealFormHtml(d), {
      kind: 'deal', id: d ? d.id : null, posted_on: d && d.posted_on ? d.posted_on : null,
      sw: { is_pinned: d ? !!d.is_pinned : false, is_active: d ? d.is_active !== false : true }
    });
  }
  async function saveDeal(f) {
    const st = SH;
    const val = function (n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
    let source = val('source_url');
    let link = val('link_url');
    if (!source && instaPost(link)) { source = link; link = ''; }
    if (source && !instaPost(source) && !link) { link = source; source = ''; }
    if (link && source && link === source) link = '';
    const start = val('start_date') || null;
    const end = val('end_date') || null;
    const startT = /^\d{2}:\d{2}/.test(val('start_time')) ? val('start_time').slice(0, 5) : null;
    const endT = /^\d{2}:\d{2}/.test(val('end_time')) ? val('end_time').slice(0, 5) : null;
    const prev = st.id ? findDeal(st.id) : null;
    const startAt = start ? dealAt(start, startT, false) : null;
    const row = {
      title: val('title'), summary: val('summary'), body: val('body'),
      source_url: source, link_url: link,
      phase: startAt && startAt > Date.now() ? 'upcoming' : 'ongoing',
      start_date: start, end_date: end, start_time: start ? startT : null, end_time: end ? endT : null,
      posted_on: end ? null : ((prev && prev.posted_on) || st.posted_on || todayKey()),
      sort: Math.max(-999, Math.min(999, parseInt(val('sort'), 10) || 0)),
      is_pinned: !!st.sw.is_pinned, is_active: !!st.sw.is_active
    };
    const bad = function (name, msg) { toast(msg, true); if (f.elements[name]) f.elements[name].focus(); };
    if (!row.title) return bad('title', '제목을 적어 주세요');
    if (start && !/^\d{4}-\d{2}-\d{2}$/.test(start)) return bad('start_date', '시작일을 다시 골라 주세요');
    if (end && !/^\d{4}-\d{2}-\d{2}$/.test(end)) return bad('end_date', '끝나는 날을 다시 골라 주세요');
    if (start && end && end < start) return bad('end_date', '끝나는 날이 시작일보다 빨라요');
    if (startT && !start) return bad('start_date', '시작 시간을 쓰려면 시작일도 골라 주세요');
    if (endT && !end) return bad('end_date', '끝나는 시간을 쓰려면 끝나는 날도 골라 주세요');
    if (start && end && start === end && startT && endT && endT <= startT) return bad('end_time', '끝나는 시간이 시작 시간보다 빨라요');
    if (row.source_url && !(HTTPS_RE.test(row.source_url) && instaPost(row.source_url))) return bad('source_url', '인스타 게시물 주소만 넣을 수 있어요');
    if (row.link_url && !HTTPS_RE.test(row.link_url)) return bad('link_url', '글 링크는 https://로 시작해야 해요');
    if (row.link_url && instaPost(row.link_url)) return bad('link_url', '인스타 주소는 인스타 칸에 넣어 주세요');
    if (!row.summary && !row.body && !row.source_url && !row.link_url) return bad('summary', '요약, 내용, 링크 중 하나는 적어 주세요');
    await submitRow(f, 'lounge_deals', st.id, row, st.id ? '할인을 고쳤어요' : '할인을 등록했어요');
  }

  // ----- 가이드 (입문 장비 kit / 백패킹 팁 tip) -----
  function itemsEditHtml() {
    const items = SH.items || [];
    if (!items.length) return '<p class="lm-hint">아직 담은 장비가 없어요. 아래에서 찾아 담아요.</p>';
    return items.map(function (it, i) {
      const shown = itemName(it) || it.name;
      return `<div class="lm-edit-item"><div class="top"><em>${esc(GEAR_CAT[it.category_id] || '장비')}</em><b>${esc(shown)}</b><em>${((Number(it.weight_g) || 0) / 1000).toFixed(2)}kg</em>
        ${i ? `<button type="button" data-a="item-up" data-v="${i}" aria-label="${esc(shown)} 위로">${ico('<path d="M18 15l-6-6-6 6"/>', 16)}</button>` : ''}
        <button type="button" data-a="item-del" data-v="${i}" aria-label="${esc(shown)} 빼기">${ico(P.x, 16)}</button></div>
        <div class="wrow"><input class="lm-in" data-about="${i}" maxlength="80" value="${esc(it.about || '')}" placeholder="한 줄 설명 (예: 혼자 쓰는 2인용 돔 텐트)" aria-label="${esc(shown)} 한 줄 설명"></div>
        <div class="wrow" style="margin-top:8px"><input class="lm-in" type="url" inputmode="url" data-link="${i}" value="${esc(it.link_url || '')}" placeholder="구매 링크 https://" aria-label="${esc(shown)} 구매 링크"></div>
        <div class="prow"><input class="lm-in" type="number" inputmode="numeric" min="0" max="10000000" data-price="${i}" value="${Number(it.price_krw) || ''}" placeholder="가격 원" aria-label="${esc(shown)} 가격(원)">
        ${it.gear_id ? '' : `<input class="lm-in" type="number" inputmode="numeric" min="0" max="50000" data-w="${i}" value="${Number(it.weight_g) || ''}" placeholder="무게 g" aria-label="${esc(shown)} 무게(g)">`}</div></div>`;
    }).join('');
  }
  function guideFormHtml(g, kind) {
    const kit = kind === 'kit';
    const tp = g && g.kind === 'tip' ? tipParts(g.body) : null;
    const parts = g && g.kind === 'kit'
      ? Object.assign(guideParts(g.body), { source: guideSource(g.body) })
      : { prose: tp ? tp.text : '', channel: '', source: '', shorts: tp ? tp.url : '' };
    const tnote = TIP_NOTES.indexOf(SH.tnote) >= 0 ? SH.tnote : '팁';
    return `<h3 id="loungeSheetTitle">${g ? '가이드 수정' : '가이드 올리기'}</h3><p class="lm-ssub">관리자에게만 보이는 화면이에요.</p>
      <form data-form="guide" novalidate autocomplete="off">
        <div class="lm-chipline" role="radiogroup" aria-label="종류">${[['kit', '입문 장비'], ['tip', '백패킹 팁']].map(function (k) {
          return '<button type="button" role="radio" aria-checked="' + (k[0] === kind) + '" class="' + (k[0] === kind ? 'on' : '') + '" data-a="gkind" data-v="' + k[0] + '">' + k[1] + '</button>';
        }).join('')}</div>
        ${field('lmGdTitle', kit ? '영상·글 제목' : '제목', inp('lmGdTitle', 'title', g && g.title, 'maxlength="80" required data-autofocus placeholder="' + (kit ? '유튜브 제목 그대로' : '예: 겨울 핫팩은 두 장') + '"'), true)}
        <div data-tip ${kit ? 'hidden' : ''}>
          <span class="lm-lbl">구분</span>
          <div class="lm-chipline" role="radiogroup" aria-label="구분">${TIP_NOTES.map(function (n) {
            return '<button type="button" role="radio" aria-checked="' + (n === tnote) + '" class="' + (n === tnote ? 'on' : '') + '" data-a="tnote" data-v="' + n + '">' + n + '</button>';
          }).join('')}</div>
          ${field('lmGdShorts', '쇼츠 주소 (선택)', inp('lmGdShorts', 'shorts', parts.shorts, 'type="url" inputmode="url" maxlength="300" placeholder="https://youtube.com/shorts/…"'))}
        </div>
        <div data-kit ${kit ? '' : 'hidden'}>
          ${field('lmGdNote', '채널 이름', inp('lmGdNote', 'note', g && g.note, 'maxlength="80" placeholder="예: 캠핑 즐기는 남자 캠퍼조이"'))}
          ${field('lmGdSource', '유튜브·블로그 주소', inp('lmGdSource', 'source', parts.source, 'type="url" inputmode="url" maxlength="500" placeholder="https://"'))}
          <span class="lm-lbl">장비 <span data-count>${(SH.items || []).length}</span>/${KIT_MAX}</span>
          <div data-items>${itemsEditHtml()}</div>
          <input class="lm-in" data-gear-q aria-label="장비 이름으로 찾기" placeholder="+ 장비 이름으로 찾기" style="margin-top:6px">
          <div class="lm-sugg" data-gear-sugg hidden></div>
        </div>
        ${field('lmGdBody', kit ? '본문' : '내용', '<textarea class="lm-ta" id="lmGdBody" name="body" maxlength="' + BODY_MAX + '" placeholder="' + (kit ? '진행자가 한 말과 팁을 초보에게 건네듯' : '초보가 바로 따라 할 수 있게') + '">' + esc(parts.prose) + '</textarea>', !kit)}
        <div data-kit ${kit ? '' : 'hidden'}>
          ${field('lmGdChannel', '채널 소개', '<textarea class="lm-ta" id="lmGdChannel" name="channel" maxlength="600" placeholder="채널에 있는 사실만 두세 문장">' + esc(parts.channel) + '</textarea>')}
        </div>
        ${field('lmGdSort', '순서 (작을수록 위)', inp('lmGdSort', 'sort', g ? g.sort : 0, 'type="number" inputmode="numeric" min="-999" max="999"'))}
        <div style="margin-top:10px">${sw('is_active', '모두에게 보이기', g ? g.is_active !== false : true)}</div>
        <button type="submit" class="lm-btn main">${g ? '저장' : '올리기'}</button>
      </form>`;
  }
  function openGuideForm(g, kind) {
    if (!D.admin) return;
    kind = g ? g.kind : (kind === 'tip' ? 'tip' : 'kit');
    const st = {
      kind: 'guide', id: g ? g.id : null, gkind: kind,
      tnote: g && TIP_NOTES.indexOf(g.note) >= 0 ? g.note : '팁',
      items: g ? kitItems(g).map(function (it) {
        const price = itemPrice(it);
        return Object.assign({}, it, { price_krw: price, name: price ? stripPriceName(it.name) : it.name });
      }) : [],
      sw: { is_active: g ? g.is_active !== false : true }
    };
    const prev = SH;
    SH = st; // itemsEditHtml이 SH를 읽는다
    const html = guideFormHtml(g, kind);
    SH = prev; // 열려 있던 시트는 openSheet가 제대로 닫게 둔다
    openSheet(html, st);
  }
  function refreshItems() {
    if (!sheet || SH.kind !== 'guide') return;
    sheet.querySelector('[data-items]').innerHTML = itemsEditHtml();
    sheet.querySelector('[data-count]').textContent = String(SH.items.length);
  }
  let gearPromise = null;
  function ensureGears() {
    if (Array.isArray(window.GEARS_MASTER) && window.GEARS_MASTER.length > 500) return Promise.resolve(window.GEARS_MASTER);
    if (gearPromise) return gearPromise;
    const ensurePlan = typeof window.okbmEnsurePlan === 'function' ? window.okbmEnsurePlan() : Promise.resolve();
    gearPromise = Promise.resolve(ensurePlan).then(function () {
      return typeof window.ensureAllGearCategoriesLoaded === 'function' ? window.ensureAllGearCategoriesLoaded() : null;
    }).then(function () { return Array.isArray(window.GEARS_MASTER) ? window.GEARS_MASTER : []; })
      .catch(function (e) { console.warn('[lounge.js:ensureGears]', e); gearPromise = null; return Array.isArray(window.GEARS_MASTER) ? window.GEARS_MASTER : []; });
    return gearPromise;
  }
  function gearSuggest(qv) {
    const box = sheet && sheet.querySelector('[data-gear-sugg]');
    if (!box) return;
    const words = String(qv || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) { box.hidden = true; box.innerHTML = ''; return; }
    const st = SH;
    box.hidden = false;
    if (!(Array.isArray(window.GEARS_MASTER) && window.GEARS_MASTER.length)) box.innerHTML = '<button type="button" disabled><span>장비 목록을 불러오는 중…</span></button>';
    ensureGears().then(function (all) {
      if (SH !== st || !sheet) return;
      const cur = String((sheet.querySelector('[data-gear-q]') || {}).value || '').trim();
      if (cur.toLowerCase().split(/\s+/).filter(Boolean).join(' ') !== words.join(' ')) return; // 그 사이 검색어가 바뀜
      const hits = [];
      for (let i = 0; i < all.length && hits.length < 12; i++) {
        const g = all[i];
        if (!g || !g.item_name) continue;
        const hay = gearNoSpace(String(g.item_name) + String(g.brand || '')); // 띄어쓰기 빼고 맞춘다(11-16)
        if (words.every(function (w) { return hay.indexOf(w) !== -1; })) hits.push(g);
      }
      box.innerHTML = hits.map(function (g) {
        return '<button type="button" data-a="gear-add" data-v="' + esc(g.id) + '"><span>' + esc(g.item_name) + '</span><small>' + esc((GEAR_CAT[g.category_id] || '') + ' · ' + ((Number(g.weight_g) || 0) / 1000).toFixed(2) + 'kg') + '</small></button>';
      }).join('') + '<button type="button" data-a="gear-custom"><span>직접 추가: ' + esc(cur) + '</span><small>목록에 없을 때</small></button>' +
        // 목록에 없는 장비는 등록 요청도 받는다(I35, 대표님 11-27)
        (window.okbmOpenGearRequest ? '<button type="button" data-a="gear-request"><span>장비 데이터베이스 추가 요청</span><small>검수 후 반영</small></button>' : '');
    });
  }
  function addItem(it) {
    if (!sheet || SH.kind !== 'guide') return;
    if (SH.items.length >= KIT_MAX) { toast('장비는 ' + KIT_MAX + '개까지 담을 수 있어요', true); return; }
    SH.items.push(it);
    refreshItems();
    const qi = sheet.querySelector('[data-gear-q]');
    qi.value = '';
    gearSuggest('');
    qi.focus({ preventScroll: true });
    tick();
  }
  async function saveGuide(f) {
    const st = SH;
    const val = function (n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
    const kit = st.gkind === 'kit';
    const items = kit ? st.items.map(function (it) {
      const price = Math.max(0, Math.min(10000000, Math.round(Number(it.price_krw) || 0)));
      return {
        gear_id: String(it.gear_id || ''), category_id: String(it.category_id || 'other'),
        name: String(it.name || '').trim().slice(0, 120),
        weight_g: Math.max(0, Math.min(50000, Math.round(Number(it.weight_g) || 0))),
        price_krw: price, link_url: String(it.link_url || '').trim(),
        about: String(it.about || '').trim().slice(0, 80)
      };
    }).filter(function (it) { return it.name; }) : [];
    const source = kit ? val('source') : '';
    const shorts = kit ? '' : val('shorts');
    const body = kit ? joinGuideBody(val('body'), source, val('channel')) : [val('body'), shorts].filter(Boolean).join('\n');
    const row = {
      kind: st.gkind, title: val('title'), note: kit ? val('note') : (TIP_NOTES.indexOf(st.tnote) >= 0 ? st.tnote : '팁'),
      body: body, items: items,
      sort: Math.max(-999, Math.min(999, parseInt(val('sort'), 10) || 0)), is_active: !!st.sw.is_active
    };
    const bad = function (name, msg) { toast(msg, true); if (name && f.elements[name]) f.elements[name].focus(); };
    if (!row.title) return bad('title', kit ? '영상·글 제목을 적어 주세요' : '제목을 적어 주세요');
    if (!kit && !val('body')) return bad('body', '내용을 적어 주세요');
    if (shorts && !(HTTPS_RE.test(shorts) && youtubeId(shorts))) return bad('shorts', '쇼츠 주소는 https://로 시작하는 유튜브 주소여야 해요');
    if (source && !HTTPS_RE.test(source)) return bad('source', '주소는 https://로 시작해야 해요');
    if (row.body.length > BODY_MAX) return bad('body', '본문이 너무 길어요');
    if (items.length > KIT_MAX) return bad('', '장비는 ' + KIT_MAX + '개까지 담을 수 있어요');
    const badLink = items.find(function (it) { return it.link_url && !HTTPS_RE.test(it.link_url); });
    if (badLink) return bad('', badLink.name + ' 링크는 https://로 시작해야 해요');
    await submitRow(f, 'lounge_guides', st.id, row, st.id ? '가이드를 고쳤어요' : '가이드를 올렸어요');
  }

  // ----- 저장·고정·숨김·삭제 공통 -----
  async function reloadAdminData(table) {
    await purgePublic(table);
    try {
      if (table === 'lounge_events') {
        await loadEvents();
        if (D.pastEvents !== null) await loadPastEvents();
        D.fail[0] = false;
      } else if (table === 'lounge_guides') {
        await loadGuides();
        D.fail[1] = false;
      } else if (table === 'lounge_deals') {
        await loadDeals();
        D.fail[4] = false;
      } else if (table === 'lounge_news') {
        await loadNews();
        D.fail[5] = false;
      }
    } catch (e) { console.warn('[lounge.js:reloadAdminData]', e); }
    renderAll();
  }
  async function submitRow(f, table, id, row, okMsg) {
    const c = sb();
    const btn = f.querySelector('[type="submit"]');
    if (!c || !D.admin) { toast('관리자만 저장할 수 있어요', true); return; }
    if (btn) btn.disabled = true;
    try {
      const rows = await q(id ? c.from(table).update(row).eq('id', id).select('id') : c.from(table).insert([row]).select('id'));
      if (!Array.isArray(rows) || !rows.length) throw new Error('no_rows'); // RLS가 막으면 오류 없이 0행
      closeSheet();
      toast(okMsg);
      await reloadAdminData(table);
    } catch (e) {
      console.warn('[lounge.js:submitRow]', e);
      toast('저장하지 못했어요. 관리자 로그인과 입력을 확인해 주세요', true);
      if (btn && btn.isConnected) btn.disabled = false;
    }
  }
  async function patchRow(table, id, patch, okMsg) {
    const c = sb();
    if (!c || !D.admin) return;
    try {
      const rows = await q(c.from(table).update(patch).eq('id', id).select('id'));
      if (!Array.isArray(rows) || !rows.length) throw new Error('no_rows');
      toast(okMsg);
      await reloadAdminData(table);
    } catch (e) {
      console.warn('[lounge.js:patchRow]', e);
      toast('바꾸지 못했어요. 관리자 로그인을 확인해 주세요', true);
    }
  }
  async function deleteRow(table, id, title) {
    const ok = await confirmSheet(title || '삭제할까요?', '지우면 되돌릴 수 없어요.', '삭제');
    if (!ok) return false;
    closeSheet(true);
    if (typeof window.okbmDeleteRowsConfirmed !== 'function') { toast('삭제 기능을 불러오지 못했어요', true); return false; }
    const r = await window.okbmDeleteRowsConfirmed(table, id);
    if (!r || !r.ok) {
      toast(r && r.error === 'login_required' ? '다시 로그인해 주세요' : '삭제하지 못했어요. 권한을 확인해 주세요', true);
      return false;
    }
    toast('삭제했어요');
    return true;
  }
  // 행사 삭제: 서버 함수(lounge-admin-delete)가 행을 지우고, 우리 R2에 올린 포스터도 지운다.
  // Worker 삭제 비밀값은 서버에만 있어서 브라우저에서는 사진을 못 지운다. 외부 링크 포스터는 그대로 둔다.
  async function deleteEvent(id) {
    const ok = await confirmSheet('이 행사를 삭제할까요?', '지우면 되돌릴 수 없어요. 직접 올린 포스터 사진도 같이 지워져요.', '삭제');
    if (!ok) return;
    closeSheet(true);
    try {
      if (typeof window.okbmInvokeFunction !== 'function') throw new Error('no_invoke');
      const r = await window.okbmInvokeFunction('lounge-admin-delete', { kind: 'event', id: String(id) });
      toast(r && r.poster === 'failed' ? '행사를 삭제했어요. 포스터 사진은 지우지 못했어요' : '행사를 삭제했어요');
    } catch (e) {
      const st = e && e.status, code = e && e.body && e.body.error;
      if (st === 404 && code === 'not_found') {
        toast('이미 지워진 행사예요');
      } else if (st === 404) {
        // 함수가 아직 배포 전이면 예전처럼 행만 지운다(포스터 사진은 남음)
        console.warn('[lounge.js:deleteEvent] lounge-admin-delete 없음, 행만 삭제');
        const r2 = typeof window.okbmDeleteRowsConfirmed === 'function' ? await window.okbmDeleteRowsConfirmed('lounge_events', id) : null;
        if (!r2 || !r2.ok) { toast('삭제하지 못했어요. 권한을 확인해 주세요', true); return; }
        toast('행사를 삭제했어요');
      } else {
        console.warn('[lounge.js:deleteEvent]', e);
        toast(st === 401 ? '다시 로그인해 주세요' : (st === 403 ? '관리자만 지울 수 있어요' : '삭제하지 못했어요. 잠시 뒤 다시 해 주세요'), true);
        return;
      }
    }
    await reloadAdminData('lounge_events');
  }

  // =====================================================================
  // 회원 쓰기 (P4): 글·사진·댓글·좋아요·박지 후기. 권한은 RLS, 닉네임·개수는 서버 트리거가 채운다
  // =====================================================================
  const POST_CATS = [['backpacking', '백패킹이야기'], ['poll', '설문·투표'], ['suggestion', '건의']]; // 장비는 장비 탭에서 따로 쓴다
  const POLL_ENDS = [['1', '1일'], ['3', '3일'], ['7', '7일'], ['0', '마감 없음']];

  // ----- 글 쓰기·고치기 -----
  function thumbsHtml() {
    const list = SH.photos || [];
    return list.map(function (ph, i) {
      if (ph.uploading) return '<div class="lm-thumb" aria-label="사진 올리는 중">올리는 중…</div>';
      const rvOn = SH.cat === 'gear' && SH.gkind === 'review' && SH.rv;
      const pick = rvOn && SH.rv.photo === ph.url;
      return `<div class="lm-thumb${pick ? ' rvon' : ''}"><img src="${escapeHtml(okbmFastImageUrl(ph.url))}" alt="" decoding="async"><button type="button" data-a="photo-del" data-v="${i}" aria-label="사진 ${i + 1} 빼기">${ico(P.x, 14)}</button>${rvOn ? `<button type="button" class="rvp${pick ? ' on' : ''}" data-a="rv-photo" data-v="${i}" aria-pressed="${pick}">${pick ? '장비 사진' : '장비 사진으로'}</button>` : ''}</div>`;
    }).join('');
  }
  // 큰 사진 칸: '+ 사진 n/5' 네모 뒤로 고른 사진이 같은 줄에 붙는다 (대표님 11-17: 파란 글씨 한 줄은 안 보인다)
  function photoRowHtml() {
    return '<div class="lm-phrow"><label class="lm-addph">' + ico(P.img, 24) + '<span><b data-pcount>' + (SH.photos || []).length + '</b>/5</span><input type="file" accept="image/*,.heic,.heif" multiple data-post-files hidden aria-label="사진 추가"></label><div class="lm-thumbs" data-thumbs>' + thumbsHtml() + '</div></div>';
  }
  // 투표 보기 칸 (2~5개). 3번째부터 뺄 수 있다
  function pollOptHtml(i, value) {
    return `<div class="lm-popt-in">${inp('lmPollOpt' + i, 'opt', value, 'maxlength="40" placeholder="보기 ' + (i + 1) + '"')}${i >= 2 ? `<button type="button" data-a="poll-del" aria-label="보기 ${i + 1} 빼기">${ico(P.x, 16)}</button>` : ''}</div>`;
  }
  // 설문 방식: 보기 고르기(H25) | TOP 3 적기(I6, 보기 없이 참여자가 1·2·3위를 적음)
  const POLL_KINDS = [['choice', '보기 고르기'], ['top3', 'TOP 3 적기']];
  const POLL_SRCS = [['spot', '박지 목록'], ['gear', '장비 목록'], ['free', '직접 적기']];
  const chipRadio = function (list, cur, act, label) {
    return '<div class="lm-chipline" role="radiogroup" aria-label="' + label + '">' + list.map(function (d) {
      const on = d[0] === cur;
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="' + act + '" data-v="' + d[0] + '">' + esc(d[1]) + '</button>';
    }).join('') + '</div>';
  };
  function pollFieldsHtml(p, cat) {
    if (p) return p.category === 'poll' ? '<p class="lm-hint">' + (p.poll_kind === 'top3' ? '답 고르는 곳' : '보기') + '와 마감은 올린 뒤에 바꿀 수 없어요.</p>' : '';
    return `<div data-poll-fields ${cat === 'poll' ? '' : 'hidden'}>
        <span class="lm-lbl">방식</span>
        ${chipRadio(POLL_KINDS, 'choice', 'poll-kind', '설문 방식')}
        <div data-poll-choice>
          <span class="lm-lbl">보기 <b aria-hidden="true">*</b> <span style="font-weight:600">2~5개</span></span>
          <div data-popts>${pollOptHtml(0, '')}${pollOptHtml(1, '')}</div>
          <button type="button" class="lm-file" data-a="poll-add">${ico(P.plus, 18)}<span>보기 추가</span></button>
          <p class="lm-hint">한 사람이 하나를 골라요. 마감 전엔 바꿀 수 있고, 결과는 고른 뒤에 보여요. 누가 뭘 골랐는지는 안 보여요.</p>
        </div>
        <div data-poll-top3 hidden>
          <span class="lm-lbl">답은 어디서 고르나요</span>
          ${chipRadio(POLL_SRCS, 'spot', 'poll-src', '답 고르는 곳')}
          <p class="lm-hint">보기는 안 만들어도 돼요. 참여자가 1·2·3위를 목록에서 고르거나 직접 적어요(1위만 적어도 돼요). 1위 3점, 2위 2점, 3위 1점으로 순위를 매기고, 답한 사람에게 바로 보여요.</p>
        </div>
        <span class="lm-lbl">마감</span>
        ${chipRadio(POLL_ENDS, '7', 'poll-end', '마감')}
      </div>`;
  }
  // 장비 말머리: 질문|후기와 장비 고르기. 장비 목록(gears_master)에서 찾고, 없으면 적은 이름 그대로 (I2)
  function gearPickHtml(st) {
    const g = st.gear;
    if (!g) return '';
    const meta = g.id ? [GEAR_CAT[g.cat] || '', g.weight_g ? (g.weight_g / 1000).toFixed(2) + 'kg' : ''].filter(Boolean).join(' · ') : '목록에 없는 장비';
    return `<div class="lm-gpick"><span><b>${esc(gearShort(g.name))}</b><small>${esc(meta)}</small></span><button type="button" data-a="gear-unpick" aria-label="장비 다시 고르기">${ico(P.x, 18)}</button></div>`;
  }
  // 종류는 꼭 고른다. 장비는 '가성비 1인 텐트 추천'처럼 없을 수 있어 선택 (I3)
  function gearCatChips(st) {
    return GEAR_TABS.slice(1).map(function (c) {
      const on = c[0] === st.gcat;
      return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="pgcat" data-v="' + c[0] + '">' + esc(c[1]) + '</button>';
    }).join('');
  }
  // ----- 장비 후기 (I7) -----
  // 꼬리표는 OutdoorGearLab 평가 항목(텐트: 실내 생활·비바람·무게·패킹 부피·내구성 / 침낭: 보온·무게·편안함·부피·기능 /
  // 매트: 편안함·무게·보온·부피·만듦새 / 배낭: 착용감·쓰기 편함·무게 대비 용량·조절)에 맞춰 대표님과 11-08에 정했다.
  // 저장은 꼬리표 글자 그대로라서, 글자를 바꾸면 이전 후기와 따로 세진다.
  const RV_VALUE = ['가성비가 좋아요', '가격 대비 아쉬워요'];
  const RV_KINDS = {
    tent: { label: '텐트',
      pros: ['실내 공간이 넓어요', '전실이 넉넉해요', '피칭이 빨라요', '방수가 확실해요', '바람에 강해요', '결로가 적어요', '통풍이 잘돼요', '경량이에요', '패킹 부피가 작아요', '내구성이 좋아요'],
      cons: ['실내가 좁아요', '전실이 좁아요', '피칭이 번거로워요', '누수가 있어요', '바람에 약해요', '결로가 심해요', '무게가 나가요', '패킹 부피가 커요', '원단·폴이 약해요', '지퍼가 잘 걸려요'] },
    bag: { label: '침낭',
      pros: ['표기 온도만큼 따뜻해요', '경량이에요', '패킹 부피가 작아요', '안이 넉넉해요', '후드가 머리를 잘 감싸요', '목 둘레로 바람이 안 새요', '지퍼가 부드러워요', '습기에 강해요'],
      cons: ['표기 온도보다 추워요', '무게가 나가요', '패킹 부피가 커요', '안이 답답해요', '지퍼가 잘 걸려요', '털이 잘 빠져요', '다운이 쏠려 한쪽이 차가워요'] },
    mat: { label: '매트',
      pros: ['옆으로 누워도 편해요', '바닥 냉기를 잘 막아요', '경량이에요', '패킹 부피가 작아요', '바람 넣기가 쉬워요', '소음이 적어요', '펑크 걱정이 없어요'],
      cons: ['바닥이 배겨요', '바닥 냉기가 올라와요', '바스락 소음이 커요', '몸이 미끄러져요', '바람 넣기가 힘들어요', '밤새 바람이 빠져요', '밸브가 불편해요'] },
    pack: { label: '배낭',
      pros: ['가벼워요', '허리벨트가 하중을 잘 받쳐요', '어깨가 편해요', '등판 통기가 좋아요', '허리벨트에 포켓이 있어요', '어깨끈에 포켓이 있어요', '사이드 포켓에 물병이 잘 들어가요', '앞 메시 포켓이 넉넉해요', '헤드(뚜껑) 수납이 좋아요', '짐 꺼내기 편해요', '무게 대비 용량이 좋아요', '등 길이 조절이 돼요'],
      cons: ['무게가 나가요', '어깨가 아파요', '허리벨트가 약해요', '등이 많이 젖어요', '허리벨트 포켓이 없어요', '메고서 사이드 포켓에 손이 안 닿아요', '포켓이 부족해요', '짐 꺼내기 불편해요', '표기보다 용량이 작아요', '몸에 안 맞아요'] },
    other: { label: '기타', pros: [], cons: [] }
  };
  const RV_PERIODS = [['1m', '한 달'], ['6m', '반년'], ['1y', '1년'], ['1y+', '1년 이상']];
  const RV_USES = [['5', '5회'], ['10', '10회'], ['10+', '10회 이상']];
  const RV_STANDS = [['free', '자립'], ['non', '비자립']];
  const RV_SLEEPS = [['bag', '침낭'], ['mat', '매트']];
  const RV_TEXTS = [['rv_before', '사기 전에 알았으면 좋았을 점', '예) 높이가 낮아서 키 큰 사람한테는 비추천이에요'],
    ['rv_fit', '이런 분께 맞아요', '예) 2인 경량 텐트를 찾는 분, 설치가 빠른 걸 원하는 분'],
    ['rv_etc', '기타 · 하고 싶은 말', '위에 없는 이야기를 자유롭게 적어 주세요']];
  const RV_MAX_TAGS = 12;
  const rvLabel = function (list, v) { const x = list.find(function (d) { return d[0] === v; }); return x ? x[1] : ''; };
  const rvTags = function (kind, side) { return (RV_KINDS[kind] || RV_KINDS.other)[side].concat(side === 'pros' ? RV_VALUE[0] : RV_VALUE[1]); };
  const isMatName = function (name) { return /매트|패드|\bpad\b|\bmat\b/i.test(String(name || '')); };
  function rvKind(st) {
    if (st.gcat === 'shelter') return 'tent';
    if (st.gcat === 'pack') return 'pack';
    if (st.gcat === 'sleep') return st.rv.sleep || '';
    return 'other';
  }
  // 장비 목록 설명에 적힌 자립 정보. 반자립은 둘 중 하나로 못 정해 모름으로 둔다
  function standFromList(id) {
    // 11-09 장비 목록 정리로 합쳐진 옛 번호(aliases)로도 찾는다
    const g = id && (window.GEARS_MASTER || []).find(function (x) { return x && (String(x.id) === String(id) || (Array.isArray(x.aliases) && x.aliases.indexOf(String(id)) !== -1)); });
    if (!g) return '';
    const t = String(g.item_name || '') + ' ' + String(g.specs_detail || '');
    if (/비자립|non-?free-?standing|트레킹 ?폴|trekking ?pole/i.test(t)) return 'non';
    if (/반자립|세미 ?자립|semi/i.test(t)) return '';
    if (/자립|free-?standing/i.test(t)) return 'free';
    return '';
  }
  function newRv() { return { rating: 0, period: '', uses: '', pros: [], cons: [], etcOpen: {}, etc: { pros: '', cons: '' }, stand: '', known: '', sleep: '' }; }
  // 장비가 바뀌면 자립을 목록 → gear_facts 순서로 찾고, 침낭·매트는 이름으로 가른다
  function rvSyncGear(st) {
    const rv = st.rv, g = st.gear;
    rv.known = '';
    if (st.gcat === 'sleep' && g && !rv.sleep) rv.sleep = isMatName(g.name) ? 'mat' : 'bag';
    if (!g || !g.id || st.gcat !== 'shelter') return;
    rv.known = standFromList(g.id);
    if (rv.known) return;
    const c = sb();
    if (!c) return;
    const id = g.id;
    q(c.from('gear_facts').select('gear_id,stand').eq('gear_id', id)).then(function (rows) {
      const r = Array.isArray(rows) && rows[0];
      if (r && SH === st && st.gear && st.gear.id === id) { rv.known = r.stand; paintReview(); }
    }).catch(function (err) { console.warn('[lounge.js:rvSyncGear]', err); });
  }
  const STAR_PATH = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z';
  const starsMini = function (n) {
    let h = '';
    for (let i = 1; i <= 5; i++) h += '<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path fill="' + (i <= n ? 'currentColor' : '#34343b') + '" d="' + STAR_PATH + '"/></svg>';
    return '<span class="stars" role="img" aria-label="별점 ' + n + '점">' + h + '</span>';
  };
  function rvTagLine(st, kind, side) {
    const rv = st.rv, cls = side === 'pros' ? 'pro' : 'con';
    const btns = rvTags(kind, side).map(function (t) {
      const on = rv[side].indexOf(t) >= 0;
      return '<button type="button" aria-pressed="' + on + '" class="' + cls + (on ? ' on' : '') + '" data-a="rv-tag" data-g="' + side + '" data-v="' + esc(t) + '">' + esc(t) + '</button>';
    }).join('');
    const open = !!rv.etcOpen[side];
    return '<div class="lm-rvtags">' + btns + '<button type="button" class="etc" data-a="rv-etc" data-g="' + side + '" aria-expanded="' + open + '">+ 기타 직접 적기</button></div>'
      + (open ? '<input class="lm-in" data-rv-etc="' + side + '" maxlength="30" value="' + esc(rv.etc[side]) + '" placeholder="짧게 적어 주세요 (30자)">' : '');
  }
  function reviewTopHtml(st) {
    const rv = st.rv, kind = rvKind(st);
    let h = '';
    if (st.gcat === 'sleep') h += '<span class="lm-lbl">침낭 · 매트 <b aria-hidden="true">*</b></span>' + chipRadio(RV_SLEEPS, rv.sleep, 'rv-sleep', '침낭 매트');
    h += '<span class="lm-lbl">종합 별점 <b aria-hidden="true">*</b></span><div class="lm-rvstars" role="radiogroup" aria-label="종합 별점">';
    for (let i = 1; i <= 5; i++) h += '<button type="button" role="radio" aria-checked="' + (rv.rating === i) + '" aria-label="' + i + '점" class="' + (i <= rv.rating ? 'on' : '') + '" data-a="rv-rate" data-v="' + i + '"><svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="' + STAR_PATH + '"/></svg></button>';
    h += (rv.rating ? '<em>' + rv.rating + '점</em>' : '') + '</div>';
    if (kind === 'tent' && st.gear && !rv.known) {
      h += '<span class="lm-lbl">자립 · 비자립 <b aria-hidden="true">*</b></span>' + chipRadio(RV_STANDS, rv.stand, 'rv-stand', '자립 비자립')
        + (st.gear.id ? '<p class="lm-hint">이 텐트는 아직 정보가 없어요. 한 번 골라 주시면 다음 분부터 자동으로 붙어요.</p>' : '');
    }
    h += '<span class="lm-lbl">사용 기간 <b aria-hidden="true">*</b></span>' + chipRadio(RV_PERIODS, rv.period, 'rv-period', '사용 기간');
    h += '<span class="lm-lbl">사용 횟수 <b aria-hidden="true">*</b></span>' + chipRadio(RV_USES, rv.uses, 'rv-uses', '사용 횟수');
    if (!kind) return h + '<p class="lm-hint">침낭인지 매트인지 고르면 꼬리표가 나와요.</p>';
    h += '<span class="lm-lbl">좋았던 점 <span style="font-weight:600;color:var(--sub)">눌러서 고르기</span></span>' + rvTagLine(st, kind, 'pros');
    h += '<span class="lm-lbl">아쉬웠던 점</span>' + rvTagLine(st, kind, 'cons');
    return h;
  }
  function rvKeepEtc(st) {
    if (!sheet) return;
    sheet.querySelectorAll('[data-rv-etc]').forEach(function (el) { st.rv.etc[el.dataset.rvEtc] = String(el.value || '').trim(); });
  }
  // 올리기 단추: 꼭 채울 칸이 차야 켜진다. 꺼져 보여도 누르면 무엇이 빠졌는지 알려 준다
  function paintGo() {
    if (!sheet || SH.kind !== 'post') return;
    const f = sheet.querySelector('form[data-form="post"]'), go = f && f.querySelector('[data-go]');
    if (!go) return;
    let ok = !!String((f.elements.title && f.elements.title.value) || '').trim();
    if (ok && SH.cat === 'gear' && SH.gkind === 'review' && (!SH.id || SH.editRv)) {
      const typed = String((f.querySelector('[data-gear-q]') || {}).value || '').trim();
      ok = !!(SH.gear || typed) && !!SH.rv.rating && !!SH.rv.period && !!SH.rv.uses;
    }
    go.classList.toggle('off', !ok);
  }
  // 제목이 비었거나 저절로 채운 그대로면 '장비 이름 사용 후기'로 채운다(대표님 11-09)
  function rvAutoTitle(st) {
    if (!sheet || st.id) return;
    const ti = sheet.querySelector('#lmPostTitle');
    if (!ti || (ti.value.trim() && ti.value.trim() !== st.autoTitle)) return;
    if (!st.gear) return;
    st.autoTitle = gearShort(st.gear.name) + ' 사용 후기';
    ti.value = st.autoTitle;
  }
  // 후기일 때만 위 칸(별점·기간·꼬리표)을 다시 그리고, 내용 칸을 안내 칸 셋으로 바꾼다
  function paintReview() {
    if (!sheet || SH.kind !== 'post' || (SH.id && !SH.editRv)) return;
    const st = SH, on = st.cat === 'gear' && st.gkind === 'review';
    const top = sheet.querySelector('[data-rv-top]'), texts = sheet.querySelector('[data-rv-texts]'), body = sheet.querySelector('[data-body-field]');
    if (!top) return;
    rvKeepEtc(st);
    top.hidden = !on;
    top.innerHTML = on ? reviewTopHtml(st) : '';
    if (texts) texts.hidden = !on;
    if (body) body.hidden = on;
    const ql = sheet.querySelector('[data-gear-q-lbl]');
    if (ql) ql.innerHTML = on ? '어떤 장비인가요 <b aria-hidden="true">*</b>' : '특정 장비 (선택)';
    const tip = sheet.querySelector('[data-gear-tip]');
    if (tip && !st.gear) tip.textContent = on ? '후기는 장비를 골라야 올라가요. 목록에 없으면 이름을 적고 \'직접 추가\'를 눌러요.' : '특정 장비 이야기면 골라 주세요. 중고 시세 단추가 같이 붙어요.';
    const mine = sheet.querySelector('[data-rv-mine]');
    const ph = sheet.querySelector('[data-rv-photo-hint]');
    if (ph) ph.hidden = !(on && (st.photos || []).length); // 사진을 고른 뒤에만
    if (sheet.querySelector('[data-thumbs]')) refreshThumbs();
    if (mine) {
      mine.hidden = !(on && st.gear);
      mine.textContent = st.gear && st.gear.id ? '올리면 이 장비가 내 장비에 들어가요.' : '목록에 없는 장비라 내 장비에는 안 들어가요. 낭만플랜 장비관리에서 직접 등록할 수 있어요.';
    }
    if (on) rvAutoTitle(st);
    paintGo();
  }
  function rvTextsHtml(p) {
    const val = p ? rvSplitBody(p.body) : {};
    return '<div data-rv-texts hidden>' + RV_TEXTS.map(function (d) {
      return '<label class="lm-lbl" for="' + d[0] + '">' + esc(d[1]) + ' <span style="font-weight:600;color:var(--sub)">선택</span></label><textarea class="lm-ta" id="' + d[0] + '" name="' + d[0] + '" maxlength="900" placeholder="' + esc(d[2]) + '" style="min-height:72px">' + esc(val[d[0]] || '') + '</textarea>';
    }).join('') + '</div>';
  }
  // 저장할 정리 칸과 글 내용. 모자라면 { err }
  function rvCollect(st, f) {
    const rv = st.rv, kind = rvKind(st);
    rvKeepEtc(st);
    if (!st.gear) return { err: '어떤 장비 후기인지 골라 주세요' };
    if (st.gcat === 'sleep' && !kind) return { err: '침낭인지 매트인지 골라 주세요' };
    if (!rv.rating) return { err: '종합 별점을 골라 주세요' };
    if (kind === 'tent' && st.gear && !rv.known && !rv.stand) return { err: '자립인지 비자립인지 골라 주세요' };
    if (!rv.period) return { err: '사용 기간을 골라 주세요' };
    if (!rv.uses) return { err: '사용 횟수를 골라 주세요' };
    const side = function (k) {
      const list = rv[k].slice();
      if (rv.etcOpen[k] && rv.etc[k]) list.push(rv.etc[k].slice(0, 30));
      return list.filter(function (t, i) { return t && list.indexOf(t) === i; }).slice(0, RV_MAX_TAGS);
    };
    const review = { kind: kind, rating: rv.rating, period: rv.period, uses: rv.uses, pros: side('pros'), cons: side('cons') };
    if (rv.photo && st.photos.some(function (ph) { return ph.url === rv.photo; }) && /^https:\/\//.test(rv.photo)) review.photo = rv.photo;
    const stand = kind === 'tent' ? (rv.known || rv.stand) : '';
    if (stand) review.stand = stand;
    const body = RV_TEXTS.map(function (d) {
      const v = String((f.elements[d[0]] && f.elements[d[0]].value) || '').trim();
      return v ? d[1] + '\n' + v : '';
    }).filter(Boolean).join('\n\n');
    return { review: review, body: body.slice(0, 3000) };
  }
  // 글 목록의 후기 한 줄: 별점 · 기간 · 횟수 · 자립, 그 아래 꼬리표
  function rvSumHtml(r) {
    if (!r || typeof r !== 'object') return '';
    const n = Math.max(0, Math.min(5, Number(r.rating) || 0));
    const meta = [rvLabel(RV_PERIODS, r.period), rvLabel(RV_USES, r.uses), rvLabel(RV_STANDS, r.stand)].filter(Boolean).join(' · ');
    const tag = function (list, cls) { return (Array.isArray(list) ? list : []).map(function (t) { return '<span class="' + cls + '">' + esc(t) + '</span>'; }).join(''); };
    const tags = tag(r.pros, 'pro') + tag(r.cons, 'con');
    return '<div class="lm-rvsum"><div class="top">' + starsMini(n) + '<span>' + esc(meta) + '</span></div>' + (tags ? '<div class="tags">' + tags + '</div>' : '') + '</div>';
  }
  // 후기를 올리면 목록 장비를 낭만플랜 '내 장비'에 넣는다(장비 이름이 열쇠)
  function addToMyGear(name) {
    try {
      let set = window.favoriteGearSet;
      if (!set) {
        let saved = [];
        try { saved = JSON.parse(localStorage.getItem('okbm_favorite_gears') || '[]') || []; } catch (e) { saved = []; }
        set = window.favoriteGearSet = new Set(Array.isArray(saved) ? saved : []);
      }
      if (set.has(name)) return;
      set.add(name);
      if (window.RomanticVault && typeof window.RomanticVault.write === 'function') window.RomanticVault.write('okbm_favorite_gears', Array.from(set), true);
      else localStorage.setItem('okbm_favorite_gears', JSON.stringify(Array.from(set)));
    } catch (e) { console.warn('[lounge.js:addToMyGear]', e); }
  }
  const isRvPost = function (p) { return !!(p && p.category === 'gear' && p.gear_kind === 'review'); };
  // 고치기: 저장된 정리 칸을 글쓰기 상태로 되돌린다. 목록에 없는 꼬리표는 '기타 직접 적기'로
  function rvFromPost(r) {
    const rv = newRv();
    if (!r || typeof r !== 'object') return rv;
    rv.rating = Number(r.rating) || 0;
    rv.period = r.period || '';
    rv.uses = r.uses || '';
    rv.stand = r.stand || '';
    rv.sleep = r.kind === 'mat' || r.kind === 'bag' ? r.kind : '';
    rv.photo = r.photo || '';
    ['pros', 'cons'].forEach(function (side) {
      const known = rvTags(r.kind, side);
      (Array.isArray(r[side]) ? r[side] : []).forEach(function (t) {
        if (known.indexOf(t) >= 0) rv[side].push(t);
        else if (!rv.etc[side]) { rv.etc[side] = t; rv.etcOpen[side] = true; }
      });
    });
    return rv;
  }
  // 글 내용을 안내 칸 셋으로 나눈다(제목 줄로 가른다). 제목 없는 글은 마지막 칸(하고 싶은 말)으로
  function rvSplitBody(body) {
    const out = {};
    const titles = RV_TEXTS.map(function (d) { return d[1]; });
    String(body || '').split(/\n{2,}/).forEach(function (blk) {
      const nl = blk.indexOf('\n'), head = nl > 0 ? blk.slice(0, nl).trim() : '';
      const i = titles.indexOf(head);
      const key = i >= 0 ? RV_TEXTS[i][0] : 'rv_etc';
      const txt = (i >= 0 ? blk.slice(nl + 1) : blk).trim();
      if (txt) out[key] = out[key] ? out[key] + '\n\n' + txt : txt;
    });
    return out;
  }
  function gearFieldsHtml(p, cat, st) {
    if (p && !isRvPost(p)) return p.category === 'gear' ? '<p class="lm-hint">' + esc(catLabel(p) + (p.gear_name ? ' · ' + gearShort(p.gear_name) : '')) + '. 종류·장비와 질문·후기는 올린 뒤에 바꿀 수 없어요.</p>' : '';
    return `<div data-gear-fields ${cat === 'gear' ? '' : 'hidden'}>
        <span class="lm-lbl">종류 <b aria-hidden="true">*</b></span>
        <div class="lm-chipline" role="radiogroup" aria-label="장비 종류" data-gcat-chips>${gearCatChips(st)}</div>
        <label class="lm-lbl" for="lmGearQ" data-gear-q-lbl>${st.gkind === 'review' ? '어떤 장비인가요 <b aria-hidden="true">*</b>' : '특정 장비 (선택)'}</label>
        <div data-gear-pick>${gearPickHtml(st)}</div>
        <input class="lm-in" id="lmGearQ" data-gear-q placeholder="장비 이름으로 찾기 (예: 호넷)"${st.gear ? ' hidden' : ''}>
        <p class="lm-hint" data-gear-tip${st.gear ? ' hidden' : ''}>특정 장비 이야기면 골라 주세요. 중고 시세 단추가 같이 붙어요.</p>
        <div class="lm-sugg" data-gear-sugg hidden></div>
        <div data-rv-top hidden></div>
      </div>`;
  }
  function paintGearPick() {
    if (!sheet || SH.kind !== 'post') return;
    const box = sheet.querySelector('[data-gear-pick]');
    if (box) box.innerHTML = gearPickHtml(SH);
    const chips = sheet.querySelector('[data-gcat-chips]');
    if (chips) chips.innerHTML = gearCatChips(SH);
    const tip = sheet.querySelector('[data-gear-tip]');
    if (tip) tip.hidden = !!SH.gear;
    const qi = sheet.querySelector('[data-gear-q]');
    if (qi) {
      qi.hidden = !!SH.gear;
      if (!SH.gear) { qi.value = ''; qi.focus({ preventScroll: true }); }
    }
    rvSyncGear(SH);
    paintReview();
    tick();
  }
  function pickGear(g) {
    SH.gear = g;
    if (SH.rv) SH.rv.sleep = '';
    if (g.id) SH.gcat = g.cat; // 목록 장비면 종류를 따라 채운다
    const sg = sheet && sheet.querySelector('[data-gear-sugg]');
    if (sg) { sg.hidden = true; sg.innerHTML = ''; }
    paintGearPick();
  }
  // 게시판 글쓰기는 게시판 말머리만, 장비 글쓰기는 장비만(대표님 11-09). 장비 창은 들어온 곳에서 질문/후기가 정해진다
  // 글쓰기 고르기 (대표님 11-17 시안 2): 빈 양식 대신 무엇을 올릴지 먼저.
  // 점수 표시는 노골적이라 뺐고, 설명은 뜻이 끊기는 자리에서 줄을 바꾼다(대표님 11-17)
  const PICKS = [
    ['ask', 'ask', '질문하기', ['초보 질문도 환영해요', '답이 달리면 알려 드려요']],
    ['story', 'hill', '백패킹 이야기', ['백패킹에 관한', '소소한 이야기']],
    ['gear', 'pack', '장비 후기', ['내가 써 본 장비,', '다음 사람을 위한 후기']],
    ['poll', 'bars', '투표 만들기', ['평소에 궁금했던 걸', '투표해 보세요']],
    ['suggestion', 'lock', '건의', ['나와 운영팀만 봐요']]
  ];
  function openPostPick() {
    if (needLogin('로그인하면 글을 쓸 수 있어요')) return;
    openSheet('<h3 id="loungeSheetTitle">무엇을 올릴까요?</h3><p class="lm-ssub">고르면 거기에 맞는 칸만 나와요</p><div class="lm-pkgrid">' + PICKS.map(function (x, i) {
      return '<button type="button" class="lm-pk k-' + x[0] + (i ? '' : ' big') + '" data-a="pick-post" data-v="' + x[0] + '"><i>' + ico(P[x[1]], i ? 21 : 24) + '</i><span><b>' + esc(x[2]) + '</b><small>' + x[3].map(esc).join('<br>') + '</small></span></button>';
    }).join('') + '</div>', { kind: 'post-pick' });
  }
  // 질문하기 (대표님 11-17 시안 3)
  function postFormHtml(p, cat) {
    const poll = cat === 'poll', gear = cat === 'gear';
    if (!p && SH.ask) {
      return `<h3 id="loungeSheetTitle">질문하기</h3><p class="lm-ssub">선배 낭만루터가 답해 드려요<br>답이 달리면 알림으로 알려 드려요</p>
      <form data-form="post" class="lm-pform" novalidate autocomplete="off">
        <label class="lm-lbl" for="lmPostTitle">궁금한 것 한 줄 <b aria-hidden="true">*</b></label>${inp('lmPostTitle', 'title', '', 'maxlength="72" required data-autofocus placeholder="예) 처음 백패킹 가는데 꼭 챙겨야 할 게 뭘까요?"')}
        <div data-body-field>${field('lmPostBody', '조금 더 알려 주면 답이 빨라져요 (선택)', '<textarea class="lm-ta" id="lmPostBody" name="body" maxlength="3000" placeholder="언제, 어디로, 지금 가진 장비는 뭔지" style="min-height:96px"></textarea>')}</div>
        <span class="lm-lbl">사진 (선택)</span>${photoRowHtml()}
        <div class="lm-go"><button type="submit" class="lm-btn main lm-askgo off" data-go>질문 올리기</button>
        <p class="lm-hint">사진·내용 없이 한 줄만 올려도 돼요</p></div>
      </form>`;
    }
    const rv = gear && (p ? isRvPost(p) : SH.gkind === 'review');
    // 고르기 창에서 칸을 골라 들어오면 그 칸에 맞는 머리·안내·예시·단추 (대표님 11-17: 눌러 들어가도 예전과 똑같다). 고치기는 그대로
    const M = !p ? FORM_MODES[SH.mode] : null;
    const ttl = M ? M.h : gear ? '장비 ' + (rv ? '후기' : '질문') + (p ? ' 고치기' : (rv ? ' 쓰기' : '하기')) : (p ? '글 고치기' : '새 글');
    // 사진은 내용을 다 쓴 뒤 맨 아래에서 (대표님 11-17: 처음부터 사진을 올리라고 하지 말 것)
    const phHtml = '<span class="lm-lbl">사진 (선택)</span>' + photoRowHtml() + '<p class="lm-hint" data-rv-photo-hint hidden>사진 아래 \'장비 사진\'을 누르면 그 사진이 글 위 장비 카드와 장비 정보에 쓰여요.</p>';
    return `<h3 id="loungeSheetTitle">${ttl}</h3>${M ? '<p class="lm-ssub">' + M.sub.map(esc).join('<br>') + '</p>' : ''}
      <form data-form="post" class="lm-pform" novalidate autocomplete="off">
        ${gear || M ? '' : `<div class="lm-chipline" role="radiogroup" aria-label="분류">${POST_CATS.map(function (c) {
          const on = c[0] === cat;
          return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="pcat" data-v="' + c[0] + '"' + (p ? ' disabled' : '') + '>' + (c[0] === 'suggestion' ? ico(P.lock, 13) + ' ' : '') + esc(c[1]) + '</button>';
        }).join('')}</div>`}
        <p class="lm-hint" data-private-note ${cat === 'suggestion' && !M ? '' : 'hidden'}>건의는 나와 운영팀만 볼 수 있어요. 답변이 달리면 알림으로 알려 드려요.</p>
        ${p && !gear ? '<p class="lm-hint">분류는 올린 뒤에 바꿀 수 없어요.</p>' : ''}
        ${gearFieldsHtml(p, cat, SH)}
        <label class="lm-lbl" for="lmPostTitle"><span data-title-lbl>${M && M.tl ? M.tl : poll ? '질문' : '제목'}</span> <b aria-hidden="true">*</b></label>${inp('lmPostTitle', 'title', p && p.title, 'maxlength="80" required data-autofocus placeholder="' + (M && M.tp ? M.tp : poll ? '무엇을 물어볼까요?' : '제목') + '"')}
        ${!p || isRvPost(p) ? rvTextsHtml(p) : ''}
        ${pollFieldsHtml(p, cat)}
        <div data-body-field>${field('lmPostBody', M && M.bl ? M.bl : poll ? '설명 (선택)' : '내용', '<textarea class="lm-ta" id="lmPostBody" name="body" maxlength="3000" placeholder="' + (M && M.bp ? M.bp : poll ? '덧붙일 말이 있으면 적어요' : '어떤 이야기를 나눌까요?') + '" style="min-height:' + (poll ? 72 : 140) + 'px">' + esc(p && p.body) + '</textarea>')}</div>
        ${phHtml}
        ${p ? '' : '<p class="lm-hint" data-rv-mine hidden style="margin-top:16px">올리면 이 장비가 내 장비에 들어가요.</p>'}
        <div class="lm-go"><button type="submit" class="lm-btn main${p ? '' : ' off'}" data-go>${p ? '저장' : M ? M.btn : '올리기'}</button></div>
      </form>`;
  }
  // 고르기 칸별 양식 문구 (대표님 11-17). 장비 후기는 칸이 이미 따로 있어 머리·안내·단추만
  const FORM_MODES = {
    story: { h: '백패킹 이야기', sub: ['백패킹에 관한', '소소한 이야기'], tl: '제목', tp: '예) 첫 백패킹 가기 전날, 설레서 잠이 안 와요', bl: '이야기', bp: '백패킹 하며 겪은 일, 요즘 드는 생각을 편하게 적어요', btn: '이야기 올리기' },
    poll: { h: '투표 만들기', sub: ['평소에 궁금했던 걸', '투표해 보세요'], tl: '질문', tp: '예) 백패킹 갈 때 의자 챙기세요?', bl: '설명 (선택)', bp: '덧붙일 말이 있으면 적어요', btn: '투표 올리기' },
    suggestion: { h: '건의', sub: ['나와 운영팀만 볼 수 있어요', '답변이 달리면 알림으로 알려 드려요'], tl: '제목', tp: '예) 지도에서 화장실 위치도 보고 싶어요', bl: '내용', bp: '어떤 화면에서, 무엇이 불편했는지 적어 주세요', btn: '건의 보내기' },
    gear: { h: '장비 후기', sub: ['나의 장비 사용 후기를', '알려 주세요'], btn: '후기 올리기' }
  };
  function openPostForm(p, cat0, pre) {
    if (needLogin('로그인하면 글을 쓸 수 있어요')) return;
    if (p && !isMine(p.user_id)) return;
    const cat = p ? p.category : (cat0 || (S.cat !== 'all' ? S.cat : 'backpacking'));
    const st = { kind: 'post', id: p ? p.id : null, cat: cat, pollDays: 7, pollKind: 'choice', pollSource: 'spot', photos: postPhotos(p || {}).map(function (u) { return { url: u }; }),
      gkind: (pre && pre.kind) || S.gkind, gear: (pre && pre.gear) || null,
      gcat: (pre && pre.gear && pre.gear.cat) || (pre && pre.cat) || (S.gcat !== 'all' ? S.gcat : null), rv: newRv(), autoTitle: '',
      ask: !p && !!(pre && pre.ask), mode: !p && pre && pre.mode ? pre.mode : '' };
    if (isRvPost(p)) {
      st.editRv = true;
      st.gkind = 'review';
      st.gcat = p.gear_cat;
      st.gear = p.gear_name ? { id: p.gear_id || '', name: p.gear_name, cat: p.gear_cat } : null;
      st.rv = rvFromPost(p.gear_review);
    }
    const prev = SH;
    SH = st; // thumbsHtml이 SH를 읽는다
    const html = postFormHtml(p, cat);
    SH = prev;
    openSheet(html, st);
    if (!p || st.editRv) { rvSyncGear(st); paintReview(); }
  }
  const PHOTO_MAX = { post: 5, news: 12 };   // 소식·매거진 12장(SUPABASE_I43, 대표님 12-01)
  function refreshThumbs() {
    if (!sheet || !PHOTO_MAX[SH.kind]) return;
    sheet.querySelector('[data-thumbs]').innerHTML = thumbsHtml();
    sheet.querySelector('[data-pcount]').textContent = String(SH.photos.length);
    const hint = sheet.querySelector('[data-rv-photo-hint]');
    if (hint) hint.hidden = !(SH.kind === 'post' && SH.cat === 'gear' && SH.gkind === 'review' && SH.photos.length);
  }
  async function onPostFiles(input) {
    const files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    if (!files.length || !sheet || !PHOTO_MAX[SH.kind]) return;
    const st = SH;
    const max = PHOTO_MAX[st.kind];
    const room = max - st.photos.length;
    if (room <= 0) { toast('사진은 ' + max + '장까지 올릴 수 있어요', true); return; }
    if (files.length > room) toast('사진은 ' + max + '장까지라서 ' + room + '장만 올려요');
    const jobs = files.slice(0, room).map(function (f) {
      const ph = { uploading: true };
      st.photos.push(ph);
      return uploadPhoto(f, 1600).then(function (url) { ph.url = url; ph.uploading = false; }, function (e) {
        console.warn('[lounge.js:onPostFiles]', e);
        st.photos.splice(st.photos.indexOf(ph), 1);
        if (SH === st) toast(photoErr(e), true);
      });
    });
    refreshThumbs();
    jobs.forEach(function (j) { j.then(function () { if (SH === st) refreshThumbs(); }); });
  }
  async function savePost(f) {
    const st = SH;
    const c = sb(), me = myId();
    const val = function (n) { return String((f.elements[n] && f.elements[n].value) || '').trim(); };
    if (!c || !me) { needLogin(); return; }
    let title = val('title');
    let body = val('body');
    let review = null;
    // 검색 칸에 적기만 하고 목록에서 안 누른 이름도 장비로 받는다(대표님 11-08: 적었는데 장비가 빠졌다)
    if ((!st.id || st.editRv) && st.cat === 'gear' && !st.gear) {
      const typed = String((f.querySelector('[data-gear-q]') || {}).value || '').trim();
      if (typed) {
        const g = gearByTypedName(typed);
        st.gear = g ? { id: String(g.id), name: String(g.item_name).slice(0, 120), cat: GEAR_CAT[g.category_id] ? String(g.category_id) : 'other', weight_g: Number(g.weight_g) || 0 }
          : { id: '', name: typed.slice(0, 120), cat: st.gcat || 'other', weight_g: 0 };
        if (g) st.gcat = st.gear.cat;
        paintGearPick(); // 자립 칸·저절로 채운 제목이 장비에 맞게 다시 그려진다
        title = val('title');
      }
    }
    if ((!st.id || st.editRv) && st.cat === 'gear' && st.gkind === 'review') {
      if (!GEAR_CAT[st.gcat]) { toast('장비 종류를 골라 주세요', true); return; }
      const got = rvCollect(st, f);
      if (got.err) { toast(got.err, true); return; }
      review = got.review;
      body = got.body;
    }
    if (!title) { toast(st.ask ? '궁금한 것을 한 줄 적어 주세요' : '제목을 적어 주세요', true); f.elements.title.focus(); return; }
    if (st.photos.some(function (ph) { return ph.uploading; })) { toast('사진을 올리는 중이에요. 잠시 뒤 다시 눌러 주세요', true); return; }
    const photos = st.photos.map(function (ph) { return ph.url; }).filter(function (u) { return okbmSafeImageUrl(u); }).slice(0, 5);
    const row0 = { user_id: me, category: st.cat, title: title, body: body, photos: photos };
    if (!st.id && st.cat === 'gear') {
      if (!GEAR_CAT[st.gcat]) { toast('장비 종류를 골라 주세요', true); return; }
      row0.gear_kind = st.gkind === 'review' ? 'review' : 'question';
      row0.gear_cat = st.gcat;
      if (st.gear) {
        row0.gear_id = st.gear.id || null;
        row0.gear_name = String(st.gear.name).slice(0, 120);
      }
      if (review) row0.gear_review = review;
    }
    if (!st.id && st.cat === 'poll' && st.pollKind === 'top3') {
      row0.poll_kind = 'top3';
      row0.poll_source = POLL_SRCS.some(function (x) { return x[0] === st.pollSource; }) ? st.pollSource : 'spot';
      row0.poll_ends_at = st.pollDays ? new Date(Date.now() + st.pollDays * 86400000).toISOString() : null;
    } else if (!st.id && st.cat === 'poll') {
      const opts = Array.prototype.map.call(f.querySelectorAll('[name="opt"]'), function (el) { return String(el.value || '').trim(); }).filter(Boolean);
      if (opts.length < 2) { toast('보기를 2개 이상 적어 주세요', true); return; }
      if (new Set(opts).size !== opts.length) { toast('같은 보기가 있어요', true); return; }
      row0.poll_options = opts;
      row0.poll_ends_at = st.pollDays ? new Date(Date.now() + st.pollDays * 86400000).toISOString() : null;
    }
    const btn = f.querySelector('[type="submit"]');
    btn.disabled = true;
    try {
      const rows = await q(st.id
        ? c.from('lounge_posts').update(Object.assign({ title: title, body: body, photos: photos }, st.editRv && review ? {
          gear_cat: st.gcat, gear_id: st.gear.id || null, gear_name: String(st.gear.name).slice(0, 120), gear_review: review } : {})).eq('id', st.id).select(POST_COLS)
        : c.from('lounge_posts').insert([row0]).select(POST_COLS));
      const row = Array.isArray(rows) && rows[0];
      if (!row) throw new Error('no_rows');
      if (st.id) {
        forEachPost(row.id, function (p) { Object.assign(p, row); });
      } else {
        const keys = ['all', row.category];
        if (row.category === 'gear') keys.push('gear|' + row.gear_kind + '|all', 'gear|' + row.gear_kind + '|' + row.gear_cat);
        if (row.gear_name) keys.push(gearOfKey(row));
        keys.forEach(function (k) { if (postsBy[k]) postsBy[k].rows.unshift(Object.assign({}, row)); });
        if (!postsBy.all) postsBy.all = { rows: [row], done: true, loading: false };
        D.comments[row.id] = [];
        D.likeChecked.add(row.id);
        if (row.category === 'poll' && row.poll_kind === 'top3') D.top3[row.id] = { post_id: row.id, total: 0, mine: null, leader: null, top: [], closed: false };
        else if (row.category === 'poll') D.poll[row.id] = { post_id: row.id, total: 0, counts: null, mine: null, closed: false };
        if (window.okbmPoints) window.okbmPoints.check(row.gear_review ? 'gear_review' : 'post'); // 낭만 포인트 알림 (H32, I7)
      }
      if (row.gear_review && row.gear_id && row.gear_name) addToMyGear(row.gear_name);
      if (row.category === 'gear') { gbReset(); Object.keys(postsBy).forEach(function (k) { if (k.indexOf('gear|') === 0 || k.indexOf('gearof|') === 0) delete postsBy[k]; }); }
      closeSheet();
      toast(st.id ? '글을 고쳤어요' : (row.category === 'suggestion' ? '건의를 보냈어요. 답변이 달리면 알려 드릴게요' : row.category === 'poll' ? '설문을 올렸어요' : '글을 올렸어요'));
      if (!st.id && S.cat !== 'all' && S.cat !== row.category) S.cat = 'all';
      // 새 글은 좋아요가 0이라 추천순에선 아래에 묻힌다. 이번엔 최신순으로 보여 준다(기억한 정렬은 그대로)
      if (!st.id && row.category !== 'gear') S.bsort = 'new';
      if (!st.id && S.cat === 'gear') { // 올린 글이 보이는 칸으로
        S.gkind = row.gear_kind;
        if (S.gcat !== row.gear_cat) S.gcat = 'all';
      }
      renderBoard();
      if (!postsBy[listKey()]) loadPosts(listKey()).then(renderBoardList).catch(function (err) { console.warn('[lounge.js:savePost]', err); });
      Object.keys(postsBy).forEach(function (k) { if (k.indexOf('hot|') === 0 && k !== listKey()) delete postsBy[k]; });
      if (row.category === 'gear') {
        S.gt.kind = row.gear_kind === 'question' ? 'question' : 'review';
        rerenderPane(TAB_GEAR);
        if (win) winTo(TAB_GEAR);
      } else if (win && !st.id) {
        winTo(2);
        const posted = paneByTab(2);
        if (posted) posted.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      }
    } catch (e) {
      console.warn('[lounge.js:savePost]', e);
      toast(writeErr(e), true);
      if (btn.isConnected) btn.disabled = false;
    }
  }

  // ----- 장비 모아 보기 (I2) -----
  // 시세는 서버에 두지 않는다. 검색어를 장비 이름으로 채운 번개장터·당근·초캠장터 검색으로 이어 준다(초캠장터는 카페 회원만 보임)
  const MARKETS = [
    ['bunjang', '번개장터', '전국 중고 매물', '번', '#e8322d', 'https://m.bunjang.co.kr/search/products?q='],
    ['daangn', '당근', '동네 직거래 매물', '당', '#ff6f0f', 'https://www.daangn.com/kr/buy-sell/?search='],
    ['chocam', '초캠장터', '네이버 카페 회원만 볼 수 있어요', 'N', '#03c75a', 'https://m.cafe.naver.com/ca-fe/web/cafes/20486145/search?mi=0&ta=SUBJECT&pc=ALL&od=NEW&q=']
  ];
  const marketUrl = function (m, term) { return m[5] + encodeURIComponent(term); };
  function gearSheetHtml(st) {
    const p = st.post, term = gearTerm(p.gear_name);
    return `<h3 id="loungeSheetTitle">${esc(gearShort(p.gear_name))}</h3>
      <p class="lm-gmeta" data-gear-meta>${esc([gearParen(p.gear_name), gearKindLabel(p) || '장비'].filter(Boolean).join(' · '))}</p>
      <div data-gear-photo></div>
      <div class="lm-ginfo" data-gear-info></div>
      <div data-gear-photos></div>
      <div data-gear-stats></div>
      <div data-gear-sum></div>
      <label class="lm-lbl" for="lmGearTerm" style="margin-top:20px">중고 시세 보러 가기 · 검색어</label>
      ${inp('lmGearTerm', 'term', term, 'data-gear-term maxlength="60" enterkeyhint="done"')}
      <div class="lm-mkt">${MARKETS.map(function (m) {
        return `<a class="lm-out" data-mk="${m[0]}" href="${escapeHtml(okbmSafeExternalUrl(marketUrl(m, term)))}" target="_blank" rel="noopener noreferrer"><i style="background:${m[4]}">${m[3]}</i><span><b>${m[1]}</b><small>${m[2]}</small></span>${ico(P.ext, 16)}</a>`;
      }).join('')}</div>
      <p class="lm-hint">가격은 각 사이트에서 직접 확인해요. 낭만루트는 거래에 끼지 않아요.</p>
      <span class="lm-lbl" style="margin-top:22px">이 장비 이야기</span>
      ${segHtml('gsk', st.gk, '질문·후기', {})}
      <div data-gear-list><div class="lm-empty">불러오는 중…</div></div>
      <button type="button" class="lmh-cta" data-a="gear-write">${ico(P.plus, 18)}<span data-gw-lbl>${st.gk === 'review' ? '이 장비 후기 쓰기' : '이 장비 질문하기'}</span></button>`;
  }
  function paintMarketLinks(v) {
    if (!sheet || SH.kind !== 'gear') return;
    const term = String(v || '').trim() || gearTerm(SH.post.gear_name);
    sheet.querySelectorAll('[data-mk]').forEach(function (a) {
      const m = MARKETS.find(function (x) { return x[0] === a.dataset.mk; });
      if (m) a.href = marketUrl(m, term);
    });
  }
  // 이 장비 후기 모아 보기: 종합 별점 평균과 많이 고른 꼬리표 (I7)
  function gearSumHtml(rows) {
    const rs = rows.map(function (p) { return p.gear_review; }).filter(function (r) { return r && Number(r.rating) >= 1; });
    if (!rs.length) return '';
    const avg = rs.reduce(function (a, r) { return a + Number(r.rating); }, 0) / rs.length;
    const count = function (side) {
      const m = new Map();
      rs.forEach(function (r) { (Array.isArray(r[side]) ? r[side] : []).forEach(function (t) { m.set(t, (m.get(t) || 0) + 1); }); });
      return Array.from(m.entries()).sort(function (a, b) { return b[1] - a[1]; });
    };
    const top = count('pros').slice(0, 5).map(function (x) { return x.concat('#34d399'); })
      .concat(count('cons').slice(0, 3).map(function (x) { return x.concat('#f87171'); }));
    const bars = top.map(function (x) {
      return '<div class="lm-gcnt"><span style="color:' + x[2] + '">' + esc(x[0]) + '</span><i><i style="width:' + Math.round(x[1] / rs.length * 100) + '%;background:' + x[2] + '"></i></i><b>' + x[1] + '명</b></div>';
    }).join('');
    return '<div class="lm-gsum"><div class="score"><b>' + avg.toFixed(1) + '</b><div><span class="lm-rvsum" style="margin:0">' + starsMini(Math.round(avg)) + '</span><small>종합 별점 · 후기 ' + rs.length + '개</small></div></div>'
      + (bars ? '<span class="lm-lbl" style="margin-top:18px">후기 ' + rs.length + '개에서 많이 고른 말</span>' + bars : '') + '</div>';
  }
  // 그 장비 후기들의 '장비 사진': 최신 한 장을 크게, 모두를 '낭만루터 실물 사진'으로
  function paintGearPhotos(rows) {
    const shots = rows.filter(function (p) { return p.gear_review && okbmSafeImageUrl(p.gear_review.photo); });
    const top = sheet.querySelector('[data-gear-photo]'), all = sheet.querySelector('[data-gear-photos]');
    if (top) top.innerHTML = shots.length ? '<div class="lm-gphoto"><img src="' + escapeHtml(okbmFastImageUrl(okbmSafeImageUrl(shots[0].gear_review.photo))) + '" alt="" decoding="async"><span>' + esc((shots[0].nickname || '낭만루터') + '님 장비 사진') + '</span></div>' : '';
    if (all) all.innerHTML = shots.length > 1 ? '<span class="lm-lbl" style="margin-top:18px">낭만루터 실물 사진 <span style="font-weight:600;color:var(--sub)">' + shots.length + '장</span></span><div class="lm-gphotos">'
      + shots.slice(0, 12).map(function (p) { return '<img src="' + escapeHtml(okbmFastImageUrl(okbmSafeImageUrl(p.gear_review.photo))) + '" alt="' + esc((p.nickname || '낭만루터') + '님 장비 사진') + '" loading="lazy" decoding="async">'; }).join('') + '</div>' : '';
  }
  function paintGearList() {
    if (!sheet || SH.kind !== 'gear') return;
    const st = SH, box = sheet.querySelector('[data-gear-list]');
    if (!box) return;
    const lbl = sheet.querySelector('[data-gw-lbl]');
    if (lbl) lbl.textContent = st.gk === 'review' ? '이 장비 후기 쓰기' : '이 장비 질문하기';
    if (st.err) { box.innerHTML = '<div class="lm-empty">불러오지 못했어요</div>'; return; }
    if (!postsBy[st.key]) return;
    const rows = visiblePosts(st.key);
    GEAR_KIND.forEach(function (k) {
      const n = sheet.querySelector('[data-gn="' + k[0] + '"]');
      if (n) n.textContent = String(rows.filter(function (p) { return p.gear_kind === k[0]; }).length);
    });
    const sum = sheet.querySelector('[data-gear-sum]');
    if (sum) sum.innerHTML = gearSumHtml(rows);
    paintGearPhotos(rows);
    const list = rows.filter(function (p) { return p.gear_kind === st.gk; });
    // 후기가 둘 이상이면 추천순(좋아요 많은 순, 처음) | 최신순. 기간 제한 없이 센다 (I28). 질문은 최신순 그대로
    const sortable = st.gk === 'review' && list.length >= 2;
    const hot = sortable && st.gsort !== 'new';
    if (hot) list.sort(function (a, b) { return (Number(b.likes_count) || 0) - (Number(a.likes_count) || 0) || String(b.created_at).localeCompare(String(a.created_at)); });
    const bar = sortable ? '<div class="lm-bsort"><span>' + (hot ? '좋아요 많은 순' : '올린 순서대로') + '</span><div class="lm-sseg" role="radiogroup" aria-label="정렬">'
      + [['hot', '추천순'], ['new', '최신순']].map(function (x) { const on = (x[0] === 'hot') === hot; return '<button type="button" role="radio" aria-checked="' + on + '" class="' + (on ? 'on' : '') + '" data-a="gsort" data-v="' + x[0] + '">' + x[1] + '</button>'; }).join('')
      + '</div></div>' : '';
    box.innerHTML = list.length ? bar + list.map(function (p, i) {
      const lk = Number(p.likes_count) || 0;
      const best = hot && i === 0 && lk >= 1 ? '<span class="lm-best">좋아요 많은 후기</span>' : '';
      return `<button type="button" class="lm-gl" data-a="gear-post" data-v="${esc(p.id)}">${best}<b>${esc(p.title)}${nwN(p)}</b>${p.gear_review ? rvSumHtml(p.gear_review) : ''}<small>${esc([p.nickname, ago(p.created_at)].filter(Boolean).join(' · '))}${st.gk === 'review' ? ` · <span class="lk">${ico(P.heart, 12)}${lk}</span>` : ''} · ${esc((st.gk === 'review' ? '댓글 ' : '답변 ') + (Number(p.comments_count) || 0))}</small></button>`;
    }).join('') : '<div class="lm-empty">' + (st.gk === 'review' ? '아직 이 장비 후기가 없어요' : '아직 이 장비 질문이 없어요') + '</div>';
  }
  // 같이 사용하는 낭만루터 수: 이 장비를 내 장비에 둔 회원 수(누군지는 숨김) (I8)
  function paintGearStats(st) {
    const c = sb(), name = st.post.gear_name;
    if (!c || !name) return;
    q(c.rpc('okbm_gear_stats', { p_names: [name], p_mine: false })).then(function (res) {
      const x = res && res[name];
      const box = SH === st && sheet && sheet.querySelector('[data-gear-stats]');
      if (!box || !x || !x.owners) return;
      box.innerHTML = '<div style="margin-top:12px;display:inline-flex;align-items:baseline;gap:6px;background:#26262c;border-radius:12px;padding:10px 12px"><b style="font-size:17px;font-weight:800">' + Number(x.owners) + '명</b><small style="font-size:12px;color:var(--sub)">같이 사용하는 낭만루터</small></div>';
    }).catch(function (err) { console.warn('[lounge.js:paintGearStats]', err); });
  }
  // 장비 정보: 브랜드 · 종류(자립) · 무게 · 특징 · 제조사·판매처 링크
  // 내 장비(낭만플랜 즐겨찾기, 장비 이름이 열쇠)에 이미 있는지
  function myGearHas(name) {
    try {
      if (window.favoriteGearSet) return window.favoriteGearSet.has(name);
      const saved = JSON.parse(localStorage.getItem('okbm_favorite_gears') || '[]');
      return Array.isArray(saved) && saved.indexOf(name) >= 0;
    } catch (e) { return false; }
  }
  const gearWeightText = function (w) { w = Number(w) || 0; return w >= 1000 ? (w / 1000).toFixed(2) + 'kg' : w + 'g'; };
  // 장비 정보. 장비 목록 캐시(gearFull)에 있으면 사양 표·사이즈별 무게·공식 홈/국내 판매처·내 장비에 추가까지 (TASK_GEAR_COMPARE).
  // 캐시에 없으면(후기 글에서 연 장비) 그 종류를 한 번 받아 다시 그리고, 그동안은 서버 gears 표 값으로 '특징' 한 줄
  function paintGearInfo(st) {
    const box = SH === st && sheet && sheet.querySelector('[data-gear-info]');
    if (!box) return;
    const p = st.post, info = GI.info[p.gear_id], g = gearFull(p.gear_id);
    if (!g && !st.fullTried && p.gear_id) {
      st.fullTried = true;
      const src = (info && !info.missing && info.category_id) || p.gear_cat;
      if (src && GEAR_CAT[src]) cmpEnsureCat(src).then(function () { if (SH === st && gearFull(p.gear_id)) paintGearInfo(st); }).catch(function (err) { console.warn('[lounge.js:gearFull]', err); });
    }
    if (!g && (!info || info.missing)) return;
    const row = function (k, v) { return v ? '<div class="row"><span>' + k + '</span><em>' + v + '</em></div>' : ''; };
    const stand = p.gear_cat === 'shelter' ? ({ free: '자립', non: '비자립' })[gearStandOf(p.gear_id, null)] : '';
    const w = g ? g.weight : (info && info.weight_g);
    const wtype = g ? g.weight_type : info.weight_type;
    const wlbl = wtype === '실측포함무게' ? '실측' : (g && !g.verified ? '미확인' : '공식 제원');
    const brand = String((g ? g.brand : info.brand) || '').replace(/\s*\(.*\)$/, '');
    const specs = g && Array.isArray(g.spec_list) && g.spec_list.length ? g.spec_list : null;
    const opts = g && Array.isArray(g.options) ? g.options.filter(function (o) { return o && o.name && Number(o.weight_g); }) : [];
    let links = (g && Array.isArray(g.links) ? g.links : []).map(function (l) {
      const url = l && okbmSafeExternalUrl(l.url);
      if (!url || url === '#') return '';
      const lb = String(l.label || '').slice(0, 24);
      // official → 공식 홈 · archive(보관본)·기사 → 적힌 이름 그대로 · 판매처는 한글 이름(렉스몬드·다나와 등)만 국내로 본다(REI는 미국)
      const label = l.kind === 'official' ? '공식 홈'
        : (l.kind !== 'shop' || /기사|보관본/.test(lb)) ? (lb || '관련 페이지')
        : (/[가-힣]/.test(lb) && !/일본|영국|미국|해외/.test(lb) ? '국내 판매처 · ' : '판매처 · ') + lb;
      return '<a class="lm-out" href="' + escapeHtml(url) + '" target="_blank" rel="noopener noreferrer">' + esc(label) + ico(P.ext, 16) + '</a>';
    }).join('');
    if (!links) {
      const ev = okbmSafeExternalUrl(g ? g.evidence : info.evidence);
      if (ev && ev !== '#') links = '<a class="lm-out" href="' + escapeHtml(ev) + '" target="_blank" rel="noopener noreferrer">제조사·판매처 정보 보기' + ico(P.ext, 16) + '</a>';
    }
    const name = (g && g.name) || (info && info.item_name) || p.gear_name;
    const have = myGearHas(name);
    box.innerHTML = '<span class="lm-lbl" style="margin-top:18px">장비 정보</span>'
      + row('브랜드', esc(brand))
      + row('종류', esc([gearKindLabel(p), stand].filter(Boolean).join(' · ')))
      + row('무게', w ? gearWeightText(w) + '<small>' + esc(wlbl) + '</small>' : '')
      + (g && g.weight_min && g.weight_min_label ? row(esc(g.weight_min_label), gearWeightText(g.weight_min)) : '')
      + (opts.length > 1 ? row(esc((g.option_label || '사이즈') + '별'), opts.map(function (o) { return esc(o.name) + '<small>' + gearWeightText(o.weight_g) + '</small>'; }).join('<br>')) : '')
      + (specs ? specs.map(function (kv) { return Array.isArray(kv) ? row(esc(kv[0]), esc(kv[1])) : ''; }).join('') : row('특징', esc(String((g ? g.specs : info.specs_detail) || '').trim())))
      + links
      + (p.gear_id && name ? '<button type="button" class="lm-gfav' + (have ? ' on' : '') + '" data-a="gear-fav"' + (have ? ' disabled' : '') + '>' + (have ? '내 장비에 있어요' : '내 장비에 추가') + '</button>' : '');
  }
  function openGear(p) {
    const st = { kind: 'gear', key: gearOfKey(p), post: p, gk: p.gear_kind === 'review' ? 'review' : 'question' };
    openSheet(gearSheetHtml(st), st);
    paintGearStats(st);
    if (p.gear_id) {
      if (GI.info[p.gear_id] || gearFull(p.gear_id)) paintGearInfo(st);
      if (!GI.info[p.gear_id]) gearInfoWant(p.gear_id);
    }
    if (postsBy[st.key]) { paintGearList(); return; }
    loadPosts(st.key).then(function () { if (SH === st) paintGearList(); }).catch(function (err) {
      console.warn('[lounge.js:openGear]', err); delete postsBy[st.key];
      st.err = true;
      if (SH === st) paintGearList();
    });
  }

  // ----- 댓글 -----
  async function saveComment(f) {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_board_comment'); // 기능 사용 세기 (H8)
    const pid = f.dataset.post;
    const input = f.elements.body;
    const body = String(input.value || '').trim();
    const c = sb(), me = myId();
    if (!body) { input.focus(); return; }
    if (!c || !me) { needLogin(); return; }
    const btn = f.querySelector('button');
    btn.disabled = true;
    try {
      const rows = await q(c.from('lounge_post_comments').insert([{ post_id: pid, user_id: me, body: body.slice(0, 500) }])
        .select('id,post_id,user_id,nickname,body,created_at'));
      const row = Array.isArray(rows) && rows[0];
      if (!row) throw new Error('no_rows');
      (D.comments[pid] || (D.comments[pid] = [])).push(row);
      forEachPost(pid, function (p) { p.comments_count = (Number(p.comments_count) || 0) + 1; });
      if (window.okbmPoints) window.okbmPoints.check('comment'); // 낭만 포인트 알림 (H32)
      input.value = '';
      tick();
      renderBoard();
      // 다시 그린 뒤 새 입력칸에 포커스를 돌려준다(이어서 쓰기)
      const nf = win && findLmx(paneByTab(2), pid);
      const ni = nf && nf.querySelector('form[data-form="comment"] input');
      if (ni) ni.focus({ preventScroll: true });
    } catch (e) {
      console.warn('[lounge.js:saveComment]', e);
      toast(writeErr(e, '댓글을 달지 못했어요'), true);
      if (btn.isConnected) btn.disabled = false;
    }
  }
  async function deleteComment(cid, pid) {
    const ok = await deleteRow('lounge_post_comments', cid, '이 댓글을 삭제할까요?');
    if (!ok) return;
    if (D.comments[pid]) D.comments[pid] = D.comments[pid].filter(function (x) { return String(x.id) !== String(cid); });
    forEachPost(pid, function (p) { p.comments_count = Math.max(0, (Number(p.comments_count) || 0) - 1); });
    renderBoard();
  }

  // ----- 좋아요 (먼저 바꿔 보이고, 실패하면 되돌린다) -----
  const likeBusy = new Set();
  function paintLike(id) {
    const p = findPost(id);
    if (!p || !layer) return;
    layer.querySelectorAll('[data-a="like"]').forEach(function (b) { if (b.dataset.v === String(id)) b.outerHTML = likeBtn(p); });
    layer.querySelectorAll('[data-lk]').forEach(function (b) { if (b.dataset.lk === String(id)) b.innerHTML = ico(P.heart, 13) + (Number(p.likes_count) || 0); });
  }
  async function toggleLike(id) {
    if (needLogin('로그인하면 좋아요를 누를 수 있어요')) return;
    const p = findPost(id);
    const c = sb(), me = myId();
    if (!p || p.is_private || !c || likeBusy.has(id)) return;
    likeBusy.add(id);
    const was = D.liked.has(id);
    const step = was ? -1 : 1;
    if (was) D.liked.delete(id); else D.liked.add(id);
    forEachPost(id, function (x) { x.likes_count = Math.max(0, (Number(x.likes_count) || 0) + step); });
    paintLike(id);
    const motion = window.okbmMotion;
    if (motion && layer) {
      layer.querySelectorAll('[data-a="like"]').forEach(function (b) {
        if (b.dataset.v === String(id)) motion.starPop(b, !was, { colors: ['#ff4d6d', '#ffffff', '#ffb3c1'], ring: '#ff4d6d', count: b.querySelector('span') });
      });
    }
    if (!was && typeof window.triggerHaptic === 'function') { try { window.triggerHaptic(10); } catch (hapErr) {} }
    tick();
    try {
      const res = was
        ? await c.from('lounge_post_likes').delete().eq('post_id', id).eq('user_id', me)
        : await c.from('lounge_post_likes').insert([{ post_id: id, user_id: me }]);
      if (res.error && !(res.error.code === '23505')) throw res.error; // 이미 누른 상태면 그대로 둔다
    } catch (e) {
      console.warn('[lounge.js:toggleLike]', e);
      if (was) D.liked.add(id); else D.liked.delete(id);
      forEachPost(id, function (x) { x.likes_count = Math.max(0, (Number(x.likes_count) || 0) - step); });
      paintLike(id);
      toast(writeErr(e, '좋아요를 바꾸지 못했어요'), true);
    } finally {
      likeBusy.delete(id);
    }
  }

  // ----- 박지 후기 (comments: 1인 1박지, 별점 필수, 글 선택) -----
  function reviewFormHtml(s, mine) {
    const name = spotName(s) || '이 박지';
    const star = mine ? Number(mine.rating) || 0 : 0;
    return `<h3 id="loungeSheetTitle">${esc(name)}${josa(name, '은', '는')} 어땠나요?</h3>
      ${spotRegion(s) ? `<p class="lm-ssub">${esc(spotRegion(s))}</p>` : ''}
      <form data-form="review" novalidate autocomplete="off">
        <div class="lm-bigstars" role="radiogroup" aria-label="별점">${[1, 2, 3, 4, 5].map(function (n) {
          return '<button type="button" role="radio" aria-checked="' + (n === star) + '" class="' + (n <= star ? 'on' : '') + '" data-a="star" data-v="' + n + '" aria-label="' + n + '점">★</button>';
        }).join('')}</div>
        <div class="lm-slabel" data-star-label>${STAR_LABEL[star]}</div>
        <label class="lm-lbl" for="lmRevText">후기 (선택)</label>
        <textarea class="lm-ta" id="lmRevText" name="text" maxlength="1000" placeholder="바람, 데크 자리, 물·화장실, 주의할 점을 적어 주세요">${esc(mine && mine.text)}</textarea>
        <p class="lm-hint">한 박지에 후기는 하나예요. 다시 쓰면 기존 후기가 바뀌어요. 후기 글은 회원에게만 보여요.</p>
        <button type="submit" class="lm-btn main" ${star ? '' : 'disabled'}>${mine ? '후기 고치기' : '후기 남기기'}</button>
        ${mine ? '<button type="button" class="lm-btn" data-a="review-del" style="margin-top:10px;background:none;color:#ff6b6b">후기 지우기</button>' : ''}
      </form>`;
  }
  async function openReviewSheet(spotId) {
    const sid = String(spotId || '').trim();
    if (!sid || needLogin('로그인하면 후기를 남길 수 있어요')) return;
    ensureLayer();
    const s = spotById(sid) || { id: sid };
    let mine = null;
    try {
      await whenClient();
      const R = await loadSpotReviews(sid, false); // "내 후기"를 새로 받는다
      mine = R.mine || null;
    } catch (e) {
      console.warn('[lounge.js:openReviewSheet]', e);
      toast('후기를 불러오지 못했어요. 잠시 뒤 다시 해 주세요', true);
      return;
    }
    openSheet(reviewFormHtml(s, mine), { kind: 'review', spot_id: sid, mine: mine, star: mine ? Number(mine.rating) || 0 : 0 });
  }
  function setStar(n) {
    if (!sheet || SH.kind !== 'review') return;
    SH.star = n;
    sheet.querySelectorAll('.lm-bigstars button').forEach(function (b, i) {
      b.classList.toggle('on', i < n);
      b.setAttribute('aria-checked', String(i + 1 === n));
    });
    sheet.querySelector('[data-star-label]').textContent = STAR_LABEL[n];
    sheet.querySelector('[type="submit"]').disabled = false;
    tick();
  }
  // 후기가 바뀌면 지도 정보창(romantic-sync.js)·라운지 순위·최근 후기를 새로 받는다
  function afterReviewChange(sid) {
    if (typeof window.okbmLoadSpotReviewBox === 'function') {
      try { window.okbmLoadSpotReviewBox({ id: sid }, true); } catch (e) { console.warn('[lounge.js:afterReviewChange]', e); }
    }
    D.recent = null;
    D.tipsRecent = null;
    const jobs = [loadTop().catch(function () {})];
    if (S.revSpot === sid) jobs.push(loadSpotReviews(sid, false).catch(function () {}));
    Promise.all(jobs).then(function () { renderAll(); if (win) ensureRecent(); });
  }
  async function saveReview(f) {
    const st = SH;
    const c = sb(), me = myId();
    if (!c || !me) { needLogin(); return; }
    if (!(st.star >= 1 && st.star <= 5)) { toast('별점을 골라 주세요', true); return; }
    const text = String(f.elements.text.value || '').trim().slice(0, 1000);
    const btn = f.querySelector('[type="submit"]');
    btn.disabled = true;
    try {
      let res;
      if (st.mine && st.mine.id != null) {
        res = await c.from('comments').update({ rating: st.star, text: text }).eq('id', st.mine.id).select('id');
      } else {
        res = await c.from('comments').insert([{ spot_id: st.spot_id, user_id: me, rating: st.star, text: text }]).select('id');
        if (res.error && res.error.code === '23505') {
          // 다른 기기에서 먼저 남긴 후기가 있으면 그것을 고친다
          res = await c.from('comments').update({ rating: st.star, text: text }).eq('spot_id', st.spot_id).eq('user_id', me).select('id');
        }
      }
      if (res.error) throw res.error;
      if (!Array.isArray(res.data) || !res.data.length) throw new Error('no_rows');
      closeSheet();
      toast(st.mine ? '후기를 고쳤어요' : '후기를 남겼어요. 고마워요');
      if (!st.mine && window.okbmPoints) window.okbmPoints.check('review'); // 낭만 포인트 알림 (H32)
      afterReviewChange(st.spot_id);
    } catch (e) {
      console.warn('[lounge.js:saveReview]', e);
      toast(writeErr(e, '후기를 저장하지 못했어요'), true);
      if (btn.isConnected) btn.disabled = false;
    }
  }
  async function deleteReview(id, sid, title) {
    const ok = await deleteRow('comments', id, title || '후기를 지울까요?');
    if (ok) afterReviewChange(sid);
  }
  // 후기 탭을 박지 하나로 좁혀 연다 (지도 정보창 "후기 모두 보기", 창의 평점 높은 박지)
  function showSpotReviews(spotId) {
    const sid = String(spotId || '').trim();
    if (!sid) return;
    S.revSpot = sid;
    if (!(D.spotRev && D.spotRev.spot_id === sid)) D.spotRev = null;
    if (!win) openLoungeWindow(3, null, null); else { winTo(3); rerenderPane(3); }
    const revPane = paneByTab(3);
    if (revPane) revPane.scrollTop = 0;
    whenClient().then(function () { return loadSpotReviews(sid, false); }).catch(function (e) {
      console.warn('[lounge.js:showSpotReviews]', e);
      if (S.revSpot === sid) D.spotRev = { spot_id: sid, error: true };
    }).then(function () { if (S.revSpot === sid) rerenderPane(3); });
  }

  // ----- 신고·차단 (romantic-sync.js 재사용. 결과 토스트는 라운지 층 위에 다시 보여 준다) -----
  function openUgc(t) {
    const type = t.dataset.type, id = t.dataset.v, uid = t.dataset.uid, nick = t.dataset.nick;
    if (typeof window.openUgcSafetyMenu !== 'function') { toast('신고 기능을 불러오지 못했어요', true); return; }
    if (type !== 'feed' && typeof window.isFeedReported === 'function' && window.isFeedReported(id)) { toast('이미 신고했어요. 운영팀이 확인하고 있어요'); return; }
    window.openUgcSafetyMenu(id, uid, nick, null, type);
  }
  function onUgcResult(e) {
    if (!win && !sheet) return; // 라운지가 안 열려 있으면 기존 토스트로 충분
    const d = (e && e.detail) || {};
    if (d.reason === 'login') { toast('다시 로그인해 주세요', true); return; }
    if (e.type === 'okbm_ugc_blocked') toast(d.ok ? '차단했어요. 이 사람의 글과 댓글이 안 보여요' : '차단하지 못했어요. 잠시 뒤 다시 해 주세요', !d.ok);
    else toast(d.ok ? '신고했어요. 24시간 안에 확인할게요' : '신고하지 못했어요. 잠시 뒤 다시 해 주세요', !d.ok);
  }

  // ----- 달력·패킹 (P5) -----
  // 고른 뒤 잠깐 결과를 보여 주고 접는다
  function afterCalChange(id) {
    const e = findEvent(id);
    if (!e) return;
    repaintSlot('[data-cal-slot]', id, calSlotInner(e));
    setTimeout(function () {
      [home, layer].forEach(function (root) {
        if (!root) return;
        root.querySelectorAll('.lmx.cal').forEach(function (n) { if (n.dataset.id === String(id)) n.classList.remove('cal'); });
      });
    }, 700);
  }
  function calMark(id) {
    const e = findEvent(id);
    if (!e) return;
    if (typeof window.okbmSetPlanEvent !== 'function') { toast('달력 기능을 불러오지 못했어요', true); return; }
    const st = calState(e);
    const spot = e.spot_id ? spotById(e.spot_id) : null;
    const ok = st.marked
      ? window.okbmSetPlanEvent({ id: e.id }, false)
      : window.okbmSetPlanEvent({ id: e.id, title: e.title, start: e.start_date, end: e.end_date, place: String(e.place || '').trim() || spotName(spot), spotId: e.spot_id || '' });
    if (!ok) { toast('달력에 넣지 못했어요', true); return; }
    tick();
    toast(st.marked ? '달력에서 뺐어요' : evView(e).dateText + ' 행사로 표시했어요');
    afterCalChange(e.id);
  }
  // 이날 내 일정: 낭만플랜의 날짜별 목적지와 같은 곳에 넣는다(그날 원정대 공고가 있으면 romantic-plan.js가 확인 후 교체)
  async function calPlan(id, btn) {
    const e = findEvent(id);
    if (!e) return;
    if (calState(e).planned) { toast('이미 내 일정에 있어요. 바꾸려면 달력에서 해요'); return; }
    const date = planDateOf(e);
    if (!date) { toast('끝난 행사라 등록할 수 없어요', true); return; }
    if (btn) btn.disabled = true;
    try {
      if (typeof window.okbmEnsurePlan === 'function') await window.okbmEnsurePlan();
      if (typeof window.okbmSetSinglePlanSpotForDate !== 'function') throw new Error('no_plan');
      const spot = e.spot_id ? spotById(e.spot_id) : null;
      const name = (spot ? spotName(spot) : String(e.title || '').trim()).slice(0, 80);
      const ok = await window.okbmSetSinglePlanSpotForDate(date, { name: name, elevation: (spot && spot.elevation) || '', unregistered: !spot, eventId: e.id });
      if (!ok) { toast('일정을 바꾸지 않았어요'); return; }
      tick();
      toast(parseInt(date.slice(5, 7), 10) + '.' + parseInt(date.slice(8, 10), 10) + ' 내 일정으로 등록했어요');
      if (typeof window.renderPlanStage === 'function' && document.getElementById('romanticPlanModal')) window.renderPlanStage();
      afterCalChange(e.id);
    } catch (err) {
      console.warn('[lounge.js:calPlan]', err);
      toast('일정을 등록하지 못했어요', true);
    } finally {
      if (btn && btn.isConnected) btn.disabled = false;
    }
  }
  // 낭만플랜 달력을 그 날짜로 연다
  function openCal(date) {
    const m = String(date || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) {
      window.calViewYear = parseInt(m[1], 10);
      window.calViewMonth = parseInt(m[2], 10);
      window.activeSelectedDateKey = m[1] + '.' + m[2] + '.' + m[3];
    }
    closeSheet(true);
    closeLoungeWindow(true);
    if (typeof window.openPlanModal === 'function') window.openPlanModal('calendar');
  }

  // =====================================================================
  // 누르기·입력 (인라인 onclick 없이 위임만 사용)
  // =====================================================================
  // 기능 사용 세기 (H8): data-a → 기록 이름. 관리자 등록·수정 버튼은 세지 않는다.
  const TAB_METRIC = ['events', 'guide', 'board', 'reviews', 'deals']; // TABS 순서
  const A_METRIC = {
    lounge: 'feat_lounge_open', 'deal-ig': 'feat_lounge_insta', 'body-yt': 'feat_lounge_video', 'tip-play': 'feat_lounge_video',
    past: 'feat_lounge_past', cat: 'feat_board_cat', 'more-posts': 'feat_lounge_more', 'more-reviews': 'feat_lounge_more', 'more-spot-reviews': 'feat_lounge_more',
    'new-post': 'feat_board_write', 'edit-post': 'feat_board_edit', 'del-post': 'feat_board_delete', like: 'feat_board_like',
    ugc: 'feat_lounge_ugc', user: 'feat_lounge_user', 'rev-spot': 'feat_lounge_spot_reviews', 'rev-all': 'feat_lounge_spot_reviews', 'rev-view': 'feat_lounge_spot_reviews', 'rev-band': 'feat_lounge_spot_reviews', review: 'feat_lounge_review_write',
    spot: 'feat_lounge_spot_map', 'cal-open': 'feat_lounge_cal', 'open-cal': 'feat_lounge_cal', 'cal-mark': 'feat_lounge_cal_mark', 'cal-plan': 'feat_lounge_cal_plan'
  };
  function loungeMetric(a, v, item) {
    let name = A_METRIC[a];
    if (a === 'tab') name = TAB_METRIC[Number(v)] ? 'feat_lounge_tab_' + TAB_METRIC[Number(v)] : '';
    if (a === 'x') name = item && !item.classList.contains('open') ? 'feat_lounge_item_open' : '';
    if (name && typeof window.okbmMetric === 'function') window.okbmMetric(name);
  }

  function onClick(e) {
    const t = e.target.closest('[data-a]');
    if (!t || t.disabled) return;
    // TOP 3 칸 안의 빈 곳·입력 칸을 눌러도 글이 접히거나 펼쳐지지 않게 (I6)
    const t3box = e.target.closest('.lm-t3');
    if (t3box && !t3box.contains(t)) return;
    const dealStrip = document.getElementById('homeDealStrip');
    if (!((home && home.contains(t)) || (layer && layer.contains(t)) || (dealStrip && dealStrip.contains(t)))) return;
    const a = t.dataset.a, v = t.dataset.v;
    const inWin = !!t.closest('.lm-win');
    const item = t.closest('.lmx');
    if (e.target.closest('a.lm-out')) return;
    if (t.tagName === 'A' && a !== 'deal-ig' && a !== 'body-yt') return;
    loungeMetric(a, v, item);
    if (t.dataset.id && a === 'lounge') markSeen(t.dataset.id);
    switch (a) {
      case 'x': toggleItem(item); break;
      case 'photo-view': { // 글 사진을 누르면 그 사진부터 크게 본다(photo-viewer.js). 글은 접히거나 펼쳐지지 않는다
        const urls = Array.prototype.map.call(t.parentElement.querySelectorAll('img'), function (img) { return img.getAttribute('src'); });
        if (typeof window.okbmOpenPhotoViewer === 'function') window.okbmOpenPhotoViewer(urls, Number(v));
        break;
      }
      case 'deal-ig': e.preventDefault(); openDealInsta(t.dataset.kind, t.dataset.code); break;
      case 'body-yt': {
        e.preventDefault();
        const yid = youtubeId('https://youtu.be/' + String(t.dataset.yt || ''));
        if (!yid) break;
        if (item && !item.classList.contains('open')) {
          if (item.parentElement) {
            Array.prototype.forEach.call(item.parentElement.children, function (n) {
              if (n !== item && n.classList && n.classList.contains('lmx') && n.classList.contains('open')) setOpen(n, false);
            });
          }
          setOpen(item, true);
          afterOpen(item);
        }
        let box = t.closest('.lm-ytap');
        if (!box) {
          box = document.createElement('span');
          box.className = 'lm-ytap' + (t.dataset.short === '1' ? ' short' : '');
          t.parentNode.insertBefore(box, t);
          box.appendChild(t);
        }
        if (box.querySelector('iframe')) break;
        const frame = document.createElement('iframe');
        frame.title = 'YouTube 영상';
        frame.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture; fullscreen');
        frame.allowFullscreen = true;
        const tSec = Number(t.dataset.t) || 0;
        frame.src = 'https://www.youtube-nocookie.com/embed/' + yid + '?autoplay=1&playsinline=1&rel=0' + (tSec > 0 ? '&start=' + tSec : '');
        box.appendChild(frame);
        break;
      }
      case 'tip-play': {
        const box = t.closest('[data-yt]');
        const yid = box ? youtubeId('https://youtu.be/' + box.dataset.yt) : '';
        if (!yid) break;
        box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + yid + '?autoplay=1&playsinline=1&rel=0" title="YouTube 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        break;
      }
      case 'lounge': openLoungeWindow(v != null ? Number(v) : S.tab, t.dataset.id || null, t); break;
      case 'hd-tab': if (v !== hdTab) { hdTab = v; paintDealSurfaces(); } break;
      case 'wclose': closeLoungeWindow(); break;
      case 'tab': if (inWin) winTo(Number(v)); else switchTab(Number(v)); break;
      case 'spot': closeSheet(true); closeLoungeWindow(true); openSpotOnMap(v); break;
      // GPX 등록 랭킹의 '+ GPX 등록하기': 지도의 GPX 등록 창을 '박지 찾기' 칸과 함께 연다(map-main.js okbmOpenGpxSend)
      case 'gpx-add':
        if (needLogin('로그인하면 GPX를 올릴 수 있어요')) break;
        closeSheet(true); closeLoungeWindow(true);
        if (IS_MAP && typeof window.okbmOpenGpxSend === 'function') { window.okbmOpenGpxSend(); break; }
        try { sessionStorage.setItem('okbm_entered_via_index', '1'); } catch (e) {}
        if (typeof window.smoothNavigate === 'function') window.smoothNavigate('map.html?gpxsend=1'); else window.location.assign('map.html?gpxsend=1');
        break;
      case 'retry': loadAll(); break;
      case 'login':
        // openLoginModal은 라운지 층 위(z 2147483646)에 뜬다. 로그인하면 페이지가 새로 열린다
        closeSheet(true);
        if (typeof window.openLoginModal === 'function') window.openLoginModal();
        break;
      case 'past':
        t.disabled = true;
        loadPastEvents().then(function () { rerenderPane(0); }).catch(function (err) {
          console.warn('[lounge.js:past]', err); toast('지난 행사를 불러오지 못했어요', true); t.disabled = false;
        });
        break;
      case 'cat':
      case 'gkind':
      case 'gcat': {
        if (a === 'cat') S.cat = v; else if (a === 'gkind') S.gkind = v; else S.gcat = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) {
          b.classList.toggle('on', b === t);
          if (b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', String(b === t));
        });
        const pane = t.closest('.lmw-pane');
        if (pane) { // 장비 말머리면 질문|후기·종류 줄을 보이고 글쓰기 단추 이름을 바꾼다
          const sub = pane.querySelector('[data-gear-sub]');
          if (sub) sub.hidden = S.cat !== 'gear';
          const cl = pane.querySelector('[data-cta-lbl]');
          if (cl) cl.textContent = ctaLabel();
          const bs = pane.querySelector('[data-bsort]');
          if (bs) bs.hidden = S.cat === 'suggestion';
        }
        tick();
        const key = listKey();
        if (postsBy[key] && (!hotOn() || postsBy[S.cat])) { renderBoardList(); break; }
        const l = pane && pane.querySelector('.lmh-list');
        if (l) l.innerHTML = '<div class="lm-empty">불러오는 중…</div>';
        loadPosts(key).then(renderBoardList).catch(function (err) {
          console.warn('[lounge.js:cat]', err); delete postsBy[key];
          if (l && l.isConnected) l.innerHTML = '<div class="lm-empty">불러오지 못했어요</div>';
        });
        break;
      }
      // 장비 창 후기 추천순 | 최신순 (I28)
      case 'gsort': if (SH && SH.kind === 'gear') { SH.gsort = v === 'new' ? 'new' : 'hot'; paintGearList(); tick(); } break;
      // 자유게시판 추천순 | 최신순 (I28). 고른 것은 이 휴대폰에 기억
      case 'bsort': {
        if (v !== 'hot' && v !== 'new') break;
        S.bsort = v;
        try { localStorage.setItem('okbm_lounge_bsort', v); } catch (err) {}
        const pane = paneByTab(2);
        const bar = pane && pane.querySelector('[data-bsort]');
        if (bar) bar.outerHTML = bsortHtml();
        tick();
        const key = listKey();
        const l = pane && pane.querySelector('.lmh-list');
        if (pane && t.closest('.lm-hotend')) pane.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
        if (postsBy[key] && (!hotOn() || postsBy[S.cat])) { renderBoardList(); break; }
        if (l) l.innerHTML = '<div class="lm-empty">불러오는 중…</div>';
        loadPosts(key).then(renderBoardList).catch(function (err) {
          console.warn('[lounge.js:bsort]', err); delete postsBy[key];
          if (l && l.isConnected) l.innerHTML = '<div class="lm-empty">불러오지 못했어요</div>';
        });
        break;
      }
      // 장비 모아 보기 (I2): 이름표를 누르면 시세 단추와 같은 장비 글
      case 'gear-open': { const p = findPost(v); if (p) openGear(p); break; }
      case 'gsk':
        if (SH.kind !== 'gear') break;
        SH.gk = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        paintGearList();
        break;
      case 'gear-post': {
        const p = findPost(v);
        if (!p) break;
        closeSheet(true);
        openGearPost(p.id);
        break;
      }
      case 'gear-fav': { // 장비 창 '내 장비에 추가' → 낭만플랜 내 장비 (TASK_GEAR_COMPARE)
        if (SH.kind !== 'gear' || !SH.post) break;
        const g = gearFull(SH.post.gear_id), info = GI.info[SH.post.gear_id];
        const name = (g && g.name) || (info && info.item_name) || SH.post.gear_name;
        if (!name) break;
        addToMyGear(name);
        if (typeof window.renderPlanStage === 'function') { try { window.renderPlanStage(); } catch (e) { console.warn('[lounge.js:gear-fav]', e); } } // 뒤에 열린 장비관리 목록·합계도 바로 바뀌게
        t.disabled = true;
        t.classList.add('on');
        t.textContent = '내 장비에 있어요';
        toast('낭만플랜 내 장비에 넣었어요');
        break;
      }
      case 'gb-back':
        S.gt.open = '';
        rerenderPane(TAB_GEAR);
        break;
      case 'gear-write': {
        if (SH.kind !== 'gear') break;
        const g = SH.post, gk = SH.gk;
        closeSheet(true);
        openPostForm(null, 'gear', { kind: gk, gear: { id: g.gear_id || '', name: g.gear_name, cat: g.gear_cat || 'other' } });
        break;
      }
      case 'pgcat':
        if (SH.kind !== 'post' || (SH.id && !SH.editRv)) break;
        if (SH.gcat !== v) { SH.rv.pros = []; SH.rv.cons = []; SH.rv.stand = ''; }
        SH.gcat = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        rvSyncGear(SH);
        paintReview();
        break;
      case 'rv-photo': {
        if (SH.kind !== 'post' || !SH.rv) break;
        const ph = SH.photos[Number(v)];
        if (ph && ph.url) { SH.rv.photo = SH.rv.photo === ph.url ? '' : ph.url; refreshThumbs(); }
        break;
      }
      case 'gb-kind':
        S.gt.kind = v === 'question' ? 'question' : (v === 'cmp' ? 'cmp' : 'review');
        S.gt.open = '';
        rerenderPane(TAB_GEAR);
        break;
      case 'gb-cat':
        S.gt.cat = GB_CATS.some(function (c) { return c[0] === v; }) ? v : 'all';
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        gbPaintList();
        break;
      case 'gb-sort': {
        const i = GB_SORTS.findIndex(function (x) { return x[0] === S.gt.sort; });
        S.gt.sort = GB_SORTS[(i + 1) % GB_SORTS.length][0];
        gbPaintList();
        break;
      }
      case 'cmp-cat': { // 종류를 바꾸면 거르기를 푼다(텐트 '1P'가 배낭에 남지 않게). 거르기 줄이 바뀌니 칸 전체를 다시 그린다
        const c = cmpCatFrom(v);
        if (c && c !== S.gt.ccat) {
          S.gt.ccat = c; S.gt.flt = '';
          rerenderPane(TAB_GEAR);
          const on = paneByTab(TAB_GEAR) && paneByTab(TAB_GEAR).querySelector('[data-a="cmp-cat"].on'); // 다시 그리면 단추 줄이 맨 앞으로 가므로 고른 단추를 보이게
          if (on) on.parentElement.scrollLeft = Math.max(0, on.offsetLeft - on.parentElement.offsetLeft - (on.parentElement.clientWidth - on.offsetWidth) / 2); // 라운지 탭 줄은 건드리지 않게 단추 줄만 옮긴다
        }
        break;
      }
      case 'cmp-flt':
        S.gt.flt = S.gt.flt === v ? '' : v; // 한 번 더 누르면 푼다
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b.dataset.v === S.gt.flt; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
        gbPaintList();
        break;
      case 'cmp-sort': {
        const i = CMP_SORTS.findIndex(function (x) { return x[0] === S.gt.csort; });
        S.gt.csort = CMP_SORTS[(i + 1) % CMP_SORTS.length][0];
        gbPaintList();
        break;
      }
      case 'cmp-more':
        S.gt.cmpN += CMP_STEP;
        gbPaintList();
        break;
      case 'cmp-retry':
        CM.key = '';
        gbPaintList();
        break;
      case 'cmp-open': {
        const g = (CM.list || []).find(function (x) { return String(x.id) === String(v); });
        if (!g) break;
        const p = { gear_id: g.id, gear_name: g.name, gear_cat: g.category_id || 'other', gear_kind: 'review' };
        if (g.category_id === 'sleep') p.gear_review = { kind: S.gt.ccat === 'mat' ? 'mat' : 'bag' }; // 장비 창 종류 표시(침낭/매트)
        openGear(p);
        break;
      }
      case 'gb-open': {
        const g = GB.rows && GB.rows[Number(v)];
        if (g && !g.gear_id && Array.isArray(g.names) && g.names.length > 1 && String(GN[gnKey(g.gear_name)]) !== String(g.names)) {
          GN[gnKey(g.gear_name)] = g.names.slice();
          g.names.forEach(function (n) { delete postsBy[gearOfKey({ gear_name: n })]; });
        }
        if (g) openGear({ gear_id: g.gear_id || '', gear_name: g.gear_name, gear_cat: g.gear_cat || 'other', gear_kind: 'review' });
        break;
      }
      case 'gb-write': {
        const cat = S.gt.cat === 'bag' || S.gt.cat === 'mat' ? 'sleep' : (S.gt.cat !== 'all' ? S.gt.cat : null);
        openPostForm(null, 'gear', { kind: S.gt.kind, gear: null, cat: cat });
        break;
      }
      case 'rv-rate': if (SH.kind === 'post') { SH.rv.rating = Number(v) || 0; paintReview(); tick(); } break;
      case 'rv-period': if (SH.kind === 'post') { SH.rv.period = v; paintReview(); } break;
      case 'rv-uses': if (SH.kind === 'post') { SH.rv.uses = v; paintReview(); } break;
      case 'rv-stand': if (SH.kind === 'post') { SH.rv.stand = v; paintReview(); } break;
      case 'rv-sleep':
        if (SH.kind !== 'post') break;
        if (SH.rv.sleep !== v) { SH.rv.pros = []; SH.rv.cons = []; }
        SH.rv.sleep = v;
        paintReview();
        break;
      case 'rv-tag': {
        if (SH.kind !== 'post') break;
        const side = t.dataset.g === 'cons' ? 'cons' : 'pros', list = SH.rv[side], i = list.indexOf(v);
        if (i >= 0) list.splice(i, 1);
        else if (list.length < RV_MAX_TAGS) list.push(v);
        paintReview();
        break;
      }
      case 'rv-etc': {
        if (SH.kind !== 'post') break;
        const side = t.dataset.g === 'cons' ? 'cons' : 'pros';
        rvKeepEtc(SH);
        SH.rv.etcOpen[side] = !SH.rv.etcOpen[side];
        paintReview();
        const el = SH.rv.etcOpen[side] && sheet.querySelector('[data-rv-etc="' + side + '"]');
        if (el) el.focus({ preventScroll: true });
        break;
      }
      case 'gear-unpick':
        if (SH.kind !== 'post') break;
        SH.gear = null;
        paintGearPick();
        break;
      case 'more-posts':
        t.disabled = true;
        loadPosts(boardKey(), true).then(renderBoardList).catch(function (err) { console.warn('[lounge.js:more-posts]', err); toast('더 불러오지 못했어요', true); t.disabled = false; });
        break;
      case 'more-reviews':
        t.disabled = true;
        loadRecentReviews(true).then(function () { rerenderPane(3); }).catch(function (err) { console.warn('[lounge.js:more-reviews]', err); toast('더 불러오지 못했어요', true); t.disabled = false; });
        break;
      // 운영팀: 게시판 글 맨 위 고정/풀기 (H52, 트리거가 운영팀만 바꾸게 막는다)
      case 'pin-post': {
        const p = findPost(v);
        const c = sb();
        if (!p || !c || !D.admin) break;
        const next = !p.is_pinned;
        q(c.from('lounge_posts').update({ is_pinned: next }).eq('id', v).select('id,is_pinned')).then(function (rows) {
          if (!Array.isArray(rows) || !rows.length || rows[0].is_pinned !== next) throw new Error('no_rows');
          forEachPost(v, function (x) { x.is_pinned = next; });
          toast(next ? '게시판 맨 위에 고정했어요' : '고정을 풀었어요');
          renderBoard();
        }).catch(function (err) { console.warn('[lounge.js:pin-post]', err); toast('바꾸지 못했어요. 관리자 로그인을 확인해 주세요', true); });
        break;
      }
      case 'del-post': {
        const p = findPost(v);
        if (!p) break;
        deleteRow('lounge_posts', v, '이 글을 삭제할까요?').then(function (ok) {
          if (!ok) return;
          dropPost(p.id);
          renderBoard();
          if (p.category === 'gear') { if (S.gt.open === String(p.id)) S.gt.open = ''; gbReset(); rerenderPane(TAB_GEAR); }
        });
        break;
      }
      // 회원 쓰기
      case 'need-login': needLogin(); break;
      // 홈 장비 칸 '후기 쓰기'는 후기로 연다(기본값 S.gkind는 '질문'이라 질문 창이 열렸다, 대표님 11-09)
      case 'new-post':
        // 라운지 '글쓰기'는 무엇을 올릴지 먼저 고른다(대표님 11-17 시안 2). 장비 탭의 '장비 후기 쓰기·질문하기'는 바로 쓴다
        if (!v && t.classList.contains('lm-fab') && S.cat !== 'gear') { openPostPick(); break; }
        if (v === 'ask') { openPostForm(null, 'backpacking', { ask: true }); break; }
        openPostForm(null, v === 'poll' || v === 'gear' ? v : null, v === 'gear' ? { kind: 'review' } : null); break;
      case 'pick-post':
        if (v === 'gear') openPostForm(null, 'gear', { kind: 'review', mode: 'gear' });
        else openPostForm(null, v === 'poll' || v === 'suggestion' ? v : 'backpacking', v === 'ask' ? { ask: true } : { mode: v });
        break;
      // 홈 알약 '전체 보기': 그 말머리를 고른 채로 자유게시판을 연다
      case 'hub-all': {
        if (v === 'gear') { S.gt.kind = 'cmp'; openLoungeWindow(TAB_GEAR, null, t); break; } // 장비 탭은 비교 칸부터 (TASK_GEAR_COMPARE)
        S.cat = v === 'poll' ? v : 'all';
        const key = listKey();
        if (!postsBy[key]) loadPosts(key).then(renderBoardList).catch(function (err) { console.warn('[lounge.js:hub-all]', err); delete postsBy[key]; });
        rerenderPane(2);
        openLoungeWindow(2, null, t);
        break;
      }
      // 홈 라운지 알약: 설문·투표는 처음 누를 때 투표 글만 받는다
      case 'hub': {
        S.hub = v;
        paintHub();
        tick();
        if (v === 'poll' && !postsBy.poll) loadPosts('poll').then(paintHub).catch(function (err) { console.warn('[lounge.js:hub]', err); delete postsBy.poll; });
        if (v === 'gear' && !postsBy.gear) loadPosts('gear').then(paintHub).catch(function (err) { console.warn('[lounge.js:hub]', err); delete postsBy.gear; });
        break;
      }
      case 'news': openNews(v, t); break;
      case 'new-news': openNewsForm(null, v); break;
      case 'edit-news': { const n = D.news.find(function (x) { return String(x.id) === String(v); }); if (n) openNewsForm(n); break; }
      case 'del-news':
        deleteRow('lounge_news', v, '이 소식을 삭제할까요?').then(function (ok) { if (ok) reloadAdminData('lounge_news'); });
        break;
      case 'news-kind': {
        if (SH.kind !== 'news') break;
        SH.nkind = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        break;
      }
      case 'edit-post': { const p = findPost(v); if (p) openPostForm(p); break; }
      case 'pcat': {
        if (SH.kind !== 'post' || SH.id) break;
        SH.cat = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        sheet.querySelector('[data-private-note]').hidden = v !== 'suggestion';
        sheet.querySelector('[data-gear-fields]').hidden = v !== 'gear';
        { // 투표면 제목→질문, 보기·마감 칸을 보인다
          const poll = v === 'poll';
          sheet.querySelector('[data-poll-fields]').hidden = !poll;
          sheet.querySelector('[data-title-lbl]').textContent = poll ? '질문' : '제목';
          sheet.querySelector('#lmPostTitle').placeholder = poll ? '무엇을 물어볼까요?' : '제목';
          const bd = sheet.querySelector('#lmPostBody');
          bd.placeholder = poll ? '덧붙일 말이 있으면 적어요' : '어떤 이야기를 나눌까요?';
          const bl = sheet.querySelector('label[for="lmPostBody"]');
          if (bl) bl.textContent = poll ? '설명 (선택)' : '내용';
        }
        paintReview();
        tick();
        break;
      }
      case 'poll-vote': votePoll(v, Number(t.dataset.i)); break;
      case 't3-pick': t3Pick(v, Number(t.dataset.i), t.dataset.k, t.dataset.l); break;
      case 't3-clear': { const st = t3State(v), i = Number(t.dataset.i); st.slots[i] = null; st.q[i] = ''; paintTop3(v, i); break; }
      case 't3-submit': submitTop3(v); break;
      case 't3-edit': editTop3(v); break;
      case 't3-cancel': t3State(v).edit = false; paintTop3(v); break;
      case 't3-more': t3State(v).all = true; paintTop3(v); break;
      case 'poll-kind': {
        if (SH.kind !== 'post') break;
        SH.pollKind = v === 'top3' ? 'top3' : 'choice';
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        sheet.querySelector('[data-poll-choice]').hidden = SH.pollKind === 'top3';
        sheet.querySelector('[data-poll-top3]').hidden = SH.pollKind !== 'top3';
        break;
      }
      case 'poll-src': {
        if (SH.kind !== 'post') break;
        SH.pollSource = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        break;
      }
      case 'poll-add': {
        const box = sheet && sheet.querySelector('[data-popts]');
        if (!box) break;
        const n = box.children.length;
        if (n >= 5) { toast('보기는 5개까지예요', true); break; }
        box.insertAdjacentHTML('beforeend', pollOptHtml(n, ''));
        box.lastElementChild.querySelector('input').focus();
        t.style.display = n + 1 >= 5 ? 'none' : ''; // .lm-file이 display를 정해 hidden이 안 먹는다
        break;
      }
      case 'poll-del': {
        const box = t.closest('[data-popts]');
        const vals = Array.prototype.map.call(box.querySelectorAll('input'), function (el) { return el.value; });
        vals.splice(Array.prototype.indexOf.call(box.children, t.parentElement), 1);
        box.innerHTML = vals.map(function (x, i) { return pollOptHtml(i, x); }).join(''); // 번호·placeholder를 다시 맞춘다
        sheet.querySelector('[data-a="poll-add"]').style.display = '';
        break;
      }
      case 'poll-end': {
        if (SH.kind !== 'post') break;
        SH.pollDays = Number(v) || 0;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        break;
      }
      case 'photo-del': if (PHOTO_MAX[SH.kind]) { SH.photos.splice(Number(v), 1); refreshThumbs(); } break;
      case 'like': toggleLike(v); break;
      case 'del-comment': deleteComment(v, t.dataset.post); break;
      case 'ugc': openUgc(t); break;
      case 'user':
        if (typeof window.openUserFeedCollectionModal === 'function') window.openUserFeedCollectionModal(t.dataset.n || '', v);
        break;
      case 'rev-spot': showSpotReviews(v); break;
      case 'rev-view':
        S.revView = v === 'top' || v === 'many' || v === 'gpx' ? v : 'recent';
        rerenderPane(3);
        if (S.revView === 'recent' || S.revView === 'gpx') ensureRecent(); else ensureRank();
        break;
      case 'rev-band':
        S.revBand = v || 'all';
        rerenderPane(3);
        break;
      case 'rev-all':
        S.revSpot = null;
        rerenderPane(3);
        const allRev = paneByTab(3);
        if (allRev) allRev.scrollTop = 0;
        ensureRecent();
        break;
      case 'more-spot-reviews':
        t.disabled = true;
        loadSpotReviews(S.revSpot, true).then(function () { rerenderPane(3); }).catch(function (err) { console.warn('[lounge.js:more-spot-reviews]', err); toast('더 불러오지 못했어요', true); t.disabled = false; });
        break;
      case 'review':
        // 지도 정보창과 같은 창(spot-tips.js: 별점 선택 + 팁 + 한 줄). 없으면 예전 별점 창
        if (typeof window.okbmOpenSpotReviewSheet === 'function') window.okbmOpenSpotReviewSheet(v);
        else openReviewSheet(v);
        break;
      case 'del-tip':
        if (!D.admin) break;
        if (!window.confirm('이 팁을 지울까요?')) break;
        Promise.resolve(sb() && sb().rpc('okbm_admin_delete_spot_tip', { p_spot_id: v, p_user_id: t.dataset.uid })).then(function (res) {
          if (res && res.error) throw res.error;
          toast('지웠어요');
          afterReviewChange(v);
        }).catch(function (err) { console.warn('[lounge.js:del-tip]', err); toast('지우지 못했어요', true); });
        break;
      case 'star': setStar(Number(v)); break;
      case 'review-del': if (SH.kind === 'review' && SH.mine) deleteReview(SH.mine.id, SH.spot_id, '내 후기를 지울까요?'); break;
      case 'del-review': deleteReview(v, t.dataset.spot, '이 후기를 삭제할까요? (운영팀)'); break;
      // 달력·패킹 (P5)
      case 'cal-open': {
        if (!item) break;
        const on = !item.classList.contains('cal');
        item.classList.toggle('cal', on);
        t.setAttribute('aria-expanded', String(on));
        tick();
        if (on) setTimeout(function () { if (item.isConnected) item.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }, 320);
        break;
      }
      case 'cal-mark': calMark(v); break;
      case 'cal-plan': calPlan(v, t); break;
      case 'open-cal': openCal(v); break;
      // 관리자
      case 'new-event': openEventForm(null); break;
      case 'edit-event': openEventForm(findEvent(v)); break;
      case 'pin-event': { const ev = findEvent(v); if (ev) patchRow('lounge_events', v, { is_pinned: !ev.is_pinned }, ev.is_pinned ? '고정을 풀었어요' : '홈 맨 위에 고정했어요'); break; }
      case 'hide-event': { const ev = findEvent(v); if (ev) patchRow('lounge_events', v, { is_active: !ev.is_active }, ev.is_active ? '숨겼어요. 관리자에게만 보여요' : '다시 보이게 했어요'); break; }
      case 'del-event': deleteEvent(v); break;
      case 'new-deal': openDealForm(null); break;
      case 'edit-deal': openDealForm(findDeal(v)); break;
      case 'pin-deal': { const dl = findDeal(v); if (dl) patchRow('lounge_deals', v, { is_pinned: !dl.is_pinned }, dl.is_pinned ? '고정을 풀었어요' : '홈 맨 위에 고정했어요'); break; }
      case 'hide-deal': { const dl = findDeal(v); if (dl) patchRow('lounge_deals', v, { is_active: !dl.is_active }, dl.is_active ? '숨겼어요. 관리자에게만 보여요' : '다시 보이게 했어요'); break; }
      case 'del-deal': deleteRow('lounge_deals', v, '이 할인을 삭제할까요?').then(function (ok) { if (ok) reloadAdminData('lounge_deals'); }); break;
      case 'new-guide': openGuideForm(null, 'kit'); break;
      case 'edit-guide': openGuideForm(findGuide(v)); break;
      case 'hide-guide': { const g = findGuide(v); if (g) patchRow('lounge_guides', v, { is_active: !g.is_active }, g.is_active ? '숨겼어요. 관리자에게만 보여요' : '다시 보이게 했어요'); break; }
      case 'del-guide': deleteRow('lounge_guides', v, '이 가이드를 삭제할까요?').then(function (ok) { if (ok) reloadAdminData('lounge_guides'); }); break;
      // 시트 안
      case 'shut': closeSheet(); break;
      case 'ok': { const r = SH.resolve; SH.resolve = null; if (r) r(true); break; }
      case 'switch': {
        const k = t.dataset.k, on = !t.classList.contains('on');
        t.classList.toggle('on', on);
        t.setAttribute('aria-checked', String(on));
        if (SH.sw) SH.sw[k] = on;
        tick();
        break;
      }
      case 'pick-spot': {
        const s = spotById(v);
        if (!s) break;
        const pl = sheet.querySelector('[name="place"]');
        if (pl) pl.value = spotName(s).slice(0, 80);
        setPickedSpot(s);
        tick();
        break;
      }
      case 'unpick-spot': setPickedSpot(null); break;
      case 'poster-clear': {
        SH.poster_url = '';
        const pv = sheet.querySelector('[data-prev]');
        pv.hidden = true; pv.removeAttribute('src');
        t.hidden = true;
        sheet.querySelector('[data-poster-label]').textContent = '사진 고르기';
        break;
      }
      case 'gkind': {
        if (SH.kind !== 'guide' || SH.gkind === v) break;
        SH.gkind = v;
        const kit = v === 'kit';
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        sheet.querySelectorAll('[data-kit]').forEach(function (el) { el.hidden = !kit; });
        const tipBox = sheet.querySelector('[data-tip]');
        if (tipBox) tipBox.hidden = kit;
        const tl = sheet.querySelector('label[for="lmGdTitle"]'), bl = sheet.querySelector('label[for="lmGdBody"]');
        if (tl) tl.firstChild.textContent = kit ? '영상·글 제목' : '제목';
        if (bl) bl.innerHTML = esc(kit ? '본문' : '내용') + (kit ? '' : ' <b aria-hidden="true">*</b>');
        const titleIn = sheet.querySelector('#lmGdTitle'), bodyIn = sheet.querySelector('#lmGdBody');
        if (titleIn) titleIn.placeholder = kit ? '유튜브 제목 그대로' : '예: 겨울 핫팩은 두 장';
        if (bodyIn) bodyIn.placeholder = kit ? '진행자가 한 말과 팁을 초보에게 건네듯' : '초보가 바로 따라 할 수 있게';
        tick();
        break;
      }
      case 'tnote': {
        if (SH.kind !== 'guide') break;
        SH.tnote = v;
        t.parentElement.querySelectorAll('button').forEach(function (b) { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); });
        break;
      }
      case 'gear-add': {
        const g = (window.GEARS_MASTER || []).find(function (x) { return x && String(x.id) === String(v); });
        if (g && SH.kind === 'post') { pickGear({ id: String(g.id), name: String(g.item_name).slice(0, 120), cat: GEAR_CAT[g.category_id] ? String(g.category_id) : 'other', weight_g: Number(g.weight_g) || 0 }); break; }
        if (g) addItem({ gear_id: String(g.id), category_id: String(g.category_id || 'other'), name: String(g.item_name).slice(0, 120), weight_g: Number(g.weight_g) || 0, price_krw: 0, link_url: '' });
        break;
      }
      case 'gear-request': {
        const qv = String((sheet.querySelector('[data-gear-q]') || {}).value || '').trim();
        if (window.okbmOpenGearRequest) window.okbmOpenGearRequest({ name: qv.slice(0, 120), categoryId: SH.gcat });
        break;
      }
      case 'gear-custom': {
        const qv = String((sheet.querySelector('[data-gear-q]') || {}).value || '').trim();
        if (qv && SH.kind === 'post') { pickGear({ id: '', name: qv.slice(0, 120), cat: 'other', weight_g: 0 }); break; }
        if (qv) addItem({ gear_id: '', category_id: 'other', name: qv.slice(0, 120), weight_g: 0, price_krw: 0, link_url: '' });
        break;
      }
      case 'item-del': SH.items.splice(Number(v), 1); refreshItems(); break;
      case 'item-up': {
        const i = Number(v);
        if (i > 0) { const x = SH.items[i]; SH.items[i] = SH.items[i - 1]; SH.items[i - 1] = x; refreshItems(); }
        break;
      }
      default: break;
    }
  }
  // 글 머리(div)도 키보드로 펼칠 수 있게
  function onItemKey(e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('div[data-a="x"]')) {
      e.preventDefault();
      toggleItem(e.target.closest('.lmx'));
    }
  }
  function onInput(e) {
    const t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-gb-q')) { // 장비 탭 검색: 잠깐 멈추면 찾는다
      S.gt.q = String(t.value || '').slice(0, 40);
      clearTimeout(GB.timer);
      GB.timer = setTimeout(gbPaintList, 250);
      return;
    }
    if (t.hasAttribute && t.hasAttribute('data-t3-q')) { t3State(t.dataset.post).q[Number(t.dataset.i)] = t.value; clearTimeout(searchTimer); searchTimer = setTimeout(function () { t3Suggest(t); }, 120); return; }
    if (!sheet || !sheet.contains(t)) return;
    if (SH.kind === 'post') paintGo();
    if (t.dataset.about != null && SH.items && SH.items[Number(t.dataset.about)]) SH.items[Number(t.dataset.about)].about = t.value;
    else if (t.dataset.link != null && SH.items && SH.items[Number(t.dataset.link)]) SH.items[Number(t.dataset.link)].link_url = t.value.trim();
    else if (t.dataset.price != null && SH.items && SH.items[Number(t.dataset.price)]) SH.items[Number(t.dataset.price)].price_krw = Number(t.value) || 0;
    else if (t.dataset.w != null && SH.items && SH.items[Number(t.dataset.w)]) SH.items[Number(t.dataset.w)].weight_g = Number(t.value) || 0;
    else if (t.hasAttribute('data-gear-term')) paintMarketLinks(t.value);
    else if (t.hasAttribute('data-gear-q')) { clearTimeout(searchTimer); searchTimer = setTimeout(function () { gearSuggest(t.value); }, 160); }
    else if (t.name === 'place' && SH.kind === 'event') spotSuggest(t.value);
  }
  function onChange(e) {
    const t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-file')) onPosterFile(t);
    else if (t.hasAttribute && t.hasAttribute('data-post-files')) onPostFiles(t);
    else if (t.dataset && t.dataset.w != null && SH.kind === 'guide') refreshItems(); // 무게 합 다시 표시
  }
  function onSubmit(e) {
    const f = e.target;
    if (!f.dataset || !f.dataset.form) return;
    e.preventDefault();
    if (f.dataset.form === 'event') saveEvent(f);
    else if (f.dataset.form === 'deal') saveDeal(f);
    else if (f.dataset.form === 'guide') saveGuide(f);
    else if (f.dataset.form === 'post') savePost(f);
    else if (f.dataset.form === 'news') saveNews(f);
    else if (f.dataset.form === 'comment') saveComment(f);
    else if (f.dataset.form === 'review') saveReview(f);
  }
  function onKey(e) {
    if (e.key !== 'Escape') return;
    if (document.getElementById('okbmDealInsta')) { e.preventDefault(); closeDealInsta(); return; }
    if (sheet) { e.preventDefault(); closeSheet(); } else if (win) { e.preventDefault(); closeLoungeWindow(); }
  }
  function onResize() {
    placeInd(hmenu, trackOf(S.tab));
    if (win) { wtrack.scrollLeft = trackOf(S.wtab) * wtrack.clientWidth; placeInd(wmenu, trackOf(S.wtab)); }
  }

  // 로그인·로그아웃·관리자 권한이 바뀌면 다시 불러온다 (romantic-sync.js okbmPersistAdminFlag가 알림)
  function onAdminFlag(e) {
    const isA = !!(e && e.detail && e.detail.isAdmin);
    const uid = myId();
    if (D.status !== 'ready' && D.status !== 'error') return; // 처음 불러오는 중이면 loadAll이 반영
    if (isA === D.admin && uid === lastUid) return;
    const uidChanged = uid !== lastUid;
    D.admin = isA;
    lastUid = uid;
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(function () {
      Object.keys(postsBy).forEach(function (k) { delete postsBy[k]; });
      if (uidChanged) { D.recent = null; D.comments = {}; D.liked.clear(); D.likeChecked.clear(); D.spotRev = null; D.poll = {}; D.top3 = {}; Object.keys(T3).forEach(function (k) { delete T3[k]; }); }
      D.pastEvents = null;
      loadTabs().then(function (r) {
        D.status = r.every(function (x) { return x.status === 'rejected'; }) ? 'error' : 'ready';
        return Promise.all([S.cat !== 'all' ? loadPosts(boardKey()).catch(function () {}) : null,
          hotOn() ? loadPosts(listKey()).catch(function () {}) : null]);
      }).then(function () {
        if (!loggedIn() || !D.admin) closeSheet(true); // 권한이 사라지면 관리자 시트를 닫는다
        renderAll();
        if (win) ensureRecent();
      });
    }, 250);
  }

  // =====================================================================
  // 시작
  // =====================================================================
  function mountHome() {
    home = document.getElementById('okbmLoungeHome');
    if (!home || home.__okbmLounge) return !!home;
    home.__okbmLounge = true;
    home.addEventListener('click', onClick);
    home.addEventListener('keydown', onItemKey);
    renderHome();
    return true;
  }
  // 딥링크 ?lounge=탭&post=글id (알림 등). ?id=는 index.html이 지도 박지로 넘기므로 쓰지 않는다
  function openFromUrl() {
    let qs;
    try { qs = new URLSearchParams(window.location.search); } catch (e) { return; }
    if (!qs.has('lounge')) return;
    const tab = parseInt(qs.get('lounge'), 10);
    const post = String(qs.get('post') || '').trim();
    qs.delete('lounge'); qs.delete('post');
    try {
      const rest = qs.toString();
      window.history.replaceState(window.history.state, document.title, window.location.pathname + (rest ? '?' + rest : '') + window.location.hash);
    } catch (e) {}
    openLoungeWindow(tab >= 0 && tab < TABS.length ? tab : 0, post || null, null);
  }
  function start() {
    injectCss();
    const dealStrip = document.getElementById('homeDealStrip');
    if (dealStrip && !dealStrip.__okbmDeal && !(document.getElementById('okbmLoungeHome') || { contains: function () { return false; } }).contains(dealStrip)) {
      dealStrip.__okbmDeal = true;
      dealStrip.addEventListener('click', onClick);
    }
    if (mountHome()) loadAll();
    openFromUrl();
    if (window.__okbmSpotsBootReady && typeof window.__okbmSpotsBootReady.then === 'function') {
      window.__okbmSpotsBootReady.then(function () { if (D.status === 'ready') renderAll(); });
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(onResize);
  }

  window.openLoungeWindow = function (tab, itemId) { openLoungeWindow(tab, itemId, null); };
  // 낭만플랜 장비관리에서 부른다: 그 장비 후기 쓰기, 그 장비 모아 보기 (I8). g = { id, name, cat }
  window.okbmLoungeGearReview = function (g) {
    if (!g || !g.name) return;
    ensureLayer();
    if (D.status === 'idle') loadAll();
    openPostForm(null, 'gear', { kind: 'review', gear: { id: g.id || '', name: String(g.name).slice(0, 120), cat: GEAR_CAT[g.cat] ? g.cat : 'other', weight_g: Number(g.weight_g) || 0 } });
  };
  // 지도 '최애 장비 후기' 칸(map-gear-card.js)에서 부른다: 장비 탭(후기)을 열고 그 위에 장비를 고르는 후기 쓰기 창
  window.okbmLoungeGearReviewNew = function () {
    S.gt.kind = 'review';
    openLoungeWindow(TAB_GEAR, null, null);
    openPostForm(null, 'gear', { kind: 'review', gear: null, cat: null });
  };
  window.okbmLoungeGearOpen = function (g) {
    if (!g || !g.name) return;
    ensureLayer();
    if (D.status === 'idle') loadAll();
    openGear({ gear_id: g.id || '', gear_name: String(g.name).slice(0, 120), gear_cat: GEAR_CAT[g.cat] ? g.cat : 'other', gear_kind: 'review' });
  };
  // 낭만플랜 장비관리 '장비 비교하기'에서 부른다(TASK_GEAR_COMPARE). cat = 장비관리 칸(shelter·sleep·pack…, 'all'이면 지금 종류 그대로)
  window.okbmLoungeGearCompare = function (cat) {
    ensureLayer();
    if (D.status === 'idle') loadAll();
    const c = cmpCatFrom(cat);
    if (c && c !== S.gt.ccat) { S.gt.ccat = c; S.gt.flt = ''; }
    S.gt.kind = 'cmp';
    S.gt.open = '';
    openLoungeWindow(TAB_GEAR, null, null);
    rerenderPane(TAB_GEAR); // 창이 이미 열려 있었으면 장비 칸이 예전 종류로 남아 있다
  };
  // 지도 박지 월드컵(map-worldcup.js)에서 부른다: TOP 3 설문 글에 1·2·3위 박지를 넣고 {before: 예전 내 답, after: 결과}를 돌려준다
  window.okbmLoungeTop3Put = async function (postId, spotIds) {
    const c = sb();
    if (!c) throw new Error('no_client');
    const answers = (spotIds || []).filter(Boolean).slice(0, 3).map(function (sid) {
      const s = spotById(sid);
      return { key: 's:' + sid, label: spotName(s) || String(sid) };
    });
    const old = await q(c.rpc('okbm_top3_results', { p_ids: [postId] })).catch(function () { return null; });
    const before = Array.isArray(old) && old[0] && Array.isArray(old[0].mine) && old[0].mine.length ? old[0].mine : null;
    const r = await q(c.rpc('okbm_top3_submit', { p_post_id: postId, p_answers: answers }));
    if (r && r.post_id) {
      D.top3[postId] = r;
      T3[postId] = { edit: false, slots: [null, null, null], q: ['', '', ''], all: false };
      paintTop3(postId);
      if (D.status === 'ready') paintHub();
    }
    if (window.okbmPoints) window.okbmPoints.check('vote'); // 처음 답하면 투표 참여 포인트 (H32·I6)
    return { before: before, after: r };
  };
  // 그 글을 라운지 게시판에서 펼쳐 연다
  window.okbmLoungeOpenPost = function (postId) { openLoungeWindow(2, postId, null); };
  window.closeLoungeWindow = closeLoungeWindow;
  window.closeLoungeSheet = function () { closeSheet(); };
  // 지도 정보창 후기 블록(romantic-sync.js)에서 부른다. 두 페이지 부트로더에 bindLazy로 걸려 있다
  // 소식·매거진 한 건 바로 열기 (지도 첫 알림창 버튼). 아직 안 받았으면 받고 연다
  window.openLoungeNews = function (id) {
    ensureLayer();
    const go = function () { openNews(id); };
    if (D.news.some(function (x) { return String(x.id) === String(id); })) go();
    else loadAll().then(go).catch(function (err) { console.warn('[lounge.js:openLoungeNews]', err); });
  };
  window.openLoungeSpotReviews = function (spotId) { ensureLayer(); if (D.status === 'idle') loadAll(); showSpotReviews(spotId); };
  window.openSpotReviewSheet = function (spotId) {
    if (typeof window.okbmOpenSpotReviewSheet === 'function') return window.okbmOpenSpotReviewSheet(spotId);
    return openReviewSheet(spotId);
  };
  // 합친 후기 창(spot-tips.js)에서 남기면 라운지도 새로 받는다
  window.addEventListener('okbm_spot_review_saved', function (e) {
    const sid = String((e && e.detail && e.detail.spotId) || '');
    if (sid) afterReviewChange(sid);
  });
  // 달력에서 행사를 빼면(romantic-plan.js) 라운지 버튼도 맞춘다
  window.addEventListener('okbm_plan_events_changed', function (e) {
    const id = String((e && e.detail && e.detail.id) || '');
    const ev = id && findEvent(id);
    if (ev) repaintSlot('[data-cal-slot]', id, calSlotInner(ev));
  });
  window.addEventListener('okbm_ugc_report_result', onUgcResult);
  window.addEventListener('okbm_ugc_blocked', onUgcResult);
  // 신고 검수함(romantic-sync.js)에서 지운 라운지 글·댓글·후기를 캐시에서도 뺀다
  window.addEventListener('okbm_lounge_content_deleted', function (e) {
    const d = (e && e.detail) || {};
    const id = String(d.id || '');
    if (!id) return;
    if (d.type === 'lounge_post') dropPost(id);
    else if (d.type === 'lounge_comment') {
      let found = false;
      Object.keys(D.comments).forEach(function (pid) {
        const before = D.comments[pid].length;
        D.comments[pid] = D.comments[pid].filter(function (c) { return String(c.id) !== id; });
        if (D.comments[pid].length !== before) { found = true; forEachPost(pid, function (p) { p.comments_count = Math.max(0, (Number(p.comments_count) || 0) - 1); }); }
      });
      // 댓글을 안 펼쳐 본 글이면 어느 글인지 몰라서 목록을 새로 받아 개수를 맞춘다
      if (!found && postsBy.all) loadPosts('all').catch(function () {}).then(function () { if (D.status === 'ready') renderBoard(); });
    } else if (d.type === 'spot_review') {
      const keep = function (r) { return String(r.id) !== id; };
      if (D.recent) D.recent = D.recent.filter(keep);
      if (D.spotRev && D.spotRev.reviews) D.spotRev.reviews = D.spotRev.reviews.filter(keep);
      const jobs = [loadTop().catch(function () {})];
      if (S.revSpot) jobs.push(loadSpotReviews(S.revSpot, false).catch(function () {})); // 평균·개수도 새로
      // 후기는 다시 받은 뒤 한 번만 그린다(예전에는 바로 한 번 + 받은 뒤 한 번)
      Promise.all(jobs).then(function () { if (D.status === 'ready') renderAll(); });
      return;
    }
    if (D.status === 'ready') renderBoard();
  });
  window.okbmLoungeRerender = function () { if (D.status === 'ready') renderAll(); };
  // 차단·신고로 숨길 글이 바뀌면 라운지도 다시 거른다
  (function wrapCommunityRerender() {
    const orig = window.rerenderCommunityFeedsNow;
    if (typeof orig !== 'function' || orig.__okbmLounge) return;
    const wrapped = function () {
      const r = orig.apply(this, arguments);
      try { window.okbmLoungeRerender(); } catch (e) { console.warn('[lounge.js:rerenderCommunityFeedsNow]', e); }
      return r;
    };
    wrapped.__okbmLounge = true;
    window.rerenderCommunityFeedsNow = wrapped;
  })();
  window.addEventListener('okbm_admin_flag', onAdminFlag);
  document.addEventListener('keydown', onKey);
  window.addEventListener('message', onInstaMeasure);
  window.addEventListener('resize', onResize);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
