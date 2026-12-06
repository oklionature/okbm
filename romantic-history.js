


/**
 * 🏕️ 낭만루트 낭만보관함(History) 전담 코어 엔진 (romantic-history.js)
 * - 스마트폰 대용량 IndexedDB(okbm_vault_db) 사진 영구 저장 & 텍스트 분리 하이브리드 캐시 엔진
 * - 3D 엽서 ↔ 피드 목록 ↔ 피드 상세 ↔ 낭만 일지 100% 실시간 사진 & 글 동기화
 * - 야영 캘린더 (연/월 이동, 보관함 완료일 ★ / 계획일 ⚑ 완벽 분리 표시)
 * - 일지 본문 / 사진 수정 지원 (위치·날짜는 패킹계획에서 확정 후 잠금)
 * - [5대 하단독 완성 체계]: 낭만기록 · 피드 · 스튜디오 · 클리어맵 · 마이리포트
 * - 피드 카드 상단 [···] 액션바 (1초 일지수정, 스튜디오 인출, 공유, 삭제) 탑재
 */

(function() {
  if (!document.getElementById('basecamp-flip-core-style')) {
    var style = document.createElement('style');
    style.id = 'basecamp-flip-core-style';
    style.innerHTML = `
      :root { --okbm-status-top: max(32px, env(safe-area-inset-top, 32px)); }
      html.okbm-web { --okbm-status-top: env(safe-area-inset-top, 0px); }
      .postcard-3d-wrapper {
        perspective: 1200px !important;
        transform-style: preserve-3d !important;
        will-change: auto !important;
        transition: transform 0.42s cubic-bezier(0.16, 1, 0.3, 1) !important;
        -webkit-tap-highlight-color: transparent !important;
        -webkit-font-smoothing: antialiased !important;
        -moz-osx-font-smoothing: grayscale !important;
        transform: translateZ(0) !important;
      }
      .postcard-3d-wrapper.flipped {
        will-change: transform !important;
        transform: rotateY(180deg) translateZ(0) !important;
      }
     .postcard-face-front, .postcard-face-back {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        border-radius: 12px !important;
        overflow: hidden !important;
        backface-visibility: hidden !important;
        -webkit-backface-visibility: hidden !important;
        transform-style: preserve-3d !important;
        box-sizing: border-box !important;
        contain: layout paint;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
      }
      .postcard-face-front {
        transform: rotateY(0deg) !important;
        z-index: 2 !important;
      }
      .postcard-face-back {
        transform: rotateY(180deg) !important;
        z-index: 1 !important;
      }

      /* 🎬 [릴스 피드 최적화 고속 렌더링 클래스군] */
      .reel-vertical-container {
        flex: 1 1 0% !important;
        width: 100% !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        overflow-y: auto !important;
        overflow-x: hidden !important;
        scroll-snap-type: y mandatory !important;
        -webkit-overflow-scrolling: touch !important;
        scrollbar-width: none !important;
        position: relative !important;
        z-index: 10 !important;
        overscroll-behavior: none !important;
        touch-action: pan-y !important;
        contain: content !important;
        background: #000000 !important;
      }
      .reel-vertical-container::-webkit-scrollbar { display: none !important; }
      .reel-vertical-container,
      .reel-vertical-container * {
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      .reel-page-snap {
        width: 100% !important;
        height: 100% !important;
        min-height: 100% !important;
        max-height: 100% !important;
        scroll-snap-align: start !important;
        scroll-snap-stop: always !important;
        position: relative !important;
        overflow: hidden !important;
        display: block !important;
        box-sizing: border-box !important;
        flex-shrink: 0 !important;
        contain: content !important;
        content-visibility: visible !important;
        touch-action: pan-y !important;
        background: #000000 !important;
      }

      .reel-header-row {
        position: absolute !important;
        top: var(--okbm-status-top) !important;
        left: 0 !important;
        right: 0 !important;
        width: 100% !important;
        height: auto !important;
        min-height: 52px !important;
        padding-top: 6px !important;
        padding-left: 14px !important;
        padding-right: 14px !important;
        padding-bottom: 28px !important;
        display: flex !important;
        justify-content: space-between !important;
        align-items: center !important;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 60%, transparent 100%) !important;
        z-index: 400 !important;
        isolation: isolate !important;
        transform: none !important;
        -webkit-transform: none !important;
        content-visibility: visible !important;
        border-bottom: none !important;
        box-sizing: border-box !important;
        pointer-events: none !important;
        flex-shrink: 0 !important;
      }

      .reel-media-stage {
        position: absolute !important;
        inset: 0 !important;
        width: 100% !important;
        height: 100% !important;
        display: block !important;
        background: #000000 !important;
        overflow: hidden !important;
        padding: 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        z-index: 1 !important;
      }

      .reel-media-stage > div,
      .reel-horizontal-track,
      .reel-horizontal-track > div,
      .reel-photo-target {
        border-radius: 0 !important;
        overflow: hidden !important;
        transform: translateZ(0) !important;
        -webkit-transform: translateZ(0) !important;
      }

      .postcard-face-front {
        transform: rotateY(0deg) translateZ(1px) !important;
        -webkit-transform: rotateY(0deg) translateZ(1px) !important;
        z-index: 2 !important;
        border-radius: 12px !important;
        overflow: hidden !important;
      }

      .postcard-face-back {
        transform: rotateY(180deg) translateZ(1px) !important;
        -webkit-transform: rotateY(180deg) translateZ(1px) !important;
        z-index: 1 !important;
        border-radius: 12px !important;
        overflow: hidden !important;
      }

      .reel-horizontal-track {
        display: flex !important;
        flex-direction: row !important;
        flex-wrap: nowrap !important;
        width: 100% !important;
        height: 100% !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        scroll-snap-type: x mandatory !important;
        -webkit-overflow-scrolling: touch !important;
        scrollbar-width: none !important;
        box-sizing: border-box !important;
        touch-action: pan-x pan-y !important;
        overscroll-behavior-x: contain !important;
        contain: content !important;
      }
      .reel-horizontal-track::-webkit-scrollbar { display: none !important; }

      .reel-horizontal-track > div {
        flex: 0 0 100% !important;
        min-width: 100% !important;
        max-width: 100% !important;
        width: 100% !important;
        height: 100% !important;
        scroll-snap-align: start !important;
        scroll-snap-stop: always !important;
        position: relative !important;
        overflow: hidden !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        box-sizing: border-box !important;
        background: #000000 !important;
      }

      .reel-photo-target {
        width: auto !important;
        height: auto !important;
        max-width: 100% !important;
        max-height: 100% !important;
        min-width: 0 !important;
        min-height: 0 !important;
        object-fit: contain !important;
        object-position: center center !important;
        display: block !important;
        pointer-events: none !important;
        margin: 0 !important;
        padding: 0 !important;
        background: #000000 !important;
        aspect-ratio: auto !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        flex: 0 1 auto !important;
      }
      .reel-horizontal-track .reel-photo-target,
      #mapHeroPhotoTrack .reel-photo-target {
        opacity: 0 !important;
        transition: opacity 0.32s cubic-bezier(0.22, 1, 0.36, 1) !important;
      }
      .reel-horizontal-track .reel-photo-target.is-photo-ready,
      #mapHeroPhotoTrack .reel-photo-target.is-photo-ready {
        opacity: 1 !important;
      }
      @media (prefers-reduced-motion: reduce) {
        .reel-horizontal-track .reel-photo-target,
        #mapHeroPhotoTrack .reel-photo-target {
          opacity: 1 !important;
          transition: none !important;
        }
      }
      .reel-photo-target.is-portrait,
      .reel-photo-target.is-portrait-crop {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: cover !important;
        aspect-ratio: auto !important;
        background: #000000 !important;
      }
      .reel-photo-target.is-keep-ratio,
      .reel-photo-target.is-square,
      .reel-photo-target.is-landscape {
        object-fit: contain !important;
        object-position: center center !important;
        width: auto !important;
        height: auto !important;
        min-width: 0 !important;
        min-height: 0 !important;
        max-width: 100% !important;
        max-height: 100% !important;
        background: #000000 !important;
      }

      .reel-page-snap {
        width: 100% !important;
        height: 100% !important;
        min-height: 100% !important;
        max-height: 100% !important;
        scroll-snap-align: start !important;
        scroll-snap-stop: always !important;
        position: relative !important;
        overflow: hidden !important;
        display: flex !important;
        flex-direction: column !important;
        box-sizing: border-box !important;
        flex-shrink: 0 !important;
        contain: content !important;
        content-visibility: visible !important;
        touch-action: pan-y !important;
        background: #000000 !important;
      }

      .reel-page-snap[data-vault-intro="1"] {
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 36px !important;
        padding: 32px 28px !important;
        background: #000000 !important;
        text-align: center !important;
        box-sizing: border-box !important;
      }
      .reel-page-snap[data-vault-intro="1"] .vault-intro-next {
        position: absolute !important;
        left: 0 !important;
        right: 0 !important;
        bottom: calc(24px + env(safe-area-inset-bottom, 0px)) !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        gap: 2px !important;
        color: #94a3b8 !important;
        font-size: 0.8rem !important;
        font-weight: 700 !important;
        pointer-events: none !important;
      }
      .reel-page-snap[data-vault-intro="1"] .vault-intro-next svg {
        animation: okbmVaultIntroNudge 1.8s ease-in-out infinite;
      }
      @keyframes okbmVaultIntroNudge {
        0%, 100% { transform: translateY(0); opacity: 0.55; }
        50% { transform: translateY(-6px); opacity: 1; }
      }
      @media (prefers-reduced-motion: reduce) {
        .reel-page-snap[data-vault-intro="1"] .vault-intro-next svg { animation: none; }
      }
      /* 첫 장: 플로깅·배지 소식 (okbmVaultIntroSnapHtml) */
      .reel-page-snap.okbm-fi { display: block !important; padding: 0 !important; gap: 0 !important; text-align: center !important; color: #f2f2f3 !important; }
      .okbm-fi .fi-head { position: absolute; left: 0; right: 60px; top: calc(var(--okbm-status-top, 0px) + 4px); display: flex; align-items: center; gap: 2px; padding: 0 0 0 4px; text-align: left; z-index: 4; }
      .okbm-fi .fi-ring { position: relative; display: block; flex: none; z-index: 0; }
      .okbm-fi .fi-ring svg { display: block; width: 100%; height: auto; }
      .okbm-fi .fi-ring::before { content: ""; position: absolute; left: 19.3%; top: 21.7%; width: 61.4%; height: 59.6%; border-radius: 50%; background: #0b0e14; z-index: -1; }
      .okbm-fi .fi-who { min-width: 0; }
      .okbm-fi .fi-l1 { display: flex; align-items: center; gap: 5px; font-size: 0.95rem; font-weight: 900; white-space: nowrap; }
      .okbm-fi .fi-l1 small { font-size: 0.78rem; font-weight: 600; color: rgba(255,255,255,0.78); }
      .okbm-fi .fi-l2 { margin-top: 2px; font-size: 0.8rem; font-weight: 700; color: #cbd5e1; }
      .okbm-fi .fi-main { position: absolute; left: 18px; right: 18px; max-width: 440px; margin: 0 auto; top: calc(var(--okbm-status-top, 0px) + 74px); bottom: 14px; display: flex; flex-direction: column; justify-content: center; gap: clamp(10px, 2.2vh, 20px); }
      .okbm-fi .fi-top { text-align: left; }
      .okbm-fi .fi-eb { font-family: Oswald, 'Avenir Next Condensed', 'Arial Narrow', sans-serif; font-size: 0.74rem; font-weight: 600; letter-spacing: 0.28em; color: #6ee7b7; }
      .okbm-fi .fi-en { margin-top: 2px; font-family: Oswald, 'Avenir Next Condensed', 'Arial Narrow', sans-serif; font-size: clamp(1.25rem, 6vw, 1.45rem); font-weight: 700; line-height: 1.1; color: #fff; white-space: nowrap; }
      .okbm-fi .fi-ko { margin-top: 6px; font-size: 1rem; font-weight: 800; color: #d1fae5; letter-spacing: -0.3px; }
      .okbm-fi .fi-feat { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
      .okbm-fi .fi-feat > div { background: #0d0f12; border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; padding: 10px 6px 11px; display: flex; flex-direction: column; align-items: center; }
      .okbm-fi .fi-fv { height: clamp(84px, 13vh, 104px); width: 100%; display: flex; align-items: center; justify-content: center; }
      .okbm-fi .fi-bdg { display: block; height: 100%; aspect-ratio: 100 / 114; }
      .okbm-fi .fi-bdg svg { display: block; width: 100%; height: 100%; }
      .okbm-fi .fi-pf { display: flex; flex-direction: column; align-items: center; }
      .okbm-fi .fi-pf .fi-ring { width: clamp(56px, 9vh, 64px) !important; }
      .okbm-fi .fi-pf b { margin-top: 1px; font-size: 0.72rem; font-weight: 900; color: #fff; }
      .okbm-fi .fi-pf em { font-style: normal; font-size: 0.62rem; color: #a1a1aa; white-space: nowrap; }
      .okbm-fi .fi-mc { position: relative; display: block; height: 100%; aspect-ratio: 80 / 104; border-radius: 10px; border: 3px solid #34d399; background: #111 url('https://pub-13ec7c39d2394ecc879bb2ed4b86a43c.r2.dev/feed/official/pack_20261017_m6oadd-01.jpg') center / cover; box-sizing: border-box; }
      .okbm-fi .fi-mc i { position: absolute; left: 50%; bottom: 6px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 2px; padding: 2px 7px 2px 5px; border-radius: 999px; background: rgba(4,30,20,0.85); border: 1px solid rgba(52,211,153,0.55); color: #a7f3d0; font-style: normal; font-size: 0.66rem; font-weight: 800; white-space: nowrap; }
      .okbm-fi .fi-mc i svg { width: 11px; height: 11px; color: #34d399; }
      .okbm-fi .fi-feat p { margin: 8px 0 0; font-size: 0.72rem; color: #d1d1d6; line-height: 1.4; word-break: keep-all; }
      .okbm-fi .fi-feat p b { display: block; color: #fff; font-size: 0.75rem; }
      .okbm-fi .fi-ladder { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; width: 86%; margin: 0 auto; }
      .okbm-fi .fi-ladder svg { display: block; width: 100%; height: auto; }
      .okbm-fi .fi-ladder .lock { opacity: 0.55; }
      .okbm-fi .fi-how { text-align: left; background: #0d0f12; border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 12px 14px; font-size: 0.84rem; line-height: 1.5; color: #e5e7eb; }
      .okbm-fi .fi-how > b { color: #fff; }
      .okbm-fi .fi-how ol { list-style: none; margin: 6px 0 0; padding: 0; display: flex; flex-direction: column; gap: 4px; }
      .okbm-fi .fi-how li { display: flex; gap: 8px; align-items: flex-start; }
      .okbm-fi .fi-how li b { color: #fff; }
      .okbm-fi .fi-how li i { flex: none; width: 19px; height: 19px; margin-top: 1px; border-radius: 50%; background: #34d399; color: #04261a; font-style: normal; font-size: 0.72rem; font-weight: 900; display: grid; place-items: center; }
      .reel-page-snap[data-vault-intro="1"] .vault-intro-close {
        position: absolute !important;
        top: calc(var(--okbm-status-top, 0px) + 10px) !important;
        right: 14px !important;
        z-index: 30 !important;
        width: 36px !important;
        height: 36px !important;
        margin: 0 !important;
        padding: 0 !important;
        border-radius: 50% !important;
        border: 1px solid rgba(255,255,255,0.22) !important;
        background: rgba(255,255,255,0.08) !important;
        color: #ffffff !important;
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        cursor: pointer !important;
        pointer-events: auto !important;
        -webkit-tap-highlight-color: transparent !important;
      }

      .romantic-history-content {
        width: 100% !important;
        max-width: 100% !important;
        margin: 0 !important;
      }
      .reel-media-stage {
        position: relative !important;
        inset: auto !important;
        flex: 1 1 0% !important;
        height: auto !important;
        width: 100% !important;
        min-height: 0 !important;
        display: block !important;
        background: #000000 !important;
        overflow: hidden !important;
        border-radius: 0 !important;
        padding: 0 !important;
        margin: 0 !important;
        box-sizing: border-box !important;
        z-index: 1 !important;
      }
      .history-tab-route .reel-media-stage {
        position: absolute !important;
        top: var(--okbm-status-top) !important;
        bottom: 0 !important;
        left: 0 !important;
        right: 0 !important;
        flex: none !important;
        width: 100% !important;
        height: auto !important;
        max-width: none !important;
      }
      .reel-media-stage .postcard-face-front,
      .reel-media-stage .postcard-face-back {
        border-radius: 0 !important;
      }
      .postcard-template-container {
        width: 100% !important;
        height: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: center !important;
        justify-content: center !important;
        padding: calc(56px + 10px) 16px var(--okbm-feed-bottom-space, 148px) 16px !important;
        box-sizing: border-box !important;
        overflow: hidden !important;
        background: #000000 !important;
      }
      .postcard-template-container .tmpl-card-base,
      .postcard-template-container .ready-shot-card-vector,
      .postcard-template-container .photo-overlay-card,
      .postcard-face-back .tmpl-card-base,
      .postcard-face-back .ready-shot-card-vector,
      .postcard-face-back .photo-overlay-card,
      .postcard-face-front .tmpl-card-base {
        width: 100% !important;
        max-width: 330px !important;
        max-height: 100% !important;
        aspect-ratio: 3 / 4 !important;
        margin: auto !important;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.9) !important;
        flex-shrink: 1 !important;
      }
      .postcard-template-container .reel-photo-target,
      .postcard-face-back .reel-photo-target {
        max-width: 330px !important;
        max-height: 100% !important;
        aspect-ratio: 3 / 4 !important;
        object-fit: contain !important;
        border-radius: 14px !important;
        box-shadow: 0 12px 30px rgba(0, 0, 0, 0.9) !important;
      }
      .postcard-face-front .reel-horizontal-track .reel-photo-target {
        max-width: 100% !important;
        max-height: 100% !important;
        width: auto !important;
        height: auto !important;
        aspect-ratio: auto !important;
        border-radius: 0 !important;
        box-shadow: none !important;
        background: #000000 !important;
      }
      .postcard-face-front .reel-horizontal-track .reel-photo-target.is-portrait,
      .postcard-face-front .reel-horizontal-track .reel-photo-target.is-portrait-crop {
        width: 100% !important;
        height: 100% !important;
        max-width: 100% !important;
        max-height: 100% !important;
        object-fit: cover !important;
        aspect-ratio: auto !important;
      }
      .postcard-face-front .reel-horizontal-track .reel-photo-target.is-keep-ratio,
      .postcard-face-front .reel-horizontal-track .reel-photo-target.is-square,
      .postcard-face-front .reel-horizontal-track .reel-photo-target.is-landscape {
        object-fit: contain !important;
      }
      .reel-status-bar-shield,
      .history-status-bar-scrim {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        height: var(--okbm-status-top) !important;
        background: #000000 !important;
        z-index: 1000010 !important;
        pointer-events: none !important;
        display: block !important;
      }
      .history-tab-route .reel-page-snap > .reel-header-row {
        position: absolute !important;
        top: var(--okbm-status-top) !important;
        left: 0 !important;
        right: 0 !important;
        height: auto !important;
        min-height: 52px !important;
        padding-top: 6px !important;
        padding-left: 14px !important;
        padding-right: 14px !important;
        padding-bottom: 28px !important;
        z-index: 400 !important;
        isolation: isolate !important;
        transform: none !important;
        -webkit-transform: none !important;
        content-visibility: visible !important;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 60%, transparent 100%) !important;
        border-bottom: none !important;
        pointer-events: none !important;
      }
      /* 사진 장수 알약(+ 버튼 왼쪽)이 있으면 글쓴이·장소 줄이 그 앞에서 끊기게 */
      .reel-page-snap:has(> .okbm-feed-photo-count) > .reel-header-row > div:first-child {
        margin-right: 94px !important;
      }
      /* 장소 이름 말줄임(feed-extras.js 100vw-130px)도 알약 앞에서: 글쓴이 사진 60px + 알약·+ 108px + 여백 12px */
      #romanticHistoryModal .reel-page-snap:has(> .okbm-feed-photo-count) .js-feed-spot-map {
        max-width: calc(100vw - 180px) !important;
      }
      .history-tab-route .reel-page-snap > .reel-header-row button,
      .history-tab-route .reel-page-snap > .reel-header-row a {
        pointer-events: auto !important;
        position: relative !important;
        z-index: 401 !important;
        touch-action: manipulation !important;
      }

      .reel-bottom-interactive-bar {
        position: relative !important;
        width: 100% !important;
        padding: 10px 14px 12px 14px !important;
        box-sizing: border-box !important;
        display: flex !important;
        flex-direction: column !important;
        gap: 6px !important;
        background: #000000 !important;
        border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
        z-index: 10 !important;
        pointer-events: auto !important;
        flex-shrink: 0 !important;
        font-size: 0.80rem !important;
      }
      .history-tab-route .reel-bottom-interactive-bar {
        position: absolute !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        padding: 28px 14px 10px 14px !important;
        font-size: 0.80rem !important;
        min-height: calc(28px + 32px + 6px + 1.4em * 3 + 8px + 10px) !important;
        background: linear-gradient(to top, rgba(0,0,0,0.82), rgba(0,0,0,0.35) 62%, rgba(0,0,0,0)) !important;
        border-top: none !important;
      }
      /* 낭만피드 아래쪽 줄: 위쪽 줄과 무게를 맞춘다(아이콘 20px, 숫자 0.8rem, 글 0.88rem, 댓글 0.76rem). 폰에서 본문이 잘려 한 단계씩 줄였다 */
      .history-tab-route .reel-bottom-interactive-bar > div:first-of-type > div:first-child svg,
      .history-tab-route .reel-bottom-interactive-bar [data-save-feed] svg,
      .history-tab-route .reel-bottom-interactive-bar button[title="더보기"] svg { width: 20px !important; height: 20px !important; }
      .history-tab-route .reel-bottom-interactive-bar > div:first-of-type > div:first-child { gap: 14px !important; }
      .history-tab-route .reel-bottom-interactive-bar > div:first-of-type > div:first-child > button { margin: 0 !important; padding: 4px 0 !important; gap: 5px !important; }
      .history-tab-route .reel-bottom-interactive-bar > div:first-of-type > div:last-child { gap: 10px !important; }
      .history-tab-route .reel-bottom-interactive-bar .js-feed-star-count,
      .history-tab-route .reel-bottom-interactive-bar .okbm-cmt-count { font-size: 0.8rem !important; font-family: inherit !important; }
      .history-tab-route .reel-bottom-interactive-bar [data-share-feed],
      .history-tab-route .reel-bottom-interactive-bar [data-save-feed] { min-width: 30px !important; min-height: 32px !important; justify-content: center !important; }
      .history-tab-route .reel-bottom-interactive-bar [data-save-feed]:not([style*="c084fc"]) { color: #ffffff !important; }
      .history-tab-route .reel-bottom-interactive-bar [data-share-feed]:not([style*="c084fc"]) { color: #ffffff !important; }
      .history-tab-route .reel-bottom-interactive-bar .okbm-cmt-btn { color: #ffffff !important; }
      .history-tab-route .reel-bottom-interactive-bar .okbm-cmt-btn .okbm-cmt-count { color: #ffffff !important; }
      .history-tab-route .reel-bottom-interactive-bar button[title="더보기"] { background: none !important; border: 0 !important; color: #ffffff !important; width: 30px !important; }
      .history-tab-route .reel-memo-fixed-slot,
      .history-tab-route .reel-memo-fixed-box { font-size: 0.88rem !important; }
      .history-tab-route .reel-memo-fixed-box { color: #ffffff !important; text-shadow: 0 1px 3px rgba(0,0,0,0.7) !important; }
      .history-tab-route .okbm-cmt-preview { font-size: 0.76rem !important; }
      /* 글 칸을 4줄 높이로: 댓글 한 줄이 있어도 글이 3줄까지 보이고(feed-comments.js는 2줄로 줄였다), 없으면 4줄. 칸 높이는 같아 카드마다 아이콘 줄 높이가 같다 */
      .history-tab-route .reel-memo-fixed-slot { height: calc(1.4em * 4 + 8px) !important; min-height: calc(1.4em * 4 + 8px) !important; max-height: calc(1.4em * 4 + 8px) !important; flex: 0 0 calc(1.4em * 4 + 8px) !important; }
      .history-tab-route .reel-memo-fixed-slot .reel-memo-fixed-box { -webkit-line-clamp: 4 !important; line-clamp: 4 !important; }
      /* 글 칸이 4줄이 되며 댓글 줄이 사진 넘김 점(아래 가운데)에 닿아, 아래 여백을 넓힌다 */
      .history-tab-route .reel-bottom-interactive-bar { padding-bottom: 24px !important; }
      .history-tab-route .reel-memo-fixed-slot:has(.okbm-cmt-preview:not([hidden])) .reel-memo-fixed-box { -webkit-line-clamp: 3 !important; line-clamp: 3 !important; }

      .ready-shot-memory-prompt {
        position: absolute !important;
        left: 14px !important;
        right: 14px !important;
        top: 6px !important;
        z-index: 18 !important;
        display: inline-flex !important;
        align-items: center !important;
        justify-content: center !important;
        gap: 8px !important;
        pointer-events: auto !important;
      }

      .reel-memo-fixed-slot {
        display: block !important;
        font-size: 0.80rem !important;
        height: calc(1.4em * 3 + 8px) !important;
        min-height: calc(1.4em * 3 + 8px) !important;
        max-height: calc(1.4em * 3 + 8px) !important;
        overflow: hidden !important;
        flex: 0 0 calc(1.4em * 3 + 8px) !important;
        box-sizing: border-box !important;
      }
      .reel-memo-fixed-box {
        display: -webkit-box !important;
        -webkit-box-orient: vertical !important;
        -webkit-line-clamp: 3 !important;
        line-clamp: 3 !important;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        line-height: 1.4 !important;
        font-family: 'Pretendard Variable', -apple-system, BlinkMacSystemFont, sans-serif !important;
        font-size: 0.80rem !important;
        font-weight: 500 !important;
        color: #e2e8f0 !important;
        word-break: break-all !important;
        overflow: hidden !important;
        text-overflow: ellipsis !important;
        letter-spacing: -0.01em !important;
        padding-bottom: 2px !important;
        box-sizing: border-box !important;
      }
      .okbm-feed-postcard {
        width: min(330px, 100%, calc((var(--okbm-vvh, 100dvh) - 168px) * 0.75)) !important;
        max-width: min(330px, 100%) !important;
        max-height: calc(var(--okbm-vvh, 100dvh) - 168px) !important;
        aspect-ratio: 3 / 4 !important;
        height: auto !important;
        overflow: hidden !important;
      }
      #singleTripFeedModal .reel-photo-target {
        width: 100% !important;
        height: auto !important;
        max-height: min(58dvh, calc(var(--okbm-vvh, 100dvh) - 160px)) !important;
        object-fit: contain !important;
      }

      #modalRichAfterTrip .rich-edit-scroll {
        overflow-x: hidden !important;
        touch-action: pan-y pan-x !important;
      }
      #modalRichAfterTrip .rich-photo-stage {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        display: flex !important;
        flex-direction: column !important;
        align-items: stretch !important;
      }
      #modalRichAfterTrip .rich-photo-frame {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
      }
      #modalRichAfterTrip #richPhotoSwipeTrack {
        min-width: 0 !important;
        max-width: 100% !important;
        overscroll-behavior-x: contain !important;
      }
      #modalRichAfterTrip #richPhotoSwipeTrack > div {
        flex: 0 0 100% !important;
        min-width: 100% !important;
        max-width: 100% !important;
        width: 100% !important;
      }
      #modalRichAfterTrip .rich-photo-thumb-strip {
        width: 100% !important;
        min-width: 0 !important;
        max-width: 100% !important;
        display: flex !important;
        flex-wrap: nowrap !important;
        gap: 9px !important;
        overflow-x: auto !important;
        overflow-y: hidden !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-x !important;
        overscroll-behavior-x: contain !important;
        scrollbar-width: thin;
      }
      #modalRichAfterTrip .rich-photo-thumb {
        flex: 0 0 54px !important;
        touch-action: pan-x !important;
      }
    `;
    document.head.appendChild(style);
  }

  // 🧰 [공통 유틸리티] romantic-sync.js window.* 버전 참조
  var safeGetJSON = function(key, defaultVal) {
    return (typeof window.safeGetJSON === 'function') ? window.safeGetJSON(key, defaultVal) : (function() {
      try { var item = localStorage.getItem(key); return item ? JSON.parse(item) : defaultVal; } catch (e) { return defaultVal; }
    })();
  };

  var escapeHtml = function(text) {
    // 전역 escapeHtml(romantic-sync.js)이 아직 없어도 이스케이프는 반드시 한다.
    if (typeof window.escapeHtml === 'function') return window.escapeHtml(text);
    return String(text == null ? '' : text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  var okbmSafeImageUrl = function(url) {
    return (typeof window.okbmSafeImageUrl === 'function') ? window.okbmSafeImageUrl(url) : '';
  };
  // 화면에 보여 줄 사진은 img.romanticroute.kr로(romantic-sync.js okbmFastImageUrl)
  var okbmFastImageUrl = function(url, width) {
    return (typeof window.okbmFastImageUrl === 'function') ? window.okbmFastImageUrl(url, width) : okbmSafeImageUrl(url);
  };
  var okbmSafeExternalUrl = function(url) {
    return (typeof window.okbmSafeExternalUrl === 'function') ? window.okbmSafeExternalUrl(url) : '#';
  };

  // 📱 [세로 사진 상단 안전바까지 꽉 채우기 & 가로/정사각형 비율 유지 엔진]
  window.applySmartPhotoFit = function(img) {
    if (!img) return;
    if (img.closest && (img.closest('.postcard-template-container') || img.closest('.postcard-face-back'))) return;
    var reveal = function() {
      if (img.classList.contains('is-photo-ready')) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        img.classList.add('is-photo-ready');
        return;
      }
      requestAnimationFrame(function() {
        requestAnimationFrame(function() {
          img.classList.add('is-photo-ready');
        });
      });
    };
    var fit = function() {
      var w = img.naturalWidth || img.videoWidth || 0;
      var h = img.naturalHeight || img.videoHeight || 0;
      if (w <= 0 || h <= 0) {
        if (img.complete) reveal();
        return;
      }
      var ratio = w / h;
      var inReel = !!(img.closest && (img.closest('.reel-horizontal-track') || img.closest('#mapHeroPhotoTrack')));
      // 후기 창(#singleTripFeedModal): 세로 사진도 다 보이게 하고 높이는 화면에 맞춘다(가로폭의 4:5까지, 머리글·아래 탭 빼고)
      var inFeedModal = !!(img.closest && img.closest('#singleTripFeedModal'));
      var FEED_MODAL_MAX_H = 'min(calc(min(100vw, 440px) * 1.25), calc(var(--okbm-vvh, 100dvh) - 170px))';
      img.classList.remove('is-landscape', 'is-square', 'is-portrait', 'is-portrait-crop', 'is-keep-ratio');
      img.style.setProperty('border-radius', '0', 'important');
      img.style.setProperty('box-shadow', 'none', 'important');
      img.style.setProperty('object-position', 'center center', 'important');
      img.style.setProperty('background-color', '#000000', 'important');
      img.style.setProperty('min-width', '0', 'important');
      img.style.setProperty('min-height', '0', 'important');
      if (ratio < 0.98 && !inFeedModal) {
        // 📱 [세로사진]: 상단 안전바까지 100% 화면 꽉차게 (width: 100%, height: 100%, object-fit: cover)
        img.classList.add('is-portrait', 'is-portrait-crop');
        img.style.setProperty('width', '100%', 'important');
        img.style.setProperty('height', '100%', 'important');
        img.style.setProperty('max-width', '100%', 'important');
        img.style.setProperty('max-height', '100%', 'important');
        img.style.setProperty('object-fit', 'cover', 'important');
        img.style.removeProperty('aspect-ratio');
      } else {
        // 🖼️ [나머지들 (가로/정사각형)]: 기존 비율 및 contain 유지
        img.style.setProperty('width', inReel ? 'auto' : '100%', 'important');
        img.style.setProperty('height', 'auto', 'important');
        img.style.setProperty('max-width', '100%', 'important');
        img.style.setProperty('max-height', inReel ? '100%' : (inFeedModal ? FEED_MODAL_MAX_H : 'none'), 'important');
        img.style.setProperty('aspect-ratio', w + ' / ' + h, 'important');
        img.style.setProperty('object-fit', 'contain', 'important');
        if (ratio < 0.98) {
          img.classList.add('is-keep-ratio');
        } else if (ratio > 1.02) {
          img.classList.add('is-landscape', 'is-keep-ratio');
        } else {
          img.classList.add('is-square', 'is-keep-ratio');
        }
      }
      reveal();
    };
    if (img.complete && (img.naturalWidth || img.videoWidth)) {
      fit();
      return;
    }
    img.addEventListener('load', fit, { once: true });
    if (typeof img.decode === 'function') {
      img.decode().then(fit).catch(function() {});
    }
  };

  if (!window.__okbmHistorySafeClickBound) {
    window.__okbmHistorySafeClickBound = true;
    document.addEventListener('click', function(e) {
      var saveRich = e.target.closest('#btnSubmitRichTrip');
      if (saveRich) {
        if (typeof window.__saveRichAfterTrip === 'function') {
          window.__saveRichAfterTrip(saveRich.dataset.recordId);
        }
        return;
      }
      var richSpot = e.target.closest('.js-select-rich-spot');
      if (richSpot) {
        if (typeof window.__selectSpotForRichTrip === 'function') {
          window.__selectSpotForRichTrip(richSpot.dataset.name || '', richSpot.dataset.elev || '');
        }
        return;
      }
      var feedRow = e.target.closest('.js-open-user-feed-row');
      if (feedRow) {
        var author = feedRow.dataset.author || '';
        var feedsMap = window.__scopedUserFilteredFeedsMap && window.__scopedUserFilteredFeedsMap[author];
        if (typeof window.openSingleTripDualFeedModal === 'function') {
          window.openSingleTripDualFeedModal(feedRow.dataset.feedId, feedsMap, author);
        }
        return;
      }
      var pastRow = e.target.closest('.js-past-trip-row');
      if (pastRow) {
        if (window.__isPastTripsSelectMode) {
          if (typeof window.togglePastTripItemSelection === 'function') {
            window.togglePastTripItemSelection(pastRow.dataset.recordId, e);
          }
        } else if (typeof window.openSingleTripDualFeedModal === 'function') {
          window.openSingleTripDualFeedModal(pastRow.dataset.recordId, window.__currentScopedPastTripLogs, pastRow.dataset.tab);
        }
        return;
      }
      var starBtn = e.target.closest('[data-star-card-id]');
      if (starBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
        if (typeof window.toggleFeedStar === 'function') {
          window.toggleFeedStar(starBtn.getAttribute('data-star-card-id') || '', e);
        }
        return;
      }
      var shareFeedBtn = e.target.closest('[data-share-feed]');
      if (shareFeedBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.shareCurrentFeed === 'function') {
          window.shareCurrentFeed(
            shareFeedBtn.getAttribute('data-feed-id') || '',
            shareFeedBtn.getAttribute('data-spot') || '',
            shareFeedBtn.getAttribute('data-memo') || ''
          );
        } else {
          if (navigator.clipboard) {
            navigator.clipboard.writeText(location.href);
            if (typeof showToast === 'function') showToast('피드 링크가 복사되었습니다.', 'success');
          }
        }
        return;
      }
      var saveFeedBtn = e.target.closest('[data-save-feed]');
      if (saveFeedBtn) {
        e.preventDefault();
        e.stopPropagation();
        if (typeof window.toggleSaveFeed === 'function') {
          window.toggleSaveFeed(saveFeedBtn.getAttribute('data-feed-id') || '', e);
        }
        return;
      }
    }, true);
    document.addEventListener('touchstart', function(e) {
      var starTouch = e.target.closest('[data-star-card-id][data-star-stop-touch]');
      if (starTouch) {
        e.stopPropagation();
        if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
      }
    }, true);
  }

  var triggerHaptic = function(duration) {
    if (typeof window.triggerHaptic === 'function') return window.triggerHaptic(duration);
    if (typeof window !== 'undefined' && 'navigator' in window && typeof navigator.vibrate === 'function') {
      try {
        if (navigator.userActivation ? navigator.userActivation.hasBeenActive : true) {
          navigator.vibrate(duration || 12);
        }
      } catch (e) {}
    }
  };

  window.handleFeedImageError = function(img) {
    if (!img) return;
    // img.romanticroute.kr에서 못 받으면 원래 r2.dev 주소로 한 번 더 받는다
    if (window.okbmImageRetryOriginal && window.okbmImageRetryOriginal(img)) {
      img.onerror = function() { this.onerror = null; window.handleFeedImageError(this); };
      return;
    }
    if (img.__handledVideoStill) return;
    img.__handledVideoStill = true;

    var src = img.getAttribute('src') || '';
    if (!src || src.startsWith('data:') || src === location.href) return;

    var video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = src;

    var showFallback = function() {
      img.style.display = 'none';
      var parent = img.parentElement;
      if (parent && !parent.querySelector('.feed-img-fallback')) {
        var fallback = document.createElement('div');
        fallback.className = 'feed-img-fallback';
        fallback.style.cssText = 'width:100%; height:100%; min-height:200px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:8px; background:#07090e; color:#64748b; padding:20px; box-sizing:border-box; text-align:center;';
        fallback.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:28px; height:28px; color:#38bdf8; opacity:0.6;"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg><span style="font-size:0.72rem; color:#94a3b8; font-weight:700;">사진을 불러올 수 없습니다</span>';
        parent.appendChild(fallback);
      }
    };

    var onCanPlay = function() {
      try {
        var canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 360;
        canvas.height = video.videoHeight || 480;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        var stillUrl = canvas.toDataURL('image/jpeg', 0.85);
        if (stillUrl && stillUrl.length > 500) {
          img.src = stillUrl;
          img.style.display = 'block';
          if (typeof window.applySmartPhotoFit === 'function') window.applySmartPhotoFit(img);
          return;
        }
      } catch (e) { console.warn('[romantic-history.js:handleFeedImageError canvas]', e); }

      try {
        video.style.cssText = img.style.cssText;
        video.className = img.className;
        video.autoplay = false;
        video.currentTime = 0.1;
        if (img.parentElement) {
          img.parentElement.replaceChild(video, img);
        }
        if (typeof window.applySmartPhotoFit === 'function') window.applySmartPhotoFit(video);
      } catch (err) {
        console.warn('[romantic-history.js:handleFeedImageError replaceChild]', err);
        showFallback();
      }
    };

    video.addEventListener('loadeddata', function() {
      video.currentTime = 0.1;
    }, { once: true });

    video.addEventListener('seeked', onCanPlay, { once: true });
    video.addEventListener('error', showFallback, { once: true });

    var clearFeedImgErrWatch = function() {
      if (img.__feedImgErrTimer) {
        clearTimeout(img.__feedImgErrTimer);
        img.__feedImgErrTimer = null;
      }
      if (img.__feedImgErrObserver) {
        try { img.__feedImgErrObserver.disconnect(); } catch (obsErr) {}
        img.__feedImgErrObserver = null;
      }
    };

    img.__feedImgErrTimer = setTimeout(function() {
      img.__feedImgErrTimer = null;
      if (img.__feedImgErrObserver) {
        try { img.__feedImgErrObserver.disconnect(); } catch (obsErr) {}
        img.__feedImgErrObserver = null;
      }
      if (!img.isConnected) return;
      if (!img.complete || img.style.display === 'none') {
        showFallback();
      }
    }, 4500);

    if (typeof MutationObserver === 'function' && img.parentNode) {
      img.__feedImgErrObserver = new MutationObserver(function() {
        if (img.isConnected) return;
        clearFeedImgErrWatch();
        try {
          video.removeAttribute('src');
          video.load();
        } catch (videoErr) {}
      });
      img.__feedImgErrObserver.observe(img.parentNode, { childList: true });
    }
  };

  var HISTORY_VEC_ICONS = {
    stars: '<svg viewBox="0 0 24 24" fill="none" stroke="#fde047" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:13px; height:13px; vertical-align:-2px; margin-right:2.5px; flex-shrink:0;"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:12px; height:12px; vertical-align:-1px; margin-right:2px; flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    flag: '<svg viewBox="0 0 24 24" style="width:13px; height:13px; color:#f43f5e; vertical-align:-2px;" fill="currentColor"><path d="M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z"/></svg>',
    star: '<svg viewBox="0 0 24 24" style="width:13px; height:13px; color:#f59e0b; vertical-align:-2px;" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    backpack: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:14px; height:14px; flex-shrink:0;"><path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M12 2v5M8 2h8M8 15h8v4H8z"/></svg>'
  };

  var HISTORY_TOAST_VEC = {
    lock: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#f43f5e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    camera: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    globe: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#fde047" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
    check: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#34d399" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    compass: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
    link: '<svg viewBox="0 0 24 24" style="width:14px;height:14px;vertical-align:-2px;margin-right:5px;flex-shrink:0;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
  };

  if (!document.getElementById('basecamp-soft-ambient-fx-style')) {
    var fxStyle = document.createElement('style');
    fxStyle.id = 'basecamp-soft-ambient-fx-style';
    fxStyle.innerHTML = `
      @keyframes card_edge_sharp_pulse {
        0% { opacity: 0; box-shadow: 0 0 0px var(--edge-color), inset 0 0 0px var(--edge-color); }
        35% { opacity: 1; box-shadow: 0 0 6px 1px var(--edge-color), inset 0 0 3px var(--edge-color); }
        100% { opacity: 0; box-shadow: 0 0 10px 2px var(--edge-color), inset 0 0 5px var(--edge-color); }
      }
      .card-05mm-edge-layer {
        position: absolute !important;
        inset: -1px !important;
        width: calc(100% + 2px) !important;
        height: calc(100% + 2px) !important;
        border-radius: 16px !important;
        border: 1.5px solid var(--edge-color) !important;
        pointer-events: none !important;
        z-index: 999999 !important;
        box-sizing: border-box !important;
        opacity: 0;
      }
    `;
    document.head.appendChild(fxStyle);
  }

  window.EDGE_05MM_COLORS = ['#38bdf8', '#34d399', '#fbbf24', '#f43f5e', '#c084fc', '#fb923c', '#a3e635', '#ffffff'];


  // 💾 [복원 통로 단일화] IndexedDB(okbm_vault_db) 좀비 캐시를 전면 차단합니다.
  // 과거에는 IndexedDB에 남아있던 낡은 스냅샷이 앱 재시작 시 localStorage/메모리를
  // 덮어쓰면서 "방금 수정/삭제한 내용이 다시 살아나는" 원인이 되었습니다.
  // 이제 캐시 경로는 localStorage('okbm_packing_history') 단 1개로 일원화합니다.
  // 아래 두 함수는 기존 호출부(여러 파일에 흩어져 있음)를 깨뜨리지 않기 위해
  // 시그니처만 유지한 채 완전한 무동작(no-op)으로 남겨둡니다.
  window.__memoryStore = window.__memoryStore || {};






  window.safeGetStorage = function(key, defaultVal) {
    if (window.__memoryStore && window.__memoryStore[key] !== undefined && window.__memoryStore[key] !== null) {
      return window.__memoryStore[key];
    }
    return safeGetJSON(key, defaultVal);
  };

  window.safeSetStorage = function(key, value) {
    var rawObj = (typeof value === 'string' ? JSON.parse(value) : value);
    window.__memoryStore = window.__memoryStore || {};
    window.__memoryStore[key] = rawObj;
    // 🛡️ [성능 패치] 메모리 스토어 키 수 제한
    var storeKeys = Object.keys(window.__memoryStore);
    if (storeKeys.length > 50) {
      // 가장 먼저 추가된 키부터 삭제 (단, 핵심 키는 보존)
      var protectedKeys = ['okbm_packing_history', 'okbm_master_gears', 'okbm_plan_spots', 'okbm_plan_memos', 'okbm_plan_events'];
      for (var i = 0; i < storeKeys.length && Object.keys(window.__memoryStore).length > 50; i++) {
        if (protectedKeys.indexOf(storeKeys[i]) === -1) {
          delete window.__memoryStore[storeKeys[i]];
        }
      }
    }
    if (typeof window.okbmSafeSetItem === 'function') {
      window.okbmSafeSetItem(key, JSON.stringify(rawObj));
    } else {
      try {
        localStorage.setItem(key, JSON.stringify(rawObj));
      } catch (e) { console.warn('[romantic-history.js:safeSetStorage]', e); }
    }
  };

  var __okbmCachedFeedsTimer = 0;
  function okbmWriteCachedCommunityFeeds(feeds) {
    window.__pendingCachedCommunityFeeds = Array.isArray(feeds)
      ? feeds
      : (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : []);
    if (__okbmCachedFeedsTimer) return;
    __okbmCachedFeedsTimer = setTimeout(function() {
      __okbmCachedFeedsTimer = 0;
      var data = window.__pendingCachedCommunityFeeds;
      window.__pendingCachedCommunityFeeds = null;
      try {
        var live = Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : [];
        var liveIds = {};
        live.forEach(function(f) {
          var id = f && String(f.id || '').trim();
          if (id) liveIds[id] = true;
        });
        var topFeeds = (Array.isArray(data) ? data : []).filter(function(f) {
          if (!f) return false;
          if (f._memDeleted === true || f.isDeleted === true || f.is_deleted === true) return false;
          var id = String(f.id || '').trim();
          if (!id) return false;
          // 메모리에 서버 목록이 있으면 교집합만 캐시. 없으면 비삭제 항목만.
          if (live.length > 0 && !liveIds[id]) return false;
          return true;
        }).slice(0, 15);
        localStorage.setItem('okbm_cached_community_feeds', JSON.stringify(topFeeds));
      } catch (e) {
        console.warn('[romantic-history.js:okbmWriteCachedCommunityFeeds]', e);
      }
    }, 100);
  }
  window.okbmWriteCachedCommunityFeeds = okbmWriteCachedCommunityFeeds;

  // 🔒 [단 1개의 통로로만 서버 쓰기] feeds 테이블에 쓰는 유일한 함수입니다.
  // 이 함수 이외의 곳에서 절대로 '/rest/v1/feeds' POST를 직접 호출하지 않습니다.
  // await로 서버 응답(200 OK)을 반드시 확인하고, 실패 시 명확한 에러를 반환합니다.
  window.submitFeedPayload = async function(payload) {
    var targetUrl = window.SUPABASE_URL || (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '') || '';
    var targetKey = window.SUPABASE_ANON_KEY || (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '') || '';
    if (!targetUrl || !targetKey) {
      return { ok: false, error: 'SUPABASE_NOT_CONFIGURED' };
    }
    var safePayload = payload && typeof payload === 'object' ? Object.assign({}, payload) : {};
    delete safePayload.isDeleted;
    delete safePayload._memDeleted;
    delete safePayload.is_deleted;
    if (typeof window.okbmStripClientTombstoneFields === 'function') {
      safePayload = window.okbmStripClientTombstoneFields(safePayload);
    }
    delete safePayload.likes_count;
    delete safePayload.likes;
    // [헌법 2] 최종 관문: 레디샷은 https만 DB로 보낸다.
    if (safePayload.ready_shot_photo !== undefined && safePayload.ready_shot_photo !== null &&
        String(safePayload.ready_shot_photo).trim().indexOf('https://') !== 0) {
      safePayload.ready_shot_photo = '';
    }
    // [헌법 2] 사진은 http(s) URL만 DB로 보낸다. data:, blob: 등은 제외.
    if (Array.isArray(safePayload.photos)) {
      safePayload.photos = safePayload.photos.filter(function(url) {
        return typeof url === 'string' && /^https?:\/\//.test(url.trim());
      });
    }
    var feedHeaders = (typeof window.okbmWriteHeaders === 'function')
      ? window.okbmWriteHeaders({ Prefer: 'return=representation' })
      : null;
    if (!feedHeaders) {
      return { ok: false, error: 'LOGIN_REQUIRED' };
    }
    try {
      var res = await fetch(targetUrl + '/rest/v1/feeds', {
        method: 'POST',
        headers: feedHeaders,
        body: JSON.stringify(safePayload)
      });

      if (!res.ok) {
        var errText = '';
        try { errText = await res.text(); } catch (readErr) {}
        if (res.status === 409) {
          var patchId = String(safePayload.id || '').trim();
          if (patchId) {
            try {
              var patchRes = await fetch(targetUrl + '/rest/v1/feeds?id=eq.' + encodeURIComponent(patchId), {
                method: 'PATCH',
                headers: feedHeaders,
                body: JSON.stringify(safePayload)
              });
              if (patchRes.ok) {
                var patchData = null;
                try { patchData = await patchRes.json(); } catch (parseErr) {}
                return { ok: true, status: patchRes.status, data: patchData, conflict: true };
              }
              var patchErr = '';
              try { patchErr = await patchRes.text(); } catch (patchReadErr) {}
              console.error('[submitFeedPayload] 409 PATCH 실패 status=' + patchRes.status, patchErr);
              return { ok: false, status: patchRes.status, error: patchErr || errText || 'HTTP 409' };
            } catch (patchNetErr) {
              console.error('[submitFeedPayload] 409 PATCH 네트워크 예외:', patchNetErr);
              return { ok: false, status: 409, error: (patchNetErr && patchNetErr.message) ? patchNetErr.message : String(patchNetErr) };
            }
          }
        }
        console.error('[submitFeedPayload] 서버 저장 실패 status=' + res.status, errText);
        return { ok: false, status: res.status, error: errText || ('HTTP ' + res.status) };
      }

      var data = null;
      try { data = await res.json(); } catch (parseErr) {}
      return { ok: true, status: res.status, data: data };
    } catch (networkErr) {
      console.error('[submitFeedPayload] 네트워크 예외:', networkErr);
      return { ok: false, error: (networkErr && networkErr.message) ? networkErr.message : String(networkErr) };
    }
  };

  window.patchFeedPublishStatus = async function(recordId, isPublished) {
    var sId = String(recordId || '').trim();
    var targetUrl = window.SUPABASE_URL || (typeof SUPABASE_URL !== 'undefined' ? SUPABASE_URL : '') || '';
    var targetKey = window.SUPABASE_ANON_KEY || (typeof SUPABASE_ANON_KEY !== 'undefined' ? SUPABASE_ANON_KEY : '') || '';
    if (!targetUrl || !targetKey || !sId) {
      return { ok: false, error: 'MISSING_CONFIG' };
    }

    try {
      var res = await fetch(targetUrl + '/rest/v1/feeds?id=eq.' + encodeURIComponent(sId), {
        method: 'PATCH',
        headers: (typeof window.okbmWriteHeaders === 'function' && window.okbmWriteHeaders({ Prefer: 'return=representation' })) || {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json',
          'Prefer': 'return=representation'
        },
        body: JSON.stringify({
          is_published: Boolean(isPublished),
          updated_at: new Date().toISOString()
        })
      });

      if (!res.ok) {
        var errText = '';
        try { errText = await res.text(); } catch (readErr) {}
        console.error('[patchFeedPublishStatus] 서버 갱신 실패 status=' + res.status, errText);
        return { ok: false, status: res.status, error: errText || ('HTTP ' + res.status) };
      }

      var rows = [];
      try { rows = await res.json(); } catch (parseErr) {}
      if (!Array.isArray(rows) || rows.length === 0) {
        return { ok: false, error: 'ZERO_ROWS_UPDATED' };
      }
      return { ok: true, data: rows };
    } catch (networkErr) {
      console.error('[patchFeedPublishStatus] 네트워크 예외:', networkErr);
      return { ok: false, error: (networkErr && networkErr.message) ? networkErr.message : String(networkErr) };
    }
  };

  window.okbmApplyPublishFlag = function(recordId, nextStatus, sourceRecord) {
    var sId = String(recordId || '').trim();
    if (!sId) return;
    var published = Boolean(nextStatus);

    var stamp = function(rec) {
      if (!rec) return;
      rec.isPublished = published;
      rec.is_published = published;
    };

    if (sourceRecord) stamp(sourceRecord);

    var lists = [
      window.interactiveHistory,
      window.packingHistoryList,
      window.__allLoadedFeeds,
      window.__okbmOldPickRows,
      window.__okbmPlogPickRows,
      window.__currentScopedPastTripLogs,
      (window.__memoryStore && window.__memoryStore['okbm_packing_history']) ? window.__memoryStore['okbm_packing_history'] : null
    ];

    lists.forEach(function(list) {
      if (!Array.isArray(list)) return;
      list.forEach(function(rec) {
        if (rec && String(rec.id || '').trim() === sId) stamp(rec);
      });
    });

    var packingList = null;
    if (Array.isArray(window.interactiveHistory) && window.interactiveHistory.length > 0) {
      packingList = window.interactiveHistory;
    } else if (typeof window.safeGetStorage === 'function') {
      packingList = window.safeGetStorage('okbm_packing_history', []) || [];
    }

    if (Array.isArray(packingList)) {
      var packingHit = false;
      packingList.forEach(function(rec) {
        if (rec && String(rec.id || '').trim() === sId) {
          stamp(rec);
          packingHit = true;
        }
      });
      if (packingHit) {
        window.interactiveHistory = packingList;
        window.packingHistoryList = packingList;
        if (window.__memoryStore) window.__memoryStore['okbm_packing_history'] = packingList;
        if (typeof window.safeSetStorage === 'function') {
          window.safeSetStorage('okbm_packing_history', packingList);
        }
        try { localStorage.setItem('okbm_packing_history', JSON.stringify(packingList)); } catch (e) {}
      }
    }

    if (Array.isArray(window.__allLoadedFeeds)) {
      var feedIdx = window.__allLoadedFeeds.findIndex(function(f) {
        return f && String(f.id || '').trim() === sId;
      });
      if (feedIdx !== -1) {
        stamp(window.__allLoadedFeeds[feedIdx]);
      } else if (sourceRecord) {
        stamp(sourceRecord);
        window.__allLoadedFeeds.unshift(sourceRecord);
        // 🛡️ [메모리 누수 패치] 피드 배열 상한 200개 제한
        if (window.__allLoadedFeeds.length > 200) {
          window.__allLoadedFeeds.length = 200;
        }
      }
      try {
        okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds);
      } catch (e) {}
    }
  };

  window.okbmStrictCalendarDateKey = function(value) {
    var raw = String(value == null ? '' : value).trim();
    if (!raw || raw === 'Invalid Date') return '';
    var dateOnly = raw.split('T')[0].split(' ')[0];
    var parts = dateOnly.match(/\d+/g);
    if (!parts || parts.length < 3) return '';
    var y;
    var m;
    var d;
    if (String(parts[0]).length === 4) {
      y = parseInt(parts[0], 10);
      m = parseInt(parts[1], 10);
      d = parseInt(parts[2], 10);
    } else if (String(parts[2]).length === 4) {
      y = parseInt(parts[2], 10);
      m = parseInt(parts[0], 10);
      d = parseInt(parts[1], 10);
    } else {
      return '';
    }
    if (!y || y < 1900 || y > 2100) return '';
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return '';
    return y + '.' + String(m).padStart(2, '0') + '.' + String(d).padStart(2, '0');
  };

  window.okbmRecordCalendarDateKey = function(rec) {
    if (!rec) return '';
    var fromDate = window.okbmStrictCalendarDateKey(rec.date || rec.tripDate || rec.trip_date || '');
    if (fromDate) return fromDate;
    var y = parseInt(rec.year, 10);
    var m = parseInt(rec.month, 10);
    var d = parseInt(rec.day, 10);
    if (!y || y < 1900 || y > 2100) return '';
    if (!(m >= 1 && m <= 12 && d >= 1 && d <= 31)) return '';
    return y + '.' + String(m).padStart(2, '0') + '.' + String(d).padStart(2, '0');
  };

  window.okbmRecordIsMine = function(rec) {
    if (!rec) return false;
    var myId = '';
    try {
      myId = (typeof window.okbmGetCurrentUserId === 'function')
        ? String(window.okbmGetCurrentUserId() || '').trim()
        : '';
    } catch (eMine) { myId = ''; }
    var rowId = String(rec.user_id || rec.userId || '').trim();
    if (!rowId) return false;
    if (!myId) return false;
    if (typeof window.okbmSameAccountId === 'function') return window.okbmSameAccountId(myId, rowId);
    return myId === rowId;
  };

  window.okbmConfirmReplaceSameDayRecords = async function(dateKey) {
    var norm = window.okbmStrictCalendarDateKey(dateKey) || window.okbmRecordCalendarDateKey({ date: dateKey });
    if (!norm) return true;
    if (typeof showToast === 'function') {
      showToast('같은 날 기록이 있습니다. 삭제하겠습니까?', 'info', 2800);
    }
    await new Promise(function(resolve) { setTimeout(resolve, 400); });
    return confirm('[' + norm + '] 기존 기록을 삭제하고 새로 작성할까요?\n\n다른 날 기록은 그대로 둡니다.');
  };

  window.__savePackingHistoryRecordBody = async function(record) {
    if (!record) return null;

    var incomingReadyShot = String(
      record.readyShotPhoto ||
      record.ready_shot_photo ||
      record.customTemplatePhoto ||
      record.renderedPhoto ||
      record.cardImage ||
      (window.__tempStudioReadyShot || '')
    ).trim();
    if ((!incomingReadyShot || incomingReadyShot.length <= 10) && typeof window.resolveReadyShotPhotoUrl === 'function') {
      incomingReadyShot = String(window.resolveReadyShotPhotoUrl() || '').trim();
    }
    if ((!incomingReadyShot || incomingReadyShot.length <= 10) && typeof window.currentSharePhoto === 'string' && window.currentSharePhoto.indexOf('https://') === 0) {
      incomingReadyShot = String(window.currentSharePhoto).trim();
    }

    var normalized = window.normalizeHistoryRecord(record, 0);
    normalized.feedType = 'route';
    normalized._isLocalOwner = true;
    okbmLinkRecordToRegisteredSpot(normalized);

    if (incomingReadyShot && incomingReadyShot.length > 10) {
      normalized.readyShotPhoto = incomingReadyShot;
    }

    if (record.readyShotMode || record.ready_shot_mode) {
      normalized.readyShotMode = record.readyShotMode || record.ready_shot_mode;
    }
    if (record.readyShotPosX !== undefined) normalized.readyShotPosX = record.readyShotPosX;
    if (record.readyShotPosY !== undefined) normalized.readyShotPosY = record.readyShotPosY;
    if (record.readyShotScale !== undefined) normalized.readyShotScale = record.readyShotScale;

    var profile = safeGetJSON('user_profile', null) || safeGetJSON('okbm_user_info', null) || safeGetJSON('kakao_account', null);
    var resolvedUserId = (typeof window.okbmGetCurrentUserId === 'function')
      ? String(window.okbmGetCurrentUserId() || '').trim()
      : '';
    if (!resolvedUserId && typeof window.okbmRequireCurrentUserId === 'function') {
      window.okbmRequireCurrentUserId();
      return record;
    }

    var resolvedNick = (profile && (profile.nickname || profile.nick || profile.name))
      ? String(profile.nickname || profile.nick || profile.name).trim()
      : (localStorage.getItem('okbm_user_nick') || localStorage.getItem('user_nickname') || '');

    if (!resolvedNick) {
      var allLoaded = window.__allLoadedFeeds || [];
      for (var fIdx = 0; fIdx < allLoaded.length; fIdx++) {
        var fItem = allLoaded[fIdx];
        if (fItem && fItem.author) {
          if (resolvedUserId && String(fItem.user_id || fItem.userId).trim() === resolvedUserId) {
            resolvedNick = String(fItem.author).trim();
            break;
          }
        }
      }
    }

    normalized.author = resolvedNick || normalized.author || '';
    normalized.userId = resolvedUserId || normalized.userId || '';

    // [헌법 2] 레디샷은 https URL만 저장한다.
    // - data: → R2 업로드. 실패하면 base64가 DB에 들어가지 않도록 저장을 중단한다.
    // - blob: 등 그 밖의 값 → 세션이 끝나면 못 쓰는 주소라 버린다(같은 기록의 기존 https 레디샷이 있으면 아래 병합에서 유지).
    var rawTmpl = String(normalized.readyShotPhoto || '').trim();
    if (rawTmpl && rawTmpl.indexOf('https://') !== 0) {
      if (rawTmpl.indexOf('data:image/') === 0) {
        var uploadedR2Url = (typeof window.uploadSinglePhotoSmart === 'function')
          ? await window.uploadSinglePhotoSmart(rawTmpl, 'readyshot_' + normalized.id + '.jpg')
          : '';
        if (uploadedR2Url && String(uploadedR2Url).indexOf('https://') === 0) {
          normalized.readyShotPhoto = uploadedR2Url;
        } else {
          normalized.__serverSaveFailed = true;
          normalized.__serverSaveError = 'READY_SHOT_UPLOAD_FAILED';
          window.__tempStudioReadyShot = null;
          if (typeof showToast === 'function') {
            showToast('사진 업로드에 실패해 저장하지 못했습니다. 다시 시도해주세요.', 'error', 2600);
          }
          return normalized;
        }
      } else {
        normalized.readyShotPhoto = '';
      }
    }

    var prevList = (window.safeGetStorage('okbm_packing_history', []) || []).slice();
    var prevInteractive = Array.isArray(window.interactiveHistory) ? window.interactiveHistory.slice() : prevList.slice();
    var prevPackingList = Array.isArray(window.packingHistoryList) ? window.packingHistoryList.slice() : prevInteractive.slice();
    var prevMemoryHist = (window.__memoryStore && window.__memoryStore['okbm_packing_history'])
      ? window.__memoryStore['okbm_packing_history']
      : prevList.slice();

    var list = prevList.slice();
    var targetId = String(record.id || normalized.id || '').trim();
    var existIdx = -1;

    if (targetId && !targetId.startsWith('pack_temp_')) {
      existIdx = list.findIndex(function(it) {
        return it && it.id && String(it.id).trim() === targetId;
      });
    }

    // 같은 id 수정은 그대로. 새 id일 때만 같은 날·내 기록만 확인하고 교체한다.
    var resolveRecDateKey = function(rec) {
      return window.okbmRecordCalendarDateKey(rec);
    };

    var vaultReplacedIds = [];
    var vaultReplacesSameDate = false;

    if (existIdx !== -1) {
      normalized.id = list[existIdx].id;
      if ((!normalized.photoMemos || normalized.photoMemos.length === 0) && list[existIdx].photoMemos) {
        normalized.photoMemos = list[existIdx].photoMemos;
      }
      if (!normalized.memo && list[existIdx].memo) {
        normalized.memo = list[existIdx].memo;
      }
      if ((!normalized.photos || normalized.photos.length === 0) && Array.isArray(list[existIdx].photos) && list[existIdx].photos.length > 0) {
        normalized.photos = list[existIdx].photos;
      }
      if (!normalized.readyShotPhoto && String(list[existIdx].readyShotPhoto || '').indexOf('https://') === 0) {
        normalized.readyShotPhoto = list[existIdx].readyShotPhoto;
      }
      list[existIdx] = Object.assign({}, list[existIdx], normalized);
    } else {
      if (!targetId || targetId.startsWith('pack_temp_')) {
        normalized.id = 'pack_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2, 7);
      } else {
        normalized.id = targetId;
      }

      var saveDateKey = resolveRecDateKey(normalized);
      if (saveDateKey) {
        var sameDateIdSet = {};
        var collectSameDateId = function(it, requireOwner) {
          if (!it || resolveRecDateKey(it) !== saveDateKey) return;
          if (requireOwner && !window.okbmRecordIsMine(it)) return;
          var sid = String(it.id || '').trim();
          if (!sid || sid === String(normalized.id).trim()) return;
          sameDateIdSet[sid] = true;
        };
        list.forEach(function(it) { collectSameDateId(it, false); });
        [].concat(window.__allLoadedFeeds || [], window.heroTopRecords || []).forEach(function(it) {
          collectSameDateId(it, true);
        });

        var sameDateIds = Object.keys(sameDateIdSet);
        if (sameDateIds.length > 0 && !record.__okbmSameDayConfirmed) {
          var allowReplace = await window.okbmConfirmReplaceSameDayRecords(saveDateKey);
          if (!allowReplace) return null;
        }
        vaultReplacedIds = sameDateIds.slice();
        vaultReplacesSameDate = sameDateIds.length > 0;
        if (sameDateIds.length > 0) {

          var replaceTargetUrl = window.SUPABASE_URL || '';
          var replaceTargetKey = window.SUPABASE_ANON_KEY || '';
          // pack_/local_ id도 서버에 올라간 경우가 있어 전부 서버 DELETE 시도
          // [헌법 4] 같은 날 기존 기록의 서버 삭제가 확인돼야 교체 저장을 진행한다.
          // 실패한 채 진행하면 서버에 같은 날짜 피드가 중복으로 남는다. 서버에 없던 로컬 전용 id는 helper가 "이미 없음"으로 통과시킨다.
          if (sameDateIds.length > 0 && replaceTargetUrl && replaceTargetKey) {
            var replaceDel = (typeof window.okbmDeleteRowsConfirmed === 'function')
              ? await window.okbmDeleteRowsConfirmed('feeds', sameDateIds)
              : { ok: false, error: 'no_helper' };
            if (!replaceDel.ok) {
              console.warn('[romantic-history.js:savePackingHistoryRecord sameDateReplace]', replaceDel);
              normalized.__serverSaveFailed = true;
              normalized.__serverSaveError = 'SAME_DATE_REPLACE_FAILED';
              window.__tempStudioReadyShot = null;
              if (replaceDel.error !== 'login_required' && typeof showToast === 'function') {
                showToast('같은 날짜의 기존 기록을 지우지 못해 저장하지 않았습니다. 다시 시도해주세요.', 'error', 2800);
              }
              return normalized;
            }
          }

          var keepIfNotSameDate = function(r) {
            if (!r) return false;
            var rid = String(r.id || '').trim();
            return !rid || !sameDateIdSet[rid];
          };
          list = list.filter(keepIfNotSameDate);
          if (Array.isArray(window.__allLoadedFeeds)) {
            window.__allLoadedFeeds = window.__allLoadedFeeds.filter(keepIfNotSameDate);
          }
          if (typeof window.okbmFilterHomeFeedPool === 'function') window.okbmFilterHomeFeedPool(keepIfNotSameDate);
          if (Array.isArray(window.heroTopRecords)) {
            window.heroTopRecords = window.heroTopRecords.filter(keepIfNotSameDate);
          }
        }
      }

      list.unshift(normalized);
    }

    list = list.filter(Boolean);
    if (Array.isArray(normalized.photos)) {
      normalized.photos = normalized.photos.filter(function(url) {
        return typeof url === 'string' && /^https?:\/\//.test(url.trim());
      });
    }

    window.__memoryStore = window.__memoryStore || {};
    window.interactiveHistory = list.slice();
    window.packingHistoryList = window.interactiveHistory;
    window.__memoryStore['okbm_packing_history'] = list.slice();

    var rollbackLocalHistory = function() {
      window.interactiveHistory = prevInteractive;
      window.packingHistoryList = prevPackingList;
      window.__memoryStore = window.__memoryStore || {};
      window.__memoryStore['okbm_packing_history'] = prevMemoryHist;
    };

    var safeStorageList = list.filter(function(item) {
      return item && item._memDeleted !== true && item.isDeleted !== true && item.is_deleted !== true;
    }).map(function(item) {
      var cloned = Object.assign({}, item);
      var sourcePhotos = Array.isArray(cloned.photos) && cloned.photos.length > 0
        ? cloned.photos
        : (Array.isArray(item.photos) ? item.photos : []);
      cloned.photos = sourcePhotos.filter(function(u) {
        return typeof u === 'string' && (u.startsWith('https://') || u.startsWith('http://')) && u.indexOf('data:image/') !== 0;
      });
      delete cloned.isDeleted;
      delete cloned._memDeleted;
      delete cloned.is_deleted;
      return cloned;
    });

    var persistLocalHistory = function() {
      var capped = (typeof window.okbmCapPackingHistoryList === 'function')
        ? window.okbmCapPackingHistoryList(safeStorageList)
        : safeStorageList.slice(0, 30);
      if (typeof window.okbmSafeSetItem === 'function') {
        window.okbmSafeSetItem('okbm_packing_history', JSON.stringify(capped));
      } else {
        try {
          localStorage.setItem('okbm_packing_history', JSON.stringify(capped));
        } catch (e) { console.warn('[romantic-history.js:savePackingHistoryRecord localSet]', e); }
      }
    };

    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';
    if (targetUrl && targetKey) {
      var tmplPhoto = String(normalized.readyShotPhoto || normalized.customTemplatePhoto || '').trim();
      // [헌법 2] DB에는 https 레디샷만 보낸다(data:/blob: 차단).
      if (tmplPhoto.indexOf('https://') !== 0) tmplPhoto = '';

      var canPublish = (typeof window.okbmCanPublishFeed === 'function')
        ? window.okbmCanPublishFeed(normalized, { skipDate: true })
        : false;
      var prevRecForPublish = (existIdx !== -1 && Array.isArray(prevList)) ? prevList[existIdx] : null;
      var prevReadyForPublish = String(
        (prevRecForPublish && (prevRecForPublish.readyShotPhoto || prevRecForPublish.ready_shot_photo || prevRecForPublish.customTemplatePhoto)) ||
        normalized.readyShotPhoto ||
        ''
      ).trim();
      var prevPhotosForPublish = (prevRecForPublish && typeof getRecordPhotos === 'function')
        ? getRecordPhotos(prevRecForPublish)
        : [];
      var prevHadFieldPhotos = prevPhotosForPublish.some(function(u) {
        return typeof u === 'string' &&
          (u.startsWith('https://') || u.startsWith('http://')) &&
          u.indexOf('unsplash.com') === -1 &&
          u !== prevReadyForPublish;
      });
      var prevWasPrivate = prevRecForPublish
        ? ((typeof window.okbmIsExplicitlyPrivate === 'function')
          ? window.okbmIsExplicitlyPrivate(prevRecForPublish)
          : (prevRecForPublish.isPublished === false || prevRecForPublish.is_published === false))
        : (normalized.isPublished === false);
      var autoOpenReadyShotPrivate = Boolean(
        canPublish && !prevHadFieldPhotos && prevWasPrivate && prevReadyForPublish
      );
      var finalPublished = canPublish && (normalized.isPublished !== false || autoOpenReadyShotPrivate);
      normalized.isPublished = finalPublished;
      normalized.is_published = finalPublished;
      // 새 기록만 공개 결과를 센다(home-metrics.js). 비공개 이유: 직접 선택 / 등록 안 된 장소 / 현장 사진 없음.
      if (existIdx === -1 && typeof window.okbmMetric === 'function') {
        var metricSpot = String(normalized.spot || '').trim();
        var metricUnregistered = !metricSpot || normalized.unregisteredSpot === true ||
          (typeof window.isSpotRegisteredInMasterDB === 'function' && !window.isSpotRegisteredInMasterDB(metricSpot));
        window.okbmMetric(
          finalPublished ? 'publish_ok'
            : (canPublish ? 'publish_private' : (metricUnregistered ? 'publish_unregistered' : 'publish_nophoto')),
          'event'
        );
      }
      var stampPublishedFlag = function(rec) {
        if (!rec || String(rec.id || '').trim() !== String(normalized.id || '').trim()) return;
        rec.isPublished = finalPublished;
        rec.is_published = finalPublished;
      };
      list.forEach(stampPublishedFlag);
      safeStorageList.forEach(stampPublishedFlag);
      window.interactiveHistory = list.slice();
      window.packingHistoryList = window.interactiveHistory;
      window.__memoryStore = window.__memoryStore || {};
      window.__memoryStore['okbm_packing_history'] = list.slice();
      if (!canPublish) {
        var spotProbe = String(normalized.spot || '').trim();
        if (typeof window.isSpotRegisteredInMasterDB === 'function' && !window.isSpotRegisteredInMasterDB(spotProbe)) {
          normalized.unregisteredSpot = true;
        }
      }

      var payload = {
        id: normalized.id,
        user_id: normalized.userId,
        author: normalized.author || '',
        author_photo: normalized.authorPhoto || '',
        spot: normalized.spot || '',
        spot_id: (normalized.unregisteredSpot === true || normalized.unregistered_spot === true)
          ? null
          : (String(normalized.spotId || normalized.spot_id || '').trim() || null),
        elevation: normalized.elevation ? String(normalized.elevation) : '',
        weight_kg: parseFloat(normalized.weightKg) || 0,
        date: normalized.date,
        memo: normalized.memo || '',
        template_id: normalized.templateId || 1,
        instagram: normalized.instagram || '',
        youtube: normalized.youtube || '',
        photo_memos_json: normalized.photoMemos || [],
        is_published: finalPublished,
        photos: normalized.photos || [],
        items: normalized.items || [],
        ready_shot_photo: tmplPhoto,
        ready_shot_mode: normalized.readyShotMode || '',
        ready_shot_pos_x: normalized.readyShotPosX !== undefined ? Number(normalized.readyShotPosX) : 50,
        ready_shot_pos_y: normalized.readyShotPosY !== undefined ? Number(normalized.readyShotPosY) : 50,
        ready_shot_scale: normalized.readyShotScale !== undefined ? Number(normalized.readyShotScale) : 1.0,
        feed_type: normalized.feedType || 'route',
        updated_at: new Date().toISOString()
      };
      // H35: 박지 없는 글의 공개 뜻은 아는 기록만 보낸다. 비공개 이유(private_reason)는 서버 트리거가 정한다.
      if (typeof normalized.wantPublic === 'boolean') payload.want_public = normalized.wantPublic;
      // H19: 플로깅 사진은 아는 기록만 보낸다(모르는 기록을 고칠 때 서버 값을 지우지 않게)
      if (normalized.ploggingPhoto !== undefined) {
        payload.plogging_photo = String(normalized.ploggingPhoto || '').indexOf('https://') === 0 ? String(normalized.ploggingPhoto) : null;
      }

      payload.photos = (payload.photos || []).filter(function(url) {
        return typeof url === 'string' && /^https?:\/\//.test(url.trim());
      });

      if (window.__tempStudioReadyShot) {
        window.__tempStudioReadyShot = null;
      }

      // [단 1개의 통로로만 서버 쓰기] submitFeedPayload가 유일한 write 경로입니다.
      var submitResult = await window.submitFeedPayload(payload);

      if (!submitResult.ok) {
        rollbackLocalHistory();
        normalized.__serverSaveFailed = true;
        normalized.__serverSaveError = submitResult.error || ('HTTP ' + submitResult.status);
        console.error('[romantic-history.js:savePackingHistoryRecord] 서버 저장 실패:', submitResult);
        if (typeof showToast === 'function') {
          showToast('저장에 실패했습니다. 네트워크 상태를 확인하고 다시 시도해주세요.', 'error', 2600);
        }
        window.__tempStudioReadyShot = null;
        if (window.__okbmVaultJustSaved && window.__okbmVaultJustSaved.record &&
            String(window.__okbmVaultJustSaved.record.id || '').trim() === String(normalized.id || '').trim()) {
          window.__okbmVaultJustSaved = null;
        }
        return normalized;
      }
    }

    persistLocalHistory();
    window.__tempStudioReadyShot = null;
    // 달력이 들고 있는 서버 기록 캐시는 이제 오래된 값이라 비운다(다음 달력 화면에서 다시 받음).
    if (typeof window.okbmClearPlanServerMonthCache === 'function') window.okbmClearPlanServerMonthCache();

    if (!Array.isArray(window.__allLoadedFeeds)) {
      window.__allLoadedFeeds = [];
    }
    var existFeedIdx = window.__allLoadedFeeds.findIndex(function(f) {
      return f && String(f.id).trim() === String(normalized.id).trim();
    });
    if (existFeedIdx !== -1) {
      window.__allLoadedFeeds[existFeedIdx] = Object.assign({}, window.__allLoadedFeeds[existFeedIdx], normalized);
    } else {
      window.__allLoadedFeeds.unshift(normalized);
      if (window.__allLoadedFeeds.length > 200) {
        window.__allLoadedFeeds.length = 200;
      }
    }
    try {
      okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds);
    } catch (e) { console.warn('[romantic-history.js:savePackingHistoryRecord feedCache]', e); }
    if (typeof window.okbmUpsertHomeFeedPool === 'function') window.okbmUpsertHomeFeedPool(normalized);

    if (typeof window.renderHistoryStage === 'function') {
      window.renderHistoryStage();
    }
    if (typeof window.okbmSyncFeedCardMedia === 'function') {
      window.okbmSyncFeedCardMedia(normalized);
    }

    if (typeof syncUserDataToCloud === 'function') {
      syncUserDataToCloud(true);
    }

    if (typeof window.refreshMyReportFullStats === 'function') {
      window.refreshMyReportFullStats();
    }

    window.__okbmVaultJustSaved = {
      record: normalized,
      replacedIds: vaultReplacedIds,
      replacesSameDate: vaultReplacesSameDate
    };

    return normalized;
  };

  window.savePackingHistoryRecord = function(record) {
    var id = String((record && record.id) || '').trim() || '__noid__';
    window.__packingSaveTail = window.__packingSaveTail || {};

    // 같은 id로 아직 본문이 시작되지 않은 저장이 있으면 최신 레코드로 덮어쓰고 한 번만 보낸다.
    var existing = window.__packingSaveTail[id];
    if (existing && existing.pending) {
      existing.record = record;
      return existing.promise;
    }

    var slot = { record: record, pending: true };
    var prev = window.__packingSaveChain || Promise.resolve();
    var next = prev.catch(function() {}).then(function() {
      slot.pending = false;
      var latest = slot.record;
      if (window.__packingSaveTail[id] === slot) {
        delete window.__packingSaveTail[id];
      }
      return window.__savePackingHistoryRecordBody(latest);
    });
    slot.promise = next;
    window.__packingSaveTail[id] = slot;
    window.__packingSaveChain = next;
    return next;
  };


  function okbmReadLocalPackingHistory() {
    try {
      var localRaw = localStorage.getItem('okbm_packing_history');
      if (!localRaw) return [];
      var parsed = JSON.parse(localRaw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function okbmApplyPackingHistoryToMemory(rawList) {
    var list = Array.isArray(rawList) ? rawList : [];
    window.interactiveHistory = list.map(function(r, i) {
      if (typeof window.normalizeHistoryRecord === 'function') {
        return window.normalizeHistoryRecord(r, i);
      }
      return r;
    });
    window.packingHistoryList = window.interactiveHistory;
    window.__memoryStore = window.__memoryStore || {};
    window.__memoryStore['okbm_packing_history'] = window.interactiveHistory;
  }

  window.okbmHydratePackingHistoryAfterServer = function(feedList, allMyServerIds, meta) {
    if (window.__okbmHistoryPreloadTimer) {
      clearTimeout(window.__okbmHistoryPreloadTimer);
      window.__okbmHistoryPreloadTimer = null;
    }
    meta = meta || {};
    if (meta.failed === true) {
      return { merged: false, failed: true };
    }
    var myId = (typeof window.okbmGetCurrentUserId === 'function')
      ? String(window.okbmGetCurrentUserId() || '').trim()
      : '';
    var localList = okbmReadLocalPackingHistory();
    var serverMineIds = {};
    var serverMine = [];
    (Array.isArray(feedList) ? feedList : []).forEach(function(f) {
      if (!f || !f.id) return;
      var fUid = String(f.user_id || f.userId || '').trim();
      var isMine = false;
      if (myId && fUid) {
        if (typeof window.okbmSameAccountId === 'function') {
          isMine = window.okbmSameAccountId(myId, fUid);
        } else {
          isMine = (myId === fUid);
        }
      }
      if (isMine) {
        var fid = String(f.id).trim();
        serverMineIds[fid] = true;
        serverMine.push(f);
      }
    });
    var hasFullIdSet = allMyServerIds && typeof allMyServerIds === 'object';
    if (!hasFullIdSet) {
      var overlay = Array.isArray(localList) ? localList.slice() : [];
      serverMine.forEach(function(f) {
        var fid = String(f.id).trim();
        var idx = overlay.findIndex(function(r) { return r && String(r.id).trim() === fid; });
        if (idx !== -1) overlay[idx] = f;
        else overlay.unshift(f);
      });
      okbmApplyPackingHistoryToMemory(overlay);
      return { merged: false, deferred: true };
    }
    var keptLocal = localList.filter(function(r) {
      if (!r || !r.id) return false;
      var rid = String(r.id).trim();
      if (!rid) return false;
      if (rid.indexOf('pack_temp_') === 0) return true;
      if (serverMineIds[rid]) return false;
      var rUid = String(r.user_id || r.userId || '').trim();
      var isMine = false;
      if (myId && rUid) {
        if (typeof window.okbmSameAccountId === 'function') {
          isMine = window.okbmSameAccountId(myId, rUid);
        } else {
          isMine = (myId === rUid);
        }
      }
      if (isMine) {
        return !!allMyServerIds[rid];
      }
      return true;
    });
    var nextList = keptLocal.concat(serverMine);
    okbmApplyPackingHistoryToMemory(nextList);
    var persistHist = (typeof window.okbmCapPackingHistoryList === 'function')
      ? window.okbmCapPackingHistoryList(nextList)
      : nextList.slice(0, 30);
    if (typeof window.okbmSafeSetItem === 'function') {
      window.okbmSafeSetItem('okbm_packing_history', JSON.stringify(persistHist));
    } else {
      try { localStorage.setItem('okbm_packing_history', JSON.stringify(persistHist)); } catch (e) {}
    }
    window.__okbmDeferHistoryHydrate = false;
    return { merged: true, failed: false };
  };

  window.okbmFormatPostgrestInList = function(ids) {
    return (Array.isArray(ids) ? ids : []).map(function(id) {
      var s = String(id || '').trim();
      if (!s) return '';
      if (/^[0-9a-fA-F-]{8,}$/.test(s) || /^[0-9]+$/.test(s)) return s;
      return '"' + s.replace(/"/g, '') + '"';
    }).filter(Boolean).join(',');
  };

  // 슈퍼베이스에서 삭제된 feeds 행을 로컬 피드/마이데이터 캐시에서 제거 (SSOT)
  window.okbmReconcileLocalFeedsWithServer = function(opts) {
    opts = opts || {};
    if (window.__okbmReconcileSessionDone && !opts.force) {
      return Promise.resolve({ skipped: true, purgedMine: 0, purgedLoaded: 0 });
    }
    if (window.__okbmReconcileInflight) return window.__okbmReconcileInflight;

    window.__okbmReconcileInflight = (async function() {
      var targetUrl = window.SUPABASE_URL || '';
      var targetKey = window.SUPABASE_ANON_KEY || '';
      var myId = (typeof window.okbmGetCurrentUserId === 'function')
        ? String(window.okbmGetCurrentUserId() || '').trim()
        : '';
      if (!targetUrl || !targetKey) return { purgedMine: 0, purgedLoaded: 0 };

      var headers = (typeof window.okbmPublicRestHeaders === 'function')
        ? window.okbmPublicRestHeaders()
        : {
        'apikey': targetKey,
        'Authorization': 'Bearer ' + targetKey,
        'Content-Type': 'application/json'
      };

      var allMyServerIds = {};
      var myIdFetchOk = false;
      if (myId) {
        var idVariants = [myId];
        var pure = myId.replace(/^(kakao_|naver_|apple_|google_|user_)/, '');
        if (pure && pure !== myId) idVariants.push(pure);
        if (myId.indexOf('kakao_') !== 0 && /^\d+$/.test(myId)) idVariants.push('kakao_' + myId);

        var seenVariant = {};
        for (var vi = 0; vi < idVariants.length; vi++) {
          var uid = String(idVariants[vi] || '').trim();
          if (!uid || seenVariant[uid]) continue;
          seenVariant[uid] = true;
          var offset = 0;
          var limit = 1000;
          var guard = 0;
          var variantOk = false;
          while (guard < 30) {
            guard++;
            var idQuery = targetUrl + '/rest/v1/feeds?user_id=eq.' + encodeURIComponent(uid)
              + '&select=id&order=created_at.desc&offset=' + offset + '&limit=' + limit;
            var idRes = await fetch(idQuery, { headers: headers });
            if (!idRes.ok) break;
            variantOk = true;
            var idRows = [];
            try { idRows = await idRes.json(); } catch (eParse) { idRows = []; }
            if (!Array.isArray(idRows) || idRows.length === 0) break;
            idRows.forEach(function(row) {
              if (row && row.id) allMyServerIds[String(row.id).trim()] = true;
            });
            if (idRows.length < limit) break;
            offset += limit;
          }
          if (variantOk) myIdFetchOk = true;
        }
      }

      var pageFeeds = Array.isArray(opts.loadedFeeds)
        ? opts.loadedFeeds
        : (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : []);

      if (typeof window.okbmHydratePackingHistoryAfterServer === 'function') {
        window.okbmHydratePackingHistoryAfterServer(pageFeeds, (myId && myIdFetchOk) ? allMyServerIds : null);
      }

      var candidateIds = [];
      var pushId = function(id) {
        var s = String(id || '').trim();
        if (!s || s.indexOf('pack_temp_') === 0) return;
        if (candidateIds.indexOf(s) === -1) candidateIds.push(s);
      };
      pageFeeds.forEach(function(f) { if (f) pushId(f.id); });
      (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : []).forEach(function(f) { if (f) pushId(f.id); });
      (Array.isArray(window.heroTopRecords) ? window.heroTopRecords : []).forEach(function(f) { if (f) pushId(f.id); });
      try {
        var cached = (typeof safeGetJSON === 'function') ? (safeGetJSON('okbm_cached_community_feeds', []) || []) : [];
        (Array.isArray(cached) ? cached : []).forEach(function(f) { if (f) pushId(f.id); });
      } catch (eCache) {}

      var aliveIds = {};
      var chunkSize = 80;
      for (var ci = 0; ci < candidateIds.length; ci += chunkSize) {
        var chunk = candidateIds.slice(ci, ci + chunkSize);
        var inList = window.okbmFormatPostgrestInList(chunk);
        if (!inList) continue;
        var existRes = await fetch(targetUrl + '/rest/v1/feeds?id=in.(' + inList + ')&select=id', { headers: headers });
        if (!existRes.ok) continue;
        var existRows = [];
        try { existRows = await existRes.json(); } catch (e2) { existRows = []; }
        (Array.isArray(existRows) ? existRows : []).forEach(function(row) {
          if (row && row.id) aliveIds[String(row.id).trim()] = true;
        });
      }

      var isAlive = function(rec) {
        if (!rec || !rec.id) return false;
        var rid = String(rec.id).trim();
        if (!rid) return false;
        if (rid.indexOf('pack_temp_') === 0) return true;
        if (candidateIds.length === 0) return true;
        if (Object.keys(aliveIds).length === 0 && candidateIds.length > 0) {
          // 존재 조회 실패 시 내 글은 allMyServerIds로만 판정
          var rUid = String(rec.user_id || rec.userId || '').trim();
          var mine = false;
          if (myId && rUid) {
            mine = (typeof window.okbmSameAccountId === 'function')
              ? window.okbmSameAccountId(myId, rUid)
              : (myId === rUid);
          }
          if (mine && myId && myIdFetchOk) return !!allMyServerIds[rid];
          return true;
        }
        return !!aliveIds[rid];
      };

      var purgedLoaded = 0;
      if (Array.isArray(window.__allLoadedFeeds)) {
        var beforeLen = window.__allLoadedFeeds.length;
        window.__allLoadedFeeds = window.__allLoadedFeeds.filter(isAlive);
        purgedLoaded += (beforeLen - window.__allLoadedFeeds.length);
        if (typeof window.okbmFilterHomeFeedPool === 'function') window.okbmFilterHomeFeedPool(isAlive);
        try { okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds); } catch (eW) {}
      }

      if (Array.isArray(window.heroTopRecords)) {
        window.heroTopRecords = window.heroTopRecords.filter(isAlive);
      }

      var packingBefore = okbmReadLocalPackingHistory();
      var packingAfter = packingBefore.filter(function(r) {
        if (!r || !r.id) return false;
        var rid = String(r.id).trim();
        if (rid.indexOf('pack_temp_') === 0) return true;
        var rUid = String(r.user_id || r.userId || '').trim();
        var mine = false;
        if (myId && rUid) {
          mine = (typeof window.okbmSameAccountId === 'function')
            ? window.okbmSameAccountId(myId, rUid)
            : (myId === rUid);
        }
        if (mine && myId && myIdFetchOk) return !!allMyServerIds[rid];
        return isAlive(r);
      });
      var purgedMine = packingBefore.length - packingAfter.length;
      if (purgedMine !== 0 || packingAfter.length !== packingBefore.length) {
        okbmApplyPackingHistoryToMemory(packingAfter);
        try { localStorage.setItem('okbm_packing_history', JSON.stringify(packingAfter)); } catch (eP) {}
      }

      if ((purgedMine > 0 || purgedLoaded > 0) && typeof window.renderHistoryStage === 'function' && window.__okbmHistoryModalOpen) {
        try { window.renderHistoryStage(); } catch (eR) {}
      }

      window.__okbmReconcileSessionDone = true;
      return { purgedMine: purgedMine, purgedLoaded: purgedLoaded, myCount: Object.keys(allMyServerIds).length, myIdFetchOk: myIdFetchOk };
    })().catch(function(err) {
      console.warn('[romantic-history.js:okbmReconcileLocalFeedsWithServer]', err);
      return { purgedMine: 0, purgedLoaded: 0, error: String(err && err.message || err) };
    }).finally(function() {
      window.__okbmReconcileInflight = null;
    });

    return window.__okbmReconcileInflight;
  };

  (async function preloadLocalStorageToMemory() {
    try {
      var online = typeof navigator !== 'undefined' && navigator.onLine;
      var hasServer = !!(window.SUPABASE_URL || window.SUPABASE_ANON_KEY);
      if (online && hasServer) {
        window.__okbmDeferHistoryHydrate = true;
        window.interactiveHistory = window.interactiveHistory || [];
        window.packingHistoryList = window.interactiveHistory;
        window.__okbmHistoryPreloadTimer = setTimeout(function() {
          if (!window.__okbmDeferHistoryHydrate) return;
          window.__okbmDeferHistoryHydrate = false;
          window.__okbmHistoryPreloadTimer = null;
          okbmApplyPackingHistoryToMemory(okbmReadLocalPackingHistory());
        }, 6000);
        return;
      }
      okbmApplyPackingHistoryToMemory(okbmReadLocalPackingHistory());
    } catch (e) { console.warn('[romantic-history.js:preloadLocalStorageToMemory]', e); }
  })();
function getRecordPhotos(record) {
    if (!record) return [];
    var list = [];
    if (Array.isArray(record.photos)) {
      list = record.photos;
    } else if (typeof record.photos === 'string' && record.photos.trim()) {
      var rawPhotos = record.photos.trim();
      if (rawPhotos.startsWith('[')) {
        try { list = JSON.parse(rawPhotos); } catch (e) { list = []; }
      } else if (rawPhotos.startsWith('http://') || rawPhotos.startsWith('https://')) {
        list = [rawPhotos];
      }
    }
    return list.map(function(u) {
      if (typeof u === 'string') return u.trim();
      if (u && typeof u === 'object') {
        return String(u.url || u.src || u.photo || u.href || '').trim();
      }
      return '';
    }).filter(function(u) {
      return u.indexOf('https://') === 0 || u.indexOf('http://') === 0;
    });
  }
  window.getRecordPhotos = getRecordPhotos;

  window.okbmIsExplicitlyPrivate = function(item) {
    if (!item) return true;
    var raw = item.isPublished !== undefined ? item.isPublished : (item.is_published !== undefined ? item.is_published : item.published);
    return raw === false || raw === 'false' || raw === 'FALSE' || raw === 0 || raw === '0' || raw === 'N' || raw === 'n';
  };

  window.okbmPublicPhotoUrls = function(item) {
    if (!item) return [];
    return getRecordPhotos(item);
  };

  window.okbmRouteDateReached = function(item) {
    if (!item) return false;
    var year = 0;
    var month = 0;
    var day = 0;
    var parts = String(item.date || '').match(/\d+/g);
    if (parts && parts.length >= 3) {
      if (String(parts[2]).length === 4 && String(parts[0]).length !== 4) {
        year = parseInt(parts[2], 10);
        month = parseInt(parts[0], 10);
        day = parseInt(parts[1], 10);
      } else {
        year = parseInt(parts[0], 10);
        month = parseInt(parts[1], 10);
        day = parseInt(parts[2], 10);
      }
    } else if (item.year && item.month && item.day) {
      year = parseInt(item.year, 10);
      month = parseInt(item.month, 10);
      day = parseInt(item.day, 10);
    }
    if (!year || !month || !day) return true;
    var targetNum = year * 10000 + month * 100 + day;
    var now = new Date();
    var todayNum = now.getFullYear() * 10000 + (now.getMonth() + 1) * 100 + now.getDate();
    return targetNum <= todayNum;
  };

  // 후기(함께보기) 가능 = 등록 장소 + 현장사진 + 디데이
  window.okbmCanPublishFeed = function(record, opts) {
    opts = opts || {};
    if (!record) return false;
    var spot = String(record.spot || '').trim();
    if (!spot) return false;
    var compact = spot.replace(/\s+/g, '');
    if (
      compact === '자유일정' ||
      compact === '나의해힐링스팟' ||
      compact === '힐링박지' ||
      compact === '방문스팟'
    ) {
      return false;
    }
    if (record.unregisteredSpot === true || record.unregistered_spot === true) return false;
    if (typeof window.isSpotRegisteredInMasterDB === 'function' && !window.isSpotRegisteredInMasterDB(spot)) {
      return false;
    }
    var tmplPhoto = String(record.readyShotPhoto || record.ready_shot_photo || record.customTemplatePhoto || '').trim();
    var photos = (typeof getRecordPhotos === 'function') ? getRecordPhotos(record) : (record.photos || []);
    var hasFieldPhotos = Array.isArray(photos) && photos.some(function(u) {
      return typeof u === 'string' &&
        (u.startsWith('https://') || u.startsWith('http://')) &&
        u.indexOf('unsplash.com') === -1 &&
        u !== tmplPhoto;
    });
    if (!hasFieldPhotos) return false;
    if (!opts.skipDate && typeof window.okbmRouteDateReached === 'function' && !window.okbmRouteDateReached(record)) {
      return false;
    }
    return true;
  };

  window.okbmIsPublicFeedItem = function(item) {
    if (!item) return false;
    var isOwner = (typeof window.isRecordOwner === 'function') && window.isRecordOwner(item);
    if (isOwner) {
      return true;
    }
    if (window.okbmIsExplicitlyPrivate(item)) return false;
    if (item.isPublished === false || item.is_published === false) return false;
    return true;
  };

  // 🎨 [3D 엽서 테두리 팔레트]
  window.NATURAL_BORDER_PALETTES = [
    'linear-gradient(135deg, #10b981, #047857)',
    'linear-gradient(135deg, #059669, #064e3b)',
    'linear-gradient(135deg, #0284c7, #1e3a8a)',
    'linear-gradient(135deg, #6366f1, #312e81)',
    'linear-gradient(135deg, #64748b, #334155)',
    'linear-gradient(135deg, #78716c, #44403c)',
    'linear-gradient(135deg, #b45309, #78350f)',
    'linear-gradient(135deg, #d97706, #92400e)',
    'linear-gradient(135deg, #8b5cf6, #4c1d95)',
    'linear-gradient(135deg, #be123c, #4c0519)'
  ];


  window.okbmBlankAutoPackingCaption = function(text, spot) {
    var raw = String(text == null ? '' : text).trim();
    if (!raw) return '';
    var t = raw.replace(/\s+/g, ' ');
    if (t === '기록 준비 완료' || t === '자연 속 힐링 백패킹' || t === '패킹 카드') return '';
    var s = String(spot || '').replace(/\s+/g, ' ').trim();
    var core = s.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (core && (t === core + ' 패킹' || t === core + ' 백패킹')) return '';
    if (s && (t === s + ' 패킹' || t === s + ' 백패킹')) return '';
    return raw;
  };

window.normalizeHistoryRecord = function(r, idx) {
    var now = new Date();
    var y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate();

    if (r && r.date) {
      var dateStr = String(r.date).trim();
      var parsedDate = new Date(dateStr);

      if (!isNaN(parsedDate.getTime()) && (dateStr.includes('GMT') || dateStr.includes('T') || dateStr.includes('-') || /[a-zA-Z]/.test(dateStr))) {
        y = parsedDate.getFullYear();
        m = parsedDate.getMonth() + 1;
        d = parsedDate.getDate();
      } else {
        var parts = dateStr.match(/\d+/g);
        if (parts && parts.length >= 3) {
          if (parts[0].length === 4) {
            y = parseInt(parts[0], 10);
            m = parseInt(parts[1], 10);
            d = parseInt(parts[2], 10);
          } else if (parts[2].length === 4) {
            y = parseInt(parts[2], 10);
            m = parseInt(parts[0], 10);
            d = parseInt(parts[1], 10);
          }
        }
      }
    } else if (r && r.year && r.month && r.day) {
      y = parseInt(r.year, 10);
      m = parseInt(r.month, 10);
      d = parseInt(r.day, 10);
    }

    var cleanDate = y + '.' + String(m).padStart(2, '0') + '.' + String(d).padStart(2, '0');
    var recordId = (r && r.id) ? String(r.id) : ('pack_' + cleanDate.replace(/\D/g, '') + '_' + idx);
    var savedReadyShot = (r && (r.readyShotPhoto || r.ready_shot_photo)) ? String(r.readyShotPhoto || r.ready_shot_photo).trim() : '';

    var rawPhotos = getRecordPhotos(r);
    if (savedReadyShot && rawPhotos.includes(savedReadyShot)) {
      rawPhotos = rawPhotos.filter(function(p) { return p !== savedReadyShot; });
    }

    var rawList = Array.isArray(r.items) ? r.items : (Array.isArray(r.items_json) ? r.items_json : (Array.isArray(r.gears) ? r.gears : []));
    var cleanItems = rawList.map(function(it) {
      if (typeof it === 'string') {
        var match = it.match(/^(.*?)\s*\((\d+)g\)$/);
        return match ? { name: match[1], weight: parseInt(match[2], 10) } : { name: it, weight: 0 };
      }
      return {
        name: it.name || it.itemName,
        weight: Number(it.weight || it.weight_g || 0)
      };
    });

    var totalGrams = cleanItems.reduce(function(sum, it) { return sum + it.weight; }, 0);
    var savedTmplId = parseInt(localStorage.getItem('romantic_selected_template') || '1', 10);
    var rawTemplateId = (r && (r.template_id !== undefined ? r.template_id : r.templateId));
    var finalTemplateId = (rawTemplateId !== undefined && rawTemplateId !== null) ? parseInt(rawTemplateId, 10) : savedTmplId;

    var spotTitle = (r && (r.spot || r.spotName)) ? String(r.spot || r.spotName).trim() : '';
    var userMemo = (r && r.memo !== undefined && r.memo !== null) ? String(r.memo).trim() : '';
    userMemo = window.okbmBlankAutoPackingCaption(userMemo, spotTitle);

    var rawAuthor = r ? (r.author || r.nickname || r.authorName || r.nick) : '';
    var currentAuthor = (rawAuthor && String(rawAuthor).trim()) ? String(rawAuthor).trim() : '';

    var resolvedAuthorPhoto = (r && (r.author_photo || r.authorPhoto || r.photo_url || r.user_photo)) ? String(r.author_photo || r.authorPhoto || r.photo_url || r.user_photo).trim() : '';
    var resolvedUserId = (r && (r.user_id || r.userId)) ? String(r.user_id || r.userId).trim() : '';

    var rawWeightKg = r ? (r.weight_kg !== undefined ? r.weight_kg : r.weightKg) : undefined;
    var finalWeightKg = (rawWeightKg !== undefined && rawWeightKg !== null && String(rawWeightKg) !== '0.00')
      ? String(rawWeightKg)
      : (totalGrams > 0 ? (totalGrams / 1000).toFixed(2) : '0.00');

    var resolvedPhotoMemos = [];
    var rawPhotoMemos = r && (r.photo_memos_json || r.photoMemos || r.photo_memos);
    if (Array.isArray(rawPhotoMemos)) {
      resolvedPhotoMemos = rawPhotoMemos;
    } else if (typeof rawPhotoMemos === 'string' && rawPhotoMemos.trim().startsWith('[')) {
      try {
        var parsedMemos = JSON.parse(rawPhotoMemos);
        if (Array.isArray(parsedMemos)) resolvedPhotoMemos = parsedMemos;
      } catch (e) {}
    }
    resolvedPhotoMemos = resolvedPhotoMemos.map(function(m) {
      return window.okbmBlankAutoPackingCaption(m != null ? String(m) : '', spotTitle);
    });

    var hasServerPublishFlag = Boolean(r && (r.is_published !== undefined || r.isPublished !== undefined));
    var resolvedPublished = false;
    if (r) {
      if (r.is_published !== undefined) {
        resolvedPublished = Boolean(r.is_published);
      } else if (r.isPublished !== undefined) {
        resolvedPublished = Boolean(r.isPublished);
      } else {
        resolvedPublished = (rawPhotos.length > 0);
      }
    }
    // 서버가 이미 공개/비공개를 정한 행은 클라이언트 자격 게이트로 덮지 않는다.
    // 마스터 장소명 불일치 때문에 비로그인 보관함에서 공개 피드가 전부 사라지는 원인.
    if (!hasServerPublishFlag) {
      var probeForGate = {
        spot: spotTitle,
        photos: rawPhotos,
        readyShotPhoto: savedReadyShot,
        date: cleanDate,
        year: y,
        month: m,
        day: d,
        unregisteredSpot: Boolean(r && (r.unregisteredSpot === true || r.unregistered_spot === true)),
        isPublished: resolvedPublished
      };
      if (typeof window.okbmCanPublishFeed === 'function' && !window.okbmCanPublishFeed(probeForGate, { skipDate: true })) {
        resolvedPublished = false;
      }
    }

    var rMode = (r && (r.ready_shot_mode || r.readyShotMode)) || '';
    var rPosX = (r && (r.ready_shot_pos_x !== undefined ? r.ready_shot_pos_x : r.readyShotPosX));
    var rPosY = (r && (r.ready_shot_pos_y !== undefined ? r.ready_shot_pos_y : r.readyShotPosY));
    var rScale = (r && (r.ready_shot_scale !== undefined ? r.ready_shot_scale : r.readyShotScale));
    var rawLikes = (r && (r.likes_count !== undefined ? r.likes_count : r.likes));
    var finalLikes = (rawLikes !== undefined && rawLikes !== null && !isNaN(Number(rawLikes))) ? Number(rawLikes) : 0;
    var rawPlog = r ? (r.plogging_photo !== undefined ? r.plogging_photo : r.ploggingPhoto) : undefined;

    return {
      id: recordId,
      userId: resolvedUserId,
      feedType: (r && (r.feed_type || r.feedType)) || 'route',
      author: currentAuthor,
      authorPhoto: resolvedAuthorPhoto,
      _isLocalOwner: Boolean(r && r._isLocalOwner),
      templateId: finalTemplateId,
      readyShotPhoto: savedReadyShot,
      readyShotMode: rMode,
      readyShotPosX: (rPosX !== undefined && rPosX !== null) ? Number(rPosX) : 50,
      readyShotPosY: (rPosY !== undefined && rPosY !== null) ? Number(rPosY) : 50,
      readyShotScale: (rScale !== undefined && rScale !== null) ? Number(rScale) : 1.0,
      ratio: (r && r.ratio) || '3/4',
      isPhotoCardMode: Boolean(savedReadyShot),
      date: cleanDate,
      year: y,
      month: m,
      day: d,
      spot: spotTitle,
      elevation: (r && r.elevation) ? String(r.elevation) : '',
      weightKg: finalWeightKg,
      weightGrams: (r && r.weightGrams) ? r.weightGrams : totalGrams,
      itemCount: cleanItems.length,
      memo: userMemo,
      oneLineMemo: window.okbmBlankAutoPackingCaption((r && r.oneLineMemo) ? r.oneLineMemo : '', spotTitle) || userMemo,
      photoMemos: resolvedPhotoMemos,
      isPublished: resolvedPublished,
      likes: finalLikes,
      likes_count: finalLikes,
      // H17 댓글 수·최근 댓글 한 줄(트리거가 채운다). 댓글 전체는 feed-comments.js가 창을 열 때 받는다.
      commentsCount: (r && !isNaN(Number(r.comments_count !== undefined ? r.comments_count : r.commentsCount))) ? Number(r.comments_count !== undefined ? r.comments_count : r.commentsCount) : 0,
      lastComment: (r && (r.last_comment || r.lastComment)) || null,
      // H19 플로깅 사진(주운 쓰레기·봉투, R2 https). 칸을 안 받아 온 기록은 undefined로 두어 저장할 때 지우지 않는다.
      ploggingPhoto: rawPlog === undefined ? undefined : (String(rawPlog || '').indexOf('https://') === 0 ? String(rawPlog) : ''),
      instagram: (r && r.instagram) ? r.instagram : '',
      youtube: (r && r.youtube) ? r.youtube : '',
      blog: (r && (r.blog || r.blog_url || r.naverBlog)) ? String(r.blog || r.blog_url || r.naverBlog) : '',
      spotId: (r && (r.spotId || r.spot_id)) ? String(r.spotId || r.spot_id).trim() : '',
      memoMode: (r && (r.memoMode || r.memo_mode)) ? String(r.memoMode || r.memo_mode) : 'single',
      unregisteredSpot: Boolean(r && (r.unregisteredSpot === true || r.unregistered_spot === true)),
      // H35 박지가 없을 때 작성자가 '박지 생기면 공개'를 골랐는지. 모르면 undefined로 두어 저장할 때 서버 값을 덮지 않는다.
      wantPublic: (r && typeof (r.wantPublic !== undefined ? r.wantPublic : r.want_public) === 'boolean') ? (r.wantPublic !== undefined ? r.wantPublic : r.want_public) : undefined,
      items: cleanItems,
      photos: rawPhotos
    };
  };

  // 🔄 [전역 상태 초기화]
  window.currentCardIndex = 0;
  window.currentViewMode = 'card';
  window.activeHistorySubFilter = 'all';
  window.isPostcardFlipped = false;

  // 👤 [마이데이터 유저 프로필 SSOT 맵 & 실시간 백그라운드 인출기]
  window.__userProfilePhotoMap = window.__userProfilePhotoMap || {};

  function okbmAvatarDisplayUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    return okbmSafeImageUrl(s) || '';
  }

  // 작은 동그라미용 프로필 사진(feed-comments.js avatarUrl과 같은 규칙): R2 사진은 img.romanticroute.kr에서 96px로 줄여 받는다
  // (원본 145KB → 약 1KB). 카카오·구글 사진은 원래 작아서 그대로. http는 https로.
  var OKBM_R2_PUBLIC = 'https://pub-13ec7c39d2394ecc879bb2ed4b86a43c.r2.dev/';
  function okbmSmallAvatarUrl(raw) {
    var u = okbmAvatarDisplayUrl(raw);
    if (u.indexOf('http://') === 0) u = 'https://' + u.slice(7);
    if (u.indexOf('https://') !== 0) return '';
    if (u.indexOf(OKBM_R2_PUBLIC) === 0) {
      return 'https://img.romanticroute.kr/cdn-cgi/image/width=96,quality=70,fit=cover,format=auto/' + u.slice(OKBM_R2_PUBLIC.length);
    }
    return u;
  }
  window.okbmSmallAvatarUrl = okbmSmallAvatarUrl;

  // 작은 동그라미(img[data-user-avatar-small]): 사진이 오면 보이고 사람 아이콘은 숨긴다. 못 받으면 아이콘으로 돌아간다
  function okbmPaintSmallAvatars(uid, url) {
    var small = okbmSmallAvatarUrl(url);
    if (!small) return;
    var imgs = document.querySelectorAll('img[data-user-avatar-small]');
    for (var i = 0; i < imgs.length; i++) {
      var imgEl = imgs[i];
      if (String(imgEl.getAttribute('data-user-avatar-small') || '') !== uid) continue;
      var icon = imgEl.parentElement && imgEl.parentElement.querySelector('.avatar-placeholder-svg');
      imgEl.onerror = function() {
        this.onerror = null;
        this.style.display = 'none';
        var ic = this.parentElement && this.parentElement.querySelector('.avatar-placeholder-svg');
        if (ic) ic.style.display = 'block';
      };
      if (imgEl.getAttribute('src') !== small) imgEl.setAttribute('src', small);
      imgEl.style.display = 'block';
      if (icon) icon.style.display = 'none';
    }
  }

  window.okbmPaintUserAvatarNodes = function(userId, url) {
    var uid = String(userId || '').trim();
    var src = okbmAvatarDisplayUrl(url);
    if (!uid || !src) return;
    window.__userProfilePhotoMap = window.__userProfilePhotoMap || {};
    window.__userProfilePhotoMap[uid] = src;
    okbmPaintSmallAvatars(uid, src);
    var imgs = document.querySelectorAll('img[data-user-avatar-id]');
    for (var i = 0; i < imgs.length; i++) {
      if (String(imgs[i].getAttribute('data-user-avatar-id') || '') !== uid) continue;
      var imgEl = imgs[i];
      // 피드 글쓴이 동그라미도 원본(약 145KB) 대신 댓글·후기와 같은 96px 사진을 받는다(같은 주소라 Cloudflare 줄이기 횟수도 늘지 않음)
      var smallSrc = okbmSmallAvatarUrl(src) || src;
      if (imgEl.getAttribute('src') !== smallSrc) imgEl.setAttribute('src', smallSrc);
      imgEl.style.position = 'absolute';
      imgEl.style.inset = '0';
      imgEl.style.width = '100%';
      imgEl.style.height = '100%';
      imgEl.style.objectFit = 'cover';
      imgEl.style.zIndex = '1';
      imgEl.style.display = 'block';
      var parent = imgEl.parentElement;
      if (parent) {
        if (window.getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
        var placeholder = parent.querySelector('.avatar-placeholder-svg');
        if (placeholder) placeholder.style.display = 'none';
      }
      imgEl.onerror = function() {
        // 작은 사진을 못 받으면 원본 주소로 한 번 더
        if (!this.__okbmTriedOriginal && this.getAttribute('src') !== src) {
          this.__okbmTriedOriginal = true;
          this.setAttribute('src', src);
          return;
        }
        this.onerror = null;
        this.style.display = 'none';
        var holder = this.parentElement;
        var icon = holder && holder.querySelector('.avatar-placeholder-svg');
        if (icon) icon.style.display = 'block';
      };
    }
  };

  window.okbmRepaintVisibleAvatars = function(root) {
    var scope = root && root.querySelectorAll ? root : document;
    var imgs = scope.querySelectorAll('img[data-user-avatar-id]');
    var seen = {};
    for (var i = 0; i < imgs.length; i++) {
      var uid = String(imgs[i].getAttribute('data-user-avatar-id') || '').trim();
      if (!uid || seen[uid]) continue;
      seen[uid] = true;
      var known = (window.__userProfilePhotoMap && window.__userProfilePhotoMap[uid]) || '';
      if (known) window.okbmPaintUserAvatarNodes(uid, known);
    }
  };

  function okbmScheduleProfilePhotoRetry(uId) {
    window.__userProfilePhotoAttempts = window.__userProfilePhotoAttempts || {};
    var n = window.__userProfilePhotoAttempts[uId] || 0;
    if (n >= 3) return;
    window.__userProfilePhotoAttempts[uId] = n + 1;
    setTimeout(function() {
      if (window.__userProfilePhotoMap && window.__userProfilePhotoMap[uId]) {
        window.okbmPaintUserAvatarNodes(uId, window.__userProfilePhotoMap[uId]);
        return;
      }
      var again = window.resolveUserMasterPhoto(uId, '', '');
      if (again) window.okbmPaintUserAvatarNodes(uId, again);
    }, 800 * (n + 1));
  }

  // 남의 프로필 사진(없음도)을 휴대폰에 하루 기억한다. 페이지를 넘기거나 앱을 다시 켜도 다시 묻지 않는다
  // (2026-11-18: 피드를 볼 때마다 글쓴이마다 get_public_profile을 물어 하루 7,700번이었다)
  var AVATAR_MEMO_KEY = 'okbm_avatar_memo_v1', AVATAR_MEMO_MS = 24 * 60 * 60 * 1000;
  var avatarMemo = null;
  function okbmAvatarMemoLoad() {
    if (avatarMemo) return avatarMemo;
    avatarMemo = {};
    try {
      var raw = JSON.parse(localStorage.getItem(AVATAR_MEMO_KEY) || '{}') || {};
      var now = Date.now();
      Object.keys(raw).forEach(function(id) {
        var e = raw[id];
        if (e && typeof e.at === 'number' && now - e.at < AVATAR_MEMO_MS) avatarMemo[id] = e;
      });
    } catch (e) {}
    return avatarMemo;
  }
  function okbmAvatarMemoGet(uId) {
    var e = okbmAvatarMemoLoad()[uId];
    return e && Date.now() - e.at < AVATAR_MEMO_MS ? e : null;
  }
  function okbmAvatarMemoSet(uId, url) {
    okbmAvatarMemoLoad()[uId] = { u: url || '', at: Date.now() };
    try { localStorage.setItem(AVATAR_MEMO_KEY, JSON.stringify(avatarMemo)); } catch (e) {}
  }

  window.resolveUserMasterPhoto = function(userId, authorName, fallbackPhoto) {
    var uId = String(userId || '').trim();
    if (!uId || uId === 'guest') return okbmAvatarDisplayUrl(fallbackPhoto);

    var profile = safeGetJSON('user_profile', null);
    var myId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    if (!myId && typeof window.okbmGetCurrentUserId === 'function') {
      try { myId = String(window.okbmGetCurrentUserId() || '').trim(); } catch (eMy) { myId = ''; }
    }
    var sameAccount = Boolean(myId && typeof window.okbmSameAccountId === 'function' && window.okbmSameAccountId(myId, uId));
    var isMe = Boolean(myId && (uId === myId || sameAccount || (window.isCurrentUserId && window.isCurrentUserId(uId))));
    var myCover = okbmAvatarDisplayUrl(localStorage.getItem('okbm_hero_cover_url') || ((profile && (profile.heroCoverUrl || profile.photoUrl)) ? (profile.heroCoverUrl || profile.photoUrl) : ''));

    if (isMe && myCover) {
      window.__userProfilePhotoMap[uId] = myCover;
      return myCover;
    }

    if (window.__userProfilePhotoMap[uId]) {
      var cached = okbmAvatarDisplayUrl(window.__userProfilePhotoMap[uId]) || String(window.__userProfilePhotoMap[uId] || '');
      if (!isMe && myCover && (cached === myCover || okbmAvatarDisplayUrl(cached) === myCover)) {
        delete window.__userProfilePhotoMap[uId];
      } else if (okbmAvatarDisplayUrl(cached)) {
        window.__userProfilePhotoMap[uId] = okbmAvatarDisplayUrl(cached);
        return window.__userProfilePhotoMap[uId];
      }
    }

    var safeFallback = okbmAvatarDisplayUrl(fallbackPhoto);
    if (!isMe && myCover && safeFallback === myCover) safeFallback = '';
    if (safeFallback) window.__userProfilePhotoMap[uId] = safeFallback;

    var memo = okbmAvatarMemoGet(uId);
    if (memo) {
      var memoUrl = okbmAvatarDisplayUrl(memo.u);
      if (memoUrl && !(myCover && memoUrl === myCover)) {
        window.__userProfilePhotoMap[uId] = memoUrl;
        return memoUrl;
      }
      if (!memo.u) return safeFallback || ''; // 사진을 안 올린 사람: 하루 동안 다시 묻지 않는다
    }

    window.__userProfileFetchingMap = window.__userProfileFetchingMap || {};
    var inflight = window.__userProfileFetchingMap[uId];
    if (inflight && typeof inflight.then === 'function') {
      inflight.then(function(url) {
        var paintUrl = url || (window.__userProfilePhotoMap && window.__userProfilePhotoMap[uId]) || '';
        if (paintUrl) window.okbmPaintUserAvatarNodes(uId, paintUrl);
      });
    } else if (inflight === true) {
      setTimeout(function() {
        var known = (window.__userProfilePhotoMap && window.__userProfilePhotoMap[uId]) || '';
        if (known) {
          window.okbmPaintUserAvatarNodes(uId, known);
          return;
        }
        if (window.__userProfileFetchingMap && window.__userProfileFetchingMap[uId]) return;
        var again = window.resolveUserMasterPhoto(uId, '', fallbackPhoto || '');
        if (again) window.okbmPaintUserAvatarNodes(uId, again);
      }, 900);
    } else if (!inflight) {
      var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
      var targetKey = window.SUPABASE_ANON_KEY || '';
      if (targetUrl && targetKey) {
        var canReadFullProfile = typeof isUserLoggedIn === 'function' && isUserLoggedIn();
        var avatarHeaders = {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        };
        var profileReq;
        if (canReadFullProfile && typeof window.okbmFetchPublicProfile === 'function') {
          profileReq = window.okbmFetchPublicProfile(uId);
        } else if (typeof window.okbmFetchPublicAvatar === 'function') {
          profileReq = window.okbmFetchPublicAvatar(uId);
        } else {
          profileReq = fetch(targetUrl + '/rest/v1/rpc/' + (canReadFullProfile ? 'get_public_profile' : 'get_public_avatar'), {
            method: 'POST',
            headers: avatarHeaders,
            body: JSON.stringify({ p_id: uId })
          }).then(function(res) { return res.ok ? res.json() : null; });
        }
        var job = Promise.resolve(profileReq).then(function(uData) {
          if (canReadFullProfile && uData && uData.id && typeof window.okbmApplyRouterPublicProfile === 'function') {
            window.okbmApplyRouterPublicProfile(uData);
          }
          var remoteUrl = (uData && uData.id) ? okbmAvatarDisplayUrl(uData.hero_cover_url || uData.photo_url || '') : '';
          if (uData && uData.id) okbmAvatarMemoSet(uId, remoteUrl);
          if (remoteUrl) {
            window.__userProfilePhotoAttempts = window.__userProfilePhotoAttempts || {};
            window.__userProfilePhotoAttempts[uId] = 0;
            window.okbmPaintUserAvatarNodes(uId, remoteUrl);
            return remoteUrl;
          }
          // 서버가 답했는데 사진이 없으면 false(다시 묻지 않음), 답을 못 받았으면 ''(잠시 뒤 다시)
          return (uData && uData.id) ? false : '';
        }).catch(function() {
          return '';
        }).finally(function() {
          if (window.__userProfileFetchingMap && window.__userProfileFetchingMap[uId] === job) {
            delete window.__userProfileFetchingMap[uId];
          }
        });
        window.__userProfileFetchingMap[uId] = job;
        job.then(function(url) {
          if (url === '') okbmScheduleProfilePhotoRetry(uId);
        });
      }
    }

    return window.__userProfilePhotoMap[uId] || safeFallback || '';
  };

  if (!window.__okbmDeferHistoryHydrate) {
    window.interactiveHistory = (window.safeGetStorage('okbm_packing_history', []) || []).map(function(r, i) {
      return window.normalizeHistoryRecord(r, i);
    });
    window.packingHistoryList = window.interactiveHistory;
  }

  window.getRecordDateNum = function(r) {
    if (!r) return 0;
    var y = Number(r.year), m = Number(r.month), d = Number(r.day);
    if (!y || !m || !d) {
      var parts = String(r.date || '').match(/\d+/g);
      if (parts && parts.length >= 3) {
        y = parseInt(parts[0], 10);
        m = parseInt(parts[1], 10);
        d = parseInt(parts[2], 10);
      }
    }
    return (y && m && d) ? new Date(y, m - 1, d).getTime() : 0;
  };



  // 📱 [지난 피드 목록 모달 & 다중 체크 일괄 삭제 통합 엔진 - 낭만일지 3단 필터 & 영수증 뱃지 완전 제거]
 window.__modalHistoryStack = window.__modalHistoryStack || [];

  window.recordModalHistoryStep = function(currentModalId, restoreFn) {
    if (!currentModalId) return;
    if (window.__modalHistoryStack.length > 0) {
      var last = window.__modalHistoryStack[window.__modalHistoryStack.length - 1];
      if (last.id === currentModalId) return;
    }
    window.__modalHistoryStack.push({
      id: currentModalId,
      restore: restoreFn
    });
  };

  window.goBackModal = function(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var currentTopModal = null;
    // 리포트 위에 겹쳐 뜨는 창 목록은 romantic-sync.js NESTED_REPORT_IDS 하나만 쓴다(뒤로가기 장치와 같은 목록, 적힌 순서가 먼저 닫을 순서)
    var openModalSelectors = Object.keys(window.NESTED_REPORT_IDS || {});

    for (var i = 0; i < openModalSelectors.length; i++) {
      var el = document.getElementById(openModalSelectors[i]);
      if (el && el.style.display !== 'none') {
        currentTopModal = el;
        break;
      }
    }

    if (currentTopModal) {
      currentTopModal.remove();
    }

    if (window.__modalHistoryStack.length > 0) {
      var prevStep = window.__modalHistoryStack.pop();
      if (prevStep && typeof prevStep.restore === 'function') {
        prevStep.restore();
        return;
      }
    }

    var reportModal = document.getElementById('userProfileModalOverlay');
    if (reportModal && reportModal.style.display !== 'none') {
      return;
    }

    var historyModal = document.getElementById('romanticHistoryModal');
    if (historyModal && historyModal.style.display !== 'none') {
      if (typeof window.ensureMasterBottomDock === 'function') {
        window.ensureMasterBottomDock('history');
      }
    }
  };

  window.__isPastTripsSelectMode = false;
  window.__selectedPastTripIds = new Set();
  window.__pastTripsActiveTab = window.__pastTripsActiveTab || 'route';

  window.switchPastTripsTab = function(targetTab) {
    window.__pastTripsActiveTab = targetTab;
    window.openPastTripsListModal();
  };


  window.togglePastTripsSelectMode = function() {
    window.__isPastTripsSelectMode = !window.__isPastTripsSelectMode;
    window.__selectedPastTripIds.clear();
    window.openPastTripsListModal();
  };

  window.togglePastTripItemSelection = function(recordId, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var sId = String(recordId).trim();
    if (window.__selectedPastTripIds.has(sId)) {
      window.__selectedPastTripIds.delete(sId);
    } else {
      window.__selectedPastTripIds.add(sId);
    }
    window.updatePastTripsSelectionUI();
  };

  window.toggleAllPastTripsSelection = function() {
    var logs = (window.interactiveHistory || []).filter(Boolean);
    if (window.__selectedPastTripIds.size === logs.length) {
      window.__selectedPastTripIds.clear();
    } else {
      logs.forEach(function(r) {
        if (r && r.id) window.__selectedPastTripIds.add(String(r.id).trim());
      });
    }
    window.updatePastTripsSelectionUI();
  };

  window.updatePastTripsSelectionUI = function() {
    var logs = (window.interactiveHistory || []).filter(Boolean);
    var selectedCount = window.__selectedPastTripIds.size;

    var headerCountEl = document.getElementById('pastTripsSelectedCountText');
    if (headerCountEl) {
      headerCountEl.innerText = selectedCount > 0 ? (selectedCount + '개 선택됨') : '선택 없음';
    }

    var selectAllBtn = document.getElementById('btnPastTripsSelectAll');
    if (selectAllBtn) {
      selectAllBtn.innerText = (selectedCount === logs.length && logs.length > 0) ? '전체해제' : '전체선택';
    }

    var deleteActionBar = document.getElementById('pastTripsBatchDeleteBar');
    var deleteBtnText = document.getElementById('pastTripsBatchDeleteCountText');
    if (deleteActionBar && deleteBtnText) {
      if (selectedCount > 0) {
        deleteActionBar.style.display = 'flex';
        deleteBtnText.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" style="width:15px;height:15px;vertical-align:-2px;margin-right:5px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>' + '선택한 ' + Number(selectedCount) + '개 기록 영구 삭제';
      } else {
        deleteActionBar.style.display = 'none';
      }
    }

    logs.forEach(function(r) {
      var sId = String(r.id).trim();
      var cardEl = document.getElementById('pastTripRowCard_' + sId);
      var checkboxEl = document.getElementById('pastTripCheckbox_' + sId);
      var isChecked = window.__selectedPastTripIds.has(sId);

      if (cardEl) {
        cardEl.style.borderColor = isChecked ? '#38bdf8' : 'rgba(255, 255, 255, 0.12)';
        cardEl.style.background = isChecked ? 'rgba(56, 189, 248, 0.12)' : 'rgba(255, 255, 255, 0.04)';
      }
      if (checkboxEl) {
        checkboxEl.style.background = isChecked ? '#38bdf8' : 'transparent';
        checkboxEl.style.borderColor = isChecked ? '#38bdf8' : 'rgba(255, 255, 255, 0.35)';
        checkboxEl.innerHTML = isChecked ? '<span style="color:#000000; font-size:12px; font-weight:900; line-height:1;">✓</span>' : '';
      }
    });
  };

  window.okbmFeedDeletePlanWarning = '일정 및 피드에서 영구삭제됩니다. 일정삭제를 원치 않으시면 나만보기로 변경하세요.';
  window.okbmLinkedDeleteToast = '일정 및 피드에서 영구삭제됩니다';

  window.okbmConfirmFeedDeleteWithPlanWarning = async function(confirmMsg) {
    if (typeof showToast === 'function') {
      showToast(window.okbmLinkedDeleteToast, 'info', 4200, { html: HISTORY_TOAST_VEC.trash });
    }
    // confirm이 바로 뜨면 토스트가 그려지기 전에 가로막히므로 잠시 대기
    await new Promise(function(resolve) { setTimeout(resolve, 400); });
    return confirm(confirmMsg || (
      '이 기록을 영구 삭제하시겠습니까?\n\n' + window.okbmFeedDeletePlanWarning
    ));
  };

  window.okbmPurgePlansForDeletedRecords = async function(deletedRecords) {
    var resolveDateKey = function(rec) {
      if (typeof window.okbmGetRecordPlanDateKey === 'function') {
        return window.okbmGetRecordPlanDateKey(rec) || '';
      }
      if (!rec) return '';
      var y = Number(rec.year);
      var m = Number(rec.month);
      var d = Number(rec.day);
      if (y && m && d) {
        return y + '.' + String(m).padStart(2, '0') + '.' + String(d).padStart(2, '0');
      }
      var parts = String(rec.date || rec.tripDate || '').match(/\d+/g);
      if (parts && parts.length >= 3) {
        var yy = parts[0].length === 4 ? parts[0] : parts[2];
        var mm = parts[0].length === 4 ? parts[1] : parts[0];
        var dd = parts[0].length === 4 ? parts[2] : parts[1];
        return yy + '.' + String(parseInt(mm, 10)).padStart(2, '0') + '.' + String(parseInt(dd, 10)).padStart(2, '0');
      }
      return '';
    };
    var seen = {};
    var dateKeys = [];
    (deletedRecords || []).forEach(function(rec) {
      var dateKey = resolveDateKey(rec);
      if (!dateKey || seen[dateKey]) return;
      seen[dateKey] = true;
      dateKeys.push(dateKey);
    });
    for (var i = 0; i < dateKeys.length; i++) {
      if (typeof window.okbmDeletePlanDate === 'function') {
        await window.okbmDeletePlanDate(dateKeys[i], { silent: true, skipRender: true });
      } else if (typeof window.okbmPurgePlanForDate === 'function') {
        window.okbmPurgePlanForDate(dateKeys[i], { skipSync: true, skipRender: true });
      }
    }
  };

  window.executeBatchDeletePastTrips = async function() {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_trip_batch_delete'); // 기능 사용 세기 (H8)
    var selectedCount = window.__selectedPastTripIds.size;
    if (selectedCount === 0) return;

    var confirmMsg = '선택한 ' + selectedCount + '개의 기록을 영구 삭제하시겠습니까?\n\n' +
      window.okbmFeedDeletePlanWarning;

    if (!(await window.okbmConfirmFeedDeleteWithPlanWarning(confirmMsg))) return;

    var idsToDelete = Array.from(window.__selectedPastTripIds);
    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';

    var deleteBtn = document.querySelector('#pastTripsBatchDeleteBar button');
    if (deleteBtn) {
      deleteBtn.disabled = true;
      deleteBtn.style.opacity = '0.6';
    }

    if (targetUrl && targetKey) {
      try {
        var batchHeaders = (typeof window.okbmWriteHeaders === 'function')
          ? window.okbmWriteHeaders({ Prefer: 'return=representation' })
          : null;
        if (!batchHeaders) {
          if (deleteBtn) {
            deleteBtn.disabled = false;
            deleteBtn.style.opacity = '1';
          }
          return;
        }
        var inClause = 'in.(' + idsToDelete.map(encodeURIComponent).join(',') + ')';
        var res = await fetch(targetUrl + '/rest/v1/feeds?id=' + inClause, {
          method: 'DELETE',
          headers: batchHeaders
        });

        if (!res.ok) {
          if (typeof showToast === 'function') {
            showToast('서버 삭제 실패 (HTTP ' + res.status + ')', 'error', 2600);
          }
          if (deleteBtn) {
            deleteBtn.disabled = false;
            deleteBtn.style.opacity = '1';
          }
          return;
        }

        var deletedRows = await res.json();
        if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
          if (typeof showToast === 'function') {
            showToast('삭제 권한이 없거나 이미 삭제된 항목입니다.', 'warn', 2600);
          }
          if (deleteBtn) {
            deleteBtn.disabled = false;
            deleteBtn.style.opacity = '1';
          }
          return;
        }
      } catch (err) {
        if (typeof showToast === 'function') {
          showToast('네트워크 오류로 삭제에 실패했습니다.', 'error', 2600);
        }
        if (deleteBtn) {
          deleteBtn.disabled = false;
          deleteBtn.style.opacity = '1';
        }
        return;
      }
    }

    var idSet = new Set(idsToDelete);
    var purgeFn = function(r) {
      return r && !idSet.has(String(r.id).trim());
    };

    var rawList = null;
    if (window.RomanticVault && typeof window.RomanticVault.read === 'function') {
      rawList = window.RomanticVault.read('okbm_packing_history', null);
    }
    if (!Array.isArray(rawList)) {
      rawList = window.safeGetStorage('okbm_packing_history', []) || [];
    }
    var deletedRecords = rawList.filter(function(r) {
      return r && idSet.has(String(r.id).trim());
    });
    if (deletedRecords.length < idsToDelete.length) {
      var foundIds = {};
      deletedRecords.forEach(function(r) { foundIds[String(r.id).trim()] = true; });
      [].concat(window.interactiveHistory || [], window.__allLoadedFeeds || []).forEach(function(r) {
        if (!r || !idSet.has(String(r.id).trim()) || foundIds[String(r.id).trim()]) return;
        deletedRecords.push(r);
        foundIds[String(r.id).trim()] = true;
      });
    }
    var remainingList = rawList.filter(purgeFn);

    window.interactiveHistory = remainingList.map(function(r, i) {
      return window.normalizeHistoryRecord(r, i);
    });
    window.packingHistoryList = window.interactiveHistory;
    window.safeSetStorage('okbm_packing_history', remainingList);
    if (window.__memoryStore) {
      window.__memoryStore['okbm_packing_history'] = remainingList;
    }
    if (window.RomanticVault && typeof window.RomanticVault.write === 'function') {
      window.RomanticVault.write('okbm_packing_history', remainingList, false);
    }
    try { localStorage.setItem('okbm_packing_history', JSON.stringify(remainingList)); } catch (e) {}
    await window.okbmPurgePlansForDeletedRecords(deletedRecords);
    if (typeof window.renderPlanStage === 'function' && document.getElementById('romanticPlanModal')) {
      window.renderPlanStage();
    }

    if (Array.isArray(window.__allLoadedFeeds)) {
      window.__allLoadedFeeds = window.__allLoadedFeeds.filter(purgeFn);
      try {
        okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds);
      } catch (e) {}
    }
    if (typeof window.okbmFilterHomeFeedPool === 'function') window.okbmFilterHomeFeedPool(purgeFn);

    if (Array.isArray(window.heroTopRecords)) {
      window.heroTopRecords = window.heroTopRecords.filter(purgeFn);
      window.currentHeroCardIndex = 0;
      if (typeof window.renderCurrentHeroCard === 'function') {
        window.renderCurrentHeroCard();
      }
    }

    triggerHaptic(20);
    window.__isPastTripsSelectMode = false;
    window.__selectedPastTripIds.clear();
    window.openPastTripsListModal();
    if (typeof window.renderHistoryStage === 'function') {
      window.renderHistoryStage();
    }
  };

  window.closePastTripsListModal = function() {
    window.__isPastTripsSelectMode = false;
    window.__selectedPastTripIds.clear();
    if (typeof window.unregisterModalClose === 'function') {
      window.unregisterModalClose('pastTripsListModal');
    }
    var modalEl = document.getElementById('pastTripsListModal');
    if (modalEl) modalEl.remove();
  };

  window.__renderPastTripCardRow = function(r, isSelectMode, activeTab) {
    if (!r) return '';
    var photos = getRecordPhotos(r);
    var tmplPhoto = r.customTemplatePhoto || r.readyShotPhoto || '';
    var thumbPhoto = (photos && photos.length > 0 && photos[0]) ? photos[0] : (tmplPhoto || 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80');
    var safeId = escapeHtml(String(r.id || ''));
    var spotTitle = escapeHtml(r.spot || '방문 스팟');
    var elevText = escapeHtml(r.elevation || '');
    var dateText = escapeHtml(r.date || '');
    var weightStr = escapeHtml(String(r.weightKg || '0.00'));
    var isChecked = window.__selectedPastTripIds ? window.__selectedPastTripIds.has(String(r.id).trim()) : false;

    return '<div id="pastTripRowCard_' + safeId + '" class="js-past-trip-row" data-record-id="' + safeId + '" data-tab="' + escapeHtml(String(activeTab || '')) + '" style="background:' + (isChecked ? 'rgba(56,189,248,0.12)' : 'rgba(255,255,255,0.04)') + '; border:1px solid ' + (isChecked ? '#38bdf8' : 'rgba(255,255,255,0.12)') + '; border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; cursor:pointer; transition:all 0.15s ease; flex-shrink:0; user-select:none;">' +
      '<div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">' +
        (isSelectMode ? (
          '<div id="pastTripCheckbox_' + safeId + '" style="width:22px; height:22px; border-radius:6px; border:1.8px solid ' + (isChecked ? '#38bdf8' : 'rgba(255,255,255,0.35)') + '; background:' + (isChecked ? '#38bdf8' : 'transparent') + '; display:flex; align-items:center; justify-content:center; flex-shrink:0; transition:all 0.15s ease;">' +
            (isChecked ? '<span style="color:#000000; font-size:12px; font-weight:900; line-height:1;">✓</span>' : '') +
          '</div>'
        ) : '') +
        '<div style="width:44px; height:44px; border-radius:8px; overflow:hidden; background:#1e293b; flex-shrink:0; border:1px solid rgba(255,255,255,0.1);">' +
          '<img src="' + escapeHtml(okbmSafeImageUrl(thumbPhoto)) + '" style="width:100%; height:100%; object-fit:cover;" />' +
        '</div>' +
        '<div style="min-width:0; flex:1;">' +
          '<div style="font-size:0.86rem; font-weight:900; color:#ffffff; display:flex; align-items:center; gap:4px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' +
            (activeTab === 'private' ? '<span style="font-size:0.52rem; padding:1px 4px; border-radius:3px; font-weight:900; background:rgba(251,191,36,0.18); color:#fbbf24;">나만보기</span>' : '') +
            HISTORY_VEC_ICONS.pin + ' <span>' + spotTitle + '</span>' +
          '</div>' +
          '<div style="font-size:0.62rem; color:#94a3b8; margin-top:2px;">' + dateText + (elevText ? ' · ' + elevText : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:right; flex-shrink:0; margin-left:8px;">' +
        '<span style="font-size:0.86rem; font-weight:900; color:#34d399; font-family:\'Space Grotesk\', sans-serif;">' + weightStr + 'kg</span>' +
      '</div>' +
    '</div>';
  };

  window.__pastTripsPagingState = {
    offset: 0,
    limit: 10,
    hasMore: true,
    isLoading: false
  };

  window.__handlePastTripsScroll = async function(container) {
    if (!container) return;
    var state = window.__pastTripsPagingState;
    if (!state || state.isLoading || !state.hasMore) return;

    var distanceToBottom = container.scrollHeight - (container.scrollTop + container.clientHeight);
    if (distanceToBottom > 120) return;

    state.isLoading = true;
    var profile = safeGetJSON('user_profile', null);
    var currentUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    var activeTab = window.__pastTripsActiveTab || 'route';
    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';

    if (!targetUrl || !targetKey || !currentUserId) {
      state.isLoading = false;
      state.hasMore = false;
      return;
    }

    try {
      var query = targetUrl + '/rest/v1/feeds?user_id=eq.' + encodeURIComponent(currentUserId) + '&order=date.desc,created_at.desc&offset=' + state.offset + '&limit=' + state.limit;
      query += (activeTab === 'private') ? '&is_published=eq.false' : '&is_published=eq.true';

      var res = await fetch(query, {
        headers: {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        state.isLoading = false;
        return;
      }

      var fetchedRows = await res.json();
      if (!Array.isArray(fetchedRows) || fetchedRows.length === 0) {
        state.hasMore = false;
        state.isLoading = false;
        return;
      }

      var existingIdSet = new Set((window.__currentScopedPastTripLogs || []).map(function(item) {
        return String(item.id).trim();
      }));

      var newLogs = [];
      fetchedRows.forEach(function(row, idx) {
        var rowId = String(row.id || '').trim();
        if (!existingIdSet.has(rowId)) {
          var norm = window.normalizeHistoryRecord(row, state.offset + idx);
          norm._isLocalOwner = true;
          newLogs.push(norm);
          existingIdSet.add(rowId);
        }
      });

      state.offset += fetchedRows.length;
      if (fetchedRows.length < state.limit) {
        state.hasMore = false;
      }

      if (newLogs.length > 0) {
        window.__currentScopedPastTripLogs = (window.__currentScopedPastTripLogs || []).concat(newLogs);
        var isSelectMode = Boolean(window.__isPastTripsSelectMode);
        var appendedCardsHtml = newLogs.map(function(r) {
          return window.__renderPastTripCardRow(r, isSelectMode, activeTab);
        }).join('');
        container.insertAdjacentHTML('beforeend', appendedCardsHtml);
      }
    } catch (fetchErr) {
      console.warn('[romantic-history.js:__handlePastTripsScroll]', fetchErr);
    } finally {
      state.isLoading = false;
    }
  };

  window.openPastTripsListModal = async function(isRestored) {
    try {
      if (typeof window.okbmReconcileLocalFeedsWithServer === 'function') {
        try { await window.okbmReconcileLocalFeedsWithServer(); } catch (reconErr) {
          console.warn('[romantic-history.js:openPastTripsListModal reconcile]', reconErr);
        }
      }

      var activeReport = document.getElementById('userProfileModalOverlay');
      if (!isRestored && activeReport && activeReport.style.display !== 'none') {
        window.recordModalHistoryStep('userProfileModalOverlay', function() {
          if (typeof window.openUserProfileModal === 'function') window.openUserProfileModal();
        });
      }

      var old = document.getElementById('pastTripsListModal');
      if (old) old.remove();

      var clearModal = document.getElementById('singleTripFeedModal');
      if (clearModal) clearModal.remove();

      var reportModal = document.getElementById('myReportModal');
      if (reportModal) reportModal.remove();

      var profile = safeGetJSON('user_profile', null);
      var currentUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');

      var sourceFeeds = Array.isArray(window.packingHistoryList) && window.packingHistoryList.length > 0
        ? window.packingHistoryList
        : (Array.isArray(window.interactiveHistory) && window.interactiveHistory.length > 0
          ? window.interactiveHistory
          : (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : []));

      var logs = sourceFeeds.filter(function(r) {
        if (!r) return false;
        var rUserId = String(r.user_id || r.userId || '').trim();
        if (!currentUserId || !rUserId) return false;
        if (typeof window.okbmSameAccountId === 'function') {
          return window.okbmSameAccountId(currentUserId, rUserId);
        }
        return currentUserId === rUserId;
      }).map(function(r, i) {
        var norm = window.normalizeHistoryRecord(r, i);
        norm._isLocalOwner = true;
        return norm;
      });

      // 같이보기 탭(route)은 전체 공개 글만, 나만보기 탭(private)은 비공개 글만 보여 준다.
      var activeTab = window.__pastTripsActiveTab || 'route';
      if (activeTab === 'private') {
        logs = logs.filter(function(r) { return r && r.isPublished !== true; });
      } else {
        logs = logs.filter(function(r) { return r && r.isPublished === true; });
      }
      window.__currentScopedPastTripLogs = logs.slice();

      // 서버 offset은 기기 목록 개수와 무관하다. 기기 목록 개수로 시작하면 그만큼 건너뛰어 일부 글이 빠졌다.
      window.__pastTripsPagingState = {
        offset: 0,
        limit: 10,
        hasMore: true,
        isLoading: false
      };

      var isSelectMode = Boolean(window.__isPastTripsSelectMode);

      var modalEl = document.createElement('div');
      modalEl.id = 'pastTripsListModal';
      modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); width:100%; max-width:100%; background:#000000; z-index:2147483642 !important; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

      if (typeof window.ensureMasterBottomDock === 'function') {
        window.ensureMasterBottomDock('history');
      }

      var cardsHtml = '';
      if (logs.length === 0) {
        cardsHtml = '<div style="text-align:center; padding:50px 10px; color:#94a3b8; font-size:0.78rem;">기록이 없습니다.</div>';
      } else {
        cardsHtml = logs.map(function(r) {
          return window.__renderPastTripCardRow(r, isSelectMode, activeTab);
        }).join('');
      }

      var headerRightHtml = isSelectMode ? (
        '<div style="display:flex; align-items:center; gap:6px;">' +
          '<span id="pastTripsSelectedCountText" style="font-size:0.65rem; color:#38bdf8; font-weight:800;">선택 없음</span>' +
          '<button type="button" id="btnPastTripsSelectAll" onclick="window.toggleAllPastTripsSelection()" style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2); color:#fff; padding:4px 8px; border-radius:6px; font-size:0.68rem; font-weight:800; cursor:pointer;">전체선택</button>' +
          '<button type="button" onclick="window.togglePastTripsSelectMode()" style="background:#38bdf8; border:none; color:#000; padding:4px 9px; border-radius:6px; font-size:0.68rem; font-weight:900; cursor:pointer;">완료</button>' +
        '</div>'
      ) : (
        '<div style="display:flex; align-items:center; gap:6px;">' +
          '<span id="pastTripsTotalCountBadge" style="font-size:0.65rem; color:#38bdf8; font-weight:800; background:rgba(56,189,248,0.15); padding:2px 8px; border-radius:5px; border:1px solid rgba(56,189,248,0.3);">총 ' + logs.length + '개</span>' +
          '<button type="button" onclick="window.togglePastTripsSelectMode()" style="background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.2); color:#e2e8f0; padding:4px 9px; border-radius:6px; font-size:0.70rem; font-weight:800; cursor:pointer;">선택</button>' +
        '</div>'
      );

      var isRouteTabActive = (activeTab === 'route');
      var isPrivateTabActive = (activeTab === 'private');

      modalEl.innerHTML = `
        <div style="flex-shrink:0 !important; background:rgba(7,9,14,0.98); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; padding:12px 16px; padding-top:calc(12px + env(safe-area-inset-top, 0px)); box-sizing:border-box; z-index:10;">
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" onclick="window.closePastTripsListModal(); window.goBackModal(event);" style="background:rgba(255,255,255,0.08); border:none; color:#cbd5e1; width:30px; height:30px; border-radius:50%; font-size:0.85rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0;">◀</button>
            <span style="font-size:0.92rem; font-weight:900; color:#ffffff;">낭만일지</span>
          </div>
          ${headerRightHtml}
        </div>

        <div style="flex-shrink:0; padding:8px 14px; background:#000000; display:flex; gap:6px; border-bottom:1px solid rgba(255,255,255,0.06);">
          <button type="button" onclick="window.switchPastTripsTab('route');" style="flex:1; height:32px; border-radius:8px; font-size:0.74rem; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:3px; transition:all 0.15s ease; background:${isRouteTabActive ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.04)'}; border:1px solid ${isRouteTabActive ? '#38bdf8' : 'rgba(255,255,255,0.12)'}; color:${isRouteTabActive ? '#38bdf8' : '#94a3b8'};">
            <span>같이보기</span>
          </button>
          <button type="button" onclick="window.switchPastTripsTab('private');" style="flex:1; height:32px; border-radius:8px; font-size:0.74rem; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:3px; transition:all 0.15s ease; background:${isPrivateTabActive ? 'rgba(251,191,36,0.2)' : 'rgba(255,255,255,0.04)'}; border:1px solid ${isPrivateTabActive ? '#fbbf24' : 'rgba(255,255,255,0.12)'}; color:${isPrivateTabActive ? '#fbbf24' : '#94a3b8'};">
            <span>나만보기</span>
          </button>
        </div>

        <div id="pastTripsScrollContainer" onscroll="window.__handlePastTripsScroll(this);" style="flex:1 1 0% !important; min-height:0 !important; width:100%; max-width:440px; margin:0 auto; overflow-y:auto !important; -webkit-overflow-scrolling:touch !important; touch-action:pan-y !important; overscroll-behavior-y:contain; padding:12px 12px calc(80px + env(safe-area-inset-bottom, 0px)) 12px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box;">
          ${cardsHtml}
        </div>

        <div id="pastTripsBatchDeleteBar" style="display:none; position:fixed; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); left:0; right:0; max-width:440px; margin:0 auto; padding:10px 14px; background:#0c1017; border-top:1.5px solid #f43f5e; box-sizing:border-box; z-index:1000004;">
          <button type="button" onclick="window.executeBatchDeletePastTrips();" style="width:100%; height:44px; background:linear-gradient(135deg, #f43f5e, #be123c); border:none; border-radius:10px; color:#fff; font-size:0.84rem; font-weight:900; cursor:pointer; box-shadow:0 4px 14px rgba(244,63,94,0.4); display:flex; align-items:center; justify-content:center; gap:6px;">
            <svg viewBox="0 0 24 24" style="width:16px; height:16px; stroke:#ffffff; fill:none; stroke-width:2.2;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            <span id="pastTripsBatchDeleteCountText">선택한 기록 영구 삭제</span>
          </button>
        </div>
      `;

      document.body.appendChild(modalEl);
      if (typeof window.okbmLiftReportChildModal === 'function') window.okbmLiftReportChildModal(modalEl);

      var targetUrl = window.SUPABASE_URL || '';
      var targetKey = window.SUPABASE_ANON_KEY || '';
      if (targetUrl && targetKey && currentUserId) {
        var countQuery = targetUrl + '/rest/v1/feeds?user_id=eq.' + encodeURIComponent(currentUserId) + '&select=id';
        countQuery += (activeTab === 'private') ? '&is_published=eq.false' : '&is_published=eq.true';
        fetch(countQuery, {
          method: 'HEAD',
          headers: {
            'apikey': targetKey,
            'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
            'Prefer': 'count=exact'
          }
        }).then(function(res) {
          var cr = res.headers.get('content-range');
          if (cr && cr.includes('/')) {
            var totalCountStr = cr.split('/')[1];
            var parsedTotal = parseInt(totalCountStr, 10);
            if (!isNaN(parsedTotal)) {
              var countBadge = document.getElementById('pastTripsTotalCountBadge');
              if (countBadge) {
                countBadge.innerText = '총 ' + parsedTotal + '개';
              }
            }
          }
        }).catch(function() {});
        window.okbmLoadAllPastTripsFromServer(activeTab, currentUserId);
      }
    } catch (err) {
      console.error('[OpenPastTripsListModal Error]', err);
    }
  };

  // 모아보기 목록은 기기에 불러온 글로 먼저 그리고, 스크롤해야만 서버에서 더 받아 와 목록이 짧으면 나머지가 안 보였다.
  // 창을 열 때 서버에서 내 글을 끝까지 받아 기기 목록과 합친 뒤 날짜순으로 다시 그린다.
  function okbmPastTripSortKey(r) {
    var parts = String((r && r.date) || '').match(/\d+/g) || [];
    var y = 0, m = 0, d = 0;
    if (parts.length >= 3) {
      if (parts[0].length === 4) { y = +parts[0]; m = +parts[1]; d = +parts[2]; }
      else if (parts[2].length === 4) { y = +parts[2]; m = +parts[0]; d = +parts[1]; }
    }
    return y * 10000 + m * 100 + d;
  }

  window.okbmLoadAllPastTripsFromServer = async function(activeTab, currentUserId) {
    var targetUrl = window.SUPABASE_URL || '';
    if (!targetUrl || !currentUserId) return;
    var seq = (window.__pastTripsLoadSeq = (window.__pastTripsLoadSeq || 0) + 1);
    var state = window.__pastTripsPagingState;
    if (state) state.isLoading = true;
    var headers = (typeof window.okbmPublicRestHeaders === 'function')
      ? window.okbmPublicRestHeaders()
      : { 'apikey': window.SUPABASE_ANON_KEY || '', 'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : 'Bearer ' + (window.SUPABASE_ANON_KEY || '')) };
    var pageSize = 100;
    var rows = [];
    var complete = false;
    try {
      for (var guard = 0; guard < 30; guard++) {
        var query = targetUrl + '/rest/v1/feeds?user_id=eq.' + encodeURIComponent(currentUserId)
          + (activeTab === 'private' ? '&is_published=eq.false' : '&is_published=eq.true')
          + '&order=date.desc,created_at.desc&offset=' + rows.length + '&limit=' + pageSize;
        var res = await fetch(query, { headers: headers });
        if (!res.ok) break;
        var page = await res.json();
        if (!Array.isArray(page)) break;
        rows = rows.concat(page);
        if (page.length < pageSize) { complete = true; break; }
      }
    } catch (e) {
      console.warn('[romantic-history.js:okbmLoadAllPastTripsFromServer]', e);
    }
    if (seq !== window.__pastTripsLoadSeq) return;
    state = window.__pastTripsPagingState;
    if (state) {
      state.isLoading = false;
      // 끝까지 받았으면 스크롤 추가 로드는 끈다. 중간에 실패하면 받은 곳부터 스크롤로 이어 받는다.
      state.offset = rows.length;
      if (complete) state.hasMore = false;
    }
    if (!rows.length) return;

    var byId = {};
    var merged = [];
    (window.__currentScopedPastTripLogs || []).forEach(function(r) {
      var id = String((r && r.id) || '').trim();
      if (!id || byId[id]) return;
      byId[id] = true;
      merged.push(r);
    });
    var added = 0;
    rows.forEach(function(row, idx) {
      var id = String((row && row.id) || '').trim();
      if (!id || byId[id]) return;
      byId[id] = true;
      var norm = window.normalizeHistoryRecord(row, idx);
      norm._isLocalOwner = true;
      merged.push(norm);
      added++;
    });
    if (!added) return;
    merged.sort(function(a, b) {
      var diff = okbmPastTripSortKey(b) - okbmPastTripSortKey(a);
      if (diff) return diff;
      return String(b.created_at || b.createdAt || '').localeCompare(String(a.created_at || a.createdAt || ''));
    });
    window.__currentScopedPastTripLogs = merged;

    var modalEl = document.getElementById('pastTripsListModal');
    var container = document.getElementById('pastTripsScrollContainer');
    if (!modalEl || !container || (window.__pastTripsActiveTab || 'route') !== activeTab) return;
    var isSelectMode = Boolean(window.__isPastTripsSelectMode);
    var keepTop = container.scrollTop;
    container.innerHTML = merged.map(function(r) {
      return window.__renderPastTripCardRow(r, isSelectMode, activeTab);
    }).join('');
    container.scrollTop = keepTop;
    var countBadge = document.getElementById('pastTripsTotalCountBadge');
    if (countBadge) countBadge.innerText = '총 ' + merged.length + '개';
  };

window.okbmGetNormalizedUserId = function(rawId) {
  var uId = String(rawId || '').trim();
  if (!uId && typeof window.okbmGetCurrentUserId === 'function') {
    uId = String(window.okbmGetCurrentUserId() || '').trim();
  }
  if (!uId) {
    var profile = safeGetJSON('user_profile', null);
    if (profile) {
      uId = String(profile.id || profile.userId || profile.user_id || '').trim();
    }
  }
  uId = String(uId || '').trim();
  if (!uId || uId === 'guest' || uId === 'null' || uId === 'undefined') return '';
  if (typeof window.okbmCanonicalUserId === 'function') return window.okbmCanonicalUserId(uId);
  if (/^(kakao_|naver_|apple_|google_|user_|guest_)/.test(uId)) return uId;
  return 'kakao_' + uId;
};

// [헌법 7] 로그인 판정은 isUserLoggedIn(Supabase 세션 기준) 하나로만 한다.
// localStorage ID나 평문 토큰만으로 로그인으로 보지 않는다.
window.okbmCheckUserLoginStatus = function() {
  var fn = (typeof window.isUserLoggedIn === 'function') ? window.isUserLoggedIn
    : ((typeof isUserLoggedIn === 'function') ? isUserLoggedIn : null);
  if (!fn) return false;
  try { return !!fn(); } catch (e) { return false; }
};

window.okbmGetUserStarsKey = function(userId) {
  var resolvedId = window.okbmGetNormalizedUserId(userId);
  return resolvedId ? ('okbm_feed_stars_map_' + resolvedId) : 'okbm_feed_stars_map';
};

window.fetchUserFeedLikesFromServer = async function() {
  var canonicalId = window.okbmGetNormalizedUserId();
  if (!canonicalId) return {};

  var pureNumId = canonicalId.replace(/^kakao_/, '').trim();
  var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
  var targetKey = window.SUPABASE_ANON_KEY || '';

  try {
    var rows = null;
    var queryIds = [canonicalId];
    if (pureNumId && pureNumId !== canonicalId) {
      queryIds.push(pureNumId);
    }

    if (window.supabaseClient) {
      var sbRes = await window.supabaseClient.from('feed_likes').select('feed_id').in('user_id', queryIds);
      if (sbRes.data && Array.isArray(sbRes.data)) {
        rows = sbRes.data;
      }
    }
    if (!rows) {
      var inParam = 'in.(' + queryIds.map(encodeURIComponent).join(',') + ')';
      var res = await fetch(targetUrl + '/rest/v1/feed_likes?user_id=' + inParam + '&select=feed_id', {
        headers: {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        rows = await res.json();
      }
    }
    if (!Array.isArray(rows)) return {};
    var starsMap = {};
    rows.forEach(function(row) {
      if (row && row.feed_id) {
        var cleanId = String(row.feed_id).replace(/^["']|["']$/g, '').trim();
        if (cleanId) starsMap[cleanId] = true;
      }
    });

    var userKey = window.okbmGetUserStarsKey(canonicalId);
    localStorage.setItem(userKey, JSON.stringify(starsMap));

    document.querySelectorAll('[data-star-card-id]').forEach(function(btn) {
      var sId = String(btn.getAttribute('data-star-card-id') || '').trim();
      var icon = btn.querySelector('svg');
      if (!icon || !sId) return;
      var isStarred = Boolean(starsMap[sId]);
      icon.setAttribute('fill', isStarred ? '#fde047' : 'none');
      icon.setAttribute('stroke', isStarred ? '#fde047' : '#ffffff');
      icon.style.filter = isStarred ? 'drop-shadow(0 0 6px rgba(253,224,71,0.7))' : 'none';
    });

    return starsMap;
  } catch (err) {}
  return {};
};

window.__pendingLikeRequests = window.__pendingLikeRequests || new Map();

window.okbmSyncFeedLikeAction = async function(feedId, userId, isAdding, nextCount) {
  var sId = String(feedId || '').trim();
  var canonicalId = window.okbmGetNormalizedUserId(userId);
  if (!sId || !canonicalId) {
    throw new Error('feedId and canonical userId are required');
  }

  var committedCount = Number(nextCount);
  if (isNaN(committedCount) || committedCount < 0) committedCount = isAdding ? 1 : 0;

  var pureNumId = canonicalId.replace(/^kakao_/, '').trim();
  var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
  var targetKey = window.SUPABASE_ANON_KEY || '';

  var jsonHeaders = (typeof window.okbmWriteHeaders === 'function' && window.okbmWriteHeaders()) || {
    'apikey': targetKey,
    'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
    'Content-Type': 'application/json'
  };

  var parseLikePayload = function(data) {
    var payload = data;
    if (typeof payload === 'string') {
      try { payload = JSON.parse(payload); } catch (e) { payload = null; }
    }
    if (Array.isArray(payload)) payload = payload[0];
    if (!payload || typeof payload !== 'object') return null;
    var count = Number(payload.likes_count);
    if (isNaN(count) || count < 0) count = committedCount;
    var starred = payload.is_starred;
    if (typeof starred !== 'boolean') starred = !!isAdding;
    return { success: true, is_starred: starred, likes_count: count };
  };

  var syncExecution = (async function() {
    if (window.supabaseClient && typeof window.supabaseClient.rpc === 'function') {
      try {
        var rpcRes = await window.supabaseClient.rpc('apply_feed_like', {
          p_feed_id: sId,
          p_user_id: canonicalId,
          p_adding: !!isAdding
        });
        if (!rpcRes.error) {
          var parsedRpc = parseLikePayload(rpcRes.data);
          if (parsedRpc) return parsedRpc;
        } else {
          console.warn('[apply_feed_like rpc]', rpcRes.error);
        }
      } catch (rpcErr) {
        console.warn('[apply_feed_like rpc]', rpcErr);
      }
    }

    try {
      var rpcFetch = await fetch(targetUrl + '/rest/v1/rpc/apply_feed_like', {
        method: 'POST',
        headers: jsonHeaders,
        body: JSON.stringify({
          p_feed_id: sId,
          p_user_id: canonicalId,
          p_adding: !!isAdding
        }),
        keepalive: true
      });
      if (rpcFetch.ok) {
        var rpcJson = await rpcFetch.json().catch(function() { return null; });
        var parsedFetch = parseLikePayload(rpcJson);
        if (parsedFetch) return parsedFetch;
      }
    } catch (rpcFetchErr) {
      console.warn('[apply_feed_like fetch]', rpcFetchErr);
    }

    if (isAdding) {
      if (window.supabaseClient) {
        var insertRes = await window.supabaseClient.from('feed_likes').upsert({
          feed_id: sId,
          user_id: canonicalId,
          created_at: new Date().toISOString()
        }, { onConflict: 'feed_id,user_id' });
        if (insertRes.error) throw insertRes.error;
      } else {
        var postRes = await fetch(targetUrl + '/rest/v1/feed_likes', {
          method: 'POST',
          headers: Object.assign({}, jsonHeaders, { 'Prefer': 'return=minimal' }),
          body: JSON.stringify({ feed_id: sId, user_id: canonicalId, created_at: new Date().toISOString() }),
          keepalive: true
        });
        if (!postRes.ok && postRes.status !== 409) {
          var errText = await postRes.text().catch(function() { return ''; });
          throw new Error('feed_likes insert failed: ' + postRes.status + ' ' + errText);
        }
      }
    } else {
      var queryIds = [canonicalId];
      if (pureNumId && pureNumId !== canonicalId) {
        queryIds.push(pureNumId);
      }
      if (window.supabaseClient) {
        var delRes = await window.supabaseClient.from('feed_likes').delete().eq('feed_id', sId).in('user_id', queryIds);
        if (delRes.error) throw delRes.error;
      } else {
        var inParam = 'in.(' + queryIds.map(encodeURIComponent).join(',') + ')';
        var delFetch = await fetch(targetUrl + '/rest/v1/feed_likes?feed_id=eq.' + encodeURIComponent(sId) + '&user_id=' + inParam, {
          method: 'DELETE',
          headers: Object.assign({}, jsonHeaders, { 'Prefer': 'return=minimal' }),
          keepalive: true
        });
        if (!delFetch.ok) {
          var delErrText = await delFetch.text().catch(function() { return ''; });
          throw new Error('feed_likes delete failed: ' + delFetch.status + ' ' + delErrText);
        }
      }
    }

    try {
      if (window.supabaseClient) {
        var countRow = await window.supabaseClient.from('feeds').select('likes_count').eq('id', sId).maybeSingle();
        if (!countRow.error && countRow.data && countRow.data.likes_count != null) {
          var dbCount = Number(countRow.data.likes_count);
          if (!isNaN(dbCount) && dbCount >= 0) committedCount = dbCount;
        }
      } else {
        var countFetch = await fetch(targetUrl + '/rest/v1/feeds?id=eq.' + encodeURIComponent(sId) + '&select=likes_count', {
          headers: jsonHeaders,
          keepalive: true
        });
        if (countFetch.ok) {
          var countRows = await countFetch.json().catch(function() { return []; });
          if (Array.isArray(countRows) && countRows[0] && countRows[0].likes_count != null) {
            var fetchedCount = Number(countRows[0].likes_count);
            if (!isNaN(fetchedCount) && fetchedCount >= 0) committedCount = fetchedCount;
          }
        }
      }
    } catch (countErr) {
      console.warn('[feeds likes_count read]', countErr);
    }

    return { success: true, is_starred: !!isAdding, likes_count: committedCount };
  })();

  window.__pendingLikeRequests.set(sId, syncExecution);
  try {
    return await syncExecution;
  } finally {
    if (window.__pendingLikeRequests.get(sId) === syncExecution) {
      window.__pendingLikeRequests.delete(sId);
    }
  }
};


window.__starToggleLockMap = window.__starToggleLockMap || {};

window.toggleFeedStar = async function(cardId, e) {
  if (e) {
    if (typeof e.preventDefault === 'function') e.preventDefault();
    if (typeof e.stopPropagation === 'function') e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
  }
  if (!cardId) return;

  var sId = String(cardId).replace(/[`'"]/g, '').trim();
  if (!sId) return;

  var isLogged = window.okbmCheckUserLoginStatus();
  var canonicalUserId = window.okbmGetNormalizedUserId();

  if (!isLogged || !canonicalUserId) {
    var toastFn = window.showToast || (typeof showToast === 'function' ? showToast : null);
    if (toastFn) {
      toastFn('로그인 후 이용할 수 있습니다.', 'info', 2200);
    }
    if (typeof window.openLoginModal === 'function') {
      window.openLoginModal();
    } else if (typeof window.handleAuthBtnClick === 'function') {
      window.handleAuthBtnClick();
    } else if (typeof openLoginModal === 'function') {
      openLoginModal();
    }
    return;
  }

  if (window.__starToggleLockMap[sId]) return;
  window.__starToggleLockMap[sId] = true;

  var targetCard = (window.interactiveHistory || []).find(function(r) {
    return r && String(r.id).replace(/[`'"]/g, '').trim() === sId;
  });
  if (!targetCard && Array.isArray(window.__allLoadedFeeds)) {
    targetCard = window.__allLoadedFeeds.find(function(r) {
      return r && String(r.id).replace(/[`'"]/g, '').trim() === sId;
    });
  }

  var directBtn = null;
  if (e && e.target && e.target.closest) {
    directBtn = e.target.closest('[data-star-card-id]');
  }
  if (!directBtn && e && e.currentTarget && e.currentTarget.hasAttribute && e.currentTarget.hasAttribute('data-star-card-id')) {
    directBtn = e.currentTarget;
  }
  if (!directBtn) {
    try {
      directBtn = document.querySelector('[data-star-card-id="' + (CSS.escape ? CSS.escape(sId) : sId) + '"]');
    } catch (selErr) {}
  }
  var cardBtn = directBtn;
  var cardSvg = cardBtn ? cardBtn.querySelector('svg') : null;
  var cardCountSpan = cardBtn ? (cardBtn.querySelector('.js-feed-star-count') || cardBtn.querySelector('[id^="feedStarCountText_"]')) : null;

  var isCurrentlyStarred = false;
  if (cardSvg) {
    var fillAttr = cardSvg.getAttribute('fill');
    isCurrentlyStarred = Boolean(fillAttr && fillAttr !== 'none' && fillAttr !== 'transparent');
  } else {
    var userKey = window.okbmGetUserStarsKey(canonicalUserId);
    var starsMap = safeGetJSON(userKey, {});
    isCurrentlyStarred = Boolean(starsMap[sId]);
  }

  var currentCount = 0;
  if (cardCountSpan && cardCountSpan.innerText) {
    var parsedDomCount = parseInt(cardCountSpan.innerText.trim(), 10);
    if (!isNaN(parsedDomCount)) currentCount = parsedDomCount;
  } else if (targetCard && (targetCard.likes_count !== undefined || targetCard.likes !== undefined)) {
    var parsedCardCount = Number(targetCard.likes_count !== undefined ? targetCard.likes_count : targetCard.likes);
    if (!isNaN(parsedCardCount)) currentCount = parsedCardCount;
  }
  if (isNaN(currentCount) || currentCount < 0) currentCount = 0;

  var nextStarred = !isCurrentlyStarred;
  var nextCount = nextStarred ? (currentCount + 1) : Math.max(0, currentCount - 1);

  if (nextStarred) {
  } else {
  }

  var updateStarDOMElements = function(idVal, starredVal, countVal) {
    var escapedId = CSS.escape ? CSS.escape(idVal) : idVal;
    try {
      document.querySelectorAll('[data-star-card-id="' + escapedId + '"]').forEach(function(btn) {
        var icon = btn.querySelector('svg');
        if (icon) {
          icon.setAttribute('fill', starredVal ? '#fde047' : 'none');
          icon.setAttribute('stroke', starredVal ? '#fde047' : '#ffffff');
          icon.style.filter = starredVal ? 'drop-shadow(0 0 8px rgba(253,224,71,0.8))' : 'none';
        }
        var countSpanEl = btn.querySelector('.js-feed-star-count') || btn.querySelector('[id^="feedStarCountText_"]');
        if (countSpanEl) {
          countSpanEl.innerText = countVal;
        }
      });
    } catch (selErr) {}

    var legacyIcon = document.getElementById('feedStarIcon_' + idVal);
    if (legacyIcon) {
      legacyIcon.setAttribute('fill', starredVal ? '#fde047' : 'none');
      legacyIcon.setAttribute('stroke', starredVal ? '#fde047' : '#ffffff');
      legacyIcon.style.filter = starredVal ? 'drop-shadow(0 0 8px rgba(253,224,71,0.8))' : 'none';
    }

    var legacyText = document.getElementById('feedStarCountText_' + idVal);
    if (legacyText) {
      legacyText.innerText = countVal;
    }
  };

  updateStarDOMElements(sId, nextStarred, nextCount);
  if (directBtn && window.okbmMotion) window.okbmMotion.starPop(directBtn, nextStarred);
  if (nextStarred && typeof window.triggerHaptic === 'function') { try { window.triggerHaptic(10); } catch (hapErr) {} }

  if (targetCard) {
    targetCard.likes = nextCount;
    targetCard.likes_count = nextCount;
  }
  if (Array.isArray(window.__allLoadedFeeds)) {
    var loadedTarget = window.__allLoadedFeeds.find(function(f) {
      return f && String(f.id).replace(/[`'"]/g, '').trim() === sId;
    });
    if (loadedTarget) {
      loadedTarget.likes = nextCount;
      loadedTarget.likes_count = nextCount;
    }
  }
  if (Array.isArray(window.heroTopRecords)) {
    var hItem = window.heroTopRecords.find(function(h) {
      return h && String(h.id).replace(/[`'"]/g, '').trim() === sId;
    });
    if (hItem) {
      hItem.likes = nextCount;
      hItem.likes_count = nextCount;
      if (typeof window.renderCurrentHeroCard === 'function') window.renderCurrentHeroCard();
    }
  }

  try {
    var serverRes = await window.okbmSyncFeedLikeAction(sId, canonicalUserId, nextStarred, nextCount);
    var finalStarred = (serverRes && typeof serverRes.is_starred === 'boolean') ? serverRes.is_starred : nextStarred;
    var finalCount = (serverRes && typeof serverRes.likes_count === 'number') ? serverRes.likes_count : nextCount;
    if (nextStarred && finalCount < nextCount) finalCount = nextCount;
    if (!nextStarred && finalCount > currentCount) finalCount = nextCount;

    var userKey = window.okbmGetUserStarsKey(canonicalUserId);
    var currentStarsMap = safeGetJSON(userKey, {});
    if (finalStarred) {
      currentStarsMap[sId] = true;
    } else {
      delete currentStarsMap[sId];
    }
    try { localStorage.setItem(userKey, JSON.stringify(currentStarsMap)); } catch (e) {}

    var currentCounts = safeGetJSON('okbm_feed_stars_counts', {});
    currentCounts[sId] = finalCount;
    try { localStorage.setItem('okbm_feed_stars_counts', JSON.stringify(currentCounts)); } catch (e) {}

    if (finalStarred !== nextStarred || finalCount !== nextCount) {
      updateStarDOMElements(sId, finalStarred, finalCount);
      if (targetCard) {
        targetCard.likes = finalCount;
        targetCard.likes_count = finalCount;
      }
      if (Array.isArray(window.__allLoadedFeeds)) {
        var lTarget = window.__allLoadedFeeds.find(function(f) {
          return f && String(f.id).replace(/[`'"]/g, '').trim() === sId;
        });
        if (lTarget) {
          lTarget.likes = finalCount;
          lTarget.likes_count = finalCount;
        }
      }
      if (Array.isArray(window.heroTopRecords)) {
        var hTarget = window.heroTopRecords.find(function(h) {
          return h && String(h.id).replace(/[`'"]/g, '').trim() === sId;
        });
        if (hTarget) {
          hTarget.likes = finalCount;
          hTarget.likes_count = finalCount;
          if (typeof window.renderCurrentHeroCard === 'function') window.renderCurrentHeroCard();
        }
      }
    }

    if (Array.isArray(window.__allLoadedFeeds)) {
      try {
        okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds);
      } catch (cacheErr) {}
    }
  } catch (syncErr) {
    console.error('[toggleFeedStar Rollback]', syncErr);
    updateStarDOMElements(sId, isCurrentlyStarred, currentCount);
    if (targetCard) {
      targetCard.likes = currentCount;
      targetCard.likes_count = currentCount;
    }
    if (Array.isArray(window.__allLoadedFeeds)) {
      var rbTarget = window.__allLoadedFeeds.find(function(f) {
        return f && String(f.id).replace(/[`'"]/g, '').trim() === sId;
      });
      if (rbTarget) {
        rbTarget.likes = currentCount;
        rbTarget.likes_count = currentCount;
      }
    }
    if (Array.isArray(window.heroTopRecords)) {
      var rbHero = window.heroTopRecords.find(function(h) {
        return h && String(h.id).replace(/[`'"]/g, '').trim() === sId;
      });
      if (rbHero) {
        rbHero.likes = currentCount;
        rbHero.likes_count = currentCount;
        if (typeof window.renderCurrentHeroCard === 'function') window.renderCurrentHeroCard();
      }
    }
    var toastWarn = window.showToast || (typeof showToast === 'function' ? showToast : null);
    if (toastWarn) {
      toastWarn('좋아요 반영에 실패했습니다. 다시 시도해주세요.', 'warn');
    }
  } finally {
    setTimeout(function() {
      delete window.__starToggleLockMap[sId];
    }, 250);
  }
};


// 🔗 [2. 스마트 멀티 공유 모달 엔진 - 3채널 동일 페이로드]
  window.OKBM_PUBLIC_SHARE_BASE = 'https://romanticroute.kr/';

  window.okbmBuildFeedSharePayload = function(recordId, spotName, memoText) {
    var rec = (typeof window.okbmFindFeedRecord === 'function') ? window.okbmFindFeedRecord(recordId) : null;
    var cleanId = String((rec && rec.id) || recordId || '').trim();
    var rawSpot = String((rec && rec.spot) || spotName || '자연 속 힐링 기록');
    var cleanSpot = rawSpot.split('(')[0].trim() || rawSpot.trim();
    var memo = '';
    if (rec) {
      if (Array.isArray(rec.photoMemos) && rec.photoMemos[0]) memo = String(rec.photoMemos[0]).trim();
      if (!memo) memo = String(rec.memo || rec.oneLineMemo || '').trim();
    }
    if (!memo) memo = String(memoText || '').trim();
    var desc = memo
      ? memo.replace(/\s+/g, ' ').trim()
      : '배낭을 메고 자연으로 떠난 낭만 기록을 확인해보세요.';
    if (desc.length > 80) desc = desc.slice(0, 79) + '…';

    var url = window.OKBM_PUBLIC_SHARE_BASE + 'index.html?feed=' + encodeURIComponent(cleanId);
    var photos = (rec && typeof getRecordPhotos === 'function') ? getRecordPhotos(rec) : [];
    var image = '';
    for (var i = 0; i < photos.length; i++) {
      var pUrl = String(photos[i] || '').trim();
      if (pUrl.indexOf('https://') === 0 && pUrl.indexOf('unsplash.com') < 0) {
        image = pUrl;
        break;
      }
    }
    if (!image) image = window.OKBM_PUBLIC_SHARE_BASE + 'fulllogoblk.png?v=20260919_v3';

    var title = '[낭만루트] ' + cleanSpot;
    var body = title + '\n' + desc + '\n\n앱에서 보기\n' + url;
    return {
      id: cleanId,
      spot: cleanSpot,
      title: title,
      description: desc,
      url: url,
      image: image,
      body: body
    };
  };

  window.shareCurrentFeed = function(recordId, spotName, memoText) {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_share'); // 기능 사용 세기 (H8)
    var payload = window.okbmBuildFeedSharePayload(recordId, spotName, memoText);
    window.__okbmLastFeedShare = payload;
    var safeId = escapeHtml(payload.id);
    var safeSpot = escapeHtml(payload.spot);

    var old = document.getElementById('feedCustomShareModal');
    if (old) old.remove();

    var modal = document.createElement('div');
    modal.id = 'feedCustomShareModal';
    modal.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; background:rgba(0,0,0,0.75); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px); z-index:2147483646 !important; display:flex; justify-content:center; align-items:flex-end; box-sizing:border-box;';
    modal.onclick = function(e) { if (e.target === modal) modal.remove(); };

    modal.innerHTML = `
      <div style="width:100%; max-width:440px; background:#0c1017; border-top:1.5px solid rgba(56,189,248,0.35); border-radius:20px 20px 0 0; padding:18px 16px 16px 16px; display:flex; flex-direction:column; gap:12px; box-sizing:border-box; box-shadow:0 -15px 40px rgba(0,0,0,0.85);" onclick="event.stopPropagation();">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:10px;">
          <div style="display:flex; flex-direction:column;">
            <span style="font-size:0.92rem; font-weight:900; color:#ffffff;">피드 공유하기</span>
            <span style="font-size:0.68rem; color:#38bdf8; font-weight:800; margin-top:2px;">[${safeSpot}]</span>
          </div>
          <button type="button" onclick="document.getElementById('feedCustomShareModal').remove();" style="background:none; border:none; color:#94a3b8; font-size:1.1rem; cursor:pointer; padding:0 4px;">✕</button>
        </div>

        <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:10px; padding:10px 0 6px 0;">
          <button type="button" data-record-id="${safeId}" onclick="window.sendFeedToKakaoTalk(this.dataset.recordId); document.getElementById('feedCustomShareModal') && document.getElementById('feedCustomShareModal').remove();" style="background:none; border:none; display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; padding:6px 0;">
            <div style="width:52px; height:52px; border-radius:16px; background:#fee500; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(254,229,0,0.25);">
              <svg viewBox="0 0 24 24" style="width:26px; height:26px; fill:#191919;"><path d="M12 3c-5.52 0-10 3.48-10 7.78 0 2.76 1.84 5.18 4.62 6.55l-1.18 4.34c-.11.4.34.73.69.5l5.06-3.34c.27.03.54.04.81.04 5.52 0 10-3.48 10-7.78 0-4.3-4.48-7.78-10-7.78z"/></svg>
            </div>
            <span style="font-size:0.72rem; font-weight:800; color:#e2e8f0;">카카오톡</span>
          </button>

          <button type="button" data-record-id="${safeId}" onclick="window.sendFeedToInstagram(this.dataset.recordId); document.getElementById('feedCustomShareModal') && document.getElementById('feedCustomShareModal').remove();" style="background:none; border:none; display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; padding:6px 0;">
            <div style="width:52px; height:52px; border-radius:16px; background:linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(220,39,67,0.3);">
              <svg viewBox="0 0 24 24" style="width:24px; height:24px; fill:#ffffff;"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </div>
            <span style="font-size:0.72rem; font-weight:800; color:#e2e8f0;">인스타그램</span>
          </button>

          <button type="button" data-record-id="${safeId}" onclick="window.copyFeedShareLink(this.dataset.recordId); document.getElementById('feedCustomShareModal') && document.getElementById('feedCustomShareModal').remove();" style="background:none; border:none; display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; padding:6px 0;">
            <div style="width:52px; height:52px; border-radius:16px; background:rgba(255,255,255,0.08); border:1px solid rgba(255,255,255,0.18); display:flex; align-items:center; justify-content:center; box-shadow:0 4px 14px rgba(0,0,0,0.4);">
              <svg viewBox="0 0 24 24" style="width:22px; height:22px; stroke:#38bdf8; fill:none; stroke-width:2.2;"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
            </div>
            <span style="font-size:0.72rem; font-weight:800; color:#e2e8f0;">링크 복사</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock();
    }
    var dock = document.getElementById('romanticMasterBottomDock');
    if (dock) {
      dock.style.setProperty('z-index', '2147483647', 'important');
      if (dock.parentElement === document.body) document.body.appendChild(dock);
    }
  };

  window.copyShareLinkFallback = function(text, toastMsg, toastOpts) {
    if (!text) return;
    var msg = toastMsg || '✓ 피드 링크가 복사되었습니다!';

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function() {
        if (typeof showToast === 'function') showToast(msg, 'success', 2200, toastOpts);
      }).catch(function() {
        fallbackExecCopy(text, msg, toastOpts);
      });
    } else {
      fallbackExecCopy(text, msg, toastOpts);
    }
  };

  function fallbackExecCopy(text, toastMsg, toastOpts) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand('copy');
      if (typeof showToast === 'function') showToast(toastMsg || '✓ 피드 링크가 복사되었습니다!', 'success', 2200, toastOpts);
    } catch (err) { console.warn('[romantic-history.js:fallbackExecCopy]', err); }
    document.body.removeChild(ta);
  }

  window.okbmResolveFeedSharePayload = function(recordId) {
    var last = window.__okbmLastFeedShare;
    if (last && String(last.id || '') === String(recordId || '')) return last;
    return window.okbmBuildFeedSharePayload(recordId);
  };

  window.copyFeedShareLink = function(recordId) {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_share'); // 기능 사용 세기 (H8)
    var p = window.okbmResolveFeedSharePayload(recordId);
    window.copyShareLinkFallback(p.body, '✓ 같은 공유 내용이 복사되었습니다!');
  };

  window.sendFeedToKakaoTalk = function(recordId) {
    var p = window.okbmResolveFeedSharePayload(recordId);
    var image = String(p.image || '');
    if (image.indexOf('https://') !== 0 || image.length > 240) {
      image = window.OKBM_PUBLIC_SHARE_BASE + 'fulllogoblk.png?v=20260919_v3';
    }
    var page = String(p.url || window.OKBM_PUBLIC_SHARE_BASE);
    if (page.indexOf('https://') !== 0 || page.length > 180) page = window.OKBM_PUBLIC_SHARE_BASE;
    try {
      if (typeof Kakao !== 'undefined' && typeof Kakao.init === 'function' && Kakao.isInitialized && !Kakao.isInitialized()) {
        Kakao.init(window.KAKAO_APP_KEY || '557f5de0f6391a2419bc5592e6a9c9c1');
      }
    } catch (initErr) { console.warn('[romantic-history.js:sendFeedToKakaoTalk init]', initErr); }
    if (typeof Kakao !== 'undefined' && Kakao.isInitialized && Kakao.isInitialized()) {
      try {
        var shareFn = (Kakao.Share && Kakao.Share.sendDefault) ? Kakao.Share.sendDefault : (Kakao.Link && Kakao.Link.sendDefault ? Kakao.Link.sendDefault : null);
        if (shareFn) {
          shareFn({
            objectType: 'feed',
            content: {
              title: String(p.title || '낭만루트').slice(0, 40),
              description: String(p.description || '').slice(0, 80),
              imageUrl: image,
              link: { mobileWebUrl: page, webUrl: page }
            },
            buttons: [
              { title: '앱에서 보기', link: { mobileWebUrl: page, webUrl: page } }
            ]
          });
          return;
        }
      } catch (e) { console.warn('[romantic-history.js:sendFeedToKakaoTalk]', e); }
    }
    window.copyShareLinkFallback(p.body, '✓ 같은 공유 내용이 복사되었습니다!');
    if (typeof window.okbmEnsureKakaoSdk === 'function') window.okbmEnsureKakaoSdk().catch(function() {});
  };

  window.sendFeedToInstagram = function(recordId) {
    var p = window.okbmResolveFeedSharePayload(recordId);
    window.copyShareLinkFallback(p.body, '같은 공유 내용 복사 완료. 인스타그램에 붙여넣기 하세요.', { html: HISTORY_TOAST_VEC.camera });
    setTimeout(function() {
      var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      if (isMobile) {
        window.location.href = 'instagram://app';
        setTimeout(function() {
          window.open('https://www.instagram.com', '_blank');
        }, 1200);
      } else {
        window.open('https://www.instagram.com', '_blank');
      }
    }, 400);
  };


 // ⚙️ [방탄 디바운스 락 & 스크롤 튕김 0% 엔진]: 공개/비공개 다중 클릭 충돌 원천 차단
  window.__publishDebounceTimers = window.__publishDebounceTimers || {};

  window.toggleFeedPublishStatus = function(recordId, e) {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_publish_toggle'); // 기능 사용 세기 (H8)
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!recordId) return;

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
    if (!isLogged) {
      if (typeof showToast === 'function') showToast('기록 관리는 로그인 후 이용할 수 있습니다.', 'info', 2200, { html: HISTORY_TOAST_VEC.lock });
      if (typeof openLoginModal === 'function') openLoginModal();
      return;
    }

    var sId = String(recordId).trim();
    var target = (typeof window.okbmFindFeedRecord === 'function') ? window.okbmFindFeedRecord(sId) : null;

    if (!target) {
      var rawList = (typeof window.safeGetStorage === 'function') ? (window.safeGetStorage('okbm_packing_history', []) || []) : [];
      if (window.interactiveHistory && window.interactiveHistory.length > 0) {
        rawList = window.interactiveHistory;
      }
      target = rawList.find(function(r) { return r && String(r.id).trim() === sId; });
    }

    if (!target) {
      if (typeof showToast === 'function') showToast('대상을 찾을 수 없습니다.', 'warn');
      return;
    }

    if (typeof window.isRecordOwner === 'function' && !window.isRecordOwner(target) && !target._isLocalOwner) {
      if (typeof showToast === 'function') showToast('본인 기록만 공개 설정을 변경할 수 있습니다.', 'warn', 2200, { html: HISTORY_TOAST_VEC.lock });
      return;
    }

    var currentPublished = (target.isPublished !== undefined)
      ? Boolean(target.isPublished)
      : (target.is_published !== undefined ? Boolean(target.is_published) : false);
    var nextStatus = !currentPublished;

    if (nextStatus === true) {
      var canPublish = (typeof window.okbmCanPublishFeed === 'function') ? window.okbmCanPublishFeed(target) : false;
      if (!canPublish) {
        var spotName = String(target.spot || '').trim();
        var isRegistered = typeof window.isSpotRegisteredInMasterDB === 'function' &&
          window.isSpotRegisteredInMasterDB(spotName) &&
          target.unregisteredSpot !== true &&
          target.unregistered_spot !== true;
        if (!isRegistered) {
          if (typeof showToast === 'function') {
            showToast('등록된 박지만 함께보기로 전환할 수 있습니다.', 'info', 2800, { html: HISTORY_TOAST_VEC.lock });
          }
        } else if (target.date && typeof window.okbmRouteDateReached === 'function' && !window.okbmRouteDateReached(target)) {
          if (typeof showToast === 'function') {
            showToast('디데이 이후 현장 사진을 등록해야 전체 공개할 수 있습니다.', 'info', 2800);
          }
        } else if (typeof showToast === 'function') {
          showToast('현장 사진을 1장 이상 등록해야 전체 공개할 수 있습니다.', 'info', 2800);
        }
        return;
      }
    }

    if (typeof window.okbmApplyPublishFlag === 'function') {
      window.okbmApplyPublishFlag(sId, nextStatus, target);
    } else {
      target.isPublished = nextStatus;
      target.is_published = nextStatus;
    }

    var paintLockButton = function(published) {
      var lockBtn = document.querySelector('[data-lock-btn-id="' + sId + '"]');
      if (lockBtn) {
        lockBtn.style.color = published ? '#34d399' : '#38bdf8';
        lockBtn.setAttribute('title', published ? '전체 공개 중' : '비공개 (나만보기)');
        lockBtn.innerHTML = published
          ? '<svg viewBox="0 0 24 24" style="width:18px; height:18px; color:#34d399;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>'
          : '<svg viewBox="0 0 24 24" style="width:18px; height:18px; color:#38bdf8;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
        lockBtn.style.transform = 'scale(1.25)';
        setTimeout(function() { if (lockBtn) lockBtn.style.transform = 'scale(1)'; }, 150);
      }

      var actionSheetBtn = document.getElementById('sheetTogglePublishBtn_' + sId);
      if (actionSheetBtn) {
        actionSheetBtn.style.color = published ? '#38bdf8' : '#cbd5e1';
        actionSheetBtn.style.borderColor = published ? '#38bdf8' : 'rgba(255,255,255,0.15)';
        actionSheetBtn.style.background = published ? 'rgba(56,189,248,0.14)' : 'rgba(255,255,255,0.06)';
        actionSheetBtn.innerHTML = '<div style="display:flex; align-items:center; gap:8px;"><span>' + (published ? '🌐' : '🔒') + '</span><span>' + (published ? '함께보기 중 (전체 공개)' : '현재 나만보기') + '</span></div><span style="font-size:0.68rem; color:' + (published ? '#38bdf8' : '#fde047') + '; background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px;">' + (published ? '나만보기로 전환' : '함께보기') + '</span>';
      }
    };

    paintLockButton(nextStatus);

    if (typeof showToast === 'function') {
      showToast(nextStatus ? '[함께보기]로 전환되었습니다.' : '[나만보기]로 전환되었습니다.', 'info', 1600, { html: nextStatus ? HISTORY_TOAST_VEC.globe : HISTORY_TOAST_VEC.lock });
    }

    clearTimeout(window.__publishDebounceTimers[sId]);
    window.__publishDebounceTimers[sId] = setTimeout(function() {
      delete window.__publishDebounceTimers[sId]; // 🛡️ 타이머 맵 정리
      var persistPublish = function() {
        if (typeof window.patchFeedPublishStatus !== 'function') {
          return Promise.resolve({ ok: false, error: 'NO_PATCH' });
        }
        return window.patchFeedPublishStatus(sId, nextStatus);
      };

      persistPublish().then(function(result) {
        if (result && result.ok) {
          if (typeof syncUserDataToCloud === 'function') syncUserDataToCloud(true);
          return;
        }

        if (nextStatus && typeof window.savePackingHistoryRecord === 'function') {
          return window.savePackingHistoryRecord(target).then(function(saved) {
            if (saved && saved.__serverSaveFailed) {
              if (typeof window.okbmApplyPublishFlag === 'function') window.okbmApplyPublishFlag(sId, !nextStatus, target);
              paintLockButton(!nextStatus);
              if (typeof showToast === 'function') {
                showToast('공개 설정 동기화에 실패했습니다. 다시 시도해주세요.', 'error', 2400);
              }
              return;
            }
            if (typeof syncUserDataToCloud === 'function') syncUserDataToCloud(true);
          });
        }

        if (typeof window.okbmApplyPublishFlag === 'function') window.okbmApplyPublishFlag(sId, !nextStatus, target);
        paintLockButton(!nextStatus);
        if (typeof showToast === 'function') {
          showToast('공개 설정 동기화에 실패했습니다. 다시 시도해주세요.', 'error', 2400);
        }
      });
    }, 600);
  };

  window.okbmFindFeedRecord = function(recordId) {
    var sId = String(recordId || '').trim();
    if (!sId) return null;
    var pools = [
      window.interactiveHistory,
      (typeof window.safeGetStorage === 'function') ? window.safeGetStorage('okbm_packing_history', []) : null,
      window.__allLoadedFeeds,
      window.__okbmOldPickRows,
      window.__okbmPlogPickRows,
      window.__currentScopedPastTripLogs,
      window.__currentScopedSavedFeeds,
      (typeof safeGetJSON === 'function') ? safeGetJSON('okbm_cached_community_feeds', []) : null
    ];
    for (var p = 0; p < pools.length; p++) {
      var list = pools[p];
      if (!Array.isArray(list)) continue;
      for (var i = 0; i < list.length; i++) {
        var item = list[i];
        if (!item) continue;
        var itemId = String(item.id || '').trim();
        if (itemId && itemId === sId) return item;
        var cleanD = item.date ? String(item.date).replace(/[-/]/g, '.') : '';
        var pParts = cleanD.match(/\d+/g);
        if (pParts && pParts.length >= 3) {
          var sKey = 'pack_' + pParts[0] + pParts[1].padStart(2, '0') + pParts[2].padStart(2, '0') + '_' + i;
          if (sKey === sId) return item;
        }
      }
    }
    return null;
  };

  window.openTripActionMenu = function(recordId, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var log = window.okbmFindFeedRecord(recordId);
    if (!log && typeof window.__findCurrentDualFeedRecord === 'function') {
      var curFeed = window.__findCurrentDualFeedRecord();
      if (curFeed && String(curFeed.id || '').trim() === String(recordId || '').trim()) log = curFeed;
    }
    if (!log) {
      if (typeof showToast === 'function') showToast('대상을 찾을 수 없습니다.', 'warn');
      return;
    }
    window.__tripActionTargetLog = log;

    var old = document.getElementById('tripActionActionSheet');
    if (old) old.remove();

    var isPub = (log.isPublished !== undefined)
      ? Boolean(log.isPublished)
      : Boolean(log.is_published);

    var safeId = escapeHtml(String(log.id || ''));
    var sheet = document.createElement('div');
    sheet.id = 'tripActionActionSheet';
    sheet.style.cssText = 'position:fixed; inset:0; background:rgba(0,0,0,0.78); z-index:2147483646 !important; display:flex; justify-content:center; align-items:flex-end; backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);';
    sheet.onclick = function(ev) { if (ev.target === sheet) sheet.remove(); };

    sheet.innerHTML = `
      <div style="width:100%; max-width:440px; background:#0c1017; border-top:1.5px solid rgba(56,189,248,0.35); border-radius:18px 18px 0 0; padding:16px 16px calc(16px + env(safe-area-inset-bottom, 0px)) 16px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box;" onclick="event.stopPropagation();">
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:8px;">
          <span style="font-size:0.86rem; font-weight:900; color:#fff;">[${escapeHtml(log.spot)}] 기록 관리</span>
          <button type="button" onclick="document.getElementById('tripActionActionSheet').remove();" style="background:none; border:none; color:#94a3b8; font-size:1.1rem; cursor:pointer;">✕</button>
        </div>

        <button type="button" id="sheetTogglePublishBtn_${safeId}" data-record-id="${safeId}" onclick="document.getElementById('tripActionActionSheet') && document.getElementById('tripActionActionSheet').remove(); window.toggleFeedPublishStatus(this.dataset.recordId, event);" style="width:100%; height:42px; background:${isPub ? 'rgba(56,189,248,0.14)' : 'rgba(255,255,255,0.06)'}; border:1px solid ${isPub ? '#38bdf8' : 'rgba(255,255,255,0.15)'}; border-radius:10px; color:${isPub ? '#38bdf8' : '#cbd5e1'}; font-size:0.80rem; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:space-between; padding:0 14px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span>${isPub ? '🌐' : '🔒'}</span>
            <span>${isPub ? '함께보기 중 (전체 공개)' : '현재 나만보기'}</span>
          </div>
          <span style="font-size:0.68rem; color:${isPub ? '#38bdf8' : '#fde047'}; background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px;">
            ${isPub ? '나만보기로 전환' : '함께보기'}
          </span>
        </button>

        <button type="button" data-record-id="${safeId}" onclick="window.openTripEditFromMenu(this.dataset.recordId, event);" style="width:100%; height:42px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.12); border-radius:10px; color:#fff; font-size:0.80rem; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:8px; padding:0 14px;">
          <svg viewBox="0 0 24 24" style="width:16px; height:16px; stroke:#38bdf8; fill:none; stroke-width:2.2;"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          <span>수정</span>
        </button>

        <button type="button" data-record-id="${safeId}" onclick="document.getElementById('tripActionActionSheet') && document.getElementById('tripActionActionSheet').remove(); window.deleteTripRecord(this.dataset.recordId, event);" style="width:100%; height:42px; background:rgba(244,63,94,0.12); border:1px solid rgba(244,63,94,0.35); border-radius:10px; color:#fda4af; font-size:0.80rem; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:8px; padding:0 14px;">
          <svg viewBox="0 0 24 24" style="width:16px; height:16px; stroke:#f43f5e; fill:none; stroke-width:2.2;"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          <span>기록 삭제</span>
        </button>

        <button type="button" onclick="document.getElementById('tripActionActionSheet').remove();" style="width:100%; height:42px; background:#111111; border:none; border-radius:10px; color:#94a3b8; font-size:0.78rem; font-weight:800; cursor:pointer; margin-top:2px;">취소</button>
      </div>
    `;

    document.body.appendChild(sheet);
  };

  window.openTripEditFromMenu = function(recordId, e) {
    if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_edit'); // 기능 사용 세기 (H8)
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var sheet = document.getElementById('tripActionActionSheet');
    if (sheet) sheet.remove();
    var rec = window.__tripActionTargetLog || null;
    if (!rec || (recordId && String(rec.id || '').trim() !== String(recordId).trim())) {
      rec = (typeof window.okbmFindFeedRecord === 'function') ? window.okbmFindFeedRecord(recordId) : rec;
    }
    if (!rec && typeof window.__findCurrentDualFeedRecord === 'function') {
      rec = window.__findCurrentDualFeedRecord();
    }
    if (!rec) {
      if (typeof showToast === 'function') showToast('수정할 대상을 찾을 수 없습니다.', 'warn');
      return;
    }
    if (typeof window.openRichAfterTripModal === 'function') {
      window.openRichAfterTripModal(rec);
    }
  };

window.deleteTripRecord = async function(recordId, e, skipConfirm) {
  if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_delete'); // 기능 사용 세기 (H8)
    if (e) { e.preventDefault(); e.stopPropagation(); }
    var sId = String(recordId || '').trim();
    if (!sId) return;

    if (!skipConfirm) {
      if (!(await window.okbmConfirmFeedDeleteWithPlanWarning())) return;
    }


    // [삭제 검증] 서버에서 실제로 행이 삭제되었음을 확인하기 전까지는
    // 로컬 화면에서 절대 지우지 않습니다. 이전에는 로컬을 먼저 지우고 서버
    // DELETE는 응답을 확인하지 않는 '눈가림' 방식이라, RLS 등으로 서버에서
    // 실제로는 0건 삭제되어도 사용자는 지워진 줄 알았다가 새로고침 시
    // 글이 부활하는 문제가 있었습니다.
    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';
    var serverDeletedRows = [];

    if (!targetUrl || !targetKey) {
      if (typeof showToast === 'function') {
        showToast('서버에 연결할 수 없어 삭제하지 못했습니다.', 'error', 2600);
      }
      return;
    }

    if (targetUrl && targetKey) {
      var deleteBtn = e && e.target ? e.target.closest('button') : null;
      if (deleteBtn) { deleteBtn.disabled = true; }

      try {
        var delRes = await fetch(targetUrl + '/rest/v1/feeds?id=eq.' + encodeURIComponent(sId), {
          method: 'DELETE',
          headers: (typeof window.okbmWriteHeaders === 'function' && window.okbmWriteHeaders({ Prefer: 'return=representation' })) || {
            'apikey': targetKey,
            'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
            'Content-Type': 'application/json',
            'Prefer': 'return=representation'
          }
        });

        if (!delRes.ok) {
          var errBody = '';
          try { errBody = await delRes.text(); } catch (readErr) {}
          console.error('[romantic-history.js:deleteTripRecord] 서버 삭제 실패 status=' + delRes.status, errBody);
          if (typeof showToast === 'function') {
            showToast('삭제에 실패했습니다 (서버 응답: ' + delRes.status + '). 다시 시도해주세요.', 'error', 2600);
          }
          if (deleteBtn) { deleteBtn.disabled = false; }
          return;
        }

        var deletedRows = [];
        try { deletedRows = await delRes.json(); } catch (parseErr) {}
        serverDeletedRows = Array.isArray(deletedRows) ? deletedRows : [];

        if (!Array.isArray(deletedRows) || deletedRows.length === 0) {
          // HTTP 200/204는 왔지만 실제로 삭제된 행이 0건인 경우
          // (권한 문제 등으로 서버가 조용히 무시한 경우) — 화면에서 지우지 않습니다.
          console.error('[romantic-history.js:deleteTripRecord] 서버에서 0건 삭제됨 (권한/RLS 문제 가능성):', sId);
          if (typeof showToast === 'function') {
            showToast('서버에서 삭제가 확인되지 않았습니다. 권한 문제일 수 있습니다.', 'error', 2800);
          }
          if (deleteBtn) { deleteBtn.disabled = false; }
          return;
        }
      } catch (networkErr) {
        console.error('[romantic-history.js:deleteTripRecord] 네트워크 예외:', networkErr);
        if (typeof showToast === 'function') {
          showToast('삭제 요청 중 네트워크 오류가 발생했습니다. 다시 시도해주세요.', 'error', 2600);
        }
        if (deleteBtn) { deleteBtn.disabled = false; }
        return;
      }
    }

    // 여기까지 왔다면 서버 삭제가 확인되었으므로(또는 서버 설정이 없으므로) 로컬 캐시를 정리합니다.
    triggerHaptic(20);
    var purgeFn = function(r) {
      return r && String(r.id).trim() !== sId;
    };

    var findById = function(list) {
      if (!Array.isArray(list)) return null;
      for (var fi = 0; fi < list.length; fi++) {
        if (list[fi] && String(list[fi].id).trim() === sId) return list[fi];
      }
      return null;
    };

    var rawHistory = null;
    if (window.RomanticVault && typeof window.RomanticVault.read === 'function') {
      rawHistory = window.RomanticVault.read('okbm_packing_history', null);
    }
    if (!Array.isArray(rawHistory)) {
      rawHistory = window.safeGetStorage('okbm_packing_history', []) || [];
    }

    var targetRec = findById(rawHistory)
      || findById(window.interactiveHistory)
      || findById(window.__allLoadedFeeds)
      || findById(window.heroTopRecords)
      || findById(serverDeletedRows);
    var deletedRecords = targetRec ? [targetRec] : [];

    if (Array.isArray(window.__allLoadedFeeds)) {
      window.__allLoadedFeeds = window.__allLoadedFeeds.filter(purgeFn);
      try { okbmWriteCachedCommunityFeeds(window.__allLoadedFeeds); } catch(e) { console.warn('[romantic-history.js:deleteTripRecord feedCache]', e); }
    }
    if (typeof window.okbmFilterHomeFeedPool === 'function') window.okbmFilterHomeFeedPool(purgeFn);

    var filteredHistory = rawHistory.filter(purgeFn);

    window.interactiveHistory = filteredHistory.map(function(r, i) { return window.normalizeHistoryRecord(r, i); });
    window.packingHistoryList = window.interactiveHistory;
    window.safeSetStorage('okbm_packing_history', filteredHistory);
    if (window.__memoryStore) window.__memoryStore['okbm_packing_history'] = filteredHistory;
    if (window.RomanticVault && typeof window.RomanticVault.write === 'function') {
      window.RomanticVault.write('okbm_packing_history', filteredHistory, false);
    }
    try { localStorage.setItem('okbm_packing_history', JSON.stringify(filteredHistory)); } catch(e) { console.warn('[romantic-history.js:deleteTripRecord localSet]', e); }
    await window.okbmPurgePlansForDeletedRecords(deletedRecords);
    if (typeof window.renderPlanStage === 'function' && document.getElementById('romanticPlanModal')) {
      window.renderPlanStage();
    }

    if (Array.isArray(window.heroTopRecords)) {
      window.heroTopRecords = window.heroTopRecords.filter(purgeFn);
      window.currentHeroCardIndex = 0;
      if (typeof window.renderCurrentHeroCard === 'function') {
        window.renderCurrentHeroCard();
      }
    }

    var editModal = document.getElementById('modalRichAfterTrip');
    if (editModal) editModal.remove();

    var singleModal = document.getElementById('singleTripFeedModal');
    if (singleModal) singleModal.remove();

    var pastListModal = document.getElementById('pastTripsListModal');
    if (pastListModal && typeof window.openPastTripsListModal === 'function') {
      window.openPastTripsListModal();
    }

    if (typeof window.renderHistoryStage === 'function') {
      window.renderHistoryStage();
    }
  };

  
// 🗺️ [전국 마스터 장소 DB 실시간 대조 & 지도 직통 이동 엔진]
  // 피드명은 '가평 울업산', DB는 spot_main '울업산' / fullName '[가평군] 울업산' 이라 공백·시군구 접미사까지 맞춰야 한다.
  window.okbmCompactSpotFocusKey = function(str) {
    return String(str || '')
      .replace(/[()[\]]/g, ' ')
      .replace(/\d+\s*m\b/gi, ' ')
      .replace(/특별자치시|특별자치도|광역시|특별시/g, '')
      .replace(/([가-힣]{2,})(시|군|구)/g, '$1')
      .replace(/[\s\-_,./·]/g, '')
      .toLowerCase()
      .trim();
  };

  window.okbmFindSpotByFocusQuery = function(list, query) {
    var q = window.okbmCompactSpotFocusKey(query);
    if (!q || q.length < 2) return null;
    var arr = Array.isArray(list) ? list : [];
    var best = null, bestScore = 0, bestMainLen = 0, tie = false;
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i];
      if (!s) continue;
      var main = window.okbmCompactSpotFocusKey(s.spot_main || s.name || s.spotName || s.spot || s.title || '');
      var city = window.okbmCompactSpotFocusKey(s.cityName || s.city_name || '');
      var region = window.okbmCompactSpotFocusKey(s.region || '');
      var hay = window.okbmCompactSpotFocusKey([
        s.fullName, s.fullname, s.spot_main, s.name, s.spotName, s.spot, s.title,
        s.spot_sub, s.cityName, s.region
      ].filter(Boolean).join(' '));
      if (!main && !hay) continue;
      var score = 0;
      if (main && main === q) score = 100;
      else if (hay && hay === q) score = 90;
      // 산 이름만 쿼리에 들어 있으면 80점에서 끊긴다. 쿼리가 산명보다 길고 이 박지 이름 안에 그대로 있으면
      // 같은 산의 다른 박지(마니산 함허동천 vs 비밀박지)보다 먼저 고른다.
      else if (hay && main && q.length > main.length && hay.indexOf(q) !== -1) score = 88;
      else if (main && main.length >= 2 && q.indexOf(main) !== -1) score = 80;
      else if (hay && hay.indexOf(q) !== -1) score = 70;
      else if (hay && q.indexOf(hay) !== -1 && hay.length >= 4) score = 60;
      if (score <= 0) continue;
      if (city && q.indexOf(city) !== -1) score += 35;
      else if (region && q.indexOf(region) !== -1) score += 20;
      // 산명만 같고 지역 힌트가 없으면 동명 산이 여럿일 때 확정하지 않음
      if (score <= 100 && main && main === q && (!city || q.indexOf(city) === -1) && (!region || q.indexOf(region) === -1)) {
        var dup = 0;
        for (var d = 0; d < arr.length; d++) {
          var dm = window.okbmCompactSpotFocusKey((arr[d] && (arr[d].spot_main || arr[d].name)) || '');
          if (dm && dm === main) dup++;
          if (dup > 1) break;
        }
        if (dup > 1) continue;
      }
      if (score > bestScore || (score === bestScore && main.length > bestMainLen)) {
        tie = (score === bestScore && best && best !== s);
        bestScore = score;
        bestMainLen = main.length;
        best = s;
      } else if (score === bestScore && best && best !== s) {
        tie = true;
      }
    }
    if (tie && bestScore < 125) return null;
    return bestScore > 0 ? best : null;
  };

  function okbmPushSpotPool(pool, seen, arr) {
    if (!Array.isArray(arr)) return;
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i];
      if (!s) continue;
      var key = String(s.id || s.spot_id || '') + '|' + String(s.spot_main || s.name || s.spot || '') + '|' + String(s.lat || s.campsite_lat || '');
      if (seen[key]) continue;
      seen[key] = 1;
      pool.push(s);
    }
  }

  function okbmCollectMasterSpotPool() {
    var pool = [];
    var seen = {};
    if (typeof window.okbmReadSpotsCache === 'function') {
      okbmPushSpotPool(pool, seen, window.okbmReadSpotsCache());
    }
    okbmPushSpotPool(pool, seen, window.SPOTS_MASTER);
    okbmPushSpotPool(pool, seen, window.registeredSpots);
    if (window.__memoryStore) {
      okbmPushSpotPool(pool, seen, window.__memoryStore['okbm_master_spots']);
      okbmPushSpotPool(pool, seen, window.__memoryStore['okbm_spots_cache']);
    }
    [window.campingSpots, window.spotsData, window.allSpots, window.masterSpots, window.spots, window.CAMPING_SPOTS, window.SPOTS_DB].forEach(function(arr) {
      okbmPushSpotPool(pool, seen, arr);
    });
    if (typeof window.safeGetJSON === 'function') {
      okbmPushSpotPool(pool, seen, window.safeGetJSON('okbm_spots_cache', []));
      okbmPushSpotPool(pool, seen, window.safeGetJSON('okbm_master_spots', []));
    } else {
      ['okbm_spots_cache', 'okbm_master_spots', 'camping_spots', 'okbm_spots'].forEach(function(k) {
        try {
          var item = localStorage.getItem(k);
          if (item) {
            var parsed = JSON.parse(item);
            if (Array.isArray(parsed)) okbmPushSpotPool(pool, seen, parsed);
          }
        } catch (e) { console.warn('[romantic-history.js:okbmCollectMasterSpotPool parse]', e); }
      });
    }
    return pool;
  }

  function okbmFindSpotInPoolById(list, rawId) {
    var sid = String(rawId || '').trim();
    if (!sid) return null;
    var arr = Array.isArray(list) ? list : [];
    for (var i = 0; i < arr.length; i++) {
      var s = arr[i];
      if (s && String(s.id || s.spot_id || '').trim() === sid) return s;
    }
    return null;
  }

  // 등록된 박지로 찾아지는 기록은 그 박지 번호와 현재 박지 이름으로 저장한다.
  // 박지 등록 전에 마음대로 적은 이름은 그대로 두고, 등록된 뒤 비슷한 이름으로 쓰면 그 박지로 모인다.
  // (같은 박지가 "둔덕산"·"둔덕산 복주머니바위"처럼 다른 이름으로 저장돼 따로 보이던 문제)
  function okbmLinkRecordToRegisteredSpot(rec) {
    if (!rec) return;
    try {
      var pool = okbmCollectMasterSpotPool();
      if (!pool.length) return;
      var sid = String(rec.spotId || rec.spot_id || '').trim();
      var found = sid ? okbmFindSpotInPoolById(pool, sid) : null;
      if (!found) {
        var name = String(rec.spot || '').trim();
        if (!name || !window.isSpotRegisteredInMasterDB(name)) return;
        found = window.okbmFindSpotByFocusQuery(pool, name);
      }
      var foundId = found ? String(found.id || found.spot_id || '').trim() : '';
      if (!foundId) return;
      rec.spotId = foundId;
      rec.spot_id = foundId;
      var canonical = String(found.fullName || found.name || [found.spot_main, found.spot_sub].filter(Boolean).join(' ')).trim();
      if (canonical) rec.spot = canonical;
      rec.unregisteredSpot = false;
      rec.unregistered_spot = false;
    } catch (eLink) {
      console.warn('[romantic-history.js:okbmLinkRecordToRegisteredSpot]', eLink);
    }
  }

  // 박지 이름(또는 번호)으로 등록 박지 한 곳을 찾는다. 팸플릿 카드의 지역·해발에 쓴다(templates.js pamphletData)
  window.okbmFindMasterSpot = function(rawSpotName, rawSpotId) {
    var pool = okbmCollectMasterSpotPool();
    if (!pool.length) return null;
    var sid = String(rawSpotId || '').trim();
    var found = sid ? okbmFindSpotInPoolById(pool, sid) : null;
    if (!found && rawSpotName && window.isSpotRegisteredInMasterDB(rawSpotName)) found = window.okbmFindSpotByFocusQuery(pool, rawSpotName);
    return found || null;
  };

  window.isSpotRegisteredInMasterDB = function(rawSpotName) {
    if (!rawSpotName) return false;
    var compact = window.okbmCompactSpotFocusKey(rawSpotName);
    if (!compact || compact === '나의힐링스팟' || compact === '힐링박지' || compact === '방문스팟') return false;
    return !!window.okbmFindSpotByFocusQuery(okbmCollectMasterSpotPool(), rawSpotName);
  };

  window.navigateToSpotMap = function(rawSpotName, e, rawSpotId) {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (e && typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    if (window.__okbmSpotMapNavLock) return;
    window.__okbmSpotMapNavLock = true;
    setTimeout(function() { window.__okbmSpotMapNavLock = false; }, 800);

    var rawSpot = String(rawSpotName || '').replace(/\s+/g, ' ').trim();
    var cleanSpot = rawSpot
      .replace(/\(.*?\)/g, '')
      .replace(/\[.*?\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    var cleanId = String(rawSpotId || '').trim();
    if (!rawSpot && !cleanId) return;

    if ((!cleanSpot || cleanSpot === '나의 힐링 스팟' || cleanSpot === '힐링 장소') && !cleanId) {
      if (typeof showToast === 'function') showToast('정확한 장소 위치 정보가 등록되지 않았습니다.', 'info', 1800);
      return;
    }

    var pool = okbmCollectMasterSpotPool();
    var found = cleanId ? okbmFindSpotInPoolById(pool, cleanId) : null;
    // 괄호 안 세부 박지(비밀박지)를 먼저 남긴 채 찾는다. 지우면 같은 산의 다른 박지와 동점이 된다.
    if (!found && rawSpot) found = window.okbmFindSpotByFocusQuery(pool, rawSpot);
    if (!found && cleanSpot && cleanSpot !== rawSpot) found = window.okbmFindSpotByFocusQuery(pool, cleanSpot);

    var targetId = (found && (found.id || found.spot_id)) ? String(found.id || found.spot_id).trim() : cleanId;
    var mapName = (found && String(found.spot_main || found.name || found.spot || '').trim()) || cleanSpot;

    if (!found && !targetId && pool.length > 0) {
      if (typeof showToast === 'function') showToast('정확한 장소 위치 정보가 등록되지 않았습니다.', 'info', 1800);
      return;
    }

    try {
      sessionStorage.setItem('okbm_entered_via_index', '1');
      if (mapName) {
        localStorage.setItem('okbm_target_map_spot', mapName);
        sessionStorage.setItem('okbm_pending_map_spot', mapName);
        sessionStorage.setItem('okbm_target_spot', mapName);
      }
      sessionStorage.setItem('okbm_last_feed_return', location.href);
      if (targetId) sessionStorage.setItem('okbm_pending_map_id', targetId);
      else sessionStorage.removeItem('okbm_pending_map_id');
    } catch (err) {}

    var href = 'map.html';
    var qs = [];
    var hrefName = targetId ? mapName : (rawSpot || mapName);
    if (hrefName) qs.push('spot=' + encodeURIComponent(hrefName));
    if (targetId) qs.push('id=' + encodeURIComponent(targetId));
    if (qs.length) href += '?' + qs.join('&');

    setTimeout(function() {
      if (typeof window.closeHistoryModal === 'function') window.closeHistoryModal();
      if (typeof window.smoothNavigate === 'function') window.smoothNavigate(href);
      else location.href = href;
    }, 120);
  };

  // 낭만피드 박지 이름을 누르면, 아직 별을 안 누른 남의 피드에서 한 번만 좋아요를 권한다(대표님 11-14: B안).
  // 막지는 않는다. '다음에 할게요'는 별 없이 바로 지도로 간다.
  var OKBM_LIKE_NUDGE_KEY = 'okbm_feed_like_nudged';

  function okbmFeedLikeNudgeTarget(pill) {
    if (typeof window.okbmCheckUserLoginStatus !== 'function' || !window.okbmCheckUserLoginStatus()) return null;
    var myId = typeof window.okbmGetNormalizedUserId === 'function' ? String(window.okbmGetNormalizedUserId() || '') : '';
    if (!myId) return null;
    var card = pill.parentElement;
    var starBtn = null;
    while (card && card !== document.body) {
      starBtn = card.querySelector('[data-star-card-id]');
      if (starBtn) break;
      card = card.parentElement;
    }
    if (!starBtn) return null;
    var icon = starBtn.querySelector('svg');
    var fill = icon ? icon.getAttribute('fill') : '';
    if (fill && fill !== 'none' && fill !== 'transparent') return null;
    var feedId = String(starBtn.getAttribute('data-star-card-id') || '').replace(/[`'"]/g, '').trim();
    if (!feedId || safeGetJSON(OKBM_LIKE_NUDGE_KEY, {})[feedId]) return null;
    var sameId = function(r) { return r && String(r.id).replace(/[`'"]/g, '').trim() === feedId; };
    var rec = (window.interactiveHistory || []).find(sameId) || (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds.find(sameId) : null);
    var authorBtn = card.querySelector('[data-author][data-user-id]');
    if (rec && typeof window.isRecordOwner === 'function' && window.isRecordOwner(rec)) return null;
    if (authorBtn && String(authorBtn.getAttribute('data-user-id') || '').trim() === myId) return null;
    var author = rec ? String(rec.author || rec.nick || rec.nickname || '').trim() : '';
    if (!author && authorBtn) author = String(authorBtn.getAttribute('data-author') || '').trim();
    var labelEl = pill.querySelector('span');
    return { feedId: feedId, author: author, label: labelEl ? labelEl.textContent.trim() : '' };
  }

  function okbmRememberFeedLikeNudge(feedId) {
    var seen = safeGetJSON(OKBM_LIKE_NUDGE_KEY, {});
    seen[feedId] = Date.now();
    var keys = Object.keys(seen);
    if (keys.length > 300) {
      keys.sort(function(a, b) { return seen[a] - seen[b]; }).slice(0, keys.length - 300).forEach(function(k) { delete seen[k]; });
    }
    try { localStorage.setItem(OKBM_LIKE_NUDGE_KEY, JSON.stringify(seen)); } catch (e) {}
  }

  // 받침 있는 말 뒤에는 '으로'(ㄹ 받침은 '로')
  function okbmRoParticle(word) {
    var code = String(word || '').charCodeAt(String(word || '').length - 1) - 0xAC00;
    if (code < 0 || code > 11171) return '로';
    var jong = code % 28;
    return (jong === 0 || jong === 8) ? '로' : '으로';
  }

  function okbmOpenFeedLikeNudge(target, go) {
    okbmRememberFeedLikeNudge(target.feedId);
    var old = document.getElementById('okbmFeedLikeNudge');
    if (old) old.remove();
    var star = function(size, fill) {
      return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="' + fill + '" stroke="#fde047" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    };
    var body = target.author
      ? ('좋아요로 ' + escapeHtml(target.author) + '님께 고마움을 전해 주세요.')
      : '좋아요로 고마움을 전해 주세요.';
    var wrap = document.createElement('div');
    wrap.id = 'okbmFeedLikeNudge';
    wrap.innerHTML =
      '<div data-nudge-close="1" style="position:fixed; inset:0; z-index:99998; background:rgba(0,0,0,0.55);"></div>' +
      '<div role="dialog" aria-modal="true" aria-labelledby="okbmFeedLikeNudgeTitle" style="position:fixed; left:0; right:0; bottom:0; z-index:99999; background:#17171b; border-radius:20px 20px 0 0; padding:10px 20px calc(24px + env(safe-area-inset-bottom, 0px)); font-family:\'Pretendard Variable\', Pretendard, -apple-system, sans-serif;">' +
        '<div style="width:36px; height:4px; border-radius:2px; background:#2a2a30; margin:0 auto 18px;"></div>' +
        '<div style="display:flex; gap:12px; align-items:flex-start;">' +
          '<div style="flex:0 0 44px; height:44px; border-radius:12px; background:rgba(253,224,71,0.12); display:flex; align-items:center; justify-content:center;">' + star(22, 'none') + '</div>' +
          '<div style="min-width:0;">' +
            '<div id="okbmFeedLikeNudgeTitle" style="font-size:16px; font-weight:700; color:#f2f2f3; line-height:1.35;">피드 보고 궁금증이 생기셨다면</div>' +
            '<div style="font-size:13px; color:#d1d1d6; margin-top:4px; line-height:1.5;">' + body + '</div>' +
          '</div>' +
        '</div>' +
        (target.label
          ? '<div style="margin:14px 0 0; padding:10px 12px; background:#0f0f11; border-radius:10px; font-size:12px; color:#8b8b93; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;"><span style="color:#d1d1d6; font-weight:600;">' + escapeHtml(target.label) + '</span>' + okbmRoParticle(target.label) + ' 가요</div>'
          : '') +
        '<button type="button" data-nudge-like="1" style="display:flex; align-items:center; justify-content:center; gap:6px; width:100%; margin-top:16px; height:48px; border:0; border-radius:12px; background:#2b6fd6; color:#fff; font:inherit; font-size:14px; font-weight:700; cursor:pointer;">' + star(16, '#fde047') + '좋아요 남기고 보기</button>' +
        '<button type="button" data-nudge-skip="1" style="display:block; width:100%; margin-top:6px; height:40px; border:0; background:none; color:#8b8b93; font:inherit; font-size:13px; cursor:pointer;">다음에 할게요</button>' +
      '</div>';
    (document.getElementById('romanticHistoryModal') || document.body).appendChild(wrap);
    var busy = false;
    wrap.addEventListener('click', async function(e) {
      e.stopPropagation();
      if (busy) return;
      if (e.target.closest('[data-nudge-close]')) { wrap.remove(); return; }
      if (e.target.closest('[data-nudge-skip]')) { wrap.remove(); go(); return; }
      var likeBtn = e.target.closest('[data-nudge-like]');
      if (!likeBtn) return;
      busy = true;
      likeBtn.style.opacity = '0.7';
      // 서버에 별이 들어간 뒤 넘어간다(바로 넘어가면 요청이 끊길 수 있다). 4초가 넘으면 그냥 간다.
      try {
        await Promise.race([
          window.toggleFeedStar(target.feedId, null),
          new Promise(function(resolve) { setTimeout(resolve, 4000); })
        ]);
      } catch (likeErr) {
        console.warn('[romantic-history.js:okbmOpenFeedLikeNudge]', likeErr);
      }
      wrap.remove();
      go();
    });
  }

  if (!window.__okbmFeedSpotMapClickBound) {
    window.__okbmFeedSpotMapClickBound = true;
    document.addEventListener('click', function(e) {
      var btn = e.target && e.target.closest ? e.target.closest('.js-feed-spot-map') : null;
      if (!btn) return;
      var spot = btn.getAttribute('data-spot') || '';
      var spotId = btn.getAttribute('data-spot-id') || '';
      var nudge = okbmFeedLikeNudgeTarget(btn);
      if (nudge) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        okbmOpenFeedLikeNudge(nudge, function() { window.navigateToSpotMap(spot, null, spotId); });
        return;
      }
      window.navigateToSpotMap(spot, e, spotId);
    }, true);
  }

  window.okbmApplyUgcSafetyFilter = function(list) {
    if (!Array.isArray(list)) return [];
    if (typeof window.filterHiddenUgcFeeds === 'function') return window.filterHiddenUgcFeeds(list);
    return list.filter(Boolean);
  };

  window.okbmEnsureUgcSafetyFromServer = async function() {
    if (typeof window.okbmSyncUgcSafetyFromServer === 'function') {
      return window.okbmSyncUgcSafetyFromServer();
    }
    var changed = false;
    if (typeof window.syncMyUserBlocksFromServer === 'function') {
      try { changed = Boolean(await window.syncMyUserBlocksFromServer()) || changed; } catch (e) {
        console.warn('[romantic-history.js:okbmEnsureUgcSafetyFromServer blocks]', e);
      }
    }
    if (typeof window.syncMyFeedReportsFromServer === 'function') {
      try { changed = Boolean(await window.syncMyFeedReportsFromServer()) || changed; } catch (e) {
        console.warn('[romantic-history.js:okbmEnsureUgcSafetyFromServer reports]', e);
      }
    }
    return changed;
  };

  function okbmBuildFeedOthersMoreBtnHtml(feedId, userId, authorName, variant) {
    var sFeedId = String(feedId || '').trim();
    var sUserId = String(userId || '').trim();
    var sNick = String(authorName || '').trim();
    if (sUserId && window.isCurrentUserId && window.isCurrentUserId(sUserId)) return '';
    if (!sFeedId && !sUserId) return '';
    if (typeof window.openUgcSafetyMenu !== 'function') return '';

    var isFloat = variant === 'float';
    var btnStyle = variant === 'plain'
      ? 'background:none; border:0; width:40px; height:40px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#d1d1d6; padding:0; flex-shrink:0;'
      : isFloat
      ? 'background:#0c1017; border:1px solid rgba(255,255,255,0.2); color:#ffffff; width:32px; height:32px; border-radius:50%; cursor:pointer; display:flex; align-items:center; justify-content:center; box-shadow:0 2px 8px rgba(0,0,0,0.3); padding:0; flex-shrink:0;'
      : 'background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#94a3b8; flex-shrink:0;';

    return '<button type="button" data-feed-id="' + escapeHtml(sFeedId) + '" data-user-id="' + escapeHtml(sUserId) + '" data-author="' + escapeHtml(sNick) + '" onclick="event.preventDefault(); event.stopPropagation(); window.openUgcSafetyMenu(this.dataset.feedId, this.dataset.userId, this.dataset.author, event);" style="' + btnStyle + '" title="더보기">' +
      '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="currentColor"><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/></svg>' +
    '</button>';
  }

 // 👤 [특정 작성자 피드 모아보기 전담 모달 엔진 - 하단 단일 진실 공급원(SSOT) 통합 완료]
// 📖 [단일 피드 카드 마크업 생성기 - 각 사진별 120자 캡션 1:1 결합 렌더러]
  window.okbmFeedInstagramBadgeHtml = function(raw) {
    var text = String(raw || '').trim();
    if (!text) return '';
    var href = '';
    if (text.indexOf('instagram.com') !== -1) {
      var clean = text.replace(/^@+/, '').split('?')[0].trim();
      href = clean.indexOf('http') === 0 ? clean : ('https://' + clean);
    } else if (text.indexOf('youtube.com') === -1 && text.indexOf('youtu.be') === -1) {
      var handle = text.replace(/[@\s]/g, '').trim();
      if (!/^[A-Za-z0-9._]{1,30}$/.test(handle)) return '';
      href = 'https://instagram.com/' + handle;
    }
    if (!href || typeof okbmSafeExternalUrl !== 'function' || okbmSafeExternalUrl(href) === '#') return '';
    return '<a href="' + escapeHtml(okbmSafeExternalUrl(href)) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" title="인스타그램" style="width:20px; height:20px; border-radius:6px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); display:inline-flex; align-items:center; justify-content:center; text-decoration:none; flex-shrink:0;">' +
      '<svg viewBox="0 0 24 24" style="width:12px; height:12px; fill:#e2e8f0;" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg></a>';
  };

  window.buildSingleFeedCardHtml = function(log) {
    if (!log) return '';
    var rawTmplId = log.template_id !== undefined ? log.template_id : log.templateId;
    var tmplId = (rawTmplId !== undefined && rawTmplId !== null && parseInt(rawTmplId, 10) > 0) ? parseInt(rawTmplId, 10) : 1;
    var items = Array.isArray(log.items) ? log.items : [];

    var actualReadyShot = String(log.readyShotPhoto || log.ready_shot_photo || log.customTemplatePhoto || '').trim();

    var photosList = (typeof getRecordPhotos === 'function') ? getRecordPhotos(log) : (log.photos || []);
    photosList = (Array.isArray(photosList) ? photosList : []).filter(function(u) {
      return u && typeof u === 'string' && u.trim().length > 10 && !u.includes('unsplash.com') && u !== actualReadyShot;
    });

    var photoMemos = Array.isArray(log.photoMemos) ? log.photoMemos : [];
    var fallbackMemo = window.okbmBlankAutoPackingCaption(log.memo || log.oneLineMemo || '', log.spot);

    var packingSheetMarkup = '';
    var isReadyShotMode = (typeof window.recordUsesPhotoTemplate === 'function')
      ? window.recordUsesPhotoTemplate(log)
      : Boolean(actualReadyShot && actualReadyShot.length > 10);

    if (isReadyShotMode) {
      if (typeof window.generateReadyShotMarkup === 'function') {
        packingSheetMarkup = window.generateReadyShotMarkup(log, { photo: actualReadyShot });
      } else {
        packingSheetMarkup = '<div style="width:100%; height:100%; background:#000000; border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center;">' +
          '<img src="' + escapeHtml(okbmSafeImageUrl(actualReadyShot)) + '" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:100%; height:100%; object-fit:contain; display:block;" />' +
        '</div>';
      }
    } else {
      var genFn = (typeof window.generateCardMarkup === 'function') ? window.generateCardMarkup : (typeof generateCardMarkup === 'function' ? generateCardMarkup : null);
      if (genFn) {
        packingSheetMarkup = genFn(tmplId, log, items, log.spot, fallbackMemo, photosList[0] || '');
      } else {
        packingSheetMarkup = '<div style="height:100%; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; background:#f4f1ea; color:#1c1917; padding:12px; border-radius:13px;">' +
          '<div>' +
            '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1.5px dashed #000; padding-bottom:3px;">' +
              '<span style="font-family:\'Space Grotesk\', sans-serif; font-size:0.75rem; font-weight:900;">ROMANTIC PACK</span>' +
              '<span style="font-size:0.52rem; background:#0284c7; color:#fff; font-weight:900; padding:1px 5px; border-radius:3px;">#0' + tmplId + '</span>' +
            '</div>' +
            '<div style="margin-top:6px; font-size:0.95rem; font-weight:900; color:#0f172a;">' + escapeHtml(log.spot || '낭만 스팟') + '</div>' +
          '</div>' +
          '<div style="border-top:1.5px dashed #000; padding-top:5px; display:flex; justify-content:space-between; align-items:baseline;">' +
            '<span style="font-size:0.68rem; font-weight:900; color:#64748b;">TOTAL</span>' +
            '<span style="font-size:1.35rem; font-weight:900; color:#000; font-family:\'Space Grotesk\', sans-serif;">' + (log.weightKg || '0.00') + ' KG</span>' +
          '</div>' +
        '</div>';
      }
    }

    // 장수 표시는 맨 끝 플로깅 사진까지 센다(9장+플로깅이면 1/10 … 10/10)
    var plogPhoto = String(log.ploggingPhoto || log.plogging_photo || '').trim();
    var hasPlogSlide = plogPhoto.indexOf('https://') === 0 && photosList.length > 0;
    var shownPhotoTotal = photosList.length + (hasPlogSlide ? 1 : 0);
    var photoCountPillStyle = 'position:absolute; top:10px; right:10px; background:#0c1017; color:#ffffff; font-size:0.62rem; font-weight:800; font-family:\'Space Grotesk\', sans-serif; padding:2px 7px; border-radius:10px; border:1px solid rgba(255,255,255,0.15);';
    var photoSectionsHtml = photosList.map(function(pUrl, pIdx) {
      var curMemo = (photoMemos[pIdx] !== undefined && photoMemos[pIdx] !== null) ? window.okbmBlankAutoPackingCaption(photoMemos[pIdx], log.spot) : '';
      if (!curMemo && pIdx === 0 && fallbackMemo) {
        curMemo = fallbackMemo;
      }

      var memoMarkup = curMemo ? (
        '<div style="padding:10px 14px 14px 14px; background:#080b11; border-bottom:1px solid rgba(255,255,255,0.06); display:flex; flex-direction:column; gap:4px;">' +
          '<div style="display:flex; align-items:center; gap:5px;">' +
            '<span style="font-size:0.58rem; color:#38bdf8; background:rgba(56,189,248,0.12); padding:1px 5px; border-radius:4px; font-weight:900; font-family:\'Space Grotesk\', sans-serif;">#' + String(pIdx + 1).padStart(2, '0') + '</span>' +
            '<span style="font-size:0.62rem; color:#64748b; font-weight:700;"></span>' +
          '</div>' +
          '<div style="font-size:0.82rem; color:#e2e8f0; line-height:1.55; word-break:break-all; font-family:\'Pretendard Variable\', -apple-system, sans-serif; letter-spacing:-0.01em;">“' + escapeHtml(curMemo) + '”</div>' +
        '</div>'
      ) : '';

      return '<div style="width:100%; display:flex; flex-direction:column; background:#000000;">' +
        '<div style="width:100%; overflow:hidden; background:#000000; position:relative; display:flex; align-items:center; justify-content:center;">' +
          '<img class="reel-photo-target" src="' + escapeHtml(okbmFastImageUrl(pUrl)) + '" loading="lazy" decoding="async" onload="if (window.applySmartPhotoFit) window.applySmartPhotoFit(this);" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:100%; height:auto; object-fit:contain; display:block; background:#000000;" />' +
          (shownPhotoTotal > 1 ? '<span style="' + photoCountPillStyle + '">' + (pIdx + 1) + ' / ' + shownPhotoTotal + '</span>' : '') +
        '</div>' +
        memoMarkup +
      '</div>';
    }).join('');

    // H19 플로깅 인증: 사진들 맨 끝에 주운 쓰레기·봉투 사진 한 장 + '플로깅 인증' 표시
    var plogIcon = typeof window.okbmPlogIcon === 'function' ? window.okbmPlogIcon() : '';
    var ploggingSectionHtml = plogPhoto.indexOf('https://') === 0
      ? '<div class="okbm-plog-sec" style="width:100%; display:flex; flex-direction:column; background:#000000;">' +
          '<div style="width:100%; overflow:hidden; background:#000000; position:relative; display:flex; align-items:center; justify-content:center;">' +
            '<img class="reel-photo-target" src="' + escapeHtml(okbmFastImageUrl(plogPhoto)) + '" alt="플로깅 인증 사진" loading="lazy" decoding="async" onload="if (window.applySmartPhotoFit) window.applySmartPhotoFit(this);" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:100%; height:auto; object-fit:contain; display:block; background:#000000;" />' +
            (hasPlogSlide && shownPhotoTotal > 1 ? '<span style="' + photoCountPillStyle + '">' + shownPhotoTotal + ' / ' + shownPhotoTotal + '</span>' : '') +
            '<span class="okbm-plog-pill" style="position:absolute; top:10px; left:10px; display:inline-flex; align-items:center; gap:5px; padding:5px 10px 5px 8px; border-radius:999px; background:rgba(4,30,20,0.82); border:1px solid rgba(52,211,153,0.45); color:#a7f3d0; font-size:0.72rem; font-weight:800;">' + plogIcon + '플로깅 인증</span>' +
          '</div>' +
          '<div style="padding:10px 14px 14px 14px; background:#080b11; border-bottom:1px solid rgba(255,255,255,0.06); font-size:0.80rem; color:#cbd5e1; line-height:1.55;"><b style="color:#6ee7b7; font-weight:800;">플로깅했어요</b> · 박지 주변 쓰레기를 주워 왔어요.</div>' +
        '</div>'
      : '';

    var templateSectionHtml =
      '<div style="padding:18px 16px 20px 16px; background:#000000; display:flex; justify-content:center;">' +
        '<div class="okbm-feed-postcard" style="border-radius:14px; overflow:hidden; background:#000000; box-shadow:0 12px 30px rgba(0,0,0,0.9);">' +
          packingSheetMarkup +
        '</div>' +
      '</div>';

    var sFeedId = escapeHtml(String(log.id));
    var sCleanId = String(log.id).replace(/^["']|["']$/g, '').trim();
    var sProfile = safeGetJSON('user_profile', null);
    var sMyId = (sProfile && sProfile.id) ? String(sProfile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    var sUserStarsKey = (typeof window.okbmGetUserStarsKey === 'function') ? window.okbmGetUserStarsKey(sMyId) : 'okbm_feed_stars_map';
    var sStarsMap = safeGetJSON(sUserStarsKey, {});
    var sStarCounts = safeGetJSON('okbm_feed_stars_counts', {});
    var sIsStarred = Boolean(sStarsMap[sCleanId] || sStarsMap[sFeedId]);
    var sLikes = (log.likes_count !== undefined && log.likes_count !== null) ? Number(log.likes_count) : (log.likes !== undefined ? Number(log.likes) : Number(sStarCounts[sCleanId] || 0));
    var sStarCount = isNaN(sLikes) ? 0 : sLikes;
    var sSavedList = safeGetJSON('okbm_saved_feeds', []);
    var sIsSaved = sSavedList.includes(sCleanId) || sSavedList.includes(sFeedId);
    var sSpot = log.spot || '낭만 스팟';
    var sMemo = fallbackMemo || sSpot;
    var sSpotId = String(log.spotId || log.spot_id || '').trim();
    var sSpotName = String(log.spot || '').trim();
    var sCanMap = Boolean(sSpotName) && sSpotName !== '나의 힐링 스팟' && sSpotName !== '힐링 장소' && log.unregisteredSpot !== true;
    var spotLabelHtml = escapeHtml(sSpotName || '낭만 스팟') + (log.elevation ? (' <span style="font-size:0.75rem; color:#fde047; font-weight:800;">(' + escapeHtml(String(log.elevation)) + ')</span>') : '');
    var spotTitleHtml = sCanMap
      ? okbmFeedSpotPillHtml(sSpotName, sSpotId)
      : ('<div style="font-size:12px; font-weight:600; color:#d1d1d6; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + spotLabelHtml + '</div>');
    // 남의 글은 박지 이름 왼쪽(같은 줄)에 작성자 아이디. 누르면 그 회원 피드 모아보기(내 글은 뺀다)
    var sIsOwner = typeof window.isRecordOwner === 'function' && window.isRecordOwner(log);
    var sAuthor = String(log.author || log.nick || log.nickname || '').trim();
    var sAuthorUserId = String(log.userId || log.user_id || '').trim();
    // 프로필 사진이 등록돼 있으면 동그라미 사진, 없으면 동그라미 안 사람 아이콘(사진은 받는 대로 okbmPaintUserAvatarNodes가 채운다)
    if (sIsOwner) {
      var sOwnNick = (sProfile && sProfile.nickname) ? sProfile.nickname : (localStorage.getItem('okbm_user_nick') || '');
      sAuthor = String(sOwnNick || sAuthor || '').trim();
      if (!sAuthorUserId) sAuthorUserId = sMyId;
    }
    var sAvatarSmall = '';
    if (sAuthorUserId && typeof window.resolveUserMasterPhoto === 'function') {
      sAvatarSmall = okbmSmallAvatarUrl(window.resolveUserMasterPhoto(sAuthorUserId, sAuthor, ''));
    }
    var authorAvatarHtml =
      '<span style="position:relative; display:block; width:36px; height:36px; border-radius:50%; overflow:hidden; background:#17171b; border:1px solid rgba(255,255,255,0.12); flex-shrink:0; box-sizing:border-box;">' +
        '<svg class="avatar-placeholder-svg" viewBox="0 0 24 24" style="position:absolute; left:50%; top:50%; width:18px; height:18px; transform:translate(-50%,-50%); display:' + (sAvatarSmall ? 'none' : 'block') + ';" fill="none" stroke="#8b8b93" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
        '<img data-user-avatar-small="' + escapeHtml(sAuthorUserId) + '" src="' + escapeHtml(sAvatarSmall) + '" alt="" decoding="async" style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; display:' + (sAvatarSmall ? 'block' : 'none') + ';" />' +
      '</span>';
    // 사진 옆 두 줄: 윗줄 이름 · 날짜, 아랫줄 박지. 남의 글은 사진·이름을 누르면 그 회원 피드 모아보기
    var sCanOpenAuthor = !sIsOwner && Boolean(sAuthor || sAuthorUserId);
    var sAuthorName = escapeHtml(sAuthor || '낭만백패커');
    var authorAttrs = ' type="button" data-author="' + escapeHtml(sAuthor) + '" data-user-id="' + escapeHtml(sAuthorUserId) + '" data-metric-click="feat_user_feed_open" onclick="window.okbmOpenFeedAuthor(this);" title="' + escapeHtml(sAuthor || '작성자') + '님의 피드 모아보기"';
    var authorAvatarBtnHtml = sCanOpenAuthor
      ? '<button' + authorAttrs + ' style="background:none; border:0; padding:0; cursor:pointer; flex-shrink:0; border-radius:50%;">' + authorAvatarHtml + '</button>'
      : authorAvatarHtml;
    var authorNameHtml = sCanOpenAuthor
      ? '<button' + authorAttrs + ' style="min-width:0; background:none; border:0; padding:0; font:inherit; font-size:14px; font-weight:700; color:#f2f2f3; cursor:pointer; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + sAuthorName + '</button>'
      : '<span style="min-width:0; font-size:14px; font-weight:700; color:#f2f2f3; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + sAuthorName + '</span>';

    var interactiveBarHtml =
      '<div style="padding:10px 16px 14px 16px; background:#000000; display:flex; justify-content:space-between; align-items:center; border-top:1px solid rgba(255,255,255,0.06);">' +
        '<div style="display:flex; align-items:center; gap:14px;">' +
          '<button type="button" data-star-card-id="' + escapeHtml(sCleanId) + '" style="background:none; border:none; padding:4px 0; cursor:pointer; display:flex; align-items:center; gap:5px; color:#ffffff;">' +
            '<svg class="js-feed-star-icon" viewBox="0 0 24 24" style="width:18px; height:18px; filter:' + (sIsStarred ? 'drop-shadow(0 0 6px rgba(253,224,71,0.7))' : 'none') + ';" fill="' + (sIsStarred ? '#fde047' : 'none') + '" stroke="' + (sIsStarred ? '#fde047' : '#ffffff') + '" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
            '<span class="js-feed-star-count" style="font-size:0.78rem; font-weight:800; color:#fde047; font-family:\'Space Grotesk\', sans-serif;">' + sStarCount + '</span>' +
          '</button>' +
          (typeof window.okbmFeedCommentBtnHtml === 'function'
            ? window.okbmFeedCommentBtnHtml(sCleanId, log.commentsCount !== undefined ? log.commentsCount : log.comments_count)
            : '') +
          '<button type="button" data-share-feed="1" data-feed-id="' + sFeedId + '" data-spot="' + escapeHtml(sSpot) + '" data-memo="' + escapeHtml(sMemo) + '" style="background:none; border:none; padding:4px 0; cursor:pointer; display:flex; align-items:center; color:#cbd5e1;" title="공유">' +
            '<svg viewBox="0 0 24 24" style="width:17px; height:17px;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>' +
          '</button>' +
          '<button type="button" data-save-feed="1" data-feed-id="' + sFeedId + '" style="background:none; border:none; padding:4px 0; cursor:pointer; display:flex; align-items:center; color:' + (sIsSaved ? '#c084fc' : '#cbd5e1') + ';" title="관심피드 즐겨찾기 저장">' +
            '<svg viewBox="0 0 24 24" style="width:17px; height:17px;" fill="' + (sIsSaved ? '#c084fc' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>';

    // 머리글: ‹ · 사진 · (이름 · 날짜 / 박지) · ⋯. 스크롤해도 지금 보는 카드의 머리글이 위에 붙는다(sticky).
    // ⋯는 하나만: 내 글이면 수정·삭제, 남의 글이면 신고·차단(위쪽에 따로 있던 ⋯·◀ 줄은 없앴다)
    var sMoreHtml = sIsOwner
      ? (typeof window.openTripActionMenu === 'function'
        ? '<button type="button" data-feed-id="' + sFeedId + '" onclick="event.preventDefault(); event.stopPropagation(); window.openTripActionMenu(this.dataset.feedId, event);" style="background:none; border:0; width:40px; height:40px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#d1d1d6; padding:0; flex-shrink:0;" title="수정·삭제" aria-label="수정·삭제">' +
            '<svg viewBox="0 0 24 24" style="width:20px; height:20px;" fill="currentColor"><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/></svg>' +
          '</button>'
        : '')
      : okbmBuildFeedOthersMoreBtnHtml(log.id, log.userId || log.user_id, log.author || log.nick || log.nickname, 'plain');
    // 날짜: 올해면 10월 23일, 아니면 2025년 10월 23일 (릴스 머리줄과 같은 규칙)
    var sDateParts = String(log.date || '').match(/\d+/g);
    var sShortDate = String(log.date || '');
    if (sDateParts && sDateParts.length >= 3 && String(sDateParts[0]).length === 4) {
      var sMd = Number(sDateParts[1]) + '월 ' + Number(sDateParts[2]) + '일';
      sShortDate = Number(sDateParts[0]) === new Date().getFullYear() ? sMd : (sDateParts[0] + '년 ' + sMd);
    }

    return '<div class="single-feed-block" data-record-id="' + escapeHtml(String(log.id)) + '" style="background:#000000; border-bottom:2px solid rgba(255,255,255,0.12); overflow:clip; display:flex; flex-direction:column; flex-shrink:0; margin-bottom:28px; box-sizing:border-box;">' +
      '<div class="okbm-feed-head" style="position:sticky; top:0; z-index:20; padding:6px 4px 6px 2px; background:#000000; display:flex; align-items:center; gap:8px; border-bottom:1px solid rgba(255,255,255,0.08);">' +
        '<button type="button" onclick="window.goBackModal(event);" aria-label="뒤로" style="background:none; border:0; color:#f2f2f3; width:40px; height:40px; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0; flex-shrink:0;"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button>' +
        authorAvatarBtnHtml +
        '<div style="display:flex; flex-direction:column; justify-content:center; gap:3px; min-width:0; flex:1;">' +
          '<div style="display:flex; align-items:center; gap:5px; min-width:0; line-height:1.25;">' +
            authorNameHtml +
            (sShortDate ? '<span style="font-size:12px; color:#8b8b93; flex-shrink:0; white-space:nowrap;" title="' + escapeHtml(log.date || '') + '">· ' + escapeHtml(sShortDate) + '</span>' : '') +
            (ploggingSectionHtml ? '<span class="okbm-plog-mark" title="플로깅 인증" aria-label="플로깅 인증" style="flex:none; display:inline-flex; color:#34d399;">' + plogIcon + '</span>' : '') +
          '</div>' +
          '<div style="display:flex; min-width:0; color:#d1d1d6;">' + spotTitleHtml + '</div>' +
        '</div>' +
        '<div style="display:flex; align-items:center; gap:2px; flex-shrink:0;">' +
          window.okbmFeedInstagramBadgeHtml(log.instagram || log.insta || '') +
          sMoreHtml +
        '</div>' +
      '</div>' +
      '<div style="display:flex; flex-direction:column; width:100%;">' +
        photoSectionsHtml +
        ploggingSectionHtml +
      '</div>' +
      templateSectionHtml +
      interactiveBarHtml +
    '</div>';
  };
// 🔖 [관심피드 북마크 저장/해제 토글 엔진]
 window.__saveFeedDebounceTimers = window.__saveFeedDebounceTimers || {};

 window.toggleSaveFeed = function(feedId, e) {
   if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_feed_save'); // 기능 사용 세기 (H8)
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
    if (!isLogged) {
      if (typeof showToast === 'function') showToast('관심피드 저장은 로그인 후 이용할 수 있습니다.', 'info', 2000, { html: HISTORY_TOAST_VEC.lock });
      if (typeof window.openLoginModal === 'function') {
        window.openLoginModal();
      } else if (typeof openLoginModal === 'function') {
        openLoginModal();
      }
      return;
    }

    var sId = String(feedId || '').trim();
    if (!sId) return;

    var savedFeeds = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
      ? window.RomanticVault.read('okbm_saved_feeds', [])
      : safeGetJSON('okbm_saved_feeds', []);

    var isSaved = savedFeeds.includes(sId);

    if (isSaved) {
      savedFeeds = savedFeeds.filter(function(id) { return id !== sId; });
      if (typeof showToast === 'function') showToast('관심피드 저장이 해제되었습니다.', 'info', 1600);
    } else {
      savedFeeds.unshift(sId);
      if (typeof showToast === 'function') showToast('관심피드로 저장되었습니다.', 'success', 1800);
    }

    if (window.RomanticVault && typeof window.RomanticVault.write === 'function') {
      window.RomanticVault.write('okbm_saved_feeds', savedFeeds, true);
    } else {
      localStorage.setItem('okbm_saved_feeds', JSON.stringify(savedFeeds));
    }

    clearTimeout(window.__saveFeedDebounceTimers[sId]);
    window.__saveFeedDebounceTimers[sId] = setTimeout(function() {
      delete window.__saveFeedDebounceTimers[sId]; // 🛡️ 타이머 맵 정리
      if (typeof syncUserDataToCloud === 'function') {
        syncUserDataToCloud(false);
      }
    }, 400);

    var targetBtns = [];
    var clickedBtn = null;
    if (e && e.target && e.target.closest) {
      clickedBtn = e.target.closest('[data-save-feed]');
    }
    if (!clickedBtn && e && e.currentTarget && e.currentTarget.hasAttribute && e.currentTarget.hasAttribute('data-save-feed')) {
      clickedBtn = e.currentTarget;
    }
    if (!clickedBtn && e && e.target && e.target.closest) {
      clickedBtn = e.target.closest('button');
    }
    if (clickedBtn) targetBtns.push(clickedBtn);

    try {
      var escapedId = (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(sId) : sId;
      document.querySelectorAll('button[data-feed-id="' + escapedId + '"]').forEach(function(btn) {
        if (!btn.hasAttribute('data-spot') && (btn.hasAttribute('data-save-feed') || (btn.getAttribute('onclick') || '').indexOf('toggleSaveFeed') !== -1) && targetBtns.indexOf(btn) === -1) {
          targetBtns.push(btn);
        }
      });
    } catch (domErr) {}

    targetBtns.forEach(function(btn) {
      btn.style.color = isSaved ? '#cbd5e1' : '#c084fc';
      var svg = btn.querySelector('svg');
      if (svg) {
        svg.setAttribute('fill', isSaved ? 'none' : '#c084fc');
      }
    });
  };

 window.openFollowedRoutersModal = function(isRestored) {

    var activeReport = document.getElementById('userProfileModalOverlay');
    if (!isRestored && activeReport && activeReport.style.display !== 'none') {
      window.recordModalHistoryStep('userProfileModalOverlay', function() {
        if (typeof window.openUserProfileModal === 'function') window.openUserProfileModal();
      });
    }

    [
      'followedRoutersModal',
      'savedFeedsEmptyModal',
      'singleTripFeedModal',
      'pastTripsListModal',
      'romanticInterestModal'
    ].forEach(function(mId) {
      var m = document.getElementById(mId);
      if (m) m.remove();
    });

    var followingList = safeGetJSON('okbm_following_users', []);

    // 팔로우 대상은 다른 사용자라 내 로컬 기록을 합칠 이유가 없다. 서버 목록은 복사본만 읽는다.
    var allFeeds = ((Array.isArray(window.__allLoadedFeeds) && window.__allLoadedFeeds.length > 0)
      ? window.__allLoadedFeeds
      : (window.safeGetStorage('okbm_cached_community_feeds', []) || [])).slice();

    var routerItems = followingList.map(function(authorKey) {
      var cleanKey = String(authorKey).trim();
      var userFeeds = allFeeds.filter(function(f) {
        return f && (String(f.userId || f.user_id || '').trim() === cleanKey || String(f.author || f.nick || f.nickname || '').trim() === cleanKey);
      });
      // 불러온 피드에 없으면 서버에서 받아 둔 프로필·최근 기록을 쓴다 (okbmEnrichFollowedRouters)
      var cached = (window.__okbmFollowedRouterCache || {})[cleanKey] || null;
      var latestFeed = userFeeds[0] || (cached && cached.feed) || null;

      var displayNick = '';
      if (cached && cached.nickname) {
        displayNick = String(cached.nickname).trim();
      } else if (latestFeed && (latestFeed.author || latestFeed.nick || latestFeed.nickname)) {
        displayNick = String(latestFeed.author || latestFeed.nick || latestFeed.nickname).trim();
      }
      if (!displayNick && !cleanKey.startsWith('kakao_')) {
        displayNick = cleanKey;
      }
      if (!displayNick || displayNick.startsWith('kakao_')) {
        displayNick = '낭만루터';
      }

      var thumbPhoto = (latestFeed && window.okbmPublicPhotoUrls && window.okbmPublicPhotoUrls(latestFeed)[0]) || (cached && cached.photoUrl) || '';
      var latestSpot = latestFeed ? (latestFeed.spot || '활동 기록') : '기록 없음';
      var latestDate = latestFeed ? (latestFeed.date || '') : '';
      var targetUserId = (latestFeed && (latestFeed.userId || latestFeed.user_id)) || (cached && cached.userId) || (cleanKey.startsWith('kakao_') ? cleanKey : '');

      return {
        rawKey: cleanKey,
        displayNick: displayNick,
        targetUserId: targetUserId,
        thumbPhoto: thumbPhoto,
        latestSpot: latestSpot,
        latestDate: latestDate
      };
    });

    routerItems.sort(function(a, b) {
      return a.displayNick.localeCompare(b.displayNick, 'ko');
    });

    if (typeof window.isUserBlocked === 'function') {
      routerItems = routerItems.filter(function(item) {
        return !item.targetUserId || !window.isUserBlocked(item.targetUserId);
      });
    }

    var modalEl = document.createElement('div');
    modalEl.id = 'followedRoutersModal';
    modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; max-height:none !important; width:100%; max-width:100%; background:#000000; z-index:2147483642 !important; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

    var listHtml = '';
    if (routerItems.length === 0) {
      listHtml = '<div style="text-align:center; padding:70px 14px; color:#94a3b8; font-size:0.80rem; line-height:1.6;">등록된 관심루터가 없습니다.<br>피드 상단의 [+관심] 버튼을 눌러 관심루터를 등록해보세요.</div>';
    } else {
      listHtml = routerItems.map(function(item) {
        var safeNick = escapeHtml(item.displayNick);
        var safeUser = escapeHtml(item.targetUserId);
        var safeRawKey = escapeHtml(item.rawKey);

        return '<div style="background:rgba(255,255,255,0.035); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">' +
          '<div data-author="' + safeNick + '" data-user-id="' + safeUser + '" data-metric-click="feat_user_feed_open" onclick="window.openUserFeedCollectionModal(this.dataset.author, this.dataset.userId);" style="display:flex; align-items:center; gap:10px; cursor:pointer; min-width:0; flex:1;">' +
            '<div style="width:44px; height:44px; border-radius:10px; overflow:hidden; background:#0f172a; flex-shrink:0; border:1px solid rgba(255,255,255,0.15);">' +
              '<img src="' + escapeHtml(okbmSafeImageUrl(item.thumbPhoto)) + '" style="width:100%; height:100%; object-fit:cover; display:block;" />' +
            '</div>' +
            '<div style="min-width:0; flex:1;">' +
              '<div style="font-size:0.88rem; font-weight:900; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + safeNick + '</div>' +
              '<div style="font-size:0.64rem; color:#94a3b8; margin-top:2px;">' + escapeHtml(item.latestSpot) + (item.latestDate ? ' · ' + escapeHtml(item.latestDate) : '') + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" data-raw-key="' + safeRawKey + '" data-author="' + safeNick + '" onclick="window.toggleFollowUser(this.dataset.rawKey, this.dataset.author, event); window.openFollowedRoutersModal();" style="background:rgba(244,63,94,0.12); border:1px solid rgba(244,63,94,0.3); color:#fda4af; font-size:0.64rem; font-weight:800; padding:5px 10px; border-radius:8px; cursor:pointer; flex-shrink:0; margin-left:8px;">해제</button>' +
        '</div>';
      }).join('');
    }

    modalEl.innerHTML = `
      <div style="flex-shrink:0 !important; background:rgba(7,9,14,0.98); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; padding:12px 16px; padding-top:calc(12px + env(safe-area-inset-top, 0px)); box-sizing:border-box; z-index:10;">
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" onclick="window.goBackModal(event);" style="background:rgba(255,255,255,0.08); border:none; color:#cbd5e1; width:28px; height:28px; border-radius:50%; font-size:0.85rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0;">◀</button>
          <span style="font-size:0.92rem; font-weight:900; color:#ffffff;">관심루터 (${routerItems.length})</span>
        </div>
      </div>

      <div style="flex:1 1 0% !important; min-height:0 !important; width:100%; max-width:440px; margin:0 auto; overflow-y:auto !important; -webkit-overflow-scrolling:touch !important; touch-action:pan-y !important; overscroll-behavior-y:contain; padding:14px 12px calc(80px + env(safe-area-inset-bottom, 8px)) 12px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box;">
        ${listHtml}
      </div>
    `;

    document.body.appendChild(modalEl);
    if (typeof window.okbmLiftReportChildModal === 'function') window.okbmLiftReportChildModal(modalEl);
    else if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }
    window.okbmEnrichFollowedRouters(followingList);
  };

  // 관심루터 목록은 이미 불러온 피드에서만 닉네임·기록을 찾아, 피드가 안 실린 사람은 "낭만루터 · 기록 없음"으로 보였다.
  // 처음 보는 키만 서버에서 공개 프로필과 최근 공개 기록 1건을 받아 캐시에 담고, 창이 열려 있으면 다시 그린다.
  window.__okbmFollowedRouterCache = window.__okbmFollowedRouterCache || {};
  window.okbmEnrichFollowedRouters = async function(keys) {
    var cache = window.__okbmFollowedRouterCache;
    var targetUrl = window.SUPABASE_URL || '';
    if (!targetUrl) return;
    var todo = (Array.isArray(keys) ? keys : []).map(function(k) { return String(k || '').trim(); }).filter(function(k) {
      return k && !cache[k];
    });
    if (!todo.length) return;
    todo.forEach(function(k) { cache[k] = { pending: true }; });

    var headers = (typeof window.okbmPublicRestHeaders === 'function')
      ? window.okbmPublicRestHeaders()
      : { 'apikey': window.SUPABASE_ANON_KEY || '', 'Authorization': 'Bearer ' + (window.SUPABASE_ANON_KEY || '') };
    var isIdKey = function(k) { return /^(kakao_|naver_|apple_|google_|user_)/.test(k); };

    var profiles = {};
    var idKeys = todo.filter(isIdKey);
    if (idKeys.length && typeof window.okbmFetchPublicProfiles === 'function') {
      try {
        (await window.okbmFetchPublicProfiles(idKeys) || []).forEach(function(row) {
          if (row && row.id) profiles[String(row.id)] = row;
        });
      } catch (eProf) {}
    }

    var changed = false;
    await Promise.all(todo.map(async function(k) {
      var entry = { feed: null, nickname: '', photoUrl: '', userId: isIdKey(k) ? k : '' };
      var prof = profiles[k];
      if (prof) {
        entry.nickname = String(prof.nickname || '').trim();
        entry.photoUrl = String(prof.photo_url || '').trim();
      }
      var filter = isIdKey(k) ? ('user_id=eq.' + encodeURIComponent(k)) : ('author=eq.' + encodeURIComponent(k));
      try {
        var res = await fetch(targetUrl + '/rest/v1/feeds?' + filter + '&is_published=eq.true&order=date.desc,created_at.desc&limit=1', { headers: headers });
        if (res.ok) {
          var rows = await res.json();
          if (Array.isArray(rows) && rows[0]) {
            entry.feed = (typeof window.normalizeHistoryRecord === 'function') ? window.normalizeHistoryRecord(rows[0], 0) : rows[0];
            if (!entry.userId) entry.userId = String(rows[0].user_id || '').trim();
          }
        }
      } catch (eFeed) {}
      cache[k] = entry;
      if (entry.feed || entry.nickname || entry.photoUrl) changed = true;
    }));

    if (changed && document.getElementById('followedRoutersModal')) {
      window.openFollowedRoutersModal(true);
    }
  };

  // 관심피드 중 로드된 목록에 없는 ID를 서버에서 직접 조회한다.
  // - 받은 행: 캐시에 담아 목록에 표시
  // - 응답이 정상인데 행이 없는 ID: 삭제됐거나 볼 수 없는 피드라 저장 목록에서 제거
  // - 요청 실패: 아무것도 지우지 않는다
  window.__okbmSavedFeedRowCache = window.__okbmSavedFeedRowCache || {};
  window.okbmResolveMissingSavedFeeds = async function(ids) {
    var targetUrl = window.SUPABASE_URL || '';
    if (!targetUrl || typeof window.okbmPublicFetch !== 'function' || typeof window.okbmFormatPostgrestInList !== 'function') return;
    var uniq = [];
    (Array.isArray(ids) ? ids : []).forEach(function(id) {
      var s = String(id || '').trim();
      if (s && uniq.indexOf(s) === -1 && !window.__okbmSavedFeedRowCache[s]) uniq.push(s);
    });
    if (!uniq.length) return;
    if (window.__okbmSavedFeedResolveInflight) return;
    window.__okbmSavedFeedResolveInflight = true;

    var projection = 'id,user_id,author,author_photo,instagram,spot,spot_id,elevation,weight_kg,date,memo,photos,photo_memos_json,ready_shot_photo,ready_shot_mode,ready_shot_pos_x,ready_shot_pos_y,ready_shot_scale,template_id,items,likes_count,comments_count,last_comment,plogging_photo,is_published,feed_type,created_at';
    var foundIds = {};
    var allOk = true;
    try {
      for (var i = 0; i < uniq.length; i += 50) {
        var chunk = uniq.slice(i, i + 50);
        var url = targetUrl + '/rest/v1/feeds?select=' + projection + '&id=in.(' + window.okbmFormatPostgrestInList(chunk) + ')';
        var res = await window.okbmPublicFetch(url);
        if (!res || !res.ok) { allOk = false; break; }
        var rows = await res.json();
        if (!Array.isArray(rows)) { allOk = false; break; }
        rows.forEach(function(row, idx) {
          if (!row || !row.id) return;
          var rid = String(row.id).trim();
          foundIds[rid] = true;
          window.__okbmSavedFeedRowCache[rid] = (typeof window.normalizeHistoryRecord === 'function')
            ? window.normalizeHistoryRecord(row, idx)
            : row;
        });
      }
    } catch (e) {
      allOk = false;
      console.warn('[romantic-history.js:okbmResolveMissingSavedFeeds]', e);
    } finally {
      window.__okbmSavedFeedResolveInflight = false;
    }

    var changed = Object.keys(foundIds).length > 0;
    if (allOk) {
      var goneIds = uniq.filter(function(id) { return !foundIds[id]; });
      if (goneIds.length) {
        // 조회 사이에 사용자가 저장/해제했을 수 있어 최신 목록을 다시 읽어서 뺀다.
        var latest = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
          ? window.RomanticVault.read('okbm_saved_feeds', [])
          : safeGetJSON('okbm_saved_feeds', []);
        var goneSet = {};
        goneIds.forEach(function(id) { goneSet[id] = true; });
        var cleaned = (Array.isArray(latest) ? latest : []).filter(function(id) { return !goneSet[String(id).trim()]; });
        if (cleaned.length !== (Array.isArray(latest) ? latest.length : 0)) {
          if (window.RomanticVault && typeof window.RomanticVault.write === 'function') {
            window.RomanticVault.write('okbm_saved_feeds', cleaned, true);
          } else {
            localStorage.setItem('okbm_saved_feeds', JSON.stringify(cleaned));
          }
          changed = true;
        }
      }
    }

    if (changed && document.getElementById('savedFeedsListModal')) {
      window.openSavedFeedsModal(true);
    }
  };

  window.openSavedFeedsModal = function(isRestored) {

    var activeReport = document.getElementById('userProfileModalOverlay');
    if (!isRestored && activeReport && activeReport.style.display !== 'none') {
      window.recordModalHistoryStep('userProfileModalOverlay', function() {
        if (typeof window.openUserProfileModal === 'function') window.openUserProfileModal();
      });
    }

    [
      'followedRoutersModal',
      'savedFeedsListModal',
      'savedFeedsEmptyModal',
      'singleTripFeedModal',
      'pastTripsListModal',
      'romanticInterestModal'
    ].forEach(function(mId) {
      var m = document.getElementById(mId);
      if (m) m.remove();
    });

    var savedFeedsList = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
      ? window.RomanticVault.read('okbm_saved_feeds', [])
      : safeGetJSON('okbm_saved_feeds', []);

    // 서버 피드 배열은 복사본만 쓴다. 원본(__allLoadedFeeds)에 push하면 전역 서버 목록이 오염된다.
    // 서버에서 ID로 직접 받은 관심피드 행(__okbmSavedFeedRowCache)도 조회 풀에 포함한다.
    var allFeeds = ((Array.isArray(window.__allLoadedFeeds) && window.__allLoadedFeeds.length > 0)
      ? window.__allLoadedFeeds
      : (window.safeGetStorage('okbm_cached_community_feeds', []) || [])).slice();
    var savedRowCache = window.__okbmSavedFeedRowCache || {};
    Object.keys(savedRowCache).forEach(function(cid) {
      var row = savedRowCache[cid];
      if (row && !allFeeds.some(function(f) { return f && String(f.id).trim() === cid; })) {
        allFeeds.push(row);
      }
    });

    var matchedSavedFeeds = [];
    var missingSavedIds = [];

    savedFeedsList.forEach(function(sId) {
      var cleanSid = String(sId).trim();
      var found = allFeeds.find(function(f) {
        return f && String(f.id).trim() === cleanSid;
      });
      if (!found) {
        missingSavedIds.push(cleanSid);
        return;
      }
      if (!window.okbmIsPublicFeedItem || window.okbmIsPublicFeedItem(found)) {
        matchedSavedFeeds.push(found);
      }
    });

    matchedSavedFeeds = window.okbmApplyUgcSafetyFilter(matchedSavedFeeds);

    // 로드된 피드는 페이지 단위 일부라서, 여기 없다고 저장 ID를 지우면 안 된다.
    // 없는 ID만 서버에 직접 조회해 목록에 채우고, 서버가 "없음"으로 확인한 ID만 저장 목록에서 뺀다.
    if (missingSavedIds.length > 0 && typeof window.okbmResolveMissingSavedFeeds === 'function') {
      window.okbmResolveMissingSavedFeeds(missingSavedIds);
    }

    window.__currentScopedSavedFeeds = matchedSavedFeeds.slice();

    var modalEl = document.createElement('div');
    modalEl.id = 'savedFeedsListModal';
    modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; max-height:none !important; width:100%; max-width:100%; background:#000000; z-index:2147483642 !important; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

    var listContentHtml = '';
    if (matchedSavedFeeds.length === 0) {
      listContentHtml = '<div style="flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; color:#94a3b8; font-size:0.80rem; padding:40px 14px; text-align:center;">' +
        '<div style="width:48px; height:48px; border-radius:50%; background:rgba(192,132,252,0.1); border:1px solid rgba(192,132,252,0.25); display:flex; align-items:center; justify-content:center; color:#c084fc;">' +
          '<svg viewBox="0 0 24 24" style="width:24px; height:24px;" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
        '</div>' +
        '<span style="font-size:0.88rem; font-weight:800; color:#ffffff;">저장된 관심피드가 없습니다</span>' +
        '<span style="font-size:0.68rem; color:#64748b; line-height:1.5;">피드 하단의 북마크 아이콘을 터치하여<br>소중한 기록을 저장해보세요.</span>' +
      '</div>';
    } else {
      var cardsHtml = matchedSavedFeeds.map(function(r) {
        var photos = (typeof getRecordPhotos === 'function') ? getRecordPhotos(r) : (r.photos || []);
        var thumbPhoto = (photos && photos.length > 0 && photos[0]) ? photos[0] : (r.readyShotPhoto || r.customTemplatePhoto || '');
        var safeId = escapeHtml(String(r.id || ''));
        var spotTitle = escapeHtml(r.spot || '방문 장소');
        var authorText = escapeHtml(r.author || r.nickname || '낭만백패커');
        var dateText = escapeHtml(r.date || '');
        var weightStr = escapeHtml(String(r.weightKg || '0.00'));

        return '<div style="background:rgba(255,255,255,0.035); border:1px solid rgba(255,255,255,0.1); border-radius:12px; padding:10px 12px; display:flex; justify-content:space-between; align-items:center; flex-shrink:0;">' +
          '<div data-feed-id="' + safeId + '" onclick="window.openSingleTripDualFeedModal(this.dataset.feedId, window.__currentScopedSavedFeeds, \'관심피드\');" style="display:flex; align-items:center; gap:10px; cursor:pointer; min-width:0; flex:1;">' +
            '<div style="width:48px; height:48px; border-radius:10px; overflow:hidden; background:#0f172a; flex-shrink:0; border:1px solid rgba(255,255,255,0.15);">' +
              '<img src="' + escapeHtml(okbmSafeImageUrl(thumbPhoto)) + '" style="width:100%; height:100%; object-fit:cover; display:block;" />' +
            '</div>' +
            '<div style="min-width:0; flex:1;">' +
              '<div style="font-size:0.86rem; font-weight:900; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + spotTitle + '</div>' +
              '<div style="font-size:0.64rem; color:#94a3b8; margin-top:2px;">' + authorText + ' · ' + dateText + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex; align-items:center; gap:8px; flex-shrink:0; margin-left:8px;">' +
            '<span style="font-size:0.82rem; font-weight:900; color:#34d399; font-family:\'Space Grotesk\', sans-serif;">' + weightStr + 'kg</span>' +
            '<button type="button" data-feed-id="' + safeId + '" onclick="window.toggleSaveFeed(this.dataset.feedId, event); window.openSavedFeedsModal();" style="background:rgba(244,63,94,0.12); border:1px solid rgba(244,63,94,0.3); color:#fda4af; font-size:0.64rem; font-weight:800; padding:4px 8px; border-radius:6px; cursor:pointer;" title="저장 해제">해제</button>' +
          '</div>' +
        '</div>';
      }).join('');

      listContentHtml = '<div style="flex:1 1 0% !important; min-height:0 !important; width:100%; max-width:440px; margin:0 auto; overflow-y:auto !important; -webkit-overflow-scrolling:touch !important; touch-action:pan-y !important; overscroll-behavior-y:contain; padding:14px 12px calc(80px + env(safe-area-inset-bottom, 8px)) 12px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box;">' +
        cardsHtml +
      '</div>';
    }

    modalEl.innerHTML = `
      <div style="flex-shrink:0 !important; background:rgba(7,9,14,0.98); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; padding:12px 16px; padding-top:calc(12px + env(safe-area-inset-top, 0px)); box-sizing:border-box; z-index:10;">
        <div style="display:flex; align-items:center; gap:8px;">
          <button type="button" onclick="window.goBackModal(event);" style="background:rgba(255,255,255,0.08); border:none; color:#cbd5e1; width:28px; height:28px; border-radius:50%; font-size:0.85rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0;">◀</button>
          <span style="font-size:0.92rem; font-weight:900; color:#ffffff;">관심피드 (${matchedSavedFeeds.length})</span>
        </div>
      </div>
      ${listContentHtml}
    `;

    document.body.appendChild(modalEl);
    if (typeof window.okbmLiftReportChildModal === 'function') window.okbmLiftReportChildModal(modalEl);
    else if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }
  };

  window.openSavedFeedsListModal = window.openSavedFeedsModal;

 // 👥 [단방향 관심루터/크루 팔로우 토글 엔진]
 window.toggleFollowUser = function(targetUserId, targetAuthor, e) {
   if (typeof window.okbmMetric === 'function') window.okbmMetric('feat_user_follow'); // 기능 사용 세기 (H8)
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
    if (!isLogged) {
      if (typeof showToast === 'function') showToast('관심루터 등록은 로그인 후 이용할 수 있습니다.', 'info', 2000, { html: HISTORY_TOAST_VEC.lock });
      if (typeof window.openLoginModal === 'function') {
        window.openLoginModal();
      } else if (typeof openLoginModal === 'function') {
        openLoginModal();
      }
      return;
    }

    var profile = safeGetJSON('user_profile', null);
    var myUserId = (profile && profile.id) ? String(profile.id).trim() : '';
    var sTargetId = String(targetUserId || '').trim();
    var sTargetAuthor = String(targetAuthor || '').trim();

    if (!sTargetId && !sTargetAuthor) return;
    if (myUserId && sTargetId && myUserId === sTargetId) {
      if (typeof showToast === 'function') showToast('본인 계정은 이웃으로 등록할 수 없습니다.', 'warn');
      return;
    }

    var followKey = sTargetId || sTargetAuthor;
    var followingList = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
      ? window.RomanticVault.read('okbm_following_users', [])
      : safeGetJSON('okbm_following_users', []);

    var isFollowing = followingList.includes(followKey);

    if (isFollowing) {
      followingList = followingList.filter(function(id) { return id !== followKey; });
    } else {
      followingList.push(followKey);
      if (typeof showToast === 'function') showToast('[' + sTargetAuthor + '] 님을 이웃으로 등록했습니다.', 'success', 1800);
    }

    if (window.RomanticVault && typeof window.RomanticVault.write === 'function') {
      window.RomanticVault.write('okbm_following_users', followingList, true);
    } else {
      localStorage.setItem('okbm_following_users', JSON.stringify(followingList));
      if (typeof syncUserDataToCloud === 'function') syncUserDataToCloud(false);
    }

    if (typeof window.okbmPaintFollowButtons === 'function') {
      window.okbmPaintFollowButtons(sTargetId, sTargetAuthor, !isFollowing);
    }
    var followedModal = document.getElementById('followedRoutersModal');
    if (followedModal && typeof window.openFollowedRoutersModal === 'function') {
      window.openFollowedRoutersModal();
    }
    var modalEl = document.getElementById('userFeedCollectionModal');
    if (modalEl && typeof window.openUserFeedCollectionModal === 'function') {
      window.openUserFeedCollectionModal(sTargetAuthor, sTargetId);
    }
  };

  // 등록자 정보창 기록 줄: 낭만리포트 '내 기록' 줄(.mr-tr)과 같은 모양. 박지 이름은 괄호 앞을 굵게, 괄호 안은 날짜와 한 줄에
  window.__buildUserCollectionFeedRowHtml = function(f, targetAuthor, targetUserId) {
    if (!f) return '';
    var raw = (window.okbmPublicPhotoUrls && window.okbmPublicPhotoUrls(f)[0]) || f.photo || (f.photos && f.photos[0]) || f.readyShotPhoto || f.customTemplatePhoto || '';
    var th = typeof window.okbmUserCollThumb === 'function' ? window.okbmUserCollThumb(raw) : raw;
    th = th ? okbmSafeImageUrl(th) : '';
    var spot = String(f.spot || '나의 힐링 스팟').replace(/^\[[^\]]*\]\s*/, '').trim();
    var pm = spot.match(/^(.*?)\s*\((.*)\)\s*$/);
    var name = pm ? pm[1] : spot, place = pm ? pm[2] : '';
    var dateLabel = typeof window.okbmUserCollDateLabel === 'function' ? window.okbmUserCollDateLabel(f.date) : String(f.date || '');
    var w = parseFloat(f.weightKg || f.weight_kg || 0);
    var meta = [place, dateLabel, w > 0 ? '배낭 ' + (Math.round(w * 10) / 10) + 'kg' : ''].filter(Boolean).join(' · ');
    var memo = String(f.memo || f.oneLineMemo || '');
    if (memo.charAt(0) === '[') { try { var mArr = JSON.parse(memo); if (Array.isArray(mArr)) memo = String(mArr[0] || ''); } catch (eMemo) {} }
    memo = memo.replace(/\s+/g, ' ').trim().slice(0, 80);
    return '<button type="button" class="mr-tr js-open-user-feed-row" data-feed-id="' + escapeHtml(String(f.id || '')) + '" data-author="' + escapeHtml(targetAuthor) + '" data-user-id="' + escapeHtml(targetUserId) + '">' +
      '<span class="mr-th"' + (th ? ' style="background-image:url(&quot;' + escapeHtml(th) + '&quot;)"' : '') + '></span>' +
      '<span class="mr-tt"><b>' + escapeHtml(name) + (f.ploggingPhoto && typeof window.okbmPlogIcon === 'function' ? window.okbmPlogIcon() : '') + '</b><small>' + escapeHtml(meta) + '</small>' + (memo ? '<small class="up-memo">' + escapeHtml(memo) + '</small>' : '') + '</span>' +
    '</button>';
  };

  window.__userCollectionPagingState = {
    targetAuthor: '',
    targetUserId: '',
    offset: 0,
    limit: 10,
    hasMore: true,
    isLoading: false
  };

  window.__handleUserCollectionScroll = async function(container) {
    if (!container) return;
    var state = window.__userCollectionPagingState;
    if (!state || state.isLoading || !state.hasMore) return;

    var distanceToBottom = container.scrollHeight - (container.scrollTop + container.clientHeight);
    if (distanceToBottom > 120) return;

    state.isLoading = true;
    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';

    if (!targetUrl || !targetKey || (!state.targetUserId && !state.targetAuthor)) {
      state.isLoading = false;
      state.hasMore = false;
      return;
    }

    try {
      var filterParam = state.targetUserId
        ? ('user_id=eq.' + encodeURIComponent(state.targetUserId))
        : ('author=eq.' + encodeURIComponent(state.targetAuthor));

      var profile = safeGetJSON('user_profile', null);
      var currentUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
      var isOwner = Boolean(currentUserId && state.targetUserId && currentUserId === state.targetUserId);

      if (state.year) filterParam += '&date=like.' + encodeURIComponent(state.year + '*'); // 등록자 정보창에서 고른 연도(user-profile.js)
      var query = targetUrl + '/rest/v1/feeds?' + filterParam + '&order=date.desc,created_at.desc&offset=' + state.offset + '&limit=' + state.limit;
      if (!isOwner) {
        query += '&is_published=eq.true';
      }

      var res = await fetch(query, {
        headers: {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        }
      });

      if (!res.ok) {
        state.isLoading = false;
        return;
      }

      var fetchedRows = await res.json();
      if (!Array.isArray(fetchedRows) || fetchedRows.length === 0) {
        state.hasMore = false;
        state.isLoading = false;
        return;
      }

      window.__scopedUserFilteredFeedsMap = window.__scopedUserFilteredFeedsMap || {};
      var currentArr = window.__scopedUserFilteredFeedsMap[state.targetAuthor] || [];
      var existingIdSet = new Set(currentArr.map(function(item) { return String(item.id).trim(); }));

      var newItems = [];
      fetchedRows.forEach(function(row, idx) {
        var rowId = String(row.id || '').trim();
        if (!existingIdSet.has(rowId)) {
          var norm = window.normalizeHistoryRecord(row, state.offset + idx);
          norm._isLocalOwner = isOwner;
          newItems.push(norm);
          existingIdSet.add(rowId);
        }
      });

      newItems = window.okbmApplyUgcSafetyFilter(newItems);

      state.offset += fetchedRows.length;
      if (fetchedRows.length < state.limit) {
        state.hasMore = false;
      }

      if (newItems.length > 0) {
        window.__scopedUserFilteredFeedsMap[state.targetAuthor] = currentArr.concat(newItems);
        var appendedHtml = newItems.map(function(item) {
          return window.__buildUserCollectionFeedRowHtml(item, state.targetAuthor, state.targetUserId);
        }).join('');
        (document.getElementById('userModalCardsContainer') || container).insertAdjacentHTML('beforeend', appendedHtml);
      }
    } catch (err) {
      console.warn('[romantic-history.js:__handleUserCollectionScroll]', err);
    } finally {
      state.isLoading = false;
    }
  };

  window.openRouterProfileMoreMenu = function(userId, nickname, feedId, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var sUserId = String(userId || '').trim();
    var sNick = String(nickname || '').trim();
    var sFeedId = String(feedId || '').trim();
    if (sUserId && window.isCurrentUserId && window.isCurrentUserId(sUserId)) return;

    var followKey = sUserId || sNick;
    var followingList = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
      ? window.RomanticVault.read('okbm_following_users', [])
      : safeGetJSON('okbm_following_users', []);
    var isFollowing = Boolean(followKey && Array.isArray(followingList) && followingList.indexOf(followKey) !== -1);

    var old = document.getElementById('ugcSafetyMenuSheet');
    if (old) old.remove();

    var sheet = document.createElement('div');
    sheet.id = 'ugcSafetyMenuSheet';
    sheet.style.cssText = 'position:fixed; inset:0; z-index:2147483645 !important; background:rgba(0,0,0,0.78); display:flex; justify-content:center; align-items:flex-end; backdrop-filter:blur(6px); -webkit-backdrop-filter:blur(6px);';
    sheet.onclick = function(ev) { if (ev.target === sheet) sheet.remove(); };

    var rowBtn = 'width:100%; height:46px; background:#111111; border:none; border-radius:10px; color:#e2e8f0; font-size:0.84rem; font-weight:800; cursor:pointer; display:flex; align-items:center; gap:10px; padding:0 14px;';

    var unfollowRow = '<button type="button" data-user-id="' + escapeHtml(sUserId) + '" data-author="' + escapeHtml(sNick) + '" onclick="document.getElementById(\'ugcSafetyMenuSheet\') && document.getElementById(\'ugcSafetyMenuSheet\').remove(); window.__unfollowRouterFromProfileMenu(this.dataset.userId, this.dataset.author, event);" style="' + rowBtn + (isFollowing ? '' : ' color:#94a3b8;') + '">' +
      '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="22" y1="11" x2="16" y2="11"/></svg>' +
      '<span>관심삭제</span>' +
    '</button>';

    var blockRow = sUserId
      ? '<button type="button" data-user-id="' + escapeHtml(sUserId) + '" data-author="' + escapeHtml(sNick) + '" onclick="document.getElementById(\'ugcSafetyMenuSheet\') && document.getElementById(\'ugcSafetyMenuSheet\').remove(); window.blockCommunityUser(this.dataset.userId, this.dataset.author);" style="' + rowBtn + '">' +
          '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="7" r="4"/><path d="M6 21v-2a4 4 0 0 1 4-4h.5"/><path d="M16 16l5 5"/><path d="M21 16l-5 5"/></svg>' +
          '<span>차단</span>' +
        '</button>'
      : '';

    var reportRow = '<button type="button" data-feed-id="' + escapeHtml(sFeedId) + '" data-user-id="' + escapeHtml(sUserId) + '" onclick="document.getElementById(\'ugcSafetyMenuSheet\') && document.getElementById(\'ugcSafetyMenuSheet\').remove(); window.__reportRouterFromProfileMenu(this.dataset.feedId, this.dataset.userId);" style="' + rowBtn + '">' +
      '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>' +
      '<span>신고</span>' +
    '</button>';

    sheet.innerHTML = '<div style="width:100%; max-width:440px; background:#000000; border:none; border-radius:18px 18px 0 0; padding:16px 16px calc(72px + env(safe-area-inset-bottom, 0px)) 16px; display:flex; flex-direction:column; gap:8px; box-sizing:border-box;" onclick="event.stopPropagation();">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(255,255,255,0.08); padding-bottom:8px;">' +
        '<span style="font-size:0.86rem; font-weight:900; color:#ffffff;">더보기</span>' +
        '<button type="button" onclick="document.getElementById(\'ugcSafetyMenuSheet\').remove();" style="background:none; border:none; color:#94a3b8; font-size:1.1rem; cursor:pointer;">✕</button>' +
      '</div>' +
      unfollowRow +
      blockRow +
      reportRow +
      '<button type="button" onclick="document.getElementById(\'ugcSafetyMenuSheet\').remove();" style="width:100%; height:42px; background:#111111; border:none; border-radius:10px; color:#94a3b8; font-size:0.78rem; font-weight:800; cursor:pointer; margin-top:2px;">취소</button>' +
    '</div>';

    document.body.appendChild(sheet);
  };

  window.__unfollowRouterFromProfileMenu = function(userId, nickname, e) {
    var sUserId = String(userId || '').trim();
    var sNick = String(nickname || '').trim();
    var followKey = sUserId || sNick;
    var followingList = (window.RomanticVault && typeof window.RomanticVault.read === 'function')
      ? window.RomanticVault.read('okbm_following_users', [])
      : safeGetJSON('okbm_following_users', []);
    var isFollowing = Boolean(followKey && Array.isArray(followingList) && followingList.indexOf(followKey) !== -1);
    if (!isFollowing) {
      if (typeof showToast === 'function') showToast('관심 등록된 루터가 아닙니다.', 'info', 1800);
      return;
    }
    if (typeof window.toggleFollowUser === 'function') {
      window.toggleFollowUser(sUserId, sNick, e);
    }
  };

  window.__reportRouterFromProfileMenu = function(feedId, userId) {
    var sFeedId = String(feedId || '').trim();
    if (!sFeedId) {
      var scopedMap = window.__scopedUserFilteredFeedsMap || {};
      var lists = Object.keys(scopedMap).map(function(k) { return scopedMap[k]; });
      for (var i = 0; i < lists.length; i++) {
        if (Array.isArray(lists[i]) && lists[i][0] && lists[i][0].id) {
          sFeedId = String(lists[i][0].id).trim();
          break;
        }
      }
    }
    if (!sFeedId && typeof showToast === 'function') {
      showToast('신고할 기록을 찾을 수 없습니다.', 'warn', 1800);
      return;
    }
    if (typeof window.openFeedReportModal === 'function') {
      window.openFeedReportModal(sFeedId, userId);
    }
  };

  // 서버 공개 프로필(소개·사진·SNS·활동 숨김)이 오면 등록자 정보창 머리를 다시 그린다(user-profile.js)
  window.okbmApplyRouterPublicProfile = function(uRow) {
    if (!uRow || !uRow.id) return;
    var modal = document.getElementById('userFeedCollectionModal');
    if (!modal || String(modal.dataset.userId || '') !== String(uRow.id)) return;
    var gears = (uRow.my_gears && typeof uRow.my_gears === 'object') ? uRow.my_gears : {};
    var sns = (gears.sns && typeof gears.sns === 'object') ? gears.sns : {};
    var on = function(v) { return v === true || v === '1' || v === 1; };
    var hideYear = on(uRow.hide_year_activity) || (uRow.hide_year_activity == null && on(gears.hide_year_activity));
    var hideTotal = on(uRow.hide_total_activity) || (uRow.hide_total_activity == null && on(gears.hide_total_activity));
    var photo = String(uRow.hero_cover_url || uRow.photo_url || '').trim();
    if (uRow.nickname) modal.dataset.author = String(uRow.nickname).trim();
    modal.dataset.bio = String(uRow.bio || '').trim();
    if (photo) modal.dataset.photo = photo;
    modal.dataset.insta = String(uRow.instagram || sns.instagram || modal.dataset.insta || '').trim();
    modal.dataset.yt = String(uRow.youtube || sns.youtube || modal.dataset.yt || '').trim();
    modal.dataset.blog = String(uRow.blog || sns.blog || modal.dataset.blog || '').trim();
    modal.dataset.hideYear = hideYear ? '1' : '0';
    modal.dataset.hideTotal = hideTotal ? '1' : '0';
    if (typeof window.okbmUserCollPaintHeader === 'function') window.okbmUserCollPaintHeader();
    if (photo && photo.indexOf('http') === 0 && typeof window.okbmPaintUserAvatarNodes === 'function') {
      window.okbmPaintUserAvatarNodes(String(uRow.id), photo);
    }
  };

  window.openUserFeedCollectionModal = function(authorName, userId, initialTab, isRestored) {
    if (!authorName && !userId) return;
    if (typeof isUserLoggedIn === 'function' && !isUserLoggedIn()) {
      if (typeof showToast === 'function') showToast('프로필은 로그인 후 볼 수 있습니다.', 'info', 1800);
      if (typeof window.openLoginModal === 'function') window.openLoginModal();
      return;
    }

    var followedModal = document.getElementById('followedRoutersModal');
    if (!isRestored && followedModal) {
      window.recordModalHistoryStep('followedRoutersModal', function() {
        if (typeof window.openFollowedRoutersModal === 'function') window.openFollowedRoutersModal(true);
      });
      followedModal.remove();
    }

    var blockedModal = document.getElementById('blockedUsersManageModal');
    if (!isRestored && blockedModal) {
      window.recordModalHistoryStep('blockedUsersManageModal', function() {
        window.__okbmInspectBlockedUserId = '';
        var settingsEl = document.getElementById('userAccountSettingsModal');
        if (settingsEl) settingsEl.style.display = 'flex';
        if (typeof window.openBlockedUsersModal === 'function') window.openBlockedUsersModal();
      });
      blockedModal.remove();
      var settingsHide = document.getElementById('userAccountSettingsModal');
      if (settingsHide) settingsHide.style.display = 'none';
    }

    var old = document.getElementById('userFeedCollectionModal');
    var oldKey = old ? String(old.dataset.userId || old.dataset.author || '').trim() : '';
    if (old) old.remove();

    var targetAuthor = String(authorName || '').trim();
    var targetUserId = String(userId || '').trim();
    // 제보자 이름이 오라네인데 장소 user_id가 비어 있으면 계정 정보창이 안 붙는다.
    if (!targetUserId && targetAuthor === '오라네') {
      targetUserId = 'kakao_5060259862';
    }

    var profile = safeGetJSON('user_profile', null);
    var myUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    if (!myUserId) {
      try { myUserId = (typeof window.okbmGetCurrentUserId === 'function') ? String(window.okbmGetCurrentUserId() || '').trim() : ''; } catch (eSelf) { myUserId = ''; }
    }
    // 기록을 보고 뒤로 왔거나 관심을 눌러 같은 사람 창을 다시 그리면 보던 탭·연도·스크롤을 이어 간다(user-profile.js)
    var keepView = Boolean(isRestored) || Boolean(oldKey && oldKey === (targetUserId || targetAuthor));
    var followKey = targetUserId || targetAuthor;
    var followingList = safeGetJSON('okbm_following_users', []);
    var isFollowing = followingList.includes(followKey);
    var isSelf = Boolean(myUserId && targetUserId && myUserId === targetUserId);
    if (targetUserId && myUserId && targetUserId !== myUserId) isSelf = false;

    var localPool = [];
    if (Array.isArray(window.__allLoadedFeeds) && window.__allLoadedFeeds.length > 0) {
      localPool = localPool.concat(window.__allLoadedFeeds);
    }
    if (Array.isArray(window.interactiveHistory)) {
      localPool = localPool.concat(window.interactiveHistory);
    }

    var matchedFeeds = localPool.filter(function(f) {
      if (!f) return false;
      var fUserId = String(f.userId || f.user_id || '').trim();
      var fAuthor = String(f.author || f.nick || f.nickname || '').trim();
      if (targetUserId) return Boolean(fUserId && targetUserId === fUserId);
      if (targetAuthor && fAuthor && targetAuthor === fAuthor) return true;
      return false;
    }).map(function(item, idx) {
      var norm = window.normalizeHistoryRecord(item, idx);
      norm._isLocalOwner = isSelf;
      return norm;
    });

    matchedFeeds = window.okbmApplyUgcSafetyFilter(matchedFeeds);

    var dedupMap = new Map();
    matchedFeeds.forEach(function(item) {
      var sId = String(item.id).trim();
      if (sId && !dedupMap.has(sId)) dedupMap.set(sId, item);
    });
    var initialRenderList = Array.from(dedupMap.values()).sort(function(a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
    var previewList = initialRenderList.slice(0, 10);

    window.__scopedUserFilteredFeedsMap = window.__scopedUserFilteredFeedsMap || {};
    window.__scopedUserFilteredFeedsMap[targetAuthor] = previewList.slice();

    window.__userCollectionPagingState = {
      targetAuthor: targetAuthor,
      targetUserId: targetUserId,
      offset: previewList.length,
      limit: 10,
      hasMore: true,
      isLoading: Boolean((window.SUPABASE_URL || '') && (window.SUPABASE_ANON_KEY || '') && (targetUserId || targetAuthor))
    };

    var otherInsta = '';
    var otherYt = '';
    var otherBlog = '';
    if (isSelf) {
      otherInsta = localStorage.getItem('okbm_user_instagram') || '';
      otherYt = localStorage.getItem('okbm_user_youtube') || '';
      otherBlog = localStorage.getItem('okbm_user_blog') || '';
    } else {
      initialRenderList.forEach(function(f) {
        if (!otherInsta && (f.instagram || f.insta || f.instaId)) otherInsta = f.instagram || f.insta || f.instaId;
        if (!otherYt && (f.youtube || f.youtubeUrl)) otherYt = f.youtube || f.youtubeUrl;
        if (!otherBlog && (f.blog || f.blogUrl)) otherBlog = f.blog || f.blogUrl;
      });
    }

    var firstFeedId = (initialRenderList[0] && initialRenderList[0].id) ? String(initialRenderList[0].id).trim() : '';
    var canNote = !isSelf && Boolean(targetUserId) && !(typeof window.isUserBlocked === 'function' && window.isUserBlocked(targetUserId));

    var cardsHtml = '';
    if (previewList.length === 0) {
      cardsHtml = '<div class="mr-empty">불러오는 중이에요</div>';
    } else {
      cardsHtml = previewList.map(function(f) {
        return window.__buildUserCollectionFeedRowHtml(f, targetAuthor, targetUserId);
      }).join('');
    }

    var myCoverUrl = localStorage.getItem('okbm_hero_cover_url') || ((profile && (profile.heroCoverUrl || profile.photoUrl)) ? (profile.heroCoverUrl || profile.photoUrl) : '');
    var initialPhotoUrl = '';
    if (targetUserId && typeof window.resolveUserMasterPhoto === 'function') {
      initialPhotoUrl = String(window.resolveUserMasterPhoto(targetUserId, targetAuthor, '') || '').trim();
    }
    if (!initialPhotoUrl && initialRenderList.length > 0) {
      for (var pSearchIdx = 0; pSearchIdx < initialRenderList.length; pSearchIdx++) {
        var pItem = initialRenderList[pSearchIdx];
        if (pItem && pItem.authorPhoto && String(pItem.authorPhoto).startsWith('http')) {
          var candidatePhoto = String(pItem.authorPhoto).trim();
          if (!isSelf && myCoverUrl && candidatePhoto === myCoverUrl) continue;
          initialPhotoUrl = candidatePhoto;
          break;
        }
      }
    }
    if (!isSelf && myCoverUrl && initialPhotoUrl === myCoverUrl) {
      initialPhotoUrl = '';
    }

    var modalEl = document.createElement('div');
    modalEl.id = 'userFeedCollectionModal';
    modalEl.dataset.author = targetAuthor;
    modalEl.dataset.userId = targetUserId;
    modalEl.dataset.following = isFollowing ? '1' : '0';
    modalEl.dataset.canMessage = canNote ? '1' : '0';
    modalEl.dataset.feedId = firstFeedId;
    modalEl.dataset.isSelf = isSelf ? '1' : '0';
    modalEl.dataset.bio = isSelf ? String((profile && profile.bio) || localStorage.getItem('okbm_user_bio') || '') : '';
    modalEl.dataset.photo = initialPhotoUrl;
    modalEl.dataset.insta = String(otherInsta || '');
    modalEl.dataset.yt = String(otherYt || '');
    modalEl.dataset.blog = String(otherBlog || '');
    var inspectBlocked = Boolean(window.__okbmInspectBlockedUserId && String(window.__okbmInspectBlockedUserId).trim() === targetUserId);
    if (inspectBlocked) modalEl.dataset.fromBlocked = '1';
    var collectionZ = inspectBlocked ? '2147483645' : '2147483642';
    modalEl.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; max-height:none !important; width:100%; max-width:100%; background:#000000; z-index:' + collectionZ + ' !important; display:flex; flex-direction:column; box-sizing:border-box; overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

    // 머리·탭·컬렉션와 누름은 user-profile.js(data-up-act). 머리는 okbmUserCollMounted가 채운다
    modalEl.innerHTML =
      '<div class="up-top"><div>' +
        '<button type="button" class="up-logo" data-up-act="home"><img src="logo.png" alt="" />낭만루트</button>' +
        (isSelf ? '' : '<button type="button" class="mr-ib" data-up-act="more" aria-label="더보기"><svg viewBox="0 0 24 24" style="fill:currentColor;stroke:none;"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></button>') +
      '</div></div>' +
      '<div id="userCollScroll" class="up-scroll"><div class="up-in">' +
        '<div id="userCollectionHeaderWrapper"></div>' +
        '<div class="mr-tabs">' +
          '<button type="button" class="mr-tab on" data-up-tab="rec">기록</button>' +
          '<button type="button" class="mr-tab" data-up-tab="foot">컬렉션</button>' +
          '<button type="button" class="mr-tab" data-up-tab="rev">후기</button>' +
        '</div>' +
        '<div class="up-pane on" data-up-pane="rec">' +
          '<div class="mr-chips up-years" id="upYearChips"></div>' +
          '<div id="userModalCardsContainer">' + cardsHtml + '</div>' +
        '</div>' +
        '<div class="up-pane" data-up-pane="foot"><div id="upFoot"></div></div>' +
        '<div class="up-pane" data-up-pane="rev"><div id="upRev" style="padding:10px 12px 8px"></div></div>' +
      '</div></div>';

    document.body.appendChild(modalEl);
    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }
    if (typeof window.okbmUserCollMounted === 'function') window.okbmUserCollMounted(modalEl, keepView);

    var targetUrl = window.SUPABASE_URL || '';
    var targetKey = window.SUPABASE_ANON_KEY || '';

    if (!targetUserId && initialRenderList.length > 0) {
      for (var fIdx = 0; fIdx < initialRenderList.length; fIdx++) {
        var cand = initialRenderList[fIdx];
        if (cand && (cand.userId || cand.user_id)) {
          targetUserId = String(cand.userId || cand.user_id).trim();
          break;
        }
      }
    }

    if (targetUrl && targetKey && targetUserId) {
      var headerProfileReq = (typeof window.okbmFetchPublicProfile === 'function')
        ? window.okbmFetchPublicProfile(targetUserId)
        : fetch(targetUrl + '/rest/v1/rpc/get_public_profile', {
            method: 'POST',
            headers: {
              'apikey': targetKey,
              'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ p_id: targetUserId })
          }).then(function(r) { return r.ok ? r.json() : null; });
      Promise.resolve(headerProfileReq)
      .then(function(uRow) {
        if (uRow && uRow.id) {
          if (uRow.id && targetUserId && String(uRow.id) !== String(targetUserId)) return;
          if (typeof window.okbmApplyRouterPublicProfile === 'function') {
            window.okbmApplyRouterPublicProfile(uRow);
          }
        }
      }).catch(function() {});
    }

    if (targetUrl && targetKey && (targetUserId || targetAuthor)) {
      var filterParam = targetUserId
        ? ('user_id=eq.' + encodeURIComponent(targetUserId))
        : ('author=eq.' + encodeURIComponent(targetAuthor));

      // 기록 수·올해 수·다녀온 박지 수는 user-profile.js가 가벼운 기록 목록 한 번으로 센다(예전 HEAD 두 번)
      var fetchQuery = targetUrl + '/rest/v1/feeds?' + filterParam + '&order=date.desc,created_at.desc&offset=0&limit=10';
      if (!isSelf) {
        fetchQuery += '&is_published=eq.true';
      }

      fetch(fetchQuery, {
        headers: {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        }
      }).then(function(r) { return r.ok ? r.json() : []; }).then(function(serverRows) {
        // 연도를 골랐거나 보던 자리를 되살리는 중이면 user-profile.js가 목록을 따로 받는다
        if (window.__userCollectionPagingState && window.__userCollectionPagingState.skipInitial) return;
        if (Array.isArray(serverRows) && serverRows.length === 0) {
          var emptyBox = document.getElementById('userModalCardsContainer');
          if (emptyBox) emptyBox.innerHTML = '<div class="mr-empty">아직 올린 기록이 없어요</div>';
          if (window.__userCollectionPagingState) window.__userCollectionPagingState.hasMore = false;
        }
        if (Array.isArray(serverRows) && serverRows.length > 0) {
          var serverNormalized = serverRows.map(function(row, sIdx) {
            var norm = window.normalizeHistoryRecord(row, sIdx);
            norm._isLocalOwner = isSelf;
            return norm;
          });

          window.__scopedUserFilteredFeedsMap[targetAuthor] = serverNormalized;
          window.__userCollectionPagingState.offset = serverRows.length;
          window.__userCollectionPagingState.hasMore = (serverRows.length >= 10);

          var container = document.getElementById('userModalCardsContainer');
          if (container) {
            container.innerHTML = serverNormalized.map(function(f) {
              return window.__buildUserCollectionFeedRowHtml(f, targetAuthor, targetUserId);
            }).join('');
          }
          if (typeof window.__okbmUserCollPutTop === 'function') { window.__okbmUserCollPutTop(); window.__okbmUserCollPutTop = null; }
        }
        if (window.__userCollectionPagingState) window.__userCollectionPagingState.isLoading = false;
      }).catch(function() {
        if (window.__userCollectionPagingState) window.__userCollectionPagingState.isLoading = false;
      });
    }
  };

  
// 📖 [백패킹/캠핑 피드 상세 듀얼 뷰 - 현재 스크롤 피드 실시간 추적 & 수정 100% 바인딩]
  // 후기 카드의 작성자 아이디를 누르면: 지금 보던 후기 창은 뒤로가기로 돌아올 수 있게 남기고 그 회원 피드 모아보기를 연다
  window.okbmOpenFeedAuthor = function(btn) {
    if (!btn || typeof window.openUserFeedCollectionModal !== 'function') return;
    var author = btn.dataset.author || '';
    var userId = btn.dataset.userId || '';
    if (typeof isUserLoggedIn === 'function' && !isUserLoggedIn()) {
      window.openUserFeedCollectionModal(author, userId); // 로그인 안내를 띄운다
      return;
    }
    var feedModal = document.getElementById('singleTripFeedModal');
    var state = window.__dualFeedWindow;
    if (feedModal && state && Array.isArray(state.logs)) {
      var curId = window.__currentActiveDualFeedId;
      var logs = state.logs.slice();
      var ctx = state.singleOnly ? '최근 다녀온 후기' : undefined;
      window.recordModalHistoryStep('singleTripFeedModal', function() {
        window.openSingleTripDualFeedModal(curId, logs, ctx);
      });
      feedModal.remove();
    }
    window.openUserFeedCollectionModal(author, userId);
  };

  window.openSingleTripDualFeedModal = function(recordId, scopedFeedList, contextTitle) {
    var pastTripsEl = document.getElementById('pastTripsListModal');
    var userCollEl = document.getElementById('userFeedCollectionModal');
    var savedFeedsEl = document.getElementById('savedFeedsListModal') || document.getElementById('savedFeedsEmptyModal');

    if (pastTripsEl) {
      window.recordModalHistoryStep('pastTripsListModal', function() {
        if (typeof window.openPastTripsListModal === 'function') window.openPastTripsListModal(true);
      });
      pastTripsEl.remove();
    } else if (userCollEl) {
      var savedAuthor = contextTitle || userCollEl.dataset.author || '';
      var savedUserId = userCollEl.dataset.userId || '';
      window.recordModalHistoryStep('userFeedCollectionModal', function() {
        if (typeof window.openUserFeedCollectionModal === 'function') window.openUserFeedCollectionModal(savedAuthor, savedUserId, 'route', true);
      });
      userCollEl.remove();
    } else if (savedFeedsEl || contextTitle === '관심피드') {
      window.recordModalHistoryStep('savedFeedsListModal', function() {
        if (typeof window.openSavedFeedsModal === 'function') window.openSavedFeedsModal(true);
      });
      if (savedFeedsEl) savedFeedsEl.remove();
    }

    var sId = String(recordId || '').trim();
    var logs = [];
    if (Array.isArray(scopedFeedList) && scopedFeedList.length > 0) {
      logs = scopedFeedList.slice();
    }

    var targetRec = logs.find(function(r) { return r && String(r.id).trim() === sId; });
    if (!targetRec && typeof window.okbmFindFeedRecord === 'function') {
      targetRec = window.okbmFindFeedRecord(sId);
    }
    if (!targetRec) {
      var allPool = (window.__allLoadedFeeds || []).concat(window.interactiveHistory || []).concat(window.safeGetStorage('okbm_packing_history', []) || []).concat((typeof safeGetJSON === 'function' ? safeGetJSON('okbm_cached_community_feeds', []) : []) || []);
      targetRec = allPool.find(function(r) { return r && String(r.id).trim() === sId; });
    }

    var adminInspect = contextTitle === '__admin';

    if (!targetRec && typeof window.okbmOpenDirectFeed === 'function') {
      window.okbmOpenDirectFeed(sId, adminInspect);
      return;
    }

    if (logs.length === 0 && targetRec) {
      var pool = (window.__allLoadedFeeds && window.__allLoadedFeeds.length > 0) ? window.__allLoadedFeeds : ((window.interactiveHistory && window.interactiveHistory.length > 0) ? window.interactiveHistory : (window.safeGetStorage('okbm_packing_history', []) || []));
      logs = pool.slice();
    }

    if (!adminInspect) {
      logs = window.okbmApplyUgcSafetyFilter(logs);
    }

    if (targetRec && !logs.some(function(r) { return String(r.id).trim() === sId; })) {
      if (adminInspect || !(typeof window.isFeedHiddenByUgc === 'function' && window.isFeedHiddenByUgc(targetRec))) {
        logs.unshift(targetRec);
      }
    }

    if (!adminInspect && targetRec && typeof window.isFeedHiddenByUgc === 'function' && window.isFeedHiddenByUgc(targetRec)) {
      if (typeof showToast === 'function') showToast('숨김 처리된 피드입니다.', 'info', 1800);
      return;
    }

    // 홈 "최근 다녀온 후기"는 누른 글만. 목록이 넘어와도 앞뒤 글을 붙이지 않는다.
    var singleOnly = contextTitle === '최근 다녀온 후기';
    if (singleOnly) {
      logs = logs.filter(function(r) { return r && String(r.id).trim() === sId; });
      if (!logs.length && targetRec) logs = [targetRec];
    }

    if (logs.length === 0) {
      if (typeof showToast === 'function') showToast('선택한 기록을 찾을 수 없습니다.', 'warn');
      return;
    }

    var startIdx = logs.findIndex(function(r) { return String(r.id).trim() === String(recordId).trim(); });
    if (startIdx === -1) startIdx = 0;

    window.__currentActiveDualFeedId = String(logs[startIdx].id);

    var old = document.getElementById('singleTripFeedModal');
    if (old) old.remove();

    var dualFrom = singleOnly ? startIdx : Math.max(0, startIdx - 1);
    var dualTo = singleOnly ? startIdx : Math.min(logs.length - 1, startIdx + 1);
    window.__dualFeedWindow = { from: dualFrom, to: dualTo, logs: logs, growing: false, singleOnly: singleOnly };
    var allCardsHtml = '';
    for (var dualI = dualFrom; dualI <= dualTo; dualI++) {
      allCardsHtml += window.buildSingleFeedCardHtml(logs[dualI]);
    }

    var feedModal = document.createElement('div');
    feedModal.id = 'singleTripFeedModal';
    var feedZ = adminInspect ? '2147483646' : '2147483643';
    var chromeZ = adminInspect ? '2147483647' : '2147483644';
    // 위쪽은 상태 표시줄만큼만 비운다(--okbm-status-top: 앱은 상태 표시줄, 웹은 안전 영역). 예전엔 최소 47px을 비워 사진이 처져 보였다
    feedModal.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; max-height:none !important; width:100%; max-width:100%; background:#000000; z-index:' + feedZ + ' !important; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; padding-top:var(--okbm-status-top, env(safe-area-inset-top, 0px)); overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

    feedModal.innerHTML = `
      <div id="dualFeedScrollContainer" onscroll="window.__onDualFeedContainerScroll(this);" style="flex:1 1 0% !important; min-height:0 !important; width:100%; max-width:440px; margin:0 auto; overflow-y:auto !important; -webkit-overflow-scrolling:touch !important; touch-action:pan-y !important; overscroll-behavior-y:contain; contain:content; padding:0 0 16px 0; display:flex; flex-direction:column; box-sizing:border-box;">
        <div id="dualFeedCardsWrapper">
          ${allCardsHtml}
        </div>
      </div>
    `;
    document.body.appendChild(feedModal);
    if (typeof window.applySmartPhotoFit === 'function') {
      feedModal.querySelectorAll('.reel-photo-target').forEach(function(img) {
        window.applySmartPhotoFit(img);
      });
    }
    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }
    if (typeof window.okbmBindOverlayViewportFit === 'function') {
      window.okbmBindOverlayViewportFit(feedModal, { reserveDock: true });
    }

    window.__syncDualFeedUgcChrome = function(curRecord) {
      var moreBtn = document.getElementById('btnFloatFeedMore');
      var safetyWrap = document.getElementById('btnFloatUgcSafety');
      if (moreBtn) moreBtn.style.display = 'flex';
      if (safetyWrap) {
        safetyWrap.innerHTML = '';
        safetyWrap.style.display = 'none';
      }
    };

   window.__growDualFeedWindow = function(container) {
      var state = window.__dualFeedWindow;
      if (!state || state.singleOnly || state.growing || !container) return;
      var wrapper = document.getElementById('dualFeedCardsWrapper');
      if (!wrapper) return;
      var fitNew = function(node) {
        if (!node || typeof window.applySmartPhotoFit !== 'function') return;
        node.querySelectorAll('.reel-photo-target').forEach(function(img) {
          window.applySmartPhotoFit(img);
        });
      };
      var remainBottom = container.scrollHeight - (container.scrollTop + container.clientHeight);
      if ((remainBottom < 480 || container.scrollHeight <= container.clientHeight + 80) && state.to < state.logs.length - 1) {
        state.growing = true;
        state.to += 1;
        wrapper.insertAdjacentHTML('beforeend', window.buildSingleFeedCardHtml(state.logs[state.to]));
        fitNew(wrapper.lastElementChild);
        state.growing = false;
        return;
      }
      if (container.scrollTop < 240 && state.from > 0) {
        state.growing = true;
        state.from -= 1;
        var beforeH = container.scrollHeight;
        wrapper.insertAdjacentHTML('afterbegin', window.buildSingleFeedCardHtml(state.logs[state.from]));
        var delta = container.scrollHeight - beforeH;
        if (delta > 0) container.scrollTop += delta;
        fitNew(wrapper.firstElementChild);
        state.growing = false;
      }
    };

   window.__onDualFeedContainerScroll = function(container) {
      if (!container) return;
      window.__growDualFeedWindow(container);
      var cards = container.querySelectorAll('.single-feed-block');
      var containerCenter = container.scrollTop + (container.clientHeight / 2);
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        if (containerCenter >= c.offsetTop && containerCenter <= (c.offsetTop + c.offsetHeight)) {
          var fId = c.dataset.recordId;
          if (fId) {
            window.__currentActiveDualFeedId = String(fId);
            var curRecord = (logs || []).find(function(r) { return r && String(r.id).trim() === String(fId).trim(); });
            if (!curRecord && typeof window.okbmFindFeedRecord === 'function') {
              curRecord = window.okbmFindFeedRecord(fId);
            }
            if (!curRecord) {
              curRecord = (window.interactiveHistory || []).find(function(r) { return r && String(r.id).trim() === String(fId).trim(); });
            }
            window.__syncDualFeedUgcChrome(curRecord);
          }
          break;
        }
      }
    };

    window.__syncDualFeedUgcChrome(logs[startIdx]);

    window.__findCurrentDualFeedRecord = function() {
      var curId = window.__currentActiveDualFeedId;
      var targetLog = (logs || []).find(function(r) { return r && String(r.id).trim() === String(curId).trim(); });
      if (!targetLog && typeof window.okbmFindFeedRecord === 'function') {
        targetLog = window.okbmFindFeedRecord(curId);
      }
      if (!targetLog) {
        targetLog = (window.interactiveHistory || []).find(function(r) { return r && String(r.id).trim() === String(curId).trim(); });
      }
      return targetLog || null;
    };

    window.__triggerCurrentFeedMoreMenu = function(e) {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      var targetLog = window.__findCurrentDualFeedRecord();
      if (!targetLog) {
        if (typeof showToast === 'function') showToast('대상을 찾을 수 없습니다.', 'warn');
        return;
      }
      var isOwn = Boolean(window.isRecordOwner && window.isRecordOwner(targetLog));
      if (isOwn && typeof window.openTripActionMenu === 'function') {
        window.openTripActionMenu(targetLog.id, e);
        return;
      }
      if (typeof window.openUgcSafetyMenu === 'function') {
        window.openUgcSafetyMenu(targetLog.id, targetLog.userId || targetLog.user_id, targetLog.author || targetLog.nick || targetLog.nickname, e);
      }
    };


    setTimeout(function() {
      var targetCard = feedModal.querySelector('[data-record-id="' + recordId + '"]');
      if (targetCard) {
        targetCard.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      var scroller = document.getElementById('dualFeedScrollContainer');
      if (scroller && typeof window.__growDualFeedWindow === 'function') window.__growDualFeedWindow(scroller);
    }, 40);

  };

/// [대형 사진 스와이프 뷰어 & 모바일 createObjectURL 초고속 1200px 다중 압축 엔진 - 상태 머신 락 적용]
  window.__isPhotoCompressing = false;

  window.__handleRichMultiPhotoUpload = async function(event) {
    var inputEl = event.target;
    var files = inputEl.files;
    if (!files || files.length === 0) return;

    window.__tempUploadedPhotos = window.__tempUploadedPhotos || [];
    window.__tempPhotoMemos = window.__tempPhotoMemos || [];

    var photoLimit = 10;
    var currentCount = window.__tempUploadedPhotos.length;
    var maxSlots = photoLimit - currentCount;

    if (maxSlots <= 0) {
      if (typeof showToast === 'function') showToast('낭만루트는 최대 10장까지 등록 가능합니다.', 'warn');
      inputEl.value = '';
      return;
    }

    var filesToProcess = Array.from(files).slice(0, maxSlots);
    var rejectedCount = 0;
    filesToProcess = filesToProcess.filter(function(file) {
      if (typeof window.okbmIsSupportedPhotoFile === 'function' && !window.okbmIsSupportedPhotoFile(file)) {
        rejectedCount++;
        return false;
      }
      return true;
    });
    if (rejectedCount && typeof showToast === 'function') {
      showToast('지원하는 파일형식이 아닙니다.', 'warn', 2200);
    }
    if (!filesToProcess.length) {
      inputEl.value = '';
      return;
    }

    // 🔒 [비동기 락 활성화]: 압축 중에는 저장 버튼 비활성화 (타이밍 역전 100% 차단)
    window.__isPhotoCompressing = true;
    var submitBtn = document.getElementById('btnSubmitRichTrip');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.5';
      submitBtn.innerText = '사진 준비 중...';
    }

    var stageContainer = document.getElementById('richLargePhotoStageContainer');
    var loaderEl = null;

    if (stageContainer) {
      loaderEl = document.createElement('div');
      loaderEl.id = 'richPhotoProcessingLoader';
      loaderEl.style.cssText = 'position:absolute; inset:0; z-index:99; background:#0c1017; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; border-radius:14px; pointer-events:all;';
      loaderEl.innerHTML = `
        <svg viewBox="0 0 24 24" style="width:34px; height:34px; animation:spin 1s linear infinite;" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round">
          <circle cx="12" cy="12" r="10" stroke="rgba(56,189,248,0.2)" stroke-width="2.2"/>
          <path d="M12 2a10 10 0 0 1 10 10" />
        </svg>
        <div id="richPhotoLoadingStatusText" style="font-size:0.80rem; font-weight:800; color:#e2e8f0; font-family:'Pretendard Variable', -apple-system, sans-serif; letter-spacing:-0.01em;">
          사진 0/${filesToProcess.length}장 최적화 중...
        </div>
      `;
      var currentStageBox = stageContainer.firstElementChild;
      if (currentStageBox) {
        currentStageBox.style.position = 'relative';
        currentStageBox.appendChild(loaderEl);
      } else {
        stageContainer.style.position = 'relative';
        stageContainer.appendChild(loaderEl);
      }
    }

    var compressAndUploadSingleFile = async function(file, idx) {
      try {
        var blob = null;
        if (typeof window.processSinglePhotoSmart === 'function') {
          blob = await window.processSinglePhotoSmart(file, { maxDim: 1200, quality: 0.82 });
        }
        if (!blob) return '';

        var httpsUrl = '';
        if (typeof window.uploadCompressedPhotoToR2 === 'function') {
          httpsUrl = await window.uploadCompressedPhotoToR2(blob, 'rich');
        }
        if (httpsUrl && httpsUrl.indexOf('https://') === 0) return httpsUrl;
      } catch (upErr) {
        console.warn('[romantic-history.js:compressAndUploadSingleFile]', upErr);
      }
      return '';
    };

    try {
      // 동시에 3장까지만 압축·업로드한다(메모리·네트워크 폭주 방지).
      // 결과는 고른 순서대로 넣는다: i번째가 끝나도 앞 번호가 아직이면 기다렸다가 앞에서부터 차례로 붙인다.
      var UPLOAD_CONCURRENCY = 3;
      var doneCount = 0;
      var firstPainted = false;
      var results = new Array(filesToProcess.length);
      var nextToCommit = 0;
      var nextToStart = 0;
      var renderQueued = false;
      var queueStageRender = function() {
        if (renderQueued) return;
        renderQueued = true;
        var raf = window.requestAnimationFrame || function(cb) { return setTimeout(cb, 16); };
        raf(function() {
          renderQueued = false;
          if (typeof window.__renderRichPhotoStage === 'function') window.__renderRichPhotoStage();
        });
      };
      var commitReady = function() {
        var added = false;
        while (nextToCommit < results.length && results[nextToCommit] !== undefined) {
          var url = results[nextToCommit];
          nextToCommit++;
          if (url && url.indexOf('https://') === 0) {
            window.__tempUploadedPhotos.push(url);
            window.__tempPhotoMemos.push('');
            added = true;
          }
        }
        if (!added) return;
        window.__currentSwipePhotoIndex = Math.max(0, window.__tempUploadedPhotos.length - 1);
        if (!firstPainted) {
          firstPainted = true;
          if (loaderEl && loaderEl.parentNode) loaderEl.remove();
          loaderEl = null;
        }
        queueStageRender();
      };
      var runWorker = async function() {
        while (nextToStart < filesToProcess.length) {
          var i = nextToStart++;
          var httpsUrl = await compressAndUploadSingleFile(filesToProcess[i], i);
          results[i] = httpsUrl || '';
          doneCount++;
          commitReady();
          var statusText = document.getElementById('richPhotoLoadingStatusText');
          if (statusText) {
            statusText.innerText = '사진 ' + doneCount + '/' + filesToProcess.length + '장 처리됨';
          }
          if (submitBtn && window.__isPhotoCompressing) {
            submitBtn.innerText = '사진 ' + doneCount + '/' + filesToProcess.length + '...';
          }
        }
      };
      var workers = [];
      for (var w = 0; w < Math.min(UPLOAD_CONCURRENCY, filesToProcess.length); w++) {
        workers.push(runWorker());
      }
      await Promise.all(workers);
    } finally {
      window.__isPhotoCompressing = false;
      if (loaderEl && loaderEl.parentNode) {
        loaderEl.remove();
      }
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = '1';
        submitBtn.innerHTML = '<svg viewBox="0 0 24 24" style="width:13px; height:13px; flex-shrink:0;" fill="none" stroke="#ffffff" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>저장</span>';
      }
      inputEl.value = '';
    }

    window.__currentSwipePhotoIndex = Math.max(0, window.__tempUploadedPhotos.length - 1);
    window.__renderRichPhotoStage();
  };

  window.__removeRichSinglePhoto = function(index) {
    if (window.__tempUploadedPhotos && window.__tempUploadedPhotos[index] !== undefined) {
      window.__tempUploadedPhotos.splice(index, 1);
      if (window.__tempPhotoMemos) window.__tempPhotoMemos.splice(index, 1);
      if (window.__currentSwipePhotoIndex >= window.__tempUploadedPhotos.length) {
        window.__currentSwipePhotoIndex = Math.max(0, window.__tempUploadedPhotos.length - 1);
      }
      window.__renderRichPhotoStage();
    }
  };


 window.__commitCurrentMemoInput = function() {
    var memoInput = document.getElementById('richFormMemoInput');
    if (!memoInput) return;
    var val = String(memoInput.value || '').slice(0, 120);
    if (window.__tempMemoMode === 'single') {
      window.__tempSingleMemo = val;
    } else {
      window.__tempPhotoMemos = window.__tempPhotoMemos || [];
      var curIdx = window.__currentSwipePhotoIndex || 0;
      window.__tempPhotoMemos[curIdx] = val;
    }
  };

  window.__onSwipePhotoTrackScroll = function(trackEl) {
    if (!trackEl) return;
    var scrollLeft = trackEl.scrollLeft;
    var width = trackEl.offsetWidth;
    if (!width) return;
    if (window.__richPhotoProgrammaticTarget != null) {
      var lockedIdx = window.__richPhotoProgrammaticTarget;
      if (Math.abs(scrollLeft - lockedIdx * width) <= 8) {
        window.__richPhotoProgrammaticTarget = null;
      }
      return;
    }
    var newIdx = Math.round(scrollLeft / width);
    var maxIdx = (window.__tempUploadedPhotos || []).length - 1;
    if (newIdx < 0) newIdx = 0;
    if (newIdx > maxIdx) newIdx = maxIdx;
    if (newIdx !== window.__currentSwipePhotoIndex && window.__tempUploadedPhotos[newIdx] !== undefined) {
      window.__commitCurrentMemoInput();
      window.__currentSwipePhotoIndex = newIdx;
      window.__syncRichPhotoThumbStrip(newIdx);
      window.__syncActivePhotoMemoUI();
    }
  };

  window.__releaseRichPhotoProgrammaticScroll = function() {
    window.__richPhotoProgrammaticTarget = null;
    clearTimeout(window.__richPhotoProgrammaticTimer);
  };

  window.__syncActivePhotoMemoUI = function() {
    var curIdx = window.__currentSwipePhotoIndex || 0;
    var memos = window.__tempPhotoMemos || [];
    var memoInput = document.getElementById('richFormMemoInput');
    var photoLabel = document.getElementById('richPhotoCountLabel');
    var photoIndexBadge = document.getElementById('richPhotoActiveIndexBadge');

    var currentText = (window.__tempMemoMode === 'single') ? (window.__tempSingleMemo || '') : (memos[curIdx] || '');
    if (memoInput) memoInput.value = currentText;
    window.__paintRichMemoCounter(currentText.length);
    if (photoIndexBadge) photoIndexBadge.innerText = (window.__tempUploadedPhotos.length > 0) ? ((curIdx + 1) + ' / ' + window.__tempUploadedPhotos.length) : '0 / 0';
    if (photoLabel) photoLabel.innerText = '등록된 사진 (' + (window.__tempUploadedPhotos ? window.__tempUploadedPhotos.length : 0) + '장 / 최대 10장)';

    var dotsWrap = document.getElementById('richSwipeDotsWrapper');
    if (dotsWrap) {
      var dots = dotsWrap.children;
      for (var d = 0; d < dots.length; d++) {
        if (d === curIdx) {
          dots[d].style.width = '14px';
          dots[d].style.background = '#ffffff';
          dots[d].style.boxShadow = 'none';
        } else {
          dots[d].style.width = '5px';
          dots[d].style.background = 'rgba(255,255,255,0.3)';
          dots[d].style.boxShadow = 'none';
        }
      }
    }
  };

  window.__paintRichMemoCounter = function(len) {
    var charCounter = document.getElementById('richMemoCharCounter');
    if (!charCounter) return;
    var n = Number(len) || 0;
    // 글자 수는 차오르는 동그라미로(okbm-motion.js countRing, 11-17 시안 14번)
    if (window.okbmMotion && window.okbmMotion.countRing) {
      window.okbmMotion.countRing(charCounter, n, 120, document.getElementById('richFormMemoInput'));
      return;
    }
    charCounter.innerText = n + '/120자';
    if (window.__tempMemoMode === 'single') {
      charCounter.style.color = (n >= 30 && n <= 120) ? '#34d399' : '#ffffff';
    } else {
      charCounter.style.color = '#ffffff';
    }
  };

  window.__handleRichMemoInput = function(text) {
    var cleanText = String(text || '').slice(0, 120);
    if (window.__tempMemoMode === 'single') {
      window.__tempSingleMemo = cleanText;
    } else {
      var curIdx = window.__currentSwipePhotoIndex || 0;
      window.__tempPhotoMemos = window.__tempPhotoMemos || [];
      window.__tempPhotoMemos[curIdx] = cleanText;
    }
    window.__paintRichMemoCounter(cleanText.length);
  };

 // 🔄 [모바일 터치 & PC 마우스 듀얼 드래그 순서 재배치 엔진]
  window.__draggedThumbIdx = null;

  window.__handleThumbDragStart = function(e, idx) {
    window.__draggedThumbIdx = idx;
    if (e.dataTransfer) {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(idx));
    }
  };

  window.__handleThumbDragOver = function(e) {
    if (e.preventDefault) e.preventDefault();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
    return false;
  };

  window.__handleThumbDrop = function(e, dropIdx) {
    if (e.stopPropagation) e.stopPropagation();
    if (e.preventDefault) e.preventDefault();

    var fromIdx = window.__draggedThumbIdx;
    if (fromIdx !== null && fromIdx !== undefined && fromIdx !== dropIdx) {
      window.__commitCurrentMemoInput();

      var movedPhoto = window.__tempUploadedPhotos.splice(fromIdx, 1)[0];
      window.__tempUploadedPhotos.splice(dropIdx, 0, movedPhoto);

      if (window.__tempPhotoMemos) {
        var movedMemo = window.__tempPhotoMemos.splice(fromIdx, 1)[0] || '';
        window.__tempPhotoMemos.splice(dropIdx, 0, movedMemo);
      }

      window.__currentSwipePhotoIndex = dropIdx;
      window.__renderRichPhotoStage();
    }
    window.__draggedThumbIdx = null;
    return false;
  };

  window.__handleThumbDragEnd = function() {
    window.__draggedThumbIdx = null;
  };

  // 📱 [300ms 롱프레스 안전 락 모바일 터치 드래그 엔진]
  window.__touchStartThumbIdx = null;
  window.__isLongPressActive = false;
  window.__thumbLongPressTimer = null;
  window.__touchTargetThumbEl = null;

  window.__handleTouchThumbStart = function(e, idx) {
    window.__touchStartThumbIdx = idx;
    window.__isLongPressActive = false;
    window.__touchTargetThumbEl = e.currentTarget;

    var touch = e.touches[0];
    window.__touchStartX = touch.clientX;
    window.__touchStartY = touch.clientY;

    clearTimeout(window.__thumbLongPressTimer);
    window.__thumbLongPressTimer = setTimeout(function() {
      window.__isLongPressActive = true;
      triggerHaptic(25);

      if (window.__touchTargetThumbEl) {
        window.__touchTargetThumbEl.style.transform = 'scale(1.15)';
        window.__touchTargetThumbEl.style.borderColor = '#ffffff';
        window.__touchTargetThumbEl.style.boxShadow = 'none';
        window.__touchTargetThumbEl.style.zIndex = '99';
      }
    }, 300);
  };

  window.__handleTouchThumbMove = function(e) {
    var touch = e.touches[0];
    var deltaX = Math.abs(touch.clientX - window.__touchStartX);
    var deltaY = Math.abs(touch.clientY - window.__touchStartY);

    if (!window.__isLongPressActive) {
      if (deltaX > 8 || deltaY > 8) {
        clearTimeout(window.__thumbLongPressTimer);
      }
      return;
    }

    if (e.cancelable) e.preventDefault();
  };

 // 🌊 [실크처럼 부드러운 스무스 사진 전환 & 깜빡임 0% 엔진]
  window.__syncRichPhotoThumbStrip = function(targetIdx) {
    var thumbNodes = document.querySelectorAll('#richPhotoThumbStrip [data-thumb-idx]');
    thumbNodes.forEach(function(node) {
      var nIdx = parseInt(node.dataset.thumbIdx, 10);
      var isCur = (nIdx === targetIdx);
      node.style.border = isCur ? '2.5px solid #ffffff' : '1px solid rgba(255,255,255,0.18)';
      node.style.boxShadow = 'none';
      node.style.transform = isCur ? 'scale(1.08)' : 'scale(1)';
      node.style.opacity = isCur ? '1' : '0.65';
      node.style.zIndex = isCur ? '3' : '1';
      var ring = node.querySelector('.rich-photo-thumb-ring');
      if (ring) ring.style.display = isCur ? 'block' : 'none';
      if (isCur && node.scrollIntoView) {
        node.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      }
    });
  };

  window.__switchToPhotoSmooth = function(targetIdx) {
    if (window.__currentSwipePhotoIndex === targetIdx) return;
    window.__commitCurrentMemoInput();
    window.__currentSwipePhotoIndex = targetIdx;
    window.__richPhotoProgrammaticTarget = targetIdx;
    clearTimeout(window.__richPhotoProgrammaticTimer);
    window.__richPhotoProgrammaticTimer = setTimeout(function() {
      window.__richPhotoProgrammaticTarget = null;
    }, 700);

    var track = document.getElementById('richPhotoSwipeTrack');
    if (track) {
      var targetLeft = targetIdx * track.offsetWidth;
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }

    window.__syncRichPhotoThumbStrip(targetIdx);
    window.__syncActivePhotoMemoUI();
  };

  window.__handleTouchThumbEnd = function(e) {
    clearTimeout(window.__thumbLongPressTimer);

    var fromIdx = window.__touchStartThumbIdx;
    var wasLongPress = window.__isLongPressActive;

    if (window.__touchTargetThumbEl) {
      window.__touchTargetThumbEl.style.transform = '';
      window.__touchTargetThumbEl.style.boxShadow = '';
      window.__touchTargetThumbEl.style.zIndex = '';
    }

    if (wasLongPress && fromIdx !== null && fromIdx !== undefined) {
      var touch = e.changedTouches[0];
      var elem = document.elementFromPoint(touch.clientX, touch.clientY);
      var thumbCard = elem ? elem.closest('[data-thumb-idx]') : null;

      if (thumbCard && thumbCard.dataset.thumbIdx !== undefined) {
        var toIdx = parseInt(thumbCard.dataset.thumbIdx, 10);
        if (fromIdx !== toIdx) {
          window.__commitCurrentMemoInput();

          var movedPhoto = window.__tempUploadedPhotos.splice(fromIdx, 1)[0];
          window.__tempUploadedPhotos.splice(toIdx, 0, movedPhoto);

          if (window.__tempPhotoMemos) {
            var movedMemo = window.__tempPhotoMemos.splice(fromIdx, 1)[0] || '';
            window.__tempPhotoMemos.splice(toIdx, 0, movedMemo);
          }

          window.__currentSwipePhotoIndex = toIdx;
          window.__renderRichPhotoStage();
          window.__touchStartThumbIdx = null;
          window.__isLongPressActive = false;
          window.__touchTargetThumbEl = null;
          return;
        }
      }
      window.__renderRichPhotoStage();
    } else if (fromIdx !== null && fromIdx !== undefined) {
      window.__switchToPhotoSmooth(fromIdx);
    }

    window.__touchStartThumbIdx = null;
    window.__isLongPressActive = false;
    window.__touchTargetThumbEl = null;
  };

  // 🗑️ [수정 화면 내부 직통 일지 & 피드 영구 삭제 파이프라인]
  window.onRichTripLinkBlur = function(kind) {
    var el = document.getElementById(kind === 'yt' ? 'richInputYoutube' : 'richInputNaverBlog');
    if (!el) return;
    var raw = String(el.value || '').trim();
    if (!raw) return;
    var clean = '';
    if (kind === 'yt' && typeof window._pastTripCleanYoutubeUrl === 'function') {
      clean = window._pastTripCleanYoutubeUrl(raw);
    } else if (kind === 'blog' && typeof window._pastTripCleanNaverBlogUrl === 'function') {
      clean = window._pastTripCleanNaverBlogUrl(raw);
    }
    if (clean) el.value = clean;
  };


  window.__renderRichPhotoStage = function() {
    var stageContainer = document.getElementById('richLargePhotoStageContainer');
    if (!stageContainer) return;

    var photos = window.__tempUploadedPhotos || [];
    var count = photos.length;

    if (count === 0) {
      stageContainer.innerHTML = `
        <div onclick="document.getElementById('richMultiPhotoInput').click();" style="width:100%; aspect-ratio:3/4; max-height:420px; border:1.5px dashed rgba(255,255,255,0.28); border-radius:14px; background:radial-gradient(circle at 50% 40%, #141414 0%, #06090e 100%); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; cursor:pointer; box-sizing:border-box;">
          <div style="width:52px; height:52px; border-radius:50%; background:rgba(255,255,255,0.08); display:flex; align-items:center; justify-content:center; color:#ffffff;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:26px; height:26px;"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
          </div>
          <span style="font-size:0.90rem; font-weight:900; color:#ffffff; letter-spacing:-0.02em;">현장 사진 추가하기</span>
        </div>
      `;
    } else {
      var slidesHtml = photos.map(function(url, pIdx) {
        var bindingAttr = ' data-okbm-photo-record-id="' + String(window.__richCurrentRecord && window.__richCurrentRecord.id || '') + '" data-okbm-photo-index="' + String(pIdx) + '" data-okbm-photo-kind="phone"';
        return `
          <div style="flex:0 0 100% !important; min-width:100% !important; max-width:100% !important; width:100% !important; height:100% !important; scroll-snap-align:start !important; position:relative; overflow:hidden; background:#000; display:flex; align-items:center; justify-content:center;">
            <img src="${escapeHtml(okbmSafeImageUrl(url))}"${bindingAttr} style="position:absolute; inset:0; width:100%; height:100%; object-fit:cover; filter:blur(22px) brightness(0.32); transform:scale(1.15); pointer-events:none;" onerror="this.src='https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80';" />
            <img src="${escapeHtml(okbmSafeImageUrl(url))}"${bindingAttr} style="position:relative; z-index:2; width:100%; height:100%; max-width:100%; max-height:100%; object-fit:contain; display:block; pointer-events:none;" onerror="this.src='https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80';" />
            
            <button type="button" data-okbm-idx="${Number(pIdx)}" onclick="event.stopPropagation(); window.__removeRichSinglePhoto(Number(this.dataset.okbmIdx));" style="position:absolute; top:10px; right:10px; z-index:10; width:28px; height:28px; border-radius:50%; background:#0c1017; color:#cbd5e1; border:1px solid rgba(255,255,255,0.25); font-size:13px; font-weight:900; cursor:pointer; display:flex; align-items:center; justify-content:center;">✕</button>
          </div>
        `;
      }).join('');

      // 📸 [선택 사진 명확한 고대비 외곽선 & 터치/마우스 드래그 썸네일 스트립]
      var dragThumbsHtml = photos.map(function(tUrl, tIdx) {
        var isCurrentView = (window.__currentSwipePhotoIndex === tIdx);
        var activeBorderStyle = isCurrentView
          ? 'border:2.5px solid #ffffff; box-shadow:none; transform:scale(1.08); z-index:3;'
          : 'border:1px solid rgba(255,255,255,0.18); opacity:0.65;';

        return `
          <div data-thumb-idx="${tIdx}"
               draggable="true"
               ondragstart="window.__handleThumbDragStart(event, Number(this.dataset.thumbIdx));"
               ondragover="window.__handleThumbDragOver(event);"
               ondrop="window.__handleThumbDrop(event, Number(this.dataset.thumbIdx));"
               ondragend="window.__handleThumbDragEnd(event);"
               ontouchstart="window.__handleTouchThumbStart(event, Number(this.dataset.thumbIdx));"
               ontouchmove="window.__handleTouchThumbMove(event);"
               ontouchend="window.__handleTouchThumbEnd(event);"
               onclick="window.__commitCurrentMemoInput(); window.__currentSwipePhotoIndex = Number(this.dataset.thumbIdx); window.__renderRichPhotoStage();" 
               class="rich-photo-thumb"
               style="width:54px; height:54px; border-radius:9px; overflow:hidden; position:relative; flex:0 0 54px; cursor:grab; background:#000; box-sizing:border-box; transition:all 0.18s cubic-bezier(0.16, 1, 0.3, 1); user-select:none; -webkit-user-select:none; touch-action:pan-x; ${activeBorderStyle}">
            <img src="${escapeHtml(okbmSafeImageUrl(tUrl))}" data-okbm-photo-record-id="${escapeHtml(String(window.__richCurrentRecord && window.__richCurrentRecord.id || ''))}" data-okbm-photo-index="${tIdx}" data-okbm-photo-kind="phone" style="width:100%; height:100%; object-fit:cover; pointer-events:none; display:block;" onerror="this.src='https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=900&q=80';" />
            <div class="rich-photo-thumb-ring" style="position:absolute; inset:0; border:1px solid rgba(255,255,255,0.4); pointer-events:none; border-radius:7px; display:${isCurrentView ? 'block' : 'none'};"></div>
          </div>
        `;
      }).join('');

      stageContainer.innerHTML = `
        <div class="rich-photo-frame" style="width:100%; min-width:0; max-width:100%; aspect-ratio:3/4; max-height:420px; position:relative; overflow:hidden; border-radius:14px; background:#000000; border:1px solid rgba(255,255,255,0.12); box-shadow:0 12px 30px rgba(0,0,0,0.9);">
          <div id="richPhotoSwipeTrack" onscroll="window.__onSwipePhotoTrackScroll(this);" onpointerdown="window.__releaseRichPhotoProgrammaticScroll();" style="display:flex !important; flex-wrap:nowrap !important; width:100% !important; min-width:0 !important; height:100% !important; overflow-x:auto !important; overflow-y:hidden !important; scroll-snap-type:x mandatory !important; -webkit-overflow-scrolling:touch !important; scrollbar-width:none; touch-action:pan-x pan-y !important; overscroll-behavior-x:contain;">
            ${slidesHtml}
          </div>
          ${count < 10 ? `
            <button type="button" onclick="document.getElementById('richMultiPhotoInput').click();" style="position:absolute; bottom:12px; right:12px; z-index:10; background:#0c1017; border:1px solid rgba(255,255,255,0.35); color:#ffffff; font-size:0.72rem; font-weight:800; padding:6px 12px; border-radius:20px; cursor:pointer; display:flex; align-items:center; gap:4px;">
              <svg viewBox="0 0 24 24" style="width:13px; height:13px; stroke:#ffffff; fill:none; stroke-width:2.5;"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              <span>사진추가</span>
            </button>
          ` : ''}
        </div>

        <div id="richPhotoThumbStrip" class="rich-photo-thumb-strip" style="width:100%; min-width:0; max-width:100%; display:flex; flex-wrap:nowrap; gap:9px; overflow-x:auto; overflow-y:hidden; padding:10px 4px 6px 4px; -webkit-overflow-scrolling:touch; scrollbar-width:thin; box-sizing:border-box; touch-action:pan-x;">
          ${dragThumbsHtml}
        </div>
      `;

      setTimeout(function() {
        var track = document.getElementById('richPhotoSwipeTrack');
        var idx = window.__currentSwipePhotoIndex || 0;
        if (track) {
          track.scrollLeft = idx * track.offsetWidth;
        }
        var strip = document.getElementById('richPhotoThumbStrip');
        var activeThumb = strip && strip.querySelector('[data-thumb-idx="' + idx + '"]');
        if (activeThumb && activeThumb.scrollIntoView) {
          activeThumb.scrollIntoView({ behavior: 'auto', inline: 'nearest', block: 'nearest' });
        }
      }, 30);
    }

    window.__syncActivePhotoMemoUI();
  };


  window.isRecordOwner = function(record) {
    if (!record) return false;

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
    if (!isLogged) return false;

    var profile = safeGetJSON('user_profile', null);
    var myUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    if (!myUserId || myUserId === 'guest') return false;

    var rUserId = String(record.userId || record.user_id || '').trim();
    if (!rUserId || rUserId === 'guest') return false;

    if (typeof window.isCurrentUserId === 'function') return window.isCurrentUserId(rUserId);
    if (typeof window.okbmSameAccountId === 'function') return window.okbmSameAccountId(myUserId, rUserId);
    return myUserId === rUserId;
  };

  window.openRichAfterTripModal = function(record) {
    if (!record) return;

    var isNew = Boolean(record.isNewPost);

    if (record.date && typeof window.okbmRouteDateReached === 'function' && !window.okbmRouteDateReached(record)) {
      if (typeof showToast === 'function') {
        showToast('디데이 이후 작성할수있습니다', 'info', 2400, { html: HISTORY_TOAST_VEC.clock });
      }
      return;
    }

    var isOwner = Boolean(record._isLocalOwner || (typeof window.isRecordOwner === 'function' && window.isRecordOwner(record)));
    if (!isNew && !isOwner) {
      if (typeof showToast === 'function') {
        showToast('본인이 작성한 기록만 수정할 수 있습니다.', 'warn', 2200, { html: HISTORY_TOAST_VEC.lock });
      }
      return;
    }

    var old = document.getElementById('modalRichAfterTrip');
    if (old) old.remove();

    window.__richCurrentRecord = record;
    var currentPhotos = getRecordPhotos(record);
    window.__tempUploadedPhotos = currentPhotos.filter(function(url) {
      return url && !url.includes('images.unsplash.com');
    });

    window.__tempPhotoMemos = [];
    if (Array.isArray(record.photoMemos) && record.photoMemos.length > 0) {
      window.__tempPhotoMemos = record.photoMemos.map(function(m) {
        return window.okbmBlankAutoPackingCaption(m, record.spot).slice(0, 120);
      });
    } else {
      var initMemo = window.okbmBlankAutoPackingCaption(record.memo || record.oneLineMemo || '', record.spot).slice(0, 120);
      window.__tempPhotoMemos.push(initMemo);
    }

    while (window.__tempPhotoMemos.length < Math.max(1, window.__tempUploadedPhotos.length)) {
      window.__tempPhotoMemos.push('');
    }
    window.__currentSwipePhotoIndex = 0;
    var savedYt = String(record.youtube || record.youtubeUrl || '').trim();
    var savedBlog = String(record.blog || record.blogUrl || record.naverBlog || '').trim();

    // 🌟 [메모 모드 판별: 한 번에 쓰기(single) vs 사진별 쓰기(per_photo)]
    var hasMultiMemos = Array.isArray(record.photoMemos) && record.photoMemos.filter(function(m) { return m && m.trim().length > 0; }).length > 1;
    window.__tempMemoMode = record.memoMode || (hasMultiMemos ? 'per_photo' : 'single');
    window.__tempSingleMemo = window.okbmBlankAutoPackingCaption(
      record.memo || record.oneLineMemo || (record.photoMemos && record.photoMemos[0]) || '',
      record.spot
    ).slice(0, 120);

    window.__switchMemoMode = function(mode) {
      window.__commitCurrentMemoInput();
      window.__tempMemoMode = mode;

      var btnSingle = document.getElementById('btnMemoModeSingle');
      var btnPerPhoto = document.getElementById('btnMemoModePerPhoto');
      var helperLabel = document.getElementById('richMemoModeHelperLabel');
      var memoInput = document.getElementById('richFormMemoInput');

      if (btnSingle && btnPerPhoto) {
        if (mode === 'single') {
          btnSingle.style.background = '#ffffff';
          btnSingle.style.color = '#000000';
          btnSingle.style.fontWeight = '900';
          btnPerPhoto.style.background = 'transparent';
          btnPerPhoto.style.color = '#94a3b8';
          btnPerPhoto.style.fontWeight = '700';
          if (helperLabel) helperLabel.innerText = '대표 일지 최대 120자';
          if (memoInput) memoInput.value = window.__tempSingleMemo;
          window.__paintRichMemoCounter((window.__tempSingleMemo || '').length);
        } else {
          btnPerPhoto.style.background = '#ffffff';
          btnPerPhoto.style.color = '#000000';
          btnPerPhoto.style.fontWeight = '900';
          btnSingle.style.background = 'transparent';
          btnSingle.style.color = '#94a3b8';
          btnSingle.style.fontWeight = '700';
          if (helperLabel) helperLabel.innerText = '사진별 메모는 선택, 최대 120자';
          window.__syncActivePhotoMemoUI();
        }
      }
    };

    var curFeedType = record.feedType || 'route';
    var maxPhotoLimit = 10;

    var formModal = document.createElement('div');
    formModal.id = 'modalRichAfterTrip';
    formModal.style.cssText = 'position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)); height:auto !important; max-height:none !important; width:100%; max-width:100%; background:#000000; z-index:2147483645 !important; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; overflow:hidden; transform:translateZ(0); -webkit-transform:translateZ(0);';

    formModal.innerHTML = `
      <!-- 1. 상단 고정 헤더: 뒤로가기 + 장소/일상 뱃지 + 수정 완료 -->
      <div style="flex-shrink:0 !important; background:rgba(7,9,14,0.98); border-bottom:1px solid rgba(255,255,255,0.08); display:flex; justify-content:space-between; align-items:center; padding:10px 14px; padding-top:calc(10px + env(safe-area-inset-top, 0px)); box-sizing:border-box; z-index:10; gap:8px;">
        <button type="button" onclick="document.getElementById('modalRichAfterTrip').remove();" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); color:#cbd5e1; width:30px; height:30px; border-radius:50%; font-size:0.85rem; font-weight:800; cursor:pointer; display:flex; align-items:center; justify-content:center; padding:0; flex-shrink:0;">◀</button>
        
        <div style="display:flex; align-items:center; gap:5px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.12); padding:4px 10px; border-radius:20px; min-height:32px; min-width:0; flex:1; justify-content:center;" title="위치와 날짜는 수정할 수 없습니다">
          <svg viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="width:13px; height:13px; flex-shrink:0;"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          <span id="richHeaderSpotNameText" style="font-size:0.80rem; font-weight:900; color:#e2e8f0; max-width:120px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(record.spot)}</span>
          <span style="font-size:0.65rem; color:#94a3b8; font-family:'JetBrains Mono', monospace; flex-shrink:0;">· ${escapeHtml(record.date)}</span>
        </div>

        <button type="button" id="btnSubmitRichTrip" data-record-id="${escapeHtml(String(record.id))}" style="white-space:nowrap !important; flex-shrink:0 !important; background:#ffffff; border:none; color:#000000; font-size:0.78rem; font-weight:900; height:32px; padding:0 12px; border-radius:8px; cursor:pointer; box-shadow:none; display:inline-flex; align-items:center; justify-content:center; gap:3px;">
          <svg viewBox="0 0 24 24" style="width:13px; height:13px; flex-shrink:0;" fill="none" stroke="#000000" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
          <span>저장</span>
        </button>
      </div>

      <!-- 2. 중앙 스크롤 뷰포트 (독바 높이 완벽 대응 패딩 88px 확보) -->
      <div class="rich-edit-scroll" style="flex:1 1 0% !important; min-height:0 !important; width:100%; max-width:440px; margin:0 auto; overflow-y:auto !important; overflow-x:hidden !important; -webkit-overflow-scrolling:touch !important; touch-action:pan-y pan-x !important; overscroll-behavior-y:contain; padding:14px 14px calc(88px + env(safe-area-inset-bottom, 8px)) 14px; display:flex; flex-direction:column; gap:16px; box-sizing:border-box;">
        
     <!-- 대형 사진 스와이프 무대 섹션 -->
        <div style="display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; align-items:center; gap:6px;">
              <span id="richPhotoCountLabel" style="font-size:0.82rem; color:#ffffff; font-weight:900;">
                등록된 사진 (${window.__tempUploadedPhotos.length}장 / 최대 ${maxPhotoLimit}장)
              </span>
              <span id="richPhotoActiveIndexBadge" style="font-size:0.62rem; color:#ffffff; background:rgba(255,255,255,0.12); padding:1px 6px; border-radius:10px; font-weight:900; font-family:'Space Grotesk', sans-serif;">1 / 1</span>
            </div>
          </div>

          <div id="richLargePhotoStageContainer" class="rich-photo-stage" style="width:100%; min-width:0; max-width:100%; display:flex; flex-direction:column; align-items:stretch;">
          </div>
          <input type="file" id="richMultiPhotoInput" accept="image/*" multiple="multiple" style="display:none;" onchange="window.__handleRichMultiPhotoUpload(event);" />
        </div>

       <!-- 하단 배치: 한 번에 작성 vs 사진별 작성 듀얼 모드 토글 & 메모 작성 영역 -->
        <div style="display:flex; flex-direction:column; gap:6px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <div style="display:flex; gap:3px; background:rgba(255,255,255,0.06); padding:2px; border-radius:8px; border:1px solid rgba(255,255,255,0.12);">
              <button type="button" id="btnMemoModeSingle" onclick="window.__switchMemoMode('single');" style="border:none; cursor:pointer; font-size:0.68rem; padding:4px 9px; border-radius:6px; background:${window.__tempMemoMode==='single'?'#ffffff':'transparent'}; color:${window.__tempMemoMode==='single'?'#000000':'#94a3b8'}; font-weight:${window.__tempMemoMode==='single'?'900':'700'}; transition:all 0.15s ease;">한 번에 쓰기</button>
              <button type="button" id="btnMemoModePerPhoto" onclick="window.__switchMemoMode('per_photo');" style="border:none; cursor:pointer; font-size:0.68rem; padding:4px 9px; border-radius:6px; background:${window.__tempMemoMode==='per_photo'?'#ffffff':'transparent'}; color:${window.__tempMemoMode==='per_photo'?'#000000':'#94a3b8'}; font-weight:${window.__tempMemoMode==='per_photo'?'900':'700'}; transition:all 0.15s ease;">사진별 쓰기</button>
            </div>
            <span id="richMemoCharCounter" style="font-size:0.70rem; color:#ffffff; font-family:'Space Grotesk', sans-serif; font-weight:800;">0/120자</span>
          </div>
          <div id="richMemoModeHelperLabel" style="font-size:0.62rem; color:#64748b; margin-top:-2px;">
            ${window.__tempMemoMode==='single' ? '대표 일지 최대 120자' : '사진별 메모는 선택, 최대 120자'}
          </div>
          <textarea id="richFormMemoInput" maxlength="120" placeholder="지형 상태, 뷰, 실전 팁 등 현장 기록을 120자 이내로 남겨보세요." oninput="window.__handleRichMemoInput(this.value);" style="width:100%; height:95px; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.15); color:#fff; border-radius:12px; padding:12px 14px; font-size:0.84rem; line-height:1.55; box-sizing:border-box; outline:none; resize:none; font-family:'Pretendard Variable', -apple-system, sans-serif; letter-spacing:-0.02em;"></textarea>
        </div>

        <!-- 하단 배치: 유튜브 / 네이버 블로그 링크 (과거추억 올리기와 동일) -->
        <div style="display:flex; flex-direction:column; gap:8px;">
          <label style="font-size:0.74rem; font-weight:800; color:#94a3b8;">유튜브 / 네이버 블로그 링크 (선택)</label>
          <input type="text" id="richInputYoutube" inputmode="url" value="${escapeHtml(savedYt)}" placeholder="YouTube 링크" onblur="window.onRichTripLinkBlur('yt');" style="width:100%; height:40px; background:rgba(255,255,255,0.05); border:1px solid rgba(244,63,94,0.28); border-radius:10px; color:#ffffff; padding:0 12px; font-size:0.80rem; outline:none; box-sizing:border-box;" />
          <input type="text" id="richInputNaverBlog" inputmode="url" value="${escapeHtml(savedBlog)}" placeholder="네이버 블로그 링크" onblur="window.onRichTripLinkBlur('blog');" style="width:100%; height:40px; background:rgba(255,255,255,0.05); border:1px solid rgba(3,199,90,0.28); border-radius:10px; color:#ffffff; padding:0 12px; font-size:0.80rem; outline:none; box-sizing:border-box;" />
          <div style="font-size:calc(0.66rem + 1pt); color:#64748b; line-height:1.45;">다른 낭만 루터분들에게 도움이 됩니다</div>
        </div>

      </div>
    `;

    document.body.appendChild(formModal);
    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }
    var dock = document.getElementById('romanticMasterBottomDock');
    if (dock) {
      dock.style.setProperty('z-index', '2147483647', 'important');
      if (dock.parentElement === document.body) document.body.appendChild(dock);
    }
    window.__renderRichPhotoStage();
  };

  function restoreRichSubmitBtn() {
    var btn = document.getElementById('btnSubmitRichTrip');
    if (!btn) return;
    btn.disabled = false;
    btn.style.opacity = '1';
    btn.innerText = '저장';
  }

  // 저장 중 잠금(__isSubmittingRichTrip)은 여기서만 걸고 푼다. 본문이 어디서 끝나든(되돌아가기·예상 못 한 오류) 풀려서
  // 저장 단추가 새로고침 전까지 안 눌리는 일이 없게 한다(11-16 숨은 상태 정리).
 window.__saveRichAfterTrip = async function(recordId) {
    if (window.__isSubmittingRichTrip) {
      return;
    }
    if (window.__isPhotoCompressing) {
      if (typeof showToast === 'function') showToast('사진 압축이 완료될 때까지 잠시만 기다려주세요.', 'info', 1500);
      return;
    }
    window.__isSubmittingRichTrip = true;
    try {
      await saveRichAfterTripWhileLocked(recordId);
    } catch (err) {
      console.warn('[RomanticHistory] 기록 저장 예외:', err);
      restoreRichSubmitBtn();
      if (typeof showToast === 'function') showToast('저장에 실패했습니다. 잠시 후 다시 시도해주세요.', 'warn', 2400);
    } finally {
      window.__isSubmittingRichTrip = false;
    }
  };

  async function saveRichAfterTripWhileLocked(recordId) {
    var sId = String(recordId || '').trim();
    var target = (window.interactiveHistory || []).find(function(r) { return r && String(r.id).trim() === sId; });
    if (!target && window.__richCurrentRecord) {
      target = window.__richCurrentRecord;
    }

    if (!target) {
      if (typeof showToast === 'function') showToast('저장 대상을 찾을 수 없습니다.', 'warn');
      return;
    }

    if (target.date && typeof window.okbmRouteDateReached === 'function' && !window.okbmRouteDateReached(target)) {
      triggerHaptic(20);
      if (typeof showToast === 'function') {
        showToast('디데이 이후 작성할수있습니다', 'info', 2400, { html: HISTORY_TOAST_VEC.clock });
      }
      return;
    }

    var photosToProcess = Array.isArray(window.__tempUploadedPhotos)
      ? window.__tempUploadedPhotos.filter(function(u) {
          return typeof u === 'string' && u.indexOf('https://') === 0;
        }).slice(0, 10)
      : [];
    if (photosToProcess.length === 0) {
      triggerHaptic(20);
      if (typeof showToast === 'function') showToast('현장 사진을 1장 이상 추가해주세요.', 'warn', 2400, { html: HISTORY_TOAST_VEC.camera, position: 'center' });
      restoreRichSubmitBtn();
      return;
    }

    window.__commitCurrentMemoInput();
    var isSingleMemo = (window.__tempMemoMode !== 'per_photo');
    var memoInputEl = document.getElementById('richFormMemoInput');
    if (isSingleMemo) {
      var singleMemoCheck = String(
        window.__tempSingleMemo || (memoInputEl ? memoInputEl.value : '') || ''
      ).trim().slice(0, 120);
      if (!singleMemoCheck) {
        triggerHaptic(20);
        if (typeof showToast === 'function') showToast('대표 일지를 작성해주세요.', 'warn', 2400, 'center');
        if (memoInputEl) memoInputEl.focus();
        return;
      }
    }

    var submitBtn = document.getElementById('btnSubmitRichTrip');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = '0.7';
      submitBtn.innerText = '클라우드 업로드 중...';
    }

    var finalTypedMemo = isSingleMemo
      ? String(window.__tempSingleMemo || (memoInputEl ? memoInputEl.value : '') || '').trim().slice(0, 120)
      : (memoInputEl ? memoInputEl.value.trim().slice(0, 120) : '');

    target.memo = finalTypedMemo;
    target.oneLineMemo = finalTypedMemo;

    var ytInput = document.getElementById('richInputYoutube');
    var blogInput = document.getElementById('richInputNaverBlog');
    var profile = safeGetJSON('user_profile', null);
    target.author = (profile && profile.nickname) ? profile.nickname : (localStorage.getItem('okbm_user_nick') || target.author || '');
    var userId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || target.userId || '');
    target.userId = userId;
    var curMasterCover = localStorage.getItem('okbm_hero_cover_url') || ((profile && (profile.heroCoverUrl || profile.photoUrl)) ? (profile.heroCoverUrl || profile.photoUrl) : '');
    if (curMasterCover && String(curMasterCover).startsWith('http')) {
      target.authorPhoto = curMasterCover;
    }

    if (typeof window.onRichTripLinkBlur === 'function') {
      window.onRichTripLinkBlur('yt');
      window.onRichTripLinkBlur('blog');
    }
    var ytCleanFn = (typeof window._pastTripCleanYoutubeUrl === 'function') ? window._pastTripCleanYoutubeUrl : null;
    var blogCleanFn = (typeof window._pastTripCleanNaverBlogUrl === 'function') ? window._pastTripCleanNaverBlogUrl : null;
    var ytRaw = ytInput ? String(ytInput.value || '').trim() : '';
    var blogRaw = blogInput ? String(blogInput.value || '').trim() : '';
    var ytUrl = ytCleanFn ? ytCleanFn(ytRaw) : ytRaw;
    var blogUrl = blogCleanFn ? blogCleanFn(blogRaw) : blogRaw;
    if (ytRaw && !ytUrl) {
      if (typeof showToast === 'function') showToast('유튜브 링크를 확인해주세요.', 'warn');
      restoreRichSubmitBtn();
      return;
    }
    if (blogRaw && !blogUrl) {
      if (typeof showToast === 'function') showToast('네이버 블로그 링크를 확인해주세요.', 'warn');
      restoreRichSubmitBtn();
      return;
    }
    if (ytInput && ytUrl) ytInput.value = ytUrl;
    if (blogInput && blogUrl) blogInput.value = blogUrl;
    target.youtube = ytUrl || '';
    target.blog = blogUrl || '';

    target.memoMode = isSingleMemo ? 'single' : 'per_photo';

    if (isSingleMemo) {
      target.memo = finalTypedMemo;
      target.oneLineMemo = finalTypedMemo;
      target.photoMemos = [finalTypedMemo];
    } else {
      var memosToProcess = Array.isArray(window.__tempPhotoMemos) ? window.__tempPhotoMemos.slice(0, Math.max(1, photosToProcess.length)) : [];
      if (memosToProcess.length === 0 || !memosToProcess[0]) {
        memosToProcess[0] = finalTypedMemo;
      }
      target.photoMemos = memosToProcess;
      target.memo = memosToProcess[0] || finalTypedMemo;
      target.oneLineMemo = target.memo.slice(0, 120);
    }

    var prevReadyShot = String(target.readyShotPhoto || target.ready_shot_photo || target.customTemplatePhoto || '').trim();
    var prevFieldPhotos = (typeof getRecordPhotos === 'function') ? getRecordPhotos(target) : [];
    var hadFieldPhotos = prevFieldPhotos.some(function(u) {
      return typeof u === 'string' &&
        (u.startsWith('https://') || u.startsWith('http://')) &&
        u.indexOf('unsplash.com') === -1 &&
        u !== prevReadyShot;
    });
    var wasPrivate = (typeof window.okbmIsExplicitlyPrivate === 'function')
      ? window.okbmIsExplicitlyPrivate(target)
      : (target.isPublished === false || target.is_published === false);
    var autoOpenedToPublic = false;

    target.isDraft = false;

    var localPhotos = photosToProcess.slice();
    var mainLocalPhoto = localPhotos[0] || '';
    target.photos = localPhotos;
    target.photo = mainLocalPhoto;
    target.feedType = 'route';

    var uploadedCdnPhotos = [];
    try {
      if (typeof window.shareFeedToCommunity === 'function') {
        uploadedCdnPhotos = await window.shareFeedToCommunity(target);
      }
    } catch (err) {
      console.warn('[RomanticHistory] 클라우드 배포 예외:', err);
    }

    if (Array.isArray(uploadedCdnPhotos) && uploadedCdnPhotos.length > 0) {
      target.photos = uploadedCdnPhotos;
      target.photo = uploadedCdnPhotos[0] || '';
    }

    var canPublishNow = (typeof window.okbmCanPublishFeed === 'function')
      ? window.okbmCanPublishFeed(target)
      : false;
    if (!canPublishNow) {
      var spotProbe = String(target.spot || '').trim();
      if (typeof window.isSpotRegisteredInMasterDB === 'function' && !window.isSpotRegisteredInMasterDB(spotProbe)) {
        target.unregisteredSpot = true;
        target.unregistered_spot = true;
      }
      target.isPublished = false;
      target.is_published = false;
    } else if (!hadFieldPhotos && wasPrivate && prevReadyShot) {
      target.isPublished = true;
      target.is_published = true;
      autoOpenedToPublic = true;
    }

    // [단 1개의 통로로만 서버 쓰기] savePackingHistoryRecord → submitFeedPayload가
    // 이 저장 흐름에서 feeds 테이블에 쓰는 유일한 경로입니다. 이전에는 여기서 별도
    // fetch를 한 번 더 쏘고, savePackingHistoryRecord 내부에서 또 한 번 쏘는 식으로
    // 동일 레코드에 대해 서로 다른 페이로드가 경합했습니다. 이제 1번만 호출하고,
    // 반드시 await로 서버 응답을 확인합니다.
    var savedTarget = null;
    if (typeof window.savePackingHistoryRecord === 'function') {
      savedTarget = await window.savePackingHistoryRecord(target);
    }

    if (savedTarget && savedTarget.__serverSaveFailed) {
      // 서버 저장이 실패했으므로 "저장 성공" 처리를 하지 않고 사용자가 다시
      // 시도할 수 있도록 버튼과 상태를 원복합니다. 에러 토스트는
      // savePackingHistoryRecord 내부에서 이미 표시했습니다.
      restoreRichSubmitBtn();
      return;
    }

    target = savedTarget || target;
    if (wasPrivate && target.isPublished === true) autoOpenedToPublic = true;

    // 과거추억 올리기와 동일: 유튜브/블로그 링크를 등록 박지 미디어에 합산
    try {
      var linkYt = String(target.youtube || '').trim();
      var linkBlog = String(target.blog || '').trim();
      if (linkYt || linkBlog) {
        var mediaSpotId = String(target.spotId || target.spot_id || '').trim();
        if (!mediaSpotId && typeof window.okbmFindSpotByFocusQuery === 'function') {
          var foundSpot = window.okbmFindSpotByFocusQuery(
            window.SPOTS_MASTER || window.spots || [],
            target.spot || ''
          );
          if (foundSpot && foundSpot.id) mediaSpotId = String(foundSpot.id).trim();
        }
        var isUnreg = target.unregisteredSpot === true || target.unregistered_spot === true;
        if (!isUnreg && mediaSpotId && typeof window._pastTripMergeSpotMediaUrls === 'function') {
          var mediaMerged = await window._pastTripMergeSpotMediaUrls(
            mediaSpotId,
            linkYt ? [linkYt] : [],
            linkBlog ? [linkBlog] : []
          );
          if (!mediaMerged && typeof showToast === 'function') {
            showToast('기록은 저장됐지만 유튜브/블로그 링크 반영에 실패했습니다.', 'warn', 2800);
          } else if (mediaMerged && typeof window.prefetchSpotMediaForSpot === 'function') {
            var mediaSpot = (window.spots || window.SPOTS_MASTER || []).find(function(s) {
              return s && String(s.id).trim() === mediaSpotId;
            });
            if (mediaSpot) window.prefetchSpotMediaForSpot(mediaSpot);
          }
        } else if (isUnreg && typeof window._pastTripSavePendingMedia === 'function') {
          window._pastTripSavePendingMedia(target.spot || '', linkYt, linkBlog);
        }
      }
    } catch (mediaErr) {
      console.warn('[RomanticHistory] spot media merge:', mediaErr);
    }

    try {
      if (typeof syncUserDataToCloud === 'function') {
        syncUserDataToCloud(true);
      }
    } catch (err) {
      console.warn('[RomanticHistory] 클라우드 동기화 예외:', err);
    }

    var editModal = document.getElementById('modalRichAfterTrip');
    if (editModal) editModal.remove();

    var hasPastModal = Boolean(document.getElementById('pastTripsListModal'));
    var singleFeedModal = document.getElementById('singleTripFeedModal');
    if (singleFeedModal) {
      singleFeedModal.remove();
      if (typeof window.openSingleTripDualFeedModal === 'function') {
        window.openSingleTripDualFeedModal(target.id);
      }
    }

    window.activeHistoryFeedTab = 'route';
    if (typeof window.renderHistoryStage === 'function') {
      window.renderHistoryStage();
    }
    if (typeof window.okbmSyncFeedCardMedia === 'function') {
      window.okbmSyncFeedCardMedia(target);
    }
    if (hasPastModal && typeof window.openPastTripsListModal === 'function') {
      window.openPastTripsListModal();
    }
    if (typeof window.renderPlanStage === 'function') {
      window.renderPlanStage();
    }

    triggerHaptic(15);
    if (typeof showToast === 'function') {
      var savedPrivate = target.unregisteredSpot === true || target.isPublished === false;
      showToast(
        savedPrivate
          ? '나만보기로 저장되었습니다.'
          : (autoOpenedToPublic ? '함께보기로 저장되었습니다.' : '기록이 저장되었습니다.'),
        'success',
        1800,
        { html: HISTORY_TOAST_VEC.check }
      );
    }
  }
  // 🔗 [공유 링크 딥링크 다이렉트 자동 오픈 엔진]
  function okbmBootDirectFeedParam() {
    try {
      var params = new URLSearchParams(window.location.search);
      var sharedFeedId = params.get('feed');
      if (!sharedFeedId) return;
      setTimeout(function() {
        // 연 뒤에는 주소에서 feed·comments를 지운다. 남겨 두면 탭을 다시 열 때마다 같은 글이 첫 장으로 뜬다
        // (관리자가 운영 화면에서 연 비공개 글이 계속 뜨던 일, 11-03). 댓글 창은 그 전에 주소를 읽어 둔다(feed-comments.js).
        try {
          var cleanParams = new URLSearchParams(window.location.search);
          cleanParams.delete('feed');
          cleanParams.delete('comments');
          var cleanQuery = cleanParams.toString();
          if (window.history && typeof history.replaceState === 'function') {
            history.replaceState(history.state, '', window.location.pathname + (cleanQuery ? '?' + cleanQuery : '') + (window.location.hash || ''));
          }
        } catch (eClean) {}
        if (typeof window.okbmOpenDirectFeed === 'function') {
          window.okbmOpenDirectFeed(sharedFeedId);
          return;
        }
        if (typeof window.openSingleTripDualFeedModal === 'function') {
          window.openSingleTripDualFeedModal(sharedFeedId);
        }
      }, 400);
    } catch (e) { console.warn('[romantic-history.js:okbmBootDirectFeedParam]', e); }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', okbmBootDirectFeedParam);
  } else {
    okbmBootDirectFeedParam();
  }

async function uploadSinglePhotoSmart(base64Data, fileName) {
    if (!base64Data || typeof base64Data !== 'string') return '';
    if (base64Data.startsWith('http://') || base64Data.startsWith('https://')) {
      return base64Data;
    }
    if (!base64Data.startsWith('data:image/')) {
      return '';
    }

    var safeFileName = fileName || ('photo_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7) + '.jpg');

    // 업로드는 romantic-sync.js의 단일 통로(okbmUploadImageBlob)로만 보낸다 (C1).
    if (typeof window.okbmUploadImageBlob !== 'function' || typeof window.okbmDataUrlToJpegBlob !== 'function') {
      console.warn('[RomanticHistory] 업로드 헬퍼가 아직 로드되지 않았습니다.');
      return '';
    }
    try {
      var blob = window.okbmDataUrlToJpegBlob(base64Data);
      var uploaded = await window.okbmUploadImageBlob(blob, 'photo', safeFileName);
      if (uploaded) return uploaded;
    } catch (cfErr) {
      console.warn('[RomanticHistory] Cloudflare R2 직통 업로드 예외:', cfErr);
    }

    return '';
  }

  window.uploadSinglePhotoSmart = uploadSinglePhotoSmart;

  window.activeHistoryFeedTab = window.activeHistoryFeedTab || 'route';
  window.__feedPaginationOffset = 0;
  window.__feedHasMore = true;
  window.__isFetchingMoreFeeds = false;

  var _communityFeedsAbort = null;
  var _communityFeedsGen = 0;

  function _okbmAbortCommunityFeedsFetch() {
    if (_communityFeedsAbort) {
      try { _communityFeedsAbort.abort(); } catch (eAbort) {}
      _communityFeedsAbort = null;
    }
    _communityFeedsGen += 1;
  }

  window.fetchCommunityFeeds = async function(isForce, offset, limit) {
    offset = typeof offset === 'number' ? offset : 0;
    limit = typeof limit === 'number' ? limit : 10;

    if (_communityFeedsAbort) {
      try { _communityFeedsAbort.abort(); } catch (eAbort) {}
    }
    _communityFeedsAbort = new AbortController();
    var fetchSignal = _communityFeedsAbort.signal;
    var fetchGen = ++_communityFeedsGen;
    var isStale = function() {
      return fetchGen !== _communityFeedsGen || fetchSignal.aborted;
    };

    try {
    if (typeof window.okbmEnsureUgcSafetyFromServer === 'function') {
      try { await window.okbmEnsureUgcSafetyFromServer(); } catch (syncErr) { console.warn('[romantic-history.js:fetchCommunityFeeds ugcSafety]', syncErr); }
    }
    if (isStale()) return null;
    var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
    var targetKey = window.SUPABASE_ANON_KEY || '';

    var updateLocalStarsFromFeeds = function(feedList) {
      if (!Array.isArray(feedList)) return;
      var starCounts = safeGetJSON('okbm_feed_stars_counts', {});
      feedList.forEach(function(f) {
        if (f && f.id) {
          var sId = String(f.id).trim();
          var serverLikes = (f.likes_count !== undefined && f.likes_count !== null) ? Number(f.likes_count) : Number(f.likes || 0);
          starCounts[sId] = isNaN(serverLikes) ? 0 : serverLikes;
        }
      });
      localStorage.setItem('okbm_feed_stars_counts', JSON.stringify(starCounts));

      var profile = safeGetJSON('user_profile', null);
      var myId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
      if (!myId || myId === 'guest') return;

      var currentHistory = (Array.isArray(window.interactiveHistory) && window.interactiveHistory.length > 0)
        ? window.interactiveHistory
        : (safeGetJSON('okbm_packing_history', []) || []);

      var historyMap = new Map();
      currentHistory.forEach(function(item) {
        if (item && item.id) historyMap.set(String(item.id).trim(), item);
      });

      var hasUpdatedAny = false;
      feedList.forEach(function(f) {
        if (!f || !f.id) return;
        var fUid = String(f.user_id || f.userId || '').trim();
        if (fUid && fUid === myId) {
          var fId = String(f.id).trim();
          if (historyMap.has(fId)) {
            var existing = historyMap.get(fId);
            existing.likes = Number(f.likes_count || f.likes) || existing.likes || 0;
            hasUpdatedAny = true;
          }
        }
      });

      if (hasUpdatedAny) {
        var mergedHistory = Array.from(historyMap.values());
        window.interactiveHistory = mergedHistory;
        window.packingHistoryList = mergedHistory;
      }
    };

    if (targetUrl && targetKey) {
      try {
        var headers = (typeof window.okbmPublicRestHeaders === 'function')
          ? window.okbmPublicRestHeaders()
          : {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + (window.SUPABASE_ANON_KEY || targetKey || ''))),
          'Content-Type': 'application/json'
        };

        var profile = safeGetJSON('user_profile', null);
        var currentUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');

        var keepScopedRows = function(rows) {
          if (!Array.isArray(rows)) return [];
          return rows.filter(function(row) {
            if (!row) return false;
            var rowUserId = String(row.user_id || row.userId || '').trim();
            var isOwner = (currentUserId && rowUserId && currentUserId === rowUserId);
            if (isOwner) return true;
            if (window.okbmIsExplicitlyPrivate && window.okbmIsExplicitlyPrivate(row)) return false;
            return true;
          });
        };

        var fetchTableRows = function(tableName) {
          var projectionColumns = 'id,user_id,author,author_photo,instagram,spot,spot_id,elevation,weight_kg,date,memo,photos,photo,photo_memos_json,ready_shot_photo,ready_shot_mode,ready_shot_pos_x,ready_shot_pos_y,ready_shot_scale,template_id,items,likes_count,comments_count,last_comment,plogging_photo,is_published,feed_type,created_at';
          var filterParam = currentUserId
            ? ('&or=(is_published.eq.true,user_id.eq.' + encodeURIComponent(currentUserId) + ')')
            : '&is_published=eq.true';
          // 올린 시각이 아니라 다녀온 날짜. created_at으로 자르면 최근 여행이 뒤로 밀리고 예전 글이 위에 섞인다.
          var queryUrl = targetUrl + '/rest/v1/' + tableName + '?select=' + projectionColumns + filterParam + '&order=date.desc.nullslast,created_at.desc&offset=' + offset + '&limit=' + limit;
          var doFetch = (typeof window.okbmPublicFetch === 'function')
            ? window.okbmPublicFetch(queryUrl, { headers: headers, signal: fetchSignal })
            : fetch(queryUrl, { headers: headers, signal: fetchSignal });
          return doFetch
            .then(function(r) {
              if (isStale()) {
                var staleErr = new Error('stale');
                staleErr.name = 'AbortError';
                throw staleErr;
              }
              if (r.ok) return r.json();
              return [];
            })
            .then(keepScopedRows)
            .catch(function(err) {
              if (err && err.name === 'AbortError') throw err;
              return [];
            });
        };

        var supaFeeds = await fetchTableRows('feeds');
        if (isStale()) return null;
        if (Array.isArray(supaFeeds)) {
          if (supaFeeds.length < limit) {
            window.__feedHasMore = false;
          } else {
            window.__feedHasMore = true;
          }

          if (offset === 0) {
            // [헌법 1] 서버 응답을 그대로 쓴다. 이전 메모리 값과 병합하면
            // 서버에서 지운 사진·메모가 되살아나고, 오래된 camelCase 필드(readyShotPhoto 등)가 서버 값을 덮는다.
            window.__allLoadedFeeds = supaFeeds;
            window.__feedPaginationOffset = supaFeeds.length;
            okbmWriteCachedCommunityFeeds(supaFeeds);
            if (isStale()) return null;
            if (typeof window.okbmReconcileLocalFeedsWithServer === 'function') {
              try {
                await window.okbmReconcileLocalFeedsWithServer({ loadedFeeds: supaFeeds });
              } catch (reconErr) {
                console.warn('[romantic-history.js:fetchCommunityFeeds reconcile]', reconErr);
                if (typeof window.okbmHydratePackingHistoryAfterServer === 'function') {
                  window.okbmHydratePackingHistoryAfterServer(supaFeeds, null, { failed: false });
                }
              }
            } else if (typeof window.okbmHydratePackingHistoryAfterServer === 'function') {
              window.okbmHydratePackingHistoryAfterServer(supaFeeds, null, { failed: false });
            }
            if (isStale()) return null;
            if (typeof window.fetchUserFeedLikesFromServer === 'function') {
              window.fetchUserFeedLikesFromServer();
            }
          } else {
            var existingIds = new Set((window.__allLoadedFeeds || []).map(function(f) { return String(f.id); }));
            var addedItems = [];
            supaFeeds.forEach(function(f) {
              if (f && f.id && !existingIds.has(String(f.id))) {
                window.__allLoadedFeeds.push(f);
                addedItems.push(f);
              }
            });
            window.__feedPaginationOffset = (window.__feedPaginationOffset || 0) + supaFeeds.length;
          }
          updateLocalStarsFromFeeds(supaFeeds);
        }

        if (!window.__okbmNickRepairDone && typeof window.okbmApplyNicknameToOwnPosts === 'function') {
          var restoredNick = (typeof window.okbmRestoreSavedNickname === 'function') ? window.okbmRestoreSavedNickname() : '';
          var repairProfile = safeGetJSON('user_profile', null);
          var repairNick = restoredNick || (repairProfile && repairProfile.nickname ? String(repairProfile.nickname).trim() : '');
          var repairId = repairProfile && repairProfile.id ? String(repairProfile.id).trim() : '';
          if (repairNick && repairId && window.okbmIsPlaceholderNick && !window.okbmIsPlaceholderNick(repairNick)) {
            window.__okbmNickRepairDone = true;
            window.okbmApplyNicknameToOwnPosts(repairNick, repairId);
          }
        }

        return supaFeeds || [];
      } catch (err) {
        if (err && err.name === 'AbortError') return null;
        console.warn('[RomanticHistory] Supabase 실시간 피드 조회 대기:', err);
        if (isStale()) return null;
        if (window.__okbmDeferHistoryHydrate && typeof window.okbmReconcileLocalFeedsWithServer === 'function') {
          try { await window.okbmReconcileLocalFeedsWithServer({ loadedFeeds: [] }); } catch (e) {}
        } else if (window.__okbmDeferHistoryHydrate && typeof window.okbmHydratePackingHistoryAfterServer === 'function') {
          window.okbmHydratePackingHistoryAfterServer([], null, { failed: true });
        }
      }
    }

    if (isStale()) return null;
    return window.__allLoadedFeeds || safeGetJSON('okbm_cached_community_feeds', []);
    } finally {
      if (fetchGen === _communityFeedsGen && _communityFeedsAbort && _communityFeedsAbort.signal === fetchSignal) {
        _communityFeedsAbort = null;
      }
    }
  };

  var VAULT_BOOT_FRESH_MS = 120000;

  window.okbmPrefetchVaultFeeds = function() {
    if (window.__okbmVaultBootPromise) return window.__okbmVaultBootPromise;
    var path = (typeof window.location !== 'undefined' && window.location.pathname) ? window.location.pathname : '';
    if (path.indexOf('map.html') !== -1) return Promise.resolve(null);
    window.__okbmVaultBootState = 'pending';
    window.__okbmVaultBootPromise = (async function() {
      try {
        if (typeof window.okbmEnsureUgcSafetyFromServer === 'function') {
          try { await window.okbmEnsureUgcSafetyFromServer(); } catch (eSafe) {}
        }
        var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
        var targetKey = window.SUPABASE_ANON_KEY || '';
        if (!targetUrl || !targetKey) {
          window.__okbmVaultBootState = 'failed';
          return null;
        }
        var headers = (typeof window.okbmPublicRestHeaders === 'function')
          ? window.okbmPublicRestHeaders()
          : {
            'apikey': targetKey,
            'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + targetKey)),
            'Content-Type': 'application/json'
          };
        var profile = safeGetJSON('user_profile', null);
        var currentUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
        var projectionColumns = 'id,user_id,author,author_photo,instagram,spot,spot_id,elevation,weight_kg,date,memo,photos,photo,photo_memos_json,ready_shot_photo,ready_shot_mode,ready_shot_pos_x,ready_shot_pos_y,ready_shot_scale,template_id,items,likes_count,comments_count,last_comment,plogging_photo,is_published,feed_type,created_at';
        var filterParam = currentUserId
          ? ('&or=(is_published.eq.true,user_id.eq.' + encodeURIComponent(currentUserId) + ')')
          : '&is_published=eq.true';
        var queryUrl = targetUrl + '/rest/v1/feeds?select=' + projectionColumns + filterParam + '&order=date.desc.nullslast,created_at.desc&offset=0&limit=10';
        var res = await ((typeof window.okbmPublicFetch === 'function')
          ? window.okbmPublicFetch(queryUrl, { headers: headers })
          : fetch(queryUrl, { headers: headers }));
        if (!res || !res.ok) {
          window.__okbmVaultBootState = 'failed';
          return null;
        }
        var rows = await res.json();
        if (!Array.isArray(rows)) rows = [];
        rows = rows.filter(function(row) {
          if (!row) return false;
          var rowUserId = String(row.user_id || row.userId || '').trim();
          var isOwner = (currentUserId && rowUserId && currentUserId === rowUserId);
          if (isOwner) return true;
          if (window.okbmIsExplicitlyPrivate && window.okbmIsExplicitlyPrivate(row)) return false;
          return true;
        });
        window.__okbmVaultBootFeeds = rows;
        window.__okbmVaultBootAt = Date.now();
        window.__okbmVaultBootState = 'server';
        return rows;
      } catch (eBoot) {
        window.__okbmVaultBootState = 'failed';
        return null;
      }
    })();
    return window.__okbmVaultBootPromise;
  };

  // 낭만 피드에 최신 글 2개마다 예전 글 1개를 끼운다(대표님 11-05, 전에는 5개마다).
  // 예전 글 = 다녀온 날짜가 90일 넘은 공개 글. 좋아요·댓글이 많을수록 자주 뽑히고, 같은 날엔 모두 같은 순서(날짜를 씨앗으로).
  // 가벼운 목록(id·날짜·좋아요)으로 고른 뒤 고른 글만 통째로 받는다. 고른 id는 하루 동안 저장해 목록을 다시 받지 않는다.
  var OLD_PICK_EVERY = 2;
  var OLD_PICK_MIN_AGE_DAYS = 90;
  var OLD_PICK_POOL = 40; // 2개마다라 하루 뽑는 예전 글도 늘린다(최신 80개까지 채움)
  var OLD_PICK_STORE_KEY = 'okbm_old_picks_v2'; // 개수를 늘려 오늘 저장한 20개 목록을 새로 뽑게
  window.__okbmOldPickRows = window.__okbmOldPickRows || [];
  window.__okbmOldPickIds = window.__okbmOldPickIds || new Set();

  function okbmOldPickDayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function okbmSeededRandom(seedText) {
    var h = 2166136261;
    for (var i = 0; i < seedText.length; i++) {
      h ^= seedText.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return function() {
      h = (h + 0x6D2B79F5) | 0;
      var t = Math.imul(h ^ (h >>> 15), 1 | h);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // 무게 있는 섞기: 점수 = 난수^(1/무게). 그다음 같은 사람이 연달아 나오지 않게 한 칸씩 미룬다.
  function okbmChooseOldPicks(rows, dayKey) {
    var cutoff = Date.now() - OLD_PICK_MIN_AGE_DAYS * 86400000;
    var rand = okbmSeededRandom('okbm-old-' + dayKey);
    var scored = rows.filter(function(r) {
      var t = window.getRecordDateNum(r);
      return r && r.id && t && t < cutoff;
    }).map(function(r) {
      var w = 1 + (Number(r.likes_count) || 0) + 2 * (Number(r.comments_count) || 0);
      return { row: r, key: Math.pow(rand(), 1 / w) };
    }).sort(function(a, b) { return b.key - a.key; }).map(function(s) { return s.row; });

    var out = [];
    var waiting = [];
    scored.forEach(function(r) {
      var last = out.length ? out[out.length - 1] : null;
      if (last && last.user_id && last.user_id === r.user_id) { waiting.push(r); return; }
      out.push(r);
      for (var w = 0; w < waiting.length; w++) {
        if (waiting[w].user_id !== r.user_id) { out.push(waiting.splice(w, 1)[0]); break; }
      }
    });
    return out.concat(waiting).slice(0, OLD_PICK_POOL).map(function(r) { return String(r.id); });
  }

  window.okbmLoadOldPicks = function() {
    if (window.__okbmOldPickPromise) return window.__okbmOldPickPromise;
    window.__okbmOldPickPromise = (async function() {
      var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
      var targetKey = window.SUPABASE_ANON_KEY || '';
      if (!targetKey) return [];
      var headers = (typeof window.okbmPublicRestHeaders === 'function')
        ? window.okbmPublicRestHeaders()
        : {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + targetKey)),
          'Content-Type': 'application/json'
        };
      var doFetch = function(url) {
        return (typeof window.okbmPublicFetch === 'function') ? window.okbmPublicFetch(url, { headers: headers }) : fetch(url, { headers: headers });
      };
      try {
        var dayKey = okbmOldPickDayKey();
        var stored = safeGetJSON(OLD_PICK_STORE_KEY, null);
        var ids = (stored && stored.day === dayKey && Array.isArray(stored.ids)) ? stored.ids : null;
        if (!ids) {
          var listRes = await doFetch(targetUrl + '/rest/v1/feeds?select=id,user_id,date,likes_count,comments_count&is_published=eq.true&limit=1000');
          if (!listRes || !listRes.ok) return [];
          var lite = await listRes.json();
          ids = okbmChooseOldPicks(Array.isArray(lite) ? lite : [], dayKey);
          try { localStorage.setItem(OLD_PICK_STORE_KEY, JSON.stringify({ day: dayKey, ids: ids })); } catch (eStore) {}
        }
        if (!ids.length) return [];
        var projectionColumns = 'id,user_id,author,author_photo,instagram,spot,spot_id,elevation,weight_kg,date,memo,photos,photo,photo_memos_json,ready_shot_photo,ready_shot_mode,ready_shot_pos_x,ready_shot_pos_y,ready_shot_scale,template_id,items,likes_count,comments_count,last_comment,plogging_photo,is_published,feed_type,created_at';
        var inList = ids.map(function(id) { return '"' + String(id).replace(/"/g, '') + '"'; }).join(',');
        var rowRes = await doFetch(targetUrl + '/rest/v1/feeds?select=' + projectionColumns + '&is_published=eq.true&id=in.(' + encodeURIComponent(inList) + ')');
        if (!rowRes || !rowRes.ok) return [];
        var rows = await rowRes.json();
        var byId = {};
        (Array.isArray(rows) ? rows : []).forEach(function(r) {
          if (r && r.id && !(window.okbmIsExplicitlyPrivate && window.okbmIsExplicitlyPrivate(r))) byId[String(r.id)] = r;
        });
        var ordered = ids.map(function(id) { return byId[id]; }).filter(Boolean);
        window.__okbmOldPickRows = ordered;
        window.__okbmOldPickIds = new Set(ordered.map(function(r) { return String(r.id); }));
        // 피드가 이미 열려 있으면 보던 자리를 지키며 끼워 넣는다
        if (ordered.length && window.__okbmHistoryModalOpen && typeof window.renderHistoryStage === 'function') {
          window.renderHistoryStage(false, { sync: true });
        }
        return ordered;
      } catch (eOld) {
        console.warn('[romantic-history.js:okbmLoadOldPicks]', eOld);
        return [];
      }
    })();
    return window.__okbmOldPickPromise;
  };

  // 최신순 목록(chrono)에 예전 글을 끼운다. 이미 보인 최신 글 수·예전 글 수를 받아 이어서 끼울 수 있다(더 불러오기).
  window.okbmInterleaveOldPicks = function(chrono, picks, chronoBefore, picksBefore, isEnd) {
    var out = [];
    var n = chronoBefore || 0;
    var p = picksBefore || 0;
    chrono.forEach(function(item) {
      out.push(item);
      n += 1;
      if (n % OLD_PICK_EVERY === 0 && p < picks.length) {
        out.push(picks[p]);
        p += 1;
      }
    });
    if (isEnd) {
      for (; p < picks.length; p++) out.push(picks[p]);
    }
    return out;
  };

  // 플로깅 피드는 맨 앞에 하나, 그 뒤로 카드 4장마다 하나씩 끼운다(대표님 11-16). 다 끼우면 그 뒤는 원래 순서.
  // 공개 플로깅 피드를 다녀온 날짜 최신순으로 따로 받아, 날짜 자리에서는 빼고 이 자리에만 둔다.
  var PLOG_PICK_POOL = 30;
  window.__okbmPlogPickRows = window.__okbmPlogPickRows || [];
  window.__okbmPlogPickIds = window.__okbmPlogPickIds || new Set();

  window.okbmLoadPlogPicks = function() {
    if (window.__okbmPlogPickPromise) return window.__okbmPlogPickPromise;
    window.__okbmPlogPickPromise = (async function() {
      var targetUrl = window.SUPABASE_URL || 'https://qnumfecythtqtrxeasys.supabase.co';
      var targetKey = window.SUPABASE_ANON_KEY || '';
      if (!targetKey) return [];
      var headers = (typeof window.okbmPublicRestHeaders === 'function')
        ? window.okbmPublicRestHeaders()
        : {
          'apikey': targetKey,
          'Authorization': (typeof window.okbmPublicBearer === 'function' ? window.okbmPublicBearer() : ('Bearer ' + targetKey)),
          'Content-Type': 'application/json'
        };
      var projectionColumns = 'id,user_id,author,author_photo,instagram,spot,spot_id,elevation,weight_kg,date,memo,photos,photo,photo_memos_json,ready_shot_photo,ready_shot_mode,ready_shot_pos_x,ready_shot_pos_y,ready_shot_scale,template_id,items,likes_count,comments_count,last_comment,plogging_photo,is_published,feed_type,created_at';
      var url = targetUrl + '/rest/v1/feeds?select=' + projectionColumns + '&is_published=eq.true&plogging_photo=like.https*&order=date.desc.nullslast,created_at.desc&limit=' + PLOG_PICK_POOL;
      try {
        var res = (typeof window.okbmPublicFetch === 'function') ? await window.okbmPublicFetch(url, { headers: headers }) : await fetch(url, { headers: headers });
        if (!res || !res.ok) return [];
        var rows = await res.json();
        var ordered = (Array.isArray(rows) ? rows : []).filter(function(r) {
          return r && r.id && !(window.okbmIsExplicitlyPrivate && window.okbmIsExplicitlyPrivate(r));
        });
        window.__okbmPlogPickRows = ordered;
        window.__okbmPlogPickIds = new Set(ordered.map(function(r) { return String(r.id); }));
        if (ordered.length && window.__okbmHistoryModalOpen && typeof window.renderHistoryStage === 'function') {
          window.renderHistoryStage(false, { sync: true });
        }
        return ordered;
      } catch (ePlog) {
        console.warn('[romantic-history.js:okbmLoadPlogPicks]', ePlog);
        return [];
      }
    })();
    return window.__okbmPlogPickPromise;
  };

  // list는 예전 글까지 끼운 목록. cardsBefore = 이미 보인 플로깅 아닌 카드(새 글·예전 글) 수. 0이면 맨 앞에도 하나 둔다.
  // 플로깅 피드 사이에 카드가 4장 오게 한다(대표님 11-16). 예전 글도 한 장으로 센다.
  var PLOG_PICK_EVERY = 4;
  window.okbmInterleavePlogPicks = function(list, plogs, cardsBefore, isEnd) {
    var out = [];
    var n = cardsBefore || 0;
    var p = 0;
    if (n === 0 && plogs.length) out.push(plogs[p++]);
    list.forEach(function(item) {
      out.push(item);
      n += 1;
      if (n % PLOG_PICK_EVERY === 0 && p < plogs.length) out.push(plogs[p++]);
    });
    if (isEnd) {
      for (; p < plogs.length; p++) out.push(plogs[p]);
    }
    return out;
  };

  if (typeof window.location === 'undefined' || String(window.location.pathname || '').indexOf('map.html') === -1) {
    window.okbmPrefetchVaultFeeds();
    window.okbmLoadOldPicks();
    window.okbmLoadPlogPicks();
  }

  window.fetchMoreCommunityFeeds = async function() {
    if (!window.__okbmHistoryModalOpen) return;
    if (window.__isFetchingMoreFeeds || window.__feedHasMore === false) return;
    if (_communityFeedsAbort && !_communityFeedsAbort.signal.aborted) return;
    window.__isFetchingMoreFeeds = true;

    var reelContainer = document.getElementById('reelsVerticalContainer');
    // 끼워 넣은 예전 글은 서버 페이지 자리에 세지 않는다
    var currentRenderedCount = reelContainer ? reelContainer.querySelectorAll('.reel-page-snap:not([data-vault-intro]):not([data-old-pick]):not([data-plog-pick])').length : 0;
    var offset = Math.max(currentRenderedCount, window.__feedPaginationOffset || 0);

    try {
      var nextBatch = await window.fetchCommunityFeeds(false, offset, 5);
      if (!window.__okbmHistoryModalOpen) return;
      if (nextBatch == null) return;
      if (Array.isArray(nextBatch) && nextBatch.length > 0) {
        if (typeof window.appendNewFeedCardsToReels === 'function') {
          window.appendNewFeedCardsToReels(nextBatch);
        }
      } else {
        window.__feedHasMore = false;
        if (typeof window.appendNewFeedCardsToReels === 'function') window.appendNewFeedCardsToReels([]);
      }
    } catch (err) {
      console.warn('[romantic-history.js:fetchMoreCommunityFeeds]', err);
    } finally {
      window.__isFetchingMoreFeeds = false;
    }
  };

  window.switchHistoryFeedTab = async function(tab) {
    if (window.activeHistoryFeedTab === tab) return;
    window.activeHistoryFeedTab = tab;

    // 🌊 [부드러운 크로스페이드 1단계]: 기존 화면을 80ms 동안 자연스럽게 페이드아웃
    var container = document.getElementById('reelsVerticalContainer');
    if (container) {
      container.style.transition = 'opacity 0.1s ease-out, transform 0.1s ease-out';
      container.style.opacity = '0.2';
      container.style.transform = 'scale(0.99)';
    }

    // 깜빡이는 로딩 스피너를 띄우지 않고 메모리/로컬 캐시로 즉각 렌더링
    setTimeout(function() {
      if (!window.__okbmHistoryModalOpen) return;
      if (typeof window.renderHistoryStage === 'function') {
        window.renderHistoryStage();
      }
      // 🌊 [부드러운 크로스페이드 2단계]: 새 탭 화면을 실크처럼 스르륵 페이드인
      var newContainer = document.getElementById('reelsVerticalContainer');
      if (newContainer) {
        newContainer.style.opacity = '0.2';
        newContainer.style.transform = 'scale(0.99)';
        newContainer.offsetHeight; // Reflow 강제하여 트랜지션 보장
        newContainer.style.transition = 'opacity 0.18s cubic-bezier(0.16, 1, 0.3, 1), transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)';
        newContainer.style.opacity = '1';
        newContainer.style.transform = 'scale(1)';
      }
    }, 80);

    // 이미 떠 있는 카드는 유지하고, 서버에서 달라진 글만 끼워 넣는다.
    window.fetchCommunityFeeds(true).then(function(feeds) {
      if (!window.__okbmHistoryModalOpen) return;
      if (feeds == null) return;
      if (typeof window.renderHistoryStage === 'function') {
        window.renderHistoryStage(false, { sync: true });
      }
    }).catch(function() {});
  };

  // 🔄 [피드 스트림 2단 직통 토글]: 전체피드 ⇄ 내 보관함 1:1 스위치
  window.toggleFeedStreamMode = function(e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
    var currentMode = window.activeHistoryFeedTab || 'explore';

    if (currentMode === 'explore') {
      if (!isLogged) {
        if (typeof showToast === 'function') showToast('내 보관함은 로그인 후 이용할 수 있습니다.', 'info', 2200, { html: HISTORY_TOAST_VEC.lock });
        if (typeof openLoginModal === 'function') openLoginModal();
        return;
      }
      window.switchHistoryFeedTab('my');
    } else {
      window.switchHistoryFeedTab('explore');
    }
  };


 // 🔘 [인스타그램 가로 슬라이더 도트 & 사진별 120자 고정 3줄 메모 실시간 동기화]
  if (!window.__okbmSlideWidthGenBound) {
    window.__okbmSlideWidthGenBound = true;
    window.__okbmSlideWidthGen = 0;
    window.addEventListener('resize', function() { window.__okbmSlideWidthGen++; });
    window.addEventListener('orientationchange', function() { window.__okbmSlideWidthGen++; });
  }

  function splitFeedPhotoCredit(text) {
    var raw = String(text || '').replace(/\r\n/g, '\n').trim();
    var matched = raw.match(/^📷\s*사진\s*[:：]\s*@?([A-Za-z0-9._]{1,30})(?:\s*\n+|\s+|$)/);
    if (!matched) return { handle: '', body: raw };
    return { handle: matched[1], body: raw.slice(matched[0].length).trim() };
  }

  function okbmFeedCreditAccount(userId, authorName) {
    var uid = String(userId || '').trim();
    var author = String(authorName || '').trim();
    return uid === 'kakao_5060259862' || uid === 'official_romanticroute' || author === '낭만루트';
  }

  window.updateCarouselFeedState = function(container, cardId) {
    if (!container || !cardId) return;

    var gen = window.__okbmSlideWidthGen || 0;
    var width = (container._okbmSlideWidthGen === gen) ? container._okbmSlideWidth : 0;
    if (!width) {
      width = container.offsetWidth;
      container._okbmSlideWidth = width;
      container._okbmSlideWidthGen = gen;
    }
    if (!width) return;
    var scrollLeft = container.scrollLeft;
    var curIdx = Math.round(scrollLeft / width);
    if (container._okbmSlideIdx === curIdx) return;
    container._okbmSlideIdx = curIdx;

    var countEl = document.getElementById('photoCount_' + cardId);
    var countCur = countEl && countEl.querySelector('.okbm-photo-count-cur');
    if (countCur) countCur.textContent = String(curIdx + 1);

    var wrap = document.getElementById('dotsWrap_' + cardId);
    if (wrap) {
      var dots = wrap.children;
      for (var i = 0; i < dots.length; i++) {
        var on = (i === curIdx);
        if (on) {
          dots[i].style.width = '14px';
          dots[i].style.background = '#ffffff';
          dots[i].style.boxShadow = '0 0 8px rgba(255,255,255,0.9)';
        } else {
          dots[i].style.width = '5px';
          dots[i].style.background = 'rgba(255,255,255,0.35)';
          dots[i].style.boxShadow = 'none';
        }
      }
    }

    var memoEl = document.getElementById('feedPhotoMemoText_' + cardId);
    var cardRoot = document.getElementById('feedSnapCard_' + cardId);
    if (memoEl && cardRoot && cardRoot.dataset.photoMemos) {
      try {
        var memos = JSON.parse(cardRoot.dataset.photoMemos);
        if (!Array.isArray(memos)) memos = [];
        var filledCount = memos.filter(function(m) { return String(m || '').trim(); }).length;
        var curText = (memos[curIdx] !== undefined) ? String(memos[curIdx] || '').trim() : '';
        if (filledCount <= 1) {
          if (!curText && cardRoot.dataset.defaultMemo) curText = String(cardRoot.dataset.defaultMemo || '').trim();
          if (!curText && memos[0]) curText = String(memos[0] || '').trim();
        }
        if (memoEl.getAttribute('data-strip-credit') === '1') {
          curText = splitFeedPhotoCredit(curText).body;
        }
        if (memoEl._okbmMemoIdx === curIdx && memoEl._okbmMemoText === curText) return;
        memoEl._okbmMemoIdx = curIdx;
        memoEl._okbmMemoText = curText;
        memoEl.innerHTML = curText
          ? escapeHtml(curText)
          : '<span style="color:#475569;">등록된 사진 메모가 없습니다.</span>';
      } catch (err) { console.warn('[romantic-history.js:updateCarouselFeedState parse]', err); }
    }
  };

 window.updateCarouselDots = window.updateCarouselFeedState;

  // 피드 사진 두 손가락 확대(인스타처럼): 벌리면 사진이 화면 위로 떠서 손가락을 따라 커지고, 손을 떼면 제자리로 돌아간다.
  // 아래 탭 줄(z 최대)도 덮도록 같은 층에 나중에 붙인다. 한 번 누르기(카드 뒤집기)와 겹치지 않게 두 손가락일 때만 잡고, 끝난 뒤 따라오는 누름은 버린다.
  (function okbmBootFeedPinchZoom() {
    if (window.__okbmFeedPinchBooted) return;
    window.__okbmFeedPinchBooted = true;
    var pinch = null; // { img, clone, shade, d0, mx0, my0 }
    var dropClickUntil = 0;

    function gap(t) { return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY); }
    function mid(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 }; }

    function currentSlideImg(track) {
      var w = track.clientWidth;
      if (!w) return null;
      var slide = track.children[Math.round(track.scrollLeft / w)];
      return slide ? slide.querySelector('img.reel-photo-target') : null;
    }

    function begin(img, touches) {
      var r = img.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      var m = mid(touches);
      var shade = document.createElement('div');
      shade.style.cssText = 'position:fixed; inset:0; z-index:2147483647; background:#000000; opacity:0; pointer-events:none;';
      var clone = document.createElement('img');
      clone.src = img.currentSrc || img.src;
      clone.alt = '';
      clone.style.cssText = 'position:fixed; left:' + r.left + 'px; top:' + r.top + 'px; width:' + r.width + 'px; height:' + r.height + 'px; max-width:none; max-height:none; margin:0; object-fit:' + (getComputedStyle(img).objectFit || 'contain') + '; z-index:2147483647; pointer-events:none; transform-origin:' + (m.x - r.left) + 'px ' + (m.y - r.top) + 'px; will-change:transform;';
      document.body.appendChild(shade);
      document.body.appendChild(clone);
      img.style.visibility = 'hidden';
      pinch = { img: img, clone: clone, shade: shade, d0: gap(touches) || 1, mx0: m.x, my0: m.y };
      return true;
    }

    function move(touches) {
      var s = Math.max(1, Math.min(4, gap(touches) / pinch.d0));
      var m = mid(touches);
      pinch.clone.style.transform = 'translate(' + (m.x - pinch.mx0) + 'px,' + (m.y - pinch.my0) + 'px) scale(' + s + ')';
      pinch.shade.style.opacity = String(Math.min(0.85, (s - 1) * 0.9));
    }

    function finish() {
      var p = pinch;
      pinch = null;
      dropClickUntil = Date.now() + 450;
      p.clone.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)';
      p.shade.style.transition = 'opacity 0.22s ease';
      p.clone.style.transform = 'none';
      p.shade.style.opacity = '0';
      setTimeout(function() {
        p.img.style.visibility = '';
        if (p.clone.parentNode) p.clone.parentNode.removeChild(p.clone);
        if (p.shade.parentNode) p.shade.parentNode.removeChild(p.shade);
      }, 240);
    }

    document.addEventListener('touchstart', function(e) {
      if (pinch || e.touches.length !== 2) return;
      var track = e.target && e.target.closest ? e.target.closest('.reel-horizontal-track') : null;
      var img = track && currentSlideImg(track);
      if (!img || !begin(img, e.touches)) return;
      if (e.cancelable) e.preventDefault();
    }, { passive: false, capture: true });

    document.addEventListener('touchmove', function(e) {
      if (!pinch) return;
      if (e.cancelable) e.preventDefault();
      if (e.touches.length >= 2) move(e.touches);
    }, { passive: false, capture: true });

    function onTouchEnd(e) {
      if (pinch && e.touches.length < 2) finish();
    }
    document.addEventListener('touchend', onTouchEnd, true);
    document.addEventListener('touchcancel', onTouchEnd, true);

    document.addEventListener('click', function(e) {
      if (Date.now() < dropClickUntil) { e.preventDefault(); e.stopPropagation(); }
    }, true);
  })();

  function okbmFeedSpotPillLabel(name, spotId) {
    var sid = String(spotId || '').trim();
    if (sid) {
      try {
        var found = okbmFindSpotInPoolById(okbmCollectMasterSpotPool(), sid);
        if (found) {
          var main = String(found.spot_main || found.name || '').replace(/\s*\(.*?\)/g, '').trim();
          var sub = String(found.spot_sub || '').trim();
          if (main && sub && main.indexOf(sub) === -1) return main + ' ' + sub;
          if (main) return main;
        }
      } catch (ePill) {}
    }
    var raw = String(name || '').trim();
    var paren = '';
    var parenMatch = raw.match(/\(([^)]+)\)/);
    if (parenMatch) paren = String(parenMatch[1] || '').trim();
    var s = raw
      .replace(/\s*\(.*?\)/g, ' ')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    s = s.replace(/^(강원|경기|인천|충북|충남|전북|전남|경북|경남|제주|서울|세종|울산|부산|대구|광주|대전)\s+/, '');
    s = s.replace(/^[가-힣]{2,12}(?:시|군|구)\s+/, '');
    if (s && paren && s.indexOf(paren) === -1) return (s + ' ' + paren).trim();
    return s || raw;
  }

  function okbmFeedSpotPillHtml(name, spotId) {
    var safeSpot = escapeHtml(name || '');
    var safeSpotId = escapeHtml(spotId || '');
    var safeLabel = escapeHtml(okbmFeedSpotPillLabel(name, spotId));
    return '<button type="button" class="js-feed-spot-map" data-spot="' + safeSpot + '" data-spot-id="' + safeSpotId + '" onclick="event.preventDefault(); event.stopPropagation(); window.navigateToSpotMap(this.dataset.spot, event, this.dataset.spotId);" aria-label="' + safeLabel + ' 위치 보기" style="display:inline-flex; align-items:center; align-self:flex-start; width:fit-content; max-width:100%; flex:0 1 auto; box-sizing:border-box; min-height:16px; gap:3px; margin:0; padding:0; border:0; background:none; color:#ffffff; font:inherit; font-size:0.78rem; font-weight:700; letter-spacing:-0.02em; line-height:1; cursor:pointer; text-align:left; white-space:nowrap; text-shadow:0 1px 4px rgba(0,0,0,0.85); pointer-events:auto; position:relative; z-index:401; touch-action:manipulation;">' +
      '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0; filter:drop-shadow(0 1px 2px rgba(0,0,0,0.8));"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>' +
      '<span style="min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + safeLabel + '</span>' +
      '<span aria-hidden="true" style="flex-shrink:0; opacity:0.7; margin-left:1px;">›</span>' +
    '</button>';
  }

  // 피드 위쪽 날짜: '2026.10.23' → '10월 23일', 올해가 아니면 '2025년 10월 23일'
  function okbmFeedHeaderDate(raw) {
    var m = String(raw || '').match(/(\d{4})\D(\d{1,2})\D(\d{1,2})/);
    if (!m) return String(raw || '');
    var md = Number(m[2]) + '월 ' + Number(m[3]) + '일';
    return String(new Date().getFullYear()) === m[1] ? md : (m[1] + '년 ' + md);
  }

  function okbmBuildReelHeaderBarHtml(authorName, recordUserId, avatarMarkup, tripDate, spotName, canNavigateSpot, extraRightHtml, spotId, plogged) {
    var safeAuthor = escapeHtml(authorName || '낭만백패커');
    var safeUserId = escapeHtml(recordUserId || '');
    var safeSpot = escapeHtml(spotName || '나의 힐링 스팟');
    var safeDate = escapeHtml(okbmFeedHeaderDate(tripDate));
    var textShadowStyle = 'text-shadow:0 1px 4px rgba(0,0,0,0.95), 0 2px 8px rgba(0,0,0,0.7);';
    var spotRow = canNavigateSpot
      ? okbmFeedSpotPillHtml(spotName, spotId)
      : ('<span style="font-size:0.74rem; font-weight:800; color:#f1f5f9; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; line-height:1.3; ' + textShadowStyle + '">' + safeSpot + '</span>');

    return '<div class="reel-header-row" style="position:absolute !important; top:var(--okbm-status-top) !important; left:0 !important; right:0 !important; height:auto !important; min-height:52px !important; padding-top:6px !important; padding-left:14px !important; padding-right:14px !important; padding-bottom:12px !important; box-sizing:border-box !important; z-index:400 !important; isolation:isolate !important; transform:none !important; -webkit-transform:none !important; content-visibility:visible !important; background:linear-gradient(to bottom, rgba(0, 0, 0, 0.62) 0%, rgba(0, 0, 0, 0.28) 60%, transparent 100%) !important; padding-bottom:28px !important; border-bottom:none !important; pointer-events:none !important;">' +
      '<div style="display:flex; align-items:center; gap:10px; min-width:0; flex:1;">' +
        '<button type="button" data-author="' + safeAuthor + '" data-user-id="' + safeUserId + '" data-metric-click="feat_user_feed_open" onclick="event.stopPropagation(); window.openUserFeedCollectionModal(this.dataset.author, this.dataset.userId, \'route\');" style="width:36px; height:36px; border-radius:50%; overflow:hidden; background:#1e293b; border:1.5px solid rgba(186,230,253,0.35); padding:0; cursor:pointer; flex-shrink:0; box-shadow:0 2px 8px rgba(0,0,0,0.7); pointer-events:auto; position:relative; z-index:401;" title="' + safeAuthor + '님의 피드 모아보기">' +
          avatarMarkup +
        '</button>' +
        '<div style="display:flex; flex-direction:column; justify-content:center; min-width:0; flex:1;">' +
          '<div style="display:flex; align-items:center; gap:5px; min-width:0; line-height:1.2; margin-bottom:2px;">' +
            '<span style="font-size:0.9rem; font-weight:900; color:#ffffff; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; ' + textShadowStyle + '">' + safeAuthor + '</span>' +
            (safeDate ? '<span style="font-size:0.74rem; font-weight:600; color:rgba(255,255,255,0.78); flex-shrink:0; ' + textShadowStyle + '">· ' + safeDate + '</span>' : '') +
            // H19 플로깅한 피드: 날짜 옆에 플로깅 표시 (모양은 badge-ring.js CSS)
            (plogged && typeof window.okbmPlogIcon === 'function' ? '<span class="okbm-plog-chip">' + window.okbmPlogIcon() + '플로깅</span>' : '') +
          '</div>' +
          spotRow +
        '</div>' +
      '</div>' +
      (extraRightHtml ? ('<div style="display:flex; align-items:center; gap:6px; flex-shrink:0; filter:drop-shadow(0 1px 3px rgba(0,0,0,0.8)); pointer-events:auto; position:relative; z-index:401;">' + extraRightHtml + '</div>') : '') +
    '</div>';
  }

  window.okbmPaintFollowButtons = function(userId, author, isFollowing) {
    var keys = [String(userId || '').trim(), String(author || '').trim()].filter(Boolean);
    if (!keys.length) return;
    document.querySelectorAll('button[data-user-id], button[data-raw-key], button[data-author]').forEach(function(btn) {
      var vals = [
        String(btn.getAttribute('data-user-id') || '').trim(),
        String(btn.getAttribute('data-raw-key') || '').trim(),
        String(btn.getAttribute('data-author') || '').trim()
      ];
      var hit = false;
      for (var k = 0; k < keys.length; k++) {
        if (vals.indexOf(keys[k]) !== -1) { hit = true; break; }
      }
      if (!hit) return;
      var onclick = btn.getAttribute('onclick') || '';
      if (onclick.indexOf('toggleFollowUser') === -1) return;

      if (btn.querySelector('svg')) {
        if (isFollowing) {
          btn.style.background = 'rgba(52,211,153,0.15)';
          btn.style.borderColor = '#34d399';
          btn.style.color = '#34d399';
          var svg = btn.querySelector('svg');
          if (svg) svg.innerHTML = '<polyline points="20 6 9 17 4 12"/>';
        } else {
          btn.style.background = 'rgba(255,255,255,0.08)';
          btn.style.borderColor = 'rgba(255,255,255,0.22)';
          btn.style.color = '#ffffff';
          var svg2 = btn.querySelector('svg');
          if (svg2) svg2.innerHTML = '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>';
        }
      }
    });
  };

  function okbmCollectFeedFieldPhotos(record) {
    var rec = record || {};
    var tmplPhoto = rec.readyShotPhoto || rec.customTemplatePhoto || rec.ready_shot_photo || '';
    var list = (typeof getRecordPhotos === 'function') ? getRecordPhotos(rec) : (Array.isArray(rec.photos) ? rec.photos : []);
    return (Array.isArray(list) ? list : []).filter(function(p) {
      return p && p !== tmplPhoto;
    });
  }

  // 플로깅 사진은 현장 사진 맨 끝에 한 장 더 붙인다(대표님 11-06). 10장 제한과 따로라 9장이면 10장, 10장이면 11장이 된다.
  // 현장 사진이 없는 기록은 빈 화면·READY SHOT 흐름을 그대로 두려고 붙이지 않는다.
  function okbmFeedPlogPhoto(record) {
    var u = String((record && (record.ploggingPhoto || record.plogging_photo)) || '').trim();
    return u.indexOf('https://') === 0 ? u : '';
  }
  function okbmAppendPlogPhoto(list, record) {
    var plog = okbmFeedPlogPhoto(record);
    if (!plog || !list.length || list.indexOf(plog) !== -1) return list;
    return list.concat([plog]);
  }
  var OKBM_PLOG_SLIDE_MEMO = '플로깅했어요 · 박지 주변 쓰레기를 주워 왔어요.';
  function okbmPlogSlidePillHtml() {
    var icon = typeof window.okbmPlogIcon === 'function' ? window.okbmPlogIcon() : '';
    return '<span class="okbm-plog-pill" style="position:absolute; left:10px; bottom:30px; z-index:4; pointer-events:none; display:inline-flex; align-items:center; gap:5px; padding:5px 10px 5px 8px; border-radius:999px; background:rgba(4,30,20,0.82); border:1px solid rgba(52,211,153,0.45); color:#a7f3d0; font-size:0.72rem; font-weight:800;">' + icon + '플로깅 인증</span>';
  }

  function okbmBuildEmptyFieldPhotoCtaHtml(spotName, recordId) {
    var cardPureId = String(recordId || '').trim();
    return '<div style="width:100%; height:100%; display:flex; flex-direction:column; justify-content:center; align-items:center; padding:24px 18px; box-sizing:border-box; text-align:center; background:#000000; pointer-events:none;">' +
      '<div style="display:flex; flex-direction:column; align-items:center; gap:12px; padding:20px; pointer-events:none;">' +
        '<button type="button" data-record-id="' + escapeHtml(cardPureId) + '" onclick="event.stopPropagation();  window.openRichAfterTripModal(window.okbmFindFeedRecord(this.dataset.recordId));" style="pointer-events:auto; width:58px; height:58px; border-radius:50%; background:rgba(255,255,255,0.06); border:1.5px solid rgba(255,255,255,0.22); display:flex; align-items:center; justify-content:center; color:#e2e8f0; box-shadow:0 4px 18px rgba(0,0,0,0.5); cursor:pointer; padding:0; outline:none; transition:transform 0.15s ease, background 0.15s ease;" onmousedown="this.style.transform=\'scale(0.92)\'; this.style.background=\'rgba(255,255,255,0.14)\';" onmouseup="this.style.transform=\'scale(1)\'; this.style.background=\'rgba(255,255,255,0.06)\';" ontouchstart="this.style.transform=\'scale(0.92)\'; this.style.background=\'rgba(255,255,255,0.14)\';" ontouchend="this.style.transform=\'scale(1)\'; this.style.background=\'rgba(255,255,255,0.06)\';">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:26px; height:26px; pointer-events:none;"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' +
        '</button>' +
        '<div style="font-size:1.02rem; font-weight:900; color:#ffffff;">' + escapeHtml(spotName || '나의 힐링 스팟') + '</div>' +
        '<div style="font-size:0.74rem; color:#94a3b8; line-height:1.5; word-break:keep-all;">아이콘을 터치하여 사진을 등록하거나,<br>카드를 탭하여 패킹 정보를 확인하세요.</div>' +
      '</div>' +
    '</div>';
  }

  // 사진이 두 장 넘으면 오른쪽 위 + 버튼(feed-extras.js, 36px·right 14px) 왼쪽에 '1/3' 알약. 넘기면 updateCarouselFeedState가 숫자를 바꾼다
  function okbmFeedPhotoCountHtml(cardId, total) {
    if (!(total > 1)) return '';
    return '<div id="photoCount_' + cardId + '" class="okbm-feed-photo-count" aria-label="사진 ' + total + '장" style="position:absolute; top:calc(var(--okbm-status-top) + 14px); right:58px; z-index:401; pointer-events:none; display:inline-flex; align-items:center; gap:4px; height:20px; padding:0 7px; border-radius:10px; background:rgba(0,0,0,0.55); border:1px solid rgba(255,255,255,0.22); color:#ffffff; font-size:0.66rem; font-weight:800; line-height:1; font-variant-numeric:tabular-nums; letter-spacing:0.02em;">' +
      '<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="14" height="14" rx="2.5"/><path d="M3 15V5.5A2.5 2.5 0 0 1 5.5 3H15"/></svg>' +
      '<span class="okbm-photo-count-cur">1</span><span style="color:rgba(255,255,255,0.6); font-weight:700;">/' + total + '</span>' +
    '</div>';
  }

  function okbmBuildReelPhotoFrontHtml(cardId, mediaItems, spotName, recordId, plogSrc) {
    var totalPhotosCount = Array.isArray(mediaItems) ? mediaItems.length : 0;
    var cardPureId = String(recordId || cardId || '').trim();
    var safeCardId = String(cardId || '');
    if (totalPhotosCount === 0) {
      return okbmBuildEmptyFieldPhotoCtaHtml(spotName, cardPureId);
    }

    var horizontalSlidesHtml = mediaItems.map(function(pUrl) {
      var isPlogSlide = Boolean(plogSrc) && pUrl === plogSrc;
      return '<div style="flex:0 0 100% !important; width:100% !important; min-width:100% !important; max-width:100% !important; height:100% !important; scroll-snap-align:start !important; position:relative; overflow:hidden; background:#000000; display:flex !important; align-items:center !important; justify-content:center !important; padding:0 !important; margin:0 !important;">' +
        '<img class="reel-photo-target" src="' + escapeHtml(okbmFastImageUrl(pUrl, 1080)) + '" loading="lazy" decoding="async" onload="if (window.applySmartPhotoFit) window.applySmartPhotoFit(this);" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:auto; height:auto; max-width:100%; max-height:100%; object-fit:contain; object-position:center center; display:block; background:#000000;" />' +
        (isPlogSlide ? okbmPlogSlidePillHtml() : '') +
      '</div>';
    }).join('');

    var dotsHtml = '';
    if (totalPhotosCount > 1) {
      var dotsItemsHtml = Array.from({ length: totalPhotosCount }).map(function(_, dIdx) {
        var dotW = (dIdx === 0) ? '12px' : '4px';
        var dotBg = (dIdx === 0) ? '#ffffff' : 'rgba(255,255,255,0.3)';
        var dotShadow = (dIdx === 0) ? 'box-shadow:0 0 6px rgba(255,255,255,0.8);' : '';
        return '<div class="carousel-dot-item" style="width:' + dotW + '; height:3.5px; border-radius:2px; background:' + dotBg + '; ' + dotShadow + ' transition:all 0.2s ease;"></div>';
      }).join('');
      dotsHtml = '<div id="dotsWrap_' + safeCardId + '" style="position:absolute; bottom:8px; left:50%; transform:translateX(-50%); z-index:5; display:flex; justify-content:center; align-items:center; gap:4px; height:14px; padding:0 8px; background:#0c1017; border-radius:10px; border:1px solid rgba(255,255,255,0.15); pointer-events:none;">' + dotsItemsHtml + '</div>';
    }

    return '<div class="reel-horizontal-track" data-okbm-card-id="' + escapeHtml(safeCardId) + '" onscroll="window.updateCarouselFeedState(this, this.dataset.okbmCardId);">' + horizontalSlidesHtml + '</div>' + dotsHtml;
  }

  window.okbmSyncFeedCardMedia = function(record) {
    if (!record) return false;
    var rec = (typeof window.normalizeHistoryRecord === 'function') ? window.normalizeHistoryRecord(record, 0) : record;
    var cleanCardId = String(rec.id || '').replace(/^["']|["']$/g, '').trim();
    if (!cleanCardId) return false;
    var cardIdEsc = typeof escapeHtml === 'function' ? escapeHtml(cleanCardId) : cleanCardId;
    var card = document.getElementById('feedSnapCard_' + cardIdEsc) || document.getElementById('feedSnapCard_' + cleanCardId);
    if (!card) return false;

    var mediaItems = okbmAppendPlogPhoto(okbmCollectFeedFieldPhotos(rec), rec);
    var front = card.querySelector('.postcard-face-front');
    if (!front) return false;

    var normalizePhotoSrc = function(u) {
      var raw = String(u || '').trim();
      if (!raw) return '';
      // 화면 주소(줄인 img.romanticroute.kr)·원래 주소(r2.dev)를 같은 것으로 보게, 카드가 그리는 주소(okbmBuildReelPhotoFrontHtml)와 같은 폭으로 맞춘다
      if (typeof okbmFastImageUrl === 'function') return String(okbmFastImageUrl(raw, 1080) || '').trim();
      return raw;
    };
    var existingSrcs = Array.prototype.map.call(front.querySelectorAll('.reel-horizontal-track .reel-photo-target'), function(img) {
      return normalizePhotoSrc(img.getAttribute('src') || '');
    }).filter(Boolean);
    var nextSrcs = mediaItems.map(function(u) { return normalizePhotoSrc(u); }).filter(Boolean);
    var plogSrc = okbmFeedPlogPhoto(rec) && mediaItems[mediaItems.length - 1] === okbmFeedPlogPhoto(rec) ? normalizePhotoSrc(okbmFeedPlogPhoto(rec)) : '';
    if (!nextSrcs.length && existingSrcs.length) return false;
    var photosChanged = existingSrcs.join('\n') !== nextSrcs.join('\n');

    if (photosChanged) {
      if (nextSrcs.length) {
        var flipWrap = card.querySelector('.postcard-3d-wrapper');
        if (flipWrap) {
          flipWrap.removeAttribute('data-no-flip');
          flipWrap.classList.remove('flipped');
        }
        var promptEl = card.querySelector('.ready-shot-memory-prompt');
        if (promptEl && promptEl.parentNode) promptEl.parentNode.removeChild(promptEl);

        var backFace = card.querySelector('.postcard-face-back');
        if (backFace) {
          var readyShotUrl = String(rec.readyShotPhoto || rec.ready_shot_photo || rec.customTemplatePhoto || '').trim();
          if (readyShotUrl && typeof window.generateReadyShotMarkup === 'function') {
            backFace.innerHTML = '<div class="postcard-template-container">' +
              window.generateReadyShotMarkup(rec, { photo: readyShotUrl }) +
              '</div>';
          }
        }
      }
      front.innerHTML = okbmBuildReelPhotoFrontHtml(cardIdEsc, nextSrcs, rec.spot || '나의 힐링 스팟', cleanCardId, plogSrc);
      var oldCount = card.querySelector('.okbm-feed-photo-count');
      if (oldCount && oldCount.parentNode) oldCount.parentNode.removeChild(oldCount);
      var countHtml = okbmFeedPhotoCountHtml(cardIdEsc, nextSrcs.length);
      if (countHtml) {
        var headRow = card.querySelector('.reel-header-row');
        if (headRow) headRow.insertAdjacentHTML('afterend', countHtml);
      }
      front.querySelectorAll('.reel-photo-target').forEach(function(img) {
        if (typeof window.applySmartPhotoFit === 'function') window.applySmartPhotoFit(img);
      });
    }

    var memo120 = window.okbmBlankAutoPackingCaption(rec.memo || rec.oneLineMemo || '', rec.spot).slice(0, 120);
    var photoMemosArr = (Array.isArray(rec.photoMemos) && rec.photoMemos.length > 0)
      ? rec.photoMemos.map(function(m) { return window.okbmBlankAutoPackingCaption(m, rec.spot); })
      : [memo120];
    while (photoMemosArr.length < nextSrcs.length) photoMemosArr.push('');
    if (plogSrc) photoMemosArr[nextSrcs.length - 1] = OKBM_PLOG_SLIDE_MEMO;
    card.setAttribute('data-photo-memos', JSON.stringify(photoMemosArr));
    var initialPhotoMemo = photoMemosArr[0] || memo120 || '';
    var memoEl = document.getElementById('feedPhotoMemoText_' + cardIdEsc) || document.getElementById('feedPhotoMemoText_' + cleanCardId);
    if (memoEl) {
      var syncMemo = initialPhotoMemo.trim();
      if (memoEl.getAttribute('data-strip-credit') === '1') syncMemo = splitFeedPhotoCredit(syncMemo).body;
      memoEl.innerHTML = syncMemo
        ? escapeHtml(syncMemo)
        : '<span style="color:#475569;">등록된 일지 메모가 없습니다.</span>';
    }
    return true;
  };

  function okbmReadyShotCardSig(record) {
    if (!record) return '';
    return [
      String(record.readyShotPhoto || '').trim(),
      record.readyShotMode || '',
      record.readyShotPosX,
      record.readyShotPosY,
      record.readyShotScale
    ].join('|');
  }

  function okbmPatchHistoryFeedRows(currentList, starsMap, starCounts, savedFeedsList, myUserId, savedNick) {
    if (!Array.isArray(currentList)) return;
    currentList.forEach(function(item, idx) {
      var record = window.normalizeHistoryRecord(item, idx);
      var cleanCardId = String(record.id || idx).replace(/^["']|["']$/g, '').trim();
      var cardIdEsc = escapeHtml(cleanCardId);
      var card = document.getElementById('feedSnapCard_' + cardIdEsc) || document.getElementById('feedSnapCard_' + cleanCardId);
      if (!card) return;

      // 사진 없이 먼저 저장된 기록에 READY SHOT 사진/구도가 나중에 들어오면 카드 전체를 다시 그린다
      if (card.getAttribute('data-ready-shot-sig') !== okbmReadyShotCardSig(record) &&
          typeof window.buildReelSingleSnapCardHtml === 'function' && card.parentNode) {
        var holder = document.createElement('template');
        holder.innerHTML = String(window.buildReelSingleSnapCardHtml(item, idx, {
          myUserId: myUserId,
          savedNick: savedNick,
          starsMap: starsMap,
          starCounts: starCounts,
          savedFeedsList: savedFeedsList
        }) || '').trim();
        var fresh = holder.content.firstElementChild;
        if (fresh) {
          card.parentNode.replaceChild(fresh, card);
          fresh.querySelectorAll('.reel-photo-target').forEach(function(img) {
            if (typeof window.applySmartPhotoFit !== 'function') return;
            if (img.complete) window.applySmartPhotoFit(img);
            else img.addEventListener('load', function() { window.applySmartPhotoFit(img); }, { once: true });
          });
          if (typeof window.okbmRepaintVisibleAvatars === 'function') window.okbmRepaintVisibleAvatars(fresh);
          return;
        }
      }

      var isStarred = Boolean(starsMap[cleanCardId] || starsMap[cardIdEsc] || starsMap[String(record.id)]);
      var parsedLikes = (record.likes_count !== undefined && record.likes_count !== null)
        ? Number(record.likes_count)
        : (record.likes !== undefined ? Number(record.likes) : Number(starCounts[cleanCardId] || 0));
      var starCount = isNaN(parsedLikes) ? 0 : parsedLikes;

      var starBtn = card.querySelector('[data-star-card-id]');
      if (starBtn) {
        var icon = starBtn.querySelector('svg');
        if (icon) {
          icon.setAttribute('fill', isStarred ? '#fde047' : 'none');
          icon.setAttribute('stroke', isStarred ? '#fde047' : '#ffffff');
          icon.style.filter = isStarred ? 'drop-shadow(0 0 6px rgba(253,224,71,0.7))' : 'none';
        }
        var countEl = starBtn.querySelector('.js-feed-star-count') || starBtn.querySelector('[id^="feedStarCountText_"]');
        if (countEl) countEl.innerText = String(starCount);
      }

      var isSavedFeed = Array.isArray(savedFeedsList) && savedFeedsList.indexOf(cleanCardId) !== -1;
      card.querySelectorAll('button[data-save-feed], button[data-feed-id]').forEach(function(btn) {
        if (btn.hasAttribute('data-spot')) return;
        if (btn.hasAttribute('data-star-card-id')) return;
        var onclick = btn.getAttribute('onclick') || '';
        if (onclick.indexOf('toggleSaveFeed') === -1 && !btn.hasAttribute('data-save-feed')) return;
        btn.style.color = isSavedFeed ? '#c084fc' : '#cbd5e1';
        var svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', isSavedFeed ? '#c084fc' : 'none');
      });

      var recordUserId = String(record.userId || '').trim();
      var authorName = record.author || record.nick || record.nickname || '';
      if (window.okbmIsOwnPostRecord && window.okbmIsOwnPostRecord(record, myUserId) && window.okbmIsPlaceholderNick && window.okbmIsPlaceholderNick(authorName) && savedNick && !window.okbmIsPlaceholderNick(savedNick)) {
        authorName = savedNick;
      }
      var targetAvatarUrl = (typeof window.resolveUserMasterPhoto === 'function')
        ? window.resolveUserMasterPhoto(recordUserId, authorName, record.authorPhoto)
        : (record.authorPhoto || '');
      if (targetAvatarUrl && typeof window.okbmPaintUserAvatarNodes === 'function') {
        window.okbmPaintUserAvatarNodes(recordUserId, targetAvatarUrl);
      }

      if (typeof window.okbmSyncFeedCardMedia === 'function') {
        window.okbmSyncFeedCardMedia(record);
      }
    });
  }

  // 🧰 [하단 4대 도구 인라인 슬라이드 서랍 토글]
  window.toggleFeedBottomTools = function(cardId, e) {
    if (e) { e.preventDefault(); e.stopPropagation(); }

    var drawer = document.getElementById('bottomToolsDrawer_' + cardId);
    var triggerBtn = document.getElementById('btnToggleBottomTools_' + cardId);
    if (!drawer || !triggerBtn) return;

    var isOpen = drawer.dataset.opened === 'true';

    document.querySelectorAll('[id^="bottomToolsDrawer_"]').forEach(function(d) {
      if (d !== drawer) {
        d.style.maxWidth = '0px';
        d.style.opacity = '0';
        d.style.transform = 'scale(0.85) translateX(12px)';
        d.style.pointerEvents = 'none';
        d.dataset.opened = 'false';
        var bId = d.id.replace('bottomToolsDrawer_', 'btnToggleBottomTools_');
        var btn = document.getElementById(bId);
        if (btn) {
          btn.style.transform = 'rotate(0deg)';
          btn.style.color = '#94a3b8';
          btn.style.borderColor = 'rgba(255,255,255,0.15)';
        }
      }
    });

    if (isOpen) {
      drawer.style.maxWidth = '0px';
      drawer.style.opacity = '0';
      drawer.style.transform = 'scale(0.85) translateX(12px)';
      drawer.style.pointerEvents = 'none';
      drawer.dataset.opened = 'false';
      triggerBtn.style.transform = 'rotate(0deg)';
      triggerBtn.style.color = '#94a3b8';
      triggerBtn.style.borderColor = 'rgba(255,255,255,0.15)';
    } else {
      drawer.style.maxWidth = '210px';
      drawer.style.opacity = '1';
      drawer.style.transform = 'scale(1) translateX(0px)';
      drawer.style.pointerEvents = 'auto';
      drawer.dataset.opened = 'true';
      triggerBtn.style.transform = 'rotate(90deg)';
      triggerBtn.style.color = '#38bdf8';
      triggerBtn.style.borderColor = '#38bdf8';
    }
  };

  // 🎴 [피드 단일 스냅 카드 HTML 생성기 - 초기/무한스크롤 SSOT 100% 일치]
  window.buildReelSingleSnapCardHtml = function(item, idx, ctx) {
    ctx = ctx || {};
    var myUserId = ctx.myUserId || '';
    var savedNick = ctx.savedNick || '낭만백패커';
    var starsMap = ctx.starsMap || {};
    var starCounts = ctx.starCounts || {};
    var savedFeedsList = ctx.savedFeedsList || [];
    var isLogged = (ctx.isLogged !== undefined) ? ctx.isLogged : ((typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false);

    var record = window.normalizeHistoryRecord(item, idx);
    var cardId = escapeHtml(String(record.id || idx));
    var tmplPhoto = record.readyShotPhoto || record.customTemplatePhoto || (item && (item.readyShotPhoto || item.customTemplatePhoto)) || '';

    var tmplPhotoClean = record.readyShotPhoto || '';
    var rawPhotosList = (typeof getRecordPhotos === 'function') ? getRecordPhotos(record) : (record.photos || []);
    var photos = (Array.isArray(rawPhotosList) ? rawPhotosList : []).filter(function(p) {
      return p && p !== tmplPhotoClean;
    });

    var spotName = record.spot || '나의 힐링 스팟';
    var tripDate = record.date || '';
    var weightKg = record.weightKg || '0.00';
    var memo120 = window.okbmBlankAutoPackingCaption(record.memo || record.oneLineMemo || '', record.spot).slice(0, 120);
    var authorName = record.author || record.nick || record.nickname || '';
    if (window.okbmIsOwnPostRecord && window.okbmIsOwnPostRecord(record, myUserId) && window.okbmIsPlaceholderNick && window.okbmIsPlaceholderNick(authorName) && savedNick && !window.okbmIsPlaceholderNick(savedNick)) {
      authorName = savedNick;
    }
    if (!authorName) authorName = '낭만백패커';

    var cleanCardId = String(record.id || idx).replace(/^["']|["']$/g, '').trim();
    var isStarred = Boolean(starsMap[cleanCardId] || starsMap[cardId] || starsMap[String(record.id)]);
    var parsedLikes = (record.likes_count !== undefined && record.likes_count !== null) ? Number(record.likes_count) : (record.likes !== undefined ? Number(record.likes) : Number(starCounts[cleanCardId] || 0));
    var starCount = isNaN(parsedLikes) ? 0 : parsedLikes;
    var mediaItems = okbmAppendPlogPhoto((photos && photos.length > 0) ? photos : [], record);
    var plogSlideUrl = mediaItems.length > photos.length ? mediaItems[mediaItems.length - 1] : '';
    var totalPhotosCount = mediaItems.length;

    var recordUserId = String(record.userId || '').trim();
    var cardPureId = String(record.id || '').trim();

    var isMyRecord = Boolean(record._isLocalOwner || (isLogged && (typeof window.isRecordOwner === 'function') && window.isRecordOwner(record)));
    if (!recordUserId && isMyRecord) {
      recordUserId = String(myUserId || '').trim();
      if (!recordUserId && typeof window.okbmGetCurrentUserId === 'function') {
        try { recordUserId = String(window.okbmGetCurrentUserId() || '').trim(); } catch (eUid) { recordUserId = ''; }
      }
    }

    // 🌐 SNS 배지
    var rawSnsText = String(record.instagram || record.youtube || record.youtubeUrl || '').trim();
    var instaTargetUrl = '';
    var youtubeTargetUrl = '';

    if (rawSnsText.includes('youtube.com') || rawSnsText.includes('youtu.be')) {
      var cleanYt = rawSnsText.replace(/^@+/, '').split('?')[0].trim();
      var channelMatch = cleanYt.match(/(?:youtube\.com\/(?:@|c\/|channel\/)?|youtu\.be\/)([\w\-\_\.]+)/i);
      if (channelMatch && channelMatch[1]) {
        youtubeTargetUrl = 'https://www.youtube.com/@' + channelMatch[1].replace(/^@/, '');
      } else {
        youtubeTargetUrl = cleanYt.startsWith('http') ? cleanYt : ('https://' + cleanYt);
      }
    } else if (rawSnsText) {
      if (rawSnsText.includes('instagram.com')) {
        var cleanInstaUrl = rawSnsText.replace(/^@+/, '').split('?')[0].trim();
        instaTargetUrl = cleanInstaUrl.startsWith('http') ? cleanInstaUrl : ('https://' + cleanInstaUrl);
      } else {
        var pureInstaId = rawSnsText.replace(/[@\s]/g, '').trim();
        if (pureInstaId) instaTargetUrl = 'https://instagram.com/' + pureInstaId;
      }
    }

    if (!youtubeTargetUrl && record.youtube) {
      var yStr = String(record.youtube).replace(/^@+/, '').split('?')[0].trim();
      var m = yStr.match(/(?:youtube\.com\/(?:@|c\/|channel\/)?|youtu\.be\/)([\w\-\_\.]+)/i);
      if (m && m[1]) {
        youtubeTargetUrl = 'https://www.youtube.com/@' + m[1].replace(/^@/, '');
      }
    }

    var creditSource = (Array.isArray(record.photoMemos) && record.photoMemos[0])
      ? String(record.photoMemos[0])
      : String(record.memo || record.oneLineMemo || '');
    var isCreditAccount = okbmFeedCreditAccount(recordUserId, authorName);
    var creditParsed = isCreditAccount
      ? splitFeedPhotoCredit(window.okbmBlankAutoPackingCaption(creditSource, record.spot))
      : { handle: '', body: '' };
    var instaHandle = String(record.instagram || '').replace(/^@+/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').split(/[/?#]/)[0].trim();
    var creditHandle = creditParsed.handle || (isCreditAccount ? instaHandle : '');
    var showFeedCredit = Boolean(isCreditAccount && creditHandle);
    var feedCreditHtml = showFeedCredit
      ? '<span style="font-size:0.72rem; color:#cbd5e1; font-weight:700; letter-spacing:-0.01em; white-space:nowrap;">사진: @' + escapeHtml(creditHandle) + '</span>' +
        ((typeof window.okbmFeedInstagramBadgeHtml === 'function') ? window.okbmFeedInstagramBadgeHtml(creditHandle) : '')
      : '';

    var socialBadgesHtml = '';
    if (!isMyRecord) {
      if (!showFeedCredit && instaTargetUrl && okbmSafeExternalUrl(instaTargetUrl) !== '#') {
        socialBadgesHtml += window.okbmFeedInstagramBadgeHtml(record.instagram || instaTargetUrl);
      }
      if (youtubeTargetUrl && okbmSafeExternalUrl(youtubeTargetUrl) !== '#') {
        socialBadgesHtml += '<a href="' + escapeHtml(okbmSafeExternalUrl(youtubeTargetUrl)) + '" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();" style="width:20px; height:20px; border-radius:6px; background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); display:inline-flex; align-items:center; justify-content:center; text-decoration:none; flex-shrink:0; transition:all 0.15s ease;" title="유튜브">' +
          '<svg viewBox="0 0 24 24" style="width:13px; height:13px;" fill="none">' +
            '<path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z" fill="#f43f5e"/>' +
            '<path d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z" fill="#ffffff"/>' +
          '</svg>' +
        '</a>';
      }
    }

    var isRegisteredSpot = !Boolean(record.unregisteredSpot) && (
      Boolean(String(record.spotId || '').trim()) ||
      window.isSpotRegisteredInMasterDB(spotName)
    );
    var canNavigateSpot = !Boolean(record.unregisteredSpot) &&
      Boolean(String(spotName || '').trim()) &&
      spotName !== '나의 힐링 스팟' &&
      spotName !== '힐링 장소';
    var centerDDayOverlayHtml = '';

    var avatarFallback = record.authorPhoto || '';
    if (isMyRecord && !okbmAvatarDisplayUrl(avatarFallback)) {
      avatarFallback = localStorage.getItem('okbm_hero_cover_url') || avatarFallback;
    }
    var targetAvatarUrl = (typeof window.resolveUserMasterPhoto === 'function')
      ? window.resolveUserMasterPhoto(recordUserId, authorName, avatarFallback)
      : (avatarFallback || '');
    targetAvatarUrl = okbmSmallAvatarUrl(targetAvatarUrl);

    var hasValidImg = Boolean(targetAvatarUrl);
    var avatarImgStyle = 'position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:1;';

    var avatarMarkup = hasValidImg
      ? '<img data-user-avatar-id="' + escapeHtml(recordUserId) + '" src="' + escapeHtml(targetAvatarUrl) + '" style="' + avatarImgStyle + ' display:block;" />'
      : '<div style="position:relative; width:100%; height:100%; background:#090d14;">' +
          '<svg class="avatar-placeholder-svg" viewBox="0 0 24 24" style="position:absolute; left:50%; top:50%; width:18px; height:18px; transform:translate(-50%,-50%);" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' +
          '<img data-user-avatar-id="' + escapeHtml(recordUserId) + '" src="" style="' + avatarImgStyle + ' display:none;" />' +
        '</div>';

    var diffDays = null;
    var ddayLabel = '';
    var dParts = String(tripDate || '').match(/\d+/g);
    if (dParts && dParts.length >= 3) {
      var targetD = new Date(parseInt(dParts[0], 10), parseInt(dParts[1], 10) - 1, parseInt(dParts[2], 10));
      var todayD = new Date();
      todayD.setHours(0, 0, 0, 0);
      targetD.setHours(0, 0, 0, 0);
      diffDays = Math.round((targetD.getTime() - todayD.getTime()) / 86400000);
      ddayLabel = diffDays > 0 ? ('D-' + diffDays) : (diffDays === 0 ? 'D-DAY' : ('D+' + Math.abs(diffDays)));

      if (totalPhotosCount === 0) {
        centerDDayOverlayHtml = '<div id="dDayBadgeWrap_' + cardId + '" style="position:absolute; top:14px; right:14px; z-index:25; pointer-events:none; display:inline-flex; align-items:center; background:#0c1017; border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:3px 8px;">' +
          '<span style="font-size:0.75rem; color:#e2e8f0; font-weight:900; font-family:\'Space Grotesk\', sans-serif; letter-spacing:0.4px; line-height:1;">' + ddayLabel + '</span>' +
        '</div>';
      }
    }

    var isPlogged = String(record.ploggingPhoto || record.plogging_photo || '').indexOf('https://') === 0;
    var headerBarHtml = okbmBuildReelHeaderBarHtml(authorName, recordUserId, avatarMarkup, tripDate, spotName, canNavigateSpot, socialBadgesHtml, record.spotId, isPlogged);

    var hasRealFieldPhotos = Boolean(totalPhotosCount > 0);
    var isPub = Boolean(record.isPublished === true && hasRealFieldPhotos);
    var bottomToolsHtml = '';

    if (isMyRecord) {
      bottomToolsHtml = '<div style="display:flex; align-items:center; justify-content:flex-end; position:relative; flex-shrink:0;">' +
        '<div id="bottomToolsDrawer_' + cardId + '" data-opened="false" style="display:flex; align-items:center; gap:6px; max-width:0px; opacity:0; transform:scale(0.85) translateX(12px); transform-origin:right center; overflow:hidden; transition:all 0.25s cubic-bezier(0.16, 1, 0.3, 1); pointer-events:none; margin-right:6px; box-sizing:border-box;">' +
          '<button type="button" data-metric-click="feat_trip_list_open" onclick="window.openPastTripsListModal();" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#38bdf8; flex-shrink:0;" title="보관함 모아보기">' +
            '<svg viewBox="0 0 24 24" style="width:15px; height:15px;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>' +
          '</button>' +
          '<button type="button" data-record-id="' + cardId + '" data-lock-btn-id="' + cardId + '" onclick="window.toggleFeedPublishStatus(this.dataset.recordId, event);" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:' + (isPub ? '#34d399' : '#38bdf8') + '; flex-shrink:0;" title="' + (isPub ? '전체 공개 중' : (!isRegisteredSpot ? '비공개 (등록 박지만 함께보기 가능)' : (hasRealFieldPhotos ? '비공개 (나만보기)' : '비공개 (디데이 이후 사진 등록 시 함께보기 가능)'))) + '">' +
            (isPub
              ? '<svg viewBox="0 0 24 24" style="width:16px; height:16px; color:#34d399;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>'
              : '<svg viewBox="0 0 24 24" style="width:16px; height:16px; color:#38bdf8;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>'
            ) +
          '</button>' +
          '<button type="button" data-record-id="' + cardId + '" onclick="window.openRichAfterTripModal(window.okbmFindFeedRecord(this.dataset.recordId));" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#fde047; flex-shrink:0;" title="일지 및 사진 수정">' +
            '<svg viewBox="0 0 24 24" style="width:15px; height:15px;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>' +
          '</button>' +
          '<button type="button" data-record-id="' + cardPureId + '" onclick="window.deleteTripRecord(this.dataset.recordId, event);" style="background:rgba(244,63,94,0.12); border:1px solid rgba(244,63,94,0.35); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#f43f5e; flex-shrink:0;" title="기록 삭제">' +
            '<svg viewBox="0 0 24 24" style="width:15px; height:15px;" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
          '</button>' +
        '</div>' +
        '<button type="button" id="btnToggleBottomTools_' + cardId + '" data-card-id="' + cardId + '" onclick="window.toggleFeedBottomTools(this.dataset.cardId, event);" style="background:rgba(255,255,255,0.06); border:1px solid rgba(255,255,255,0.15); border-radius:8px; width:32px; height:32px; display:flex; align-items:center; justify-content:center; cursor:pointer; color:#94a3b8; transition:all 0.2s ease; flex-shrink:0;" title="관리 도구 열기">' +
          '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="currentColor"><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/><circle cx="5" cy="12" r="2"/></svg>' +
        '</button>' +
      '</div>';
    } else {
      bottomToolsHtml = okbmBuildFeedOthersMoreBtnHtml(cardPureId, recordUserId, authorName, 'inline');
    }

    var horizontalSlidesHtml = '';
    if (totalPhotosCount === 0) {
      horizontalSlidesHtml = '<div style="flex:0 0 100% !important; width:100% !important; height:100% !important; background:#000000; display:flex !important; flex-direction:column !important; align-items:center !important; justify-content:center !important; gap:10px; padding:24px; box-sizing:border-box; text-align:center;">' +
        '<div style="width:48px; height:48px; border-radius:50%; background:rgba(255,255,255,0.04); border:1.5px dashed rgba(56,189,248,0.35); display:flex; align-items:center; justify-content:center; color:#38bdf8;">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:24px; height:24px;"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>' +
        '</div>' +
        '<div style="font-size:0.86rem; font-weight:800; color:#cbd5e1;">등록된 현장 사진이 없습니다</div>' +
        '<div style="font-size:0.68rem; color:#64748b; line-height:1.4;">하단 [···] 도구에서 사진을 추가해보세요</div>' +
      '</div>';
    } else {
      horizontalSlidesHtml = mediaItems.map(function(pUrl) {
        var isPlogSlide = Boolean(plogSlideUrl) && pUrl === plogSlideUrl;
        return '<div style="flex:0 0 100% !important; width:100% !important; min-width:100% !important; max-width:100% !important; height:100% !important; scroll-snap-align:start !important; position:relative; overflow:hidden; background:#000000; display:flex !important; align-items:center !important; justify-content:center !important; padding:0 !important; margin:0 !important;">' +
          '<img class="reel-photo-target" src="' + escapeHtml(okbmFastImageUrl(pUrl, 1080)) + '" loading="lazy" decoding="async" onload="if (window.applySmartPhotoFit) window.applySmartPhotoFit(this);" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:auto; height:auto; max-width:100%; max-height:100%; object-fit:contain; object-position:center center; display:block; background:#000000;" />' +
          (isPlogSlide ? okbmPlogSlidePillHtml() : '') +
        '</div>';
      }).join('');
    }

    var dotsHtml = '';
    if (totalPhotosCount > 1) {
      var dotsItemsHtml = Array.from({ length: totalPhotosCount }).map(function(_, dIdx) {
        var dotW = (dIdx === 0) ? '12px' : '4px';
        var dotBg = (dIdx === 0) ? '#ffffff' : 'rgba(255,255,255,0.3)';
        var dotShadow = (dIdx === 0) ? 'box-shadow:0 0 6px rgba(255,255,255,0.8);' : '';
        return '<div class="carousel-dot-item" style="width:' + dotW + '; height:3.5px; border-radius:2px; background:' + dotBg + '; ' + dotShadow + ' transition:all 0.2s ease;"></div>';
      }).join('');
      dotsHtml = '<div id="dotsWrap_' + cardId + '" style="position:absolute; bottom:8px; left:50%; transform:translateX(-50%); z-index:5; display:flex; justify-content:center; align-items:center; gap:4px; height:14px; padding:0 8px; background:#0c1017; border-radius:10px; border:1px solid rgba(255,255,255,0.15); pointer-events:none;">' + dotsItemsHtml + '</div>';
    }

    var savedTmplId = parseInt(localStorage.getItem('romantic_selected_template') || '1', 10);
    var tmplId = record.templateId || savedTmplId;
    var rawPhoto = mediaItems[0] || '';
    var genFn = (typeof window.generateCardMarkup === 'function') ? window.generateCardMarkup : (typeof generateCardMarkup === 'function' ? generateCardMarkup : null);
    var backTemplateCardHtml = '';

    if (genFn) {
      backTemplateCardHtml = genFn(tmplId, record, record.items || [], spotName, memo120, rawPhoto);
    } else {
      backTemplateCardHtml = '<div style="width:100%; height:100%; background:#090d15; padding:16px; display:flex; flex-direction:column; justify-content:space-between; box-sizing:border-box; position:relative;">' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px dashed rgba(255,255,255,0.18); padding-bottom:6px;">' +
            '<span style="font-size:0.90rem; font-weight:800; color:#38bdf8; display:flex; align-items:center; gap:4px;">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="width:14px; height:14px;"><path d="M6 7v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7M12 2v5M8 2h8M8 15h8v4H8z"/></svg>' +
              '<span>' + escapeHtml(spotName) + '</span>' +
            '</span>' +
            '<span style="font-size:0.65rem; color:#94a3b8; font-family:\'JetBrains Mono\', monospace;">' + escapeHtml(tripDate) + '</span>' +
          '</div>' +
          '<div style="margin-top:12px; display:flex; justify-content:space-between; align-items:baseline; background:rgba(255,255,255,0.03); padding:10px 12px; border-radius:8px; border:1px solid rgba(255,255,255,0.08);">' +
            '<span style="font-size:0.72rem; color:#94a3b8; font-weight:700;">총 패킹 무게</span>' +
            '<span style="font-size:1.45rem; font-weight:900; color:#34d399; font-family:\'Space Grotesk\', sans-serif;">' + weightKg + ' KG</span>' +
          '</div>' +
        '</div>' +
      '</div>';
    }

    var studioCardMarkup = '';
    var actualReadyShot = (record.readyShotPhoto && String(record.readyShotPhoto).trim().length > 10) ? String(record.readyShotPhoto).trim() : '';
    var usesPhotoTmpl = (typeof window.recordUsesPhotoTemplate === 'function') && window.recordUsesPhotoTemplate(record);

    if ((usesPhotoTmpl || actualReadyShot) && typeof window.generateReadyShotMarkup === 'function') {
      studioCardMarkup = '<div class="postcard-template-container">' +
        window.generateReadyShotMarkup(record, { photo: actualReadyShot }) +
        '</div>';
    } else if (actualReadyShot) {
      studioCardMarkup = '<div class="postcard-template-container"><div style="width:100%; max-width:330px; aspect-ratio:3/4; max-height:100%; margin:auto; position:relative; background:#000000; border-radius:14px; overflow:hidden; display:flex; align-items:center; justify-content:center; box-shadow:0 12px 30px rgba(0,0,0,0.9);"><img class="reel-photo-target" src="' + escapeHtml(okbmSafeImageUrl(actualReadyShot)) + '" onerror="this.onerror=null; window.handleFeedImageError(this);" style="width:100% !important; height:100% !important; object-fit:contain !important; display:block; background:#000000;" /></div></div>';
    } else {
      studioCardMarkup = '<div class="postcard-template-container">' + backTemplateCardHtml + '</div>';
    }

    // 현장 사진 없이 READY SHOT만 있는 기록은 뒤집지 않아도 템플릿이 보이도록 앞면에도 그린다
    var showTemplateFront = totalPhotosCount === 0 && !!actualReadyShot;
    var emptyFieldPhotoCtaHtml = okbmBuildEmptyFieldPhotoCtaHtml(spotName, cardPureId);
    var backFaceMarkup = showTemplateFront ? emptyFieldPhotoCtaHtml : studioCardMarkup;

    var readyShotMemoryPromptHtml = '';
    var ddayPassedWithoutPhoto = diffDays !== null && diffDays < 0 && totalPhotosCount === 0;
    if (isMyRecord && showTemplateFront && (ddayLabel || ddayPassedWithoutPhoto)) {
      readyShotMemoryPromptHtml = '<button type="button" id="readyShotMemoryPrompt_' + cardId + '" class="ready-shot-memory-prompt" data-card-id="' + cardId + '" onclick="event.stopPropagation();  var card=document.getElementById(\'feedSnapCard_\' + this.dataset.cardId); var wrap=card&&card.querySelector(\'.postcard-3d-wrapper\'); if(wrap){wrap.classList.toggle(\'flipped\');}" style="margin:0 auto; padding:0; border:none; background:transparent; cursor:pointer; -webkit-tap-highlight-color:transparent;">' +
        (ddayPassedWithoutPhoto
          ? '<span style="font-size:calc(0.78rem + 3pt); font-weight:800; color:#f1f5f9; letter-spacing:-0.2px; text-shadow:0 1px 4px rgba(0,0,0,0.85);">추억을 기록해 주세요</span>'
          : (ddayLabel
            ? '<span style="display:inline-flex; align-items:center; background:#0c1017; border:1px solid rgba(255,255,255,0.18); border-radius:6px; padding:3px 8px; font-size:calc(0.72rem + 3pt); color:#e2e8f0; font-weight:900; font-family:\'Space Grotesk\', sans-serif; letter-spacing:0.4px; line-height:1;">' + escapeHtml(ddayLabel) + '</span>'
            : '')) +
      '</button>';
    }

    var photoMemosArr = (Array.isArray(record.photoMemos) && record.photoMemos.length > 0)
      ? record.photoMemos.map(function(m) { return window.okbmBlankAutoPackingCaption(m, record.spot); })
      : [memo120];
    while (photoMemosArr.length < totalPhotosCount) photoMemosArr.push('');
    if (plogSlideUrl) photoMemosArr[totalPhotosCount - 1] = OKBM_PLOG_SLIDE_MEMO;
    var initialPhotoMemo = photoMemosArr[0] || memo120 || '';
    var shownPhotoMemo = initialPhotoMemo.trim();
    if (showFeedCredit) shownPhotoMemo = splitFeedPhotoCredit(shownPhotoMemo).body;
    var cleanMemoContentHtml = shownPhotoMemo
      ? escapeHtml(shownPhotoMemo)
      : '<span style="color:#475569;">등록된 일지 메모가 없습니다.</span>';

    var isSavedFeed = savedFeedsList.includes(String(record.id || '').trim());

    var pickRecId = String(record.id || '');
    var oldPickAttr = (window.__okbmPlogPickIds && window.__okbmPlogPickIds.has(pickRecId)) ? ' data-plog-pick="1"'
      : ((window.__okbmOldPickIds && window.__okbmOldPickIds.has(pickRecId)) ? ' data-old-pick="1"' : '');
    return '<div id="feedSnapCard_' + cardId + '" class="reel-page-snap"' + oldPickAttr + ' data-reel-idx="' + idx + '" data-feed-id="' + cardId + '" data-ready-shot-sig="' + escapeHtml(okbmReadyShotCardSig(record)) + '" data-photo-memos="' + escapeHtml(JSON.stringify(photoMemosArr)) + '">' +
      headerBarHtml +
      okbmFeedPhotoCountHtml(cardId, totalPhotosCount) +
      (isPlogged ? '<div class="okbm-plog-frame" aria-hidden="true"></div>' : '') +

      '<div class="reel-media-stage">' +
        '<div style="width:100% !important; height:100% !important; position:relative; overflow:hidden; background:#000000;">' +
          (centerDDayOverlayHtml && !showTemplateFront ? centerDDayOverlayHtml : '') +
          '<div class="postcard-3d-wrapper" onclick="this.classList.toggle(\'flipped\');" style="width:100% !important; height:100% !important; position:relative; cursor:pointer; background:#000000;">' +
            '<div class="postcard-face-front" style="width:100% !important; height:100% !important; position:absolute; inset:0; overflow:hidden; background:#000000;">' +
              (totalPhotosCount > 0 ? (
                '<div class="reel-horizontal-track" data-okbm-card-id="' + escapeHtml(cardId) + '" onscroll="window.updateCarouselFeedState(this, this.dataset.okbmCardId);">' + horizontalSlidesHtml + '</div>' + dotsHtml
              ) : showTemplateFront ? (
                studioCardMarkup
              ) : (
                emptyFieldPhotoCtaHtml
              )) +
            '</div>' +
            '<div class="postcard-face-back" style="width:100% !important; height:100% !important; position:absolute; inset:0; overflow:hidden; background:#000000; display:flex !important; align-items:center !important; justify-content:center !important; padding:0 !important; box-sizing:border-box;">' +
              backFaceMarkup +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div class="reel-bottom-interactive-bar">' +
        readyShotMemoryPromptHtml +
        '<div style="display:flex; justify-content:space-between; align-items:center; min-height:32px;">' +
          '<div style="display:flex; align-items:center; gap:12px; flex-shrink:0;">' +
            '<button type="button" data-star-card-id="' + escapeHtml(cleanCardId) + '" data-star-stop-touch="1" style="background:none; border:none; padding:6px 4px; margin:-6px -4px; cursor:pointer; display:flex; align-items:center; gap:4px; touch-action:manipulation; -webkit-tap-highlight-color:transparent; pointer-events:auto; z-index:20;">' +
              '<svg class="js-feed-star-icon" viewBox="0 0 24 24" style="width:18px; height:18px; filter:' + (isStarred ? 'drop-shadow(0 0 6px rgba(253,224,71,0.7))' : 'none') + '; transition:transform 0.2s ease; pointer-events:none;" fill="' + (isStarred ? '#fde047' : 'none') + '" stroke="' + (isStarred ? '#fde047' : '#ffffff') + '" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' +
              '<span class="js-feed-star-count" style="font-size:0.75rem; font-weight:800; color:#fde047; font-family:\'Space Grotesk\', sans-serif; pointer-events:none;">' + starCount + '</span>' +
            '</button>' +
            (typeof window.okbmFeedCommentBtnHtml === 'function'
              ? window.okbmFeedCommentBtnHtml(cleanCardId, record.commentsCount)
              : '') +
            '<button type="button" data-share-feed="1" data-feed-id="' + cardId + '" data-spot="' + escapeHtml(spotName) + '" data-memo="' + escapeHtml(memo120) + '" style="background:none; border:none; padding:0; cursor:pointer; display:flex; align-items:center; color:#cbd5e1;" title="공유">' +
              '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>' +
            '</button>' +
          '</div>' +

          '<div style="display:flex; align-items:center; gap:8px;">' +
            feedCreditHtml +
            '<button type="button" data-save-feed="1" data-feed-id="' + cardId + '" style="background:none; border:none; padding:0; cursor:pointer; display:flex; align-items:center; color:' + (isSavedFeed ? '#c084fc' : '#cbd5e1') + ';" title="관심피드 즐겨찾기 저장">' +
              '<svg viewBox="0 0 24 24" style="width:16px; height:16px;" fill="' + (isSavedFeed ? '#c084fc' : 'none') + '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
            '</button>' +
            bottomToolsHtml +
          '</div>' +
        '</div>' +

        '<div class="reel-memo-fixed-slot">' +
          '<div id="feedPhotoMemoText_' + cardId + '" class="reel-memo-fixed-box" data-strip-credit="' + (showFeedCredit ? '1' : '0') + '">' +
            cleanMemoContentHtml +
          '</div>' +
          (typeof window.okbmFeedCommentPreviewHtml === 'function'
            ? window.okbmFeedCommentPreviewHtml(cleanCardId, record.lastComment, record.commentsCount)
            : '') +
        '</div>' +
      '</div>' +
    '</div>';
  };

  // 낭만피드 첫 장 안내. 2026-10-29 플로깅·배지 소식으로 바꾸며 기록 이름을 새로 썼다(예전 안내를 닫은 사람도 한 번 보게)
  var OKBM_FEED_INTRO_KEY = 'okbm_feed_intro_v3_dismissed';
  function okbmVaultIntroDismissed() {
    try { return localStorage.getItem(OKBM_FEED_INTRO_KEY) === '1'; } catch (e) { return false; }
  }

  function okbmVaultEmptySnapHtml() {
    return '<div class="reel-page-snap" data-vault-empty="1" style="width:100% !important; height:100% !important; display:flex !important; flex-direction:column !important; align-items:center !important; justify-content:center !important; gap:14px; padding:30px; text-align:center; box-sizing:border-box; background:#000000;">' +
      '<div style="width:52px; height:52px; border-radius:50%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:center; color:#38bdf8;">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:24px; height:24px;"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>' +
      '</div>' +
      '<div style="font-size:0.95rem; font-weight:800; color:#ffffff;">등록된 낭만루트 기록이 없습니다.</div>' +
      '<div style="font-size:0.75rem; color:#94a3b8; line-height:1.5;">플랜에서 패킹 완료 후 보관함에 저장된 루트 기록이 표시됩니다.</div>' +
    '</div>';
  }

  // 첫 장: 낭만루트 공식 계정 피드 한 장처럼(링 두른 로고·이름·날짜·플로깅, 초록 외곽선) + 플로깅·배지 시스템 소식
  // 링·배지 그림은 badge-ring.js·my-badges.js, 초록 외곽선·칩 모양은 badge-ring.js CSS를 쓴다. 후기 올리기 버튼은 붙이지 않는다(data-no-write)
  function okbmVaultIntroSnapHtml() {
    if (okbmVaultIntroDismissed()) return '';
    var logo = 'logo.png';
    var ringApi = window.okbmBadgeRing, badgeApi = window.okbmBadges;
    var ring = function(size) {
      var svg = ringApi && typeof ringApi.svg === 'function' ? ringApi.svg('plog:g:plog80', logo) : '';
      return svg ? '<span class="fi-ring" style="width:' + size + 'px">' + svg + '</span>'
        : '<img src="' + logo + '" alt="" style="width:' + Math.round(size * 0.6) + 'px; height:' + Math.round(size * 0.6) + 'px; border-radius:50%; background:#0b0e14;" />';
    };
    var bag = typeof window.okbmPlogIcon === 'function' ? window.okbmPlogIcon() : '';
    var badge = function(n, metal, got) {
      return badgeApi && typeof badgeApi.svg === 'function'
        ? '<span' + (got ? '' : ' class="lock"') + '>' + badgeApi.svg({ shape: 'circle', fill: '#0f4a36', metal: metal, icon: 'bag', num: n, ribbon: 'PLOGGING', got: got, ko: '플로깅 ' + n + '회' }) + '</span>' : '';
    };
    return '<div id="vaultIntroSnap" class="reel-page-snap okbm-fi" data-vault-intro="1" data-no-write="1">' +
      '<div class="okbm-plog-frame" aria-hidden="true"></div>' +
      '<div class="fi-head">' + ring(70) +
        '<div class="fi-who"><div class="fi-l1">낭만루트 <small>· 10월 29일</small><span class="okbm-plog-chip">' + bag + '플로깅</span></div>' +
        '<div class="fi-l2">업데이트 소식</div></div>' +
      '</div>' +
      '<button type="button" class="vault-intro-close" aria-label="안내 닫기" onclick="window.okbmDismissVaultIntro(event)">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" style="width:16px; height:16px; pointer-events:none;"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>' +
      '</button>' +
      '<div class="fi-main">' +
        '<div class="fi-top"><div class="fi-eb">NEW UPDATE</div>' +
        '<div class="fi-en">PLOGGING &amp; BADGE SYSTEM</div>' +
        '<div class="fi-ko">박지에서 쓰레기를 주워 오셨나요?</div></div>' +
        '<div class="fi-feat">' +
          '<div><span class="fi-fv">' + (badgeApi && typeof badgeApi.svg === 'function' ? '<span class="fi-bdg">' + badgeApi.svg({ shape: 'circle', fill: '#0f4a36', metal: 'g', icon: 'bag', num: 80, ribbon: 'PLOGGING', got: true, ko: '플로깅 80회' }) + '</span>' : '') + '</span><p><b>배지를 장착하면</b>사진에 테두리</p></div>' +
          '<div><span class="fi-fv"><span class="fi-mc"><i>' + bag + '플로깅</i></span></span><p><b>플로깅 인증 피드</b>초록 외곽선</p></div>' +
          '<div><span class="fi-fv"><span class="fi-pf">' + ring(64) + '<b>낭만루트</b><em>기록 91 · 플로깅 12</em></span></span><p><b>내 프로필에도</b>남이 볼 때도</p></div>' +
        '</div>' +
        '<div class="fi-ladder">' + badge(1, 'i', true) + badge(10, 'b', true) + badge(40, 's', false) + badge(80, 'g', false) + badge(100, 'r', false) + '</div>' +
        '<div class="fi-how"><b>이렇게 해요</b><ol>' +
          '<li><i>1</i><span>피드 올리기에서 <b>\'플로깅 했어요\'</b>를 켜요</span></li>' +
          '<li><i>2</i><span>주운 쓰레기·봉투 사진 한 장을 붙이면 플로깅 1번</span></li>' +
          '<li><i>3</i><span>받은 배지는 낭만리포트에서 <b>장착</b>해요</span></li>' +
        '</ol></div>' +
      '</div>' +
    '</div>';
  }

  function okbmPlaceVaultIntroFirst(reel) {
    if (!reel) return;
    if (okbmVaultIntroDismissed()) {
      var staleIntro = reel.querySelector('[data-vault-intro="1"]');
      if (staleIntro && staleIntro.parentNode) staleIntro.parentNode.removeChild(staleIntro);
      return;
    }
    var intro = reel.querySelector('[data-vault-intro="1"]');
    if (!intro) {
      var holder = document.createElement('template');
      holder.innerHTML = okbmVaultIntroSnapHtml();
      intro = holder.content.firstElementChild;
    }
    if (!intro) return;
    if (reel.firstElementChild !== intro) reel.insertBefore(intro, reel.firstElementChild);
    okbmWatchVaultIntroSeen(reel);
  }

  // 첫 안내를 넘겨 다음 피드까지 봤으면 '봤다'로 적는다. 지금 화면에서는 그대로 두고 다음에 열 때부터 빠진다
  function okbmWatchVaultIntroSeen(reel) {
    if (!reel || reel.__okbmIntroWatch) return;
    reel.__okbmIntroWatch = true;
    // 첫 장이 실제로 화면에 보인 적이 있을 때만 '봤다'로 적는다.
    // 홈 '최근 다녀온 후기' 등에서 특정 피드로 바로 들어와 처음부터 아래에 있으면, 보지도 않은 첫 장이 '봤다'로 적히던 문제
    var shown = false;
    var onScroll = function() {
      var intro = reel.querySelector('[data-vault-intro="1"]');
      if (!intro) return;
      if (reel.offsetHeight > 0 && reel.scrollTop < intro.offsetHeight * 0.3) shown = true;
      if (shown && reel.scrollTop >= intro.offsetHeight * 0.6) {
        try { localStorage.setItem(OKBM_FEED_INTRO_KEY, '1'); } catch (e) {}
        reel.removeEventListener('scroll', onScroll);
        reel.__okbmIntroWatch = false;
      }
    };
    reel.addEventListener('scroll', onScroll, { passive: true });
    setTimeout(onScroll, 600);
    reel.addEventListener('click', function(e) {
      if (e.target && e.target.closest && e.target.closest('[data-vault-intro="1"] [data-feed-write]')) {
        try { localStorage.setItem(OKBM_FEED_INTRO_KEY, '1'); } catch (e2) {}
      }
    });
  }

  window.okbmDismissVaultIntro = function(ev) {
    if (ev) { ev.preventDefault(); ev.stopPropagation(); }
    try { localStorage.setItem(OKBM_FEED_INTRO_KEY, '1'); } catch (e) {}
    var reel = document.getElementById('reelsVerticalContainer');
    if (!reel) return;
    var intro = reel.querySelector('[data-vault-intro="1"]');
    if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    if (!reel.querySelector('.reel-page-snap')) {
      reel.insertAdjacentHTML('beforeend', okbmVaultEmptySnapHtml());
    }
    reel.scrollTop = 0;
  };

  function okbmSyncHistoryReelInPlace(currentList, ctx) {
    var reel = document.getElementById('reelsVerticalContainer');
    if (!reel || !currentList || !currentList.length) return false;
    if (typeof window.buildReelSingleSnapCardHtml !== 'function') return false;
    if (typeof window.normalizeHistoryRecord !== 'function') return false;

    var existing = [];
    for (var c = 0; c < reel.children.length; c++) {
      var el = reel.children[c];
      if (el.classList && el.classList.contains('reel-page-snap') && el.id && el.id.indexOf('feedSnapCard_') === 0) {
        existing.push(el);
      }
    }
    if (!existing.length) return false;

    var byId = Object.create(null);
    existing.forEach(function(card) { byId[card.id] = card; });

    var anchor = null;
    var anchorDelta = 0;
    var viewTop = reel.scrollTop;
    for (var a = 0; a < existing.length; a++) {
      var card = existing[a];
      if ((card.offsetTop + card.offsetHeight) > viewTop + 4) {
        anchor = card;
        anchorDelta = viewTop - card.offsetTop;
        break;
      }
    }

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var frag = document.createDocumentFragment();
    var freshNodes = [];
    var used = Object.create(null);

    for (var i = 0; i < currentList.length; i++) {
      var rec = window.normalizeHistoryRecord(currentList[i], i);
      var rawId = String(rec.id || i).replace(/^["']|["']$/g, '').trim();
      var domId = 'feedSnapCard_' + rawId;
      var domIdEsc = 'feedSnapCard_' + (typeof escapeHtml === 'function' ? escapeHtml(String(rec.id || i)) : rawId);
      var node = byId[domId] || byId[domIdEsc];
      if (node) {
        used[node.id] = true;
        frag.appendChild(node);
      } else {
        var holder = document.createElement('template');
        holder.innerHTML = String(window.buildReelSingleSnapCardHtml(currentList[i], i, ctx) || '').trim();
        var fresh = holder.content.firstElementChild;
        if (!fresh) continue;
        used[fresh.id] = true;
        if (!reduceMotion) fresh.style.opacity = '0';
        frag.appendChild(fresh);
        freshNodes.push(fresh);
      }
    }

    existing.forEach(function(card) {
      if (!used[card.id] && card.parentNode) card.parentNode.removeChild(card);
    });

    var stale = [];
    for (var s = 0; s < reel.children.length; s++) {
      var child = reel.children[s];
      if (child.classList && child.classList.contains('reel-page-snap') && child.getAttribute('data-vault-intro') !== '1') stale.push(child);
    }
    stale.forEach(function(child) {
      if (child.parentNode) child.parentNode.removeChild(child);
    });

    reel.appendChild(frag);
    okbmPlaceVaultIntroFirst(reel);

    var ordered = [];
    for (var o = 0; o < reel.children.length; o++) {
      var child2 = reel.children[o];
      if (child2.classList && child2.classList.contains('reel-page-snap')) ordered.push(child2);
    }
    ordered.forEach(function(cardEl, idx) {
      cardEl.setAttribute('data-reel-idx', String(idx));
    });

    if (window.__okbmScrollRouterTop || viewTop < 8) {
      window.__okbmScrollRouterTop = false;
      reel.scrollTop = 0;
    } else if (anchor && anchor.parentNode === reel) {
      reel.scrollTop = Math.max(0, anchor.offsetTop + anchorDelta);
    }

    if (typeof window.okbmRepaintVisibleAvatars === 'function') window.okbmRepaintVisibleAvatars(reel);

    freshNodes.forEach(function(node) {
      node.querySelectorAll('.reel-photo-target').forEach(function(img) {
        if (typeof window.applySmartPhotoFit !== 'function') return;
        if (img.complete) window.applySmartPhotoFit(img);
        else img.addEventListener('load', function() { window.applySmartPhotoFit(img); }, { once: true });
      });
      if (!reduceMotion) {
        requestAnimationFrame(function() {
          requestAnimationFrame(function() {
            node.style.transition = 'opacity 0.24s cubic-bezier(0.16, 1, 0.3, 1)';
            node.style.opacity = '1';
          });
        });
      }
    });

    return true;
  }

window.renderHistoryStage = function(isLoading, opts) {
    opts = opts || {};
    var syncRefresh = !!opts.sync;
    var modal = document.getElementById('romanticHistoryModal');
    if (!modal) return;

    var content = modal.querySelector('.romantic-history-content');
    if (!content) return;

    var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;

    // 🛡️ [하위 호환 및 런타임 ReferenceError 100% 방탄 선언]
    var isMyTab = false;

    // 🌟 최신순 내림차순 정렬
    var sortDescFn = function(list) {
      if (!Array.isArray(list)) return [];
      return list.slice().sort(function(a, b) {
        return window.getRecordDateNum(b) - window.getRecordDateNum(a);
      });
    };

    var localHistoryList = (Array.isArray(window.interactiveHistory) && window.interactiveHistory.length > 0)
      ? window.interactiveHistory
      : (window.safeGetStorage('okbm_packing_history', []) || []);
    window.interactiveHistory = sortDescFn(localHistoryList);
    window.interactiveHistory.forEach(function(rec) {
      if (rec) rec._isLocalOwner = true;
    });

    window.activeHistoryFeedTab = window.activeHistoryFeedTab || 'route';
    content.classList.add('history-tab-route');
    content.classList.remove('history-tab-router');

    var profile = safeGetJSON('user_profile', null);
    var myUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
    var savedNick = (profile && profile.nickname) ? profile.nickname : (localStorage.getItem('okbm_user_nick') || '낭만백패커');
    var savedInsta = localStorage.getItem('okbm_user_instagram') || '';
    var userStarsKey = (typeof window.okbmGetUserStarsKey === 'function') ? window.okbmGetUserStarsKey(myUserId) : 'okbm_feed_stars_map';
    var starsMap = safeGetJSON(userStarsKey, {});
    var starCounts = safeGetJSON('okbm_feed_stars_counts', {});
    var savedFeedsList = safeGetJSON('okbm_saved_feeds', []);

    // [제1조 SSOT] __allLoadedFeeds가 유일한 진실 공급원입니다.
    // __allLoadedFeeds가 비어있어도 interactiveHistory와 Union 결합하지 않습니다.
    // 서버 동기화 전이라면 로컬 소유 피드만 표시합니다.
    // serverOnly는 보관함을 여는 경로 전용입니다. 저장·삭제·탭 전환은 기존 분기를 그대로 탑니다.
    var ssotFeedPool = opts.serverOnly
      ? (Array.isArray(window.__allLoadedFeeds) ? window.__allLoadedFeeds : [])
      : (Array.isArray(window.__allLoadedFeeds) && window.__allLoadedFeeds.length > 0
        ? window.__allLoadedFeeds
        : window.interactiveHistory.filter(function(r) { return r && r._isLocalOwner; }));

    var combinedList = [];
    var addedIds = new Set();
    var oldPickIds = window.__okbmOldPickIds || new Set();
    var plogPickIds = window.__okbmPlogPickIds || new Set();
    if (oldPickIds.size && Array.isArray(window.__okbmOldPickRows)) {
      ssotFeedPool = ssotFeedPool.concat(window.__okbmOldPickRows);
    }
    if (plogPickIds.size && Array.isArray(window.__okbmPlogPickRows)) {
      ssotFeedPool = ssotFeedPool.concat(window.__okbmPlogPickRows);
    }

    ssotFeedPool.forEach(function(item, idx) {
      if (!item) return;
      var feedId = String(item.id || '').trim();
      if (!feedId || addedIds.has(feedId)) return;

      var norm = window.normalizeHistoryRecord(item, idx);
      var rowUserId = String(norm.userId || item.user_id || item.userId || '').trim();
      var isOwner = Boolean(myUserId && rowUserId && myUserId === rowUserId);
      norm._isLocalOwner = isOwner;

      if (!isOwner) {
        var isPublic = true;
        try {
          if (typeof window.okbmIsPublicFeedItem === 'function') {
            isPublic = window.okbmIsPublicFeedItem(item) || window.okbmIsPublicFeedItem(norm);
          } else if (norm.isPublished === false || (window.okbmIsExplicitlyPrivate && window.okbmIsExplicitlyPrivate(norm))) {
            isPublic = false;
          }
        } catch (ePub) {
          isPublic = !(item && (item.is_published === false || item.isPublished === false));
        }
        if (!isPublic) return;
        if (typeof window.okbmRouteDateReached === 'function' && !window.okbmRouteDateReached(norm)) return;
      }

      combinedList.push(norm);
      addedIds.add(feedId);
    });

    combinedList = window.okbmApplyUgcSafetyFilter(combinedList);


    var currentList = combinedList;
    if (window.activeHistoryFeedTab === 'my') {
      currentList = combinedList.filter(function(r) {
        return r._isLocalOwner;
      });
    }

    currentList = sortDescFn(currentList);

    // 최신 글 2개마다 예전 글 1개, 그다음 플로깅 글을 맨 앞과 카드 4장마다 끼운다.
    // 예전 글·플로깅 글은 최신순 자리에서 빼고 뽑힌 순서대로 끼운다(둘 다인 글은 플로깅 자리로).
    if (oldPickIds.size || plogPickIds.size) {
      var pickById = {};
      var plogById = {};
      var chronoList = [];
      currentList.forEach(function(r) {
        var rid = String(r.id || '').trim();
        if (plogPickIds.has(rid)) plogById[rid] = r;
        else if (oldPickIds.has(rid)) pickById[rid] = r;
        else chronoList.push(r);
      });
      var listEnded = window.__feedHasMore === false;
      var pickList = (window.__okbmOldPickRows || []).map(function(r) { return pickById[String(r.id)]; }).filter(Boolean);
      var plogList = (window.__okbmPlogPickRows || []).map(function(r) { return plogById[String(r.id)]; }).filter(Boolean);
      currentList = window.okbmInterleaveOldPicks(chronoList, pickList, 0, 0, listEnded);
      currentList = window.okbmInterleavePlogPicks(currentList, plogList, 0, listEnded);
    }

    // 방금 올린 글은 이 폰에서만 잠깐 맨 앞에 둔다(대표님 12-06). 지난 날짜로 올리면 날짜 순이라 밑에 깔려
    // 올라갔는지 다시 찾아야 했다. 서버·저장 순서는 그대로고, 당겨서 새로고침하거나 10분이 지나면 날짜 자리로 간다
    var feedPin = window.__okbmFeedPinTop;
    if (feedPin && feedPin.id && Date.now() - feedPin.at < 10 * 60 * 1000) {
      var pinIdx = currentList.findIndex(function(r) { return r && String(r.id || '').trim() === feedPin.id; });
      if (pinIdx > 0) currentList.unshift(currentList.splice(pinIdx, 1)[0]);
    } else if (feedPin) {
      window.__okbmFeedPinTop = null;
    }

    if (!isLoading) {
      var existingReel = document.getElementById('reelsVerticalContainer');
      if (existingReel && currentList.length > 0) {
        var existingCards = existingReel.querySelectorAll('.reel-page-snap[id^="feedSnapCard_"]');
        if (existingCards.length === currentList.length) {
          var idsMatch = true;
          for (var matchIdx = 0; matchIdx < currentList.length; matchIdx++) {
            var matchRec = window.normalizeHistoryRecord(currentList[matchIdx], matchIdx);
            var wantId = 'feedSnapCard_' + escapeHtml(String(matchRec.id || matchIdx));
            var wantIdRaw = 'feedSnapCard_' + String(matchRec.id || matchIdx);
            var gotId = existingCards[matchIdx].id;
            if (gotId !== wantId && gotId !== wantIdRaw) {
              idsMatch = false;
              break;
            }
          }
          if (idsMatch) {
            okbmPlaceVaultIntroFirst(existingReel);
            okbmPatchHistoryFeedRows(currentList, starsMap, starCounts, savedFeedsList, myUserId, savedNick);
            if (typeof window.ensureMasterBottomDock === 'function') {
              window.ensureMasterBottomDock('history');
            }
            if (typeof window.okbmBindReelFeedObserver === 'function') {
              window.okbmBindReelFeedObserver();
            }
            return;
          }
        }
      }
    }

    if (syncRefresh && currentList.length > 0) {
      var syncCtx = {
        myUserId: myUserId,
        savedNick: savedNick,
        starsMap: starsMap,
        starCounts: starCounts,
        savedFeedsList: savedFeedsList,
        isLogged: isLogged
      };
      if (okbmSyncHistoryReelInPlace(currentList, syncCtx)) {
        okbmPatchHistoryFeedRows(currentList, starsMap, starCounts, savedFeedsList, myUserId, savedNick);
        if (typeof window.ensureMasterBottomDock === 'function') {
          window.ensureMasterBottomDock('history');
        }
        if (typeof window.okbmBindReelFeedObserver === 'function') {
          window.okbmBindReelFeedObserver();
        }
        return;
      }
    }

    // 🎨 [낭만루트 헌법 준수: 눈부심 0% 순수 매트블랙 단일 테마 통일]
    var stageBg = '#000000';
    var headerBg = '#000000';
    var headerBorder = '1px solid rgba(255,255,255,0.06)';

    var reelSlidesHtml = '';
    if (isLoading) {
      reelSlidesHtml = '<div style="width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px; color:#38bdf8;">' +
        '<svg viewBox="0 0 24 24" style="width:36px; height:36px; animation:spin 1s linear infinite;" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10" stroke-dasharray="32" stroke-dashoffset="12"/></svg>' +
        '<div style="font-size:0.86rem; font-weight:800; color:#e2e8f0;">최신 피드 동기화 중...</div>' +
      '</div>';
    } else if (currentList.length === 0) {
      reelSlidesHtml = okbmVaultIntroSnapHtml() || okbmVaultEmptySnapHtml();
    } else {
      var feedRenderCtx = {
        myUserId: myUserId,
        savedNick: savedNick,
        starsMap: starsMap,
        starCounts: starCounts,
        savedFeedsList: savedFeedsList,
        isLogged: isLogged
      };

      reelSlidesHtml = okbmVaultIntroSnapHtml() + currentList.map(function(item, idx) {
        return window.buildReelSingleSnapCardHtml(item, idx, feedRenderCtx);
      }).join('');
    }

    content.innerHTML = '<div id="reelsVerticalContainer" class="reel-vertical-container" style="flex:1 1 auto; min-height:0; height:auto; contain:content;" onscroll="window.__handleReelsVerticalScroll(this);">' +
      reelSlidesHtml +
    '</div>';
    if (typeof window.okbmRepaintVisibleAvatars === 'function') window.okbmRepaintVisibleAvatars(content);

    if (window.__okbmScrollRouterTop) {
      window.__okbmScrollRouterTop = false;
      var snapScroller = document.getElementById('reelsVerticalContainer');
      if (snapScroller) snapScroller.scrollTop = 0;
    }
    okbmWatchVaultIntroSeen(document.getElementById('reelsVerticalContainer'));
    if (window.okbmMotion) {
      window.okbmMotion.pullRefresh(document.getElementById('reelsVerticalContainer'), function() {
        return typeof window.okbmRefreshVault === 'function' ? window.okbmRefreshVault() : null;
      });
    }

    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }

    // ⚡ [세로 사진 100% 꽉 채우기 복원]: 캐시/네트워크 로드 완벽 감지 엔진
    var allReelImgs = content.querySelectorAll('.reel-photo-target');
    allReelImgs.forEach(function(img) {
      if (img.complete) {
        window.applySmartPhotoFit(img);
      } else {
        img.addEventListener('load', function() {
          window.applySmartPhotoFit(img);
        }, { once: true });
      }
    });

    window.appendNewFeedCardsToReels = function(newItems) {
      var reelContainer = document.getElementById('reelsVerticalContainer');
      // 빈 배열은 마지막 페이지라는 뜻: 남은 예전 글만 끝에 붙인다
      if (!reelContainer || !Array.isArray(newItems)) return;
      var appendPickIds = window.__okbmOldPickIds || new Set();
      var appendPlogIds = window.__okbmPlogPickIds || new Set();
      if (newItems.length === 0 && !appendPickIds.size && !appendPlogIds.size) return;

      newItems = window.okbmApplyUgcSafetyFilter(newItems);

      var existingCards = reelContainer.querySelectorAll('.reel-page-snap:not([data-vault-intro])');
      var startIdx = existingCards.length;

      // 예전 글·플로깅 글로 이미 끼웠거나 끼울 글은 최신순 자리에서 빼고, 이어서 같은 규칙으로 끼운다
      if (appendPickIds.size || appendPlogIds.size) {
        var shownIds = new Set();
        var shownChrono = 0;
        var shownBase = 0;
        existingCards.forEach(function(card) {
          shownIds.add(String(card.getAttribute('data-feed-id') || ''));
          if (!card.hasAttribute('data-old-pick') && !card.hasAttribute('data-plog-pick') && !card.hasAttribute('data-vault-empty')) shownChrono += 1;
          if (!card.hasAttribute('data-plog-pick') && !card.hasAttribute('data-vault-empty')) shownBase += 1;
        });
        var chronoAdd = newItems.filter(function(item) {
          var iid = String(item && item.id || '').trim();
          return iid && !appendPickIds.has(iid) && !appendPlogIds.has(iid) && !shownIds.has(iid);
        });
        var pendingPicks = window.okbmApplyUgcSafetyFilter((window.__okbmOldPickRows || []).filter(function(r) {
          var rid = String(r.id);
          return !shownIds.has(rid) && !appendPlogIds.has(rid);
        }));
        var pendingPlogs = window.okbmApplyUgcSafetyFilter((window.__okbmPlogPickRows || []).filter(function(r) {
          return !shownIds.has(String(r.id));
        }));
        var appendEnded = window.__feedHasMore === false;
        newItems = window.okbmInterleaveOldPicks(chronoAdd, pendingPicks, shownChrono, 0, appendEnded);
        newItems = window.okbmInterleavePlogPicks(newItems, pendingPlogs, shownBase, appendEnded);
      }
      if (!newItems.length) return;

      var isLogged = (typeof isUserLoggedIn === 'function') ? isUserLoggedIn() : false;
      var profile = safeGetJSON('user_profile', null);
      var myUserId = (profile && profile.id) ? String(profile.id).trim() : (localStorage.getItem('okbm_user_id') || '');
      var savedNick = (profile && profile.nickname) ? profile.nickname : (localStorage.getItem('okbm_user_nick') || '낭만백패커');
      var userStarsKey = (typeof window.okbmGetUserStarsKey === 'function') ? window.okbmGetUserStarsKey(myUserId) : 'okbm_feed_stars_map';
      var starsMap = safeGetJSON(userStarsKey, {});
      var starCounts = safeGetJSON('okbm_feed_stars_counts', {});
      var savedFeedsList = safeGetJSON('okbm_saved_feeds', []);

      var feedRenderCtx = {
        myUserId: myUserId,
        savedNick: savedNick,
        starsMap: starsMap,
        starCounts: starCounts,
        savedFeedsList: savedFeedsList,
        isLogged: isLogged
      };

      var appendedHtml = newItems.map(function(item, idxOffset) {
        return window.buildReelSingleSnapCardHtml(item, startIdx + idxOffset, feedRenderCtx);
      }).join('');

      reelContainer.insertAdjacentHTML('beforeend', appendedHtml);
      if (typeof window.okbmRepaintVisibleAvatars === 'function') window.okbmRepaintVisibleAvatars(reelContainer);

      var newImgs = reelContainer.querySelectorAll('.reel-photo-target');
      newImgs.forEach(function(img) {
        if (img.complete) {
          window.applySmartPhotoFit(img);
        } else {
          img.addEventListener('load', function() {
            window.applySmartPhotoFit(img);
          }, { once: true });
        }
      });

      if (window.__reelWindowObserver && window.__okbmHistoryModalOpen) {
        var updatedCards = reelContainer.querySelectorAll('.reel-page-snap');
        for (var cIdx = startIdx; cIdx < updatedCards.length; cIdx++) {
          window.__reelWindowObserver.observe(updatedCards[cIdx]);
        }
      }
    };

    window.__handleReelsVerticalScroll = function(container) {
      if (!window.__okbmHistoryModalOpen) return;
      if (!container || window.__isFetchingMoreFeeds || window.__feedHasMore === false) return;
      clearTimeout(window.__reelsScrollDebounceTimer);
      window.__reelsScrollDebounceTimer = setTimeout(function() {
        if (!window.__okbmHistoryModalOpen) return;
        var remainingDistance = container.scrollHeight - (container.scrollTop + container.clientHeight);
        if (remainingDistance <= container.clientHeight * 1.5) {
          window.fetchMoreCommunityFeeds();
        }
      }, 60);
    };

    window.okbmBindReelFeedObserver();
  };

  window.okbmReleaseReelFeedObserver = function() {
    if (window.__reelWindowObserver) {
      try { window.__reelWindowObserver.disconnect(); } catch (e) {
        console.warn('[romantic-history.js:okbmReleaseReelFeedObserver]', e);
      }
      window.__reelWindowObserver = null;
    }
    if (window.__reelsScrollDebounceTimer) {
      clearTimeout(window.__reelsScrollDebounceTimer);
      window.__reelsScrollDebounceTimer = null;
    }
  };

  window.okbmBindReelFeedObserver = function() {
    var modal = document.getElementById('romanticHistoryModal');
    if (!window.__okbmHistoryModalOpen || !modal || modal.style.display === 'none') {
      window.okbmReleaseReelFeedObserver();
      return;
    }
    if (!window.IntersectionObserver) return;

    var reelContainer = document.getElementById('reelsVerticalContainer');
    if (!reelContainer) {
      window.okbmReleaseReelFeedObserver();
      return;
    }

    window.okbmReleaseReelFeedObserver();

    var allReelCards = Array.from(reelContainer.querySelectorAll('.reel-page-snap'));
    // 스냅마다 카드 전체를 두 번 다시 찾고 모든 카드의 style을 새로 쓰던 것을 줄인다.
    // 같은 카드·같은 개수면 건너뛰고, 보임 상태가 바뀌는 카드만 style을 쓴다(결과는 이전과 같음: 현재 ±3장만 보임).
    var lastWindowIdx = null;
    var lastWindowCount = -1;
    window.__reelWindowObserver = new IntersectionObserver(function(entries) {
      if (!window.__okbmHistoryModalOpen) return;
      entries.forEach(function(entry) {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
          var headerRow = entry.target.querySelector('.reel-header-row');
          if (headerRow) {
            headerRow.style.visibility = 'visible';
            headerRow.style.opacity = '1';
            headerRow.style.setProperty('z-index', '400', 'important');
          }
          var curIdx = parseInt(entry.target.dataset.reelIdx, 10);
          if (!isNaN(curIdx)) {
            var cardList = reelContainer.querySelectorAll('.reel-page-snap');
            var totalCards = cardList.length;
            if (curIdx >= totalCards - 2 && window.__feedHasMore && !window.__isFetchingMoreFeeds) {
              window.fetchMoreCommunityFeeds();
            }
            if (curIdx === lastWindowIdx && totalCards === lastWindowCount) return;
            lastWindowIdx = curIdx;
            lastWindowCount = totalCards;

            for (var ci = 0; ci < totalCards; ci++) {
              var cardEl = cardList[ci];
              var cIdx = parseInt(cardEl.dataset.reelIdx, 10);
              var mediaStage = cardEl.__okbmReelMediaStage;
              if (!mediaStage || !cardEl.contains(mediaStage)) {
                mediaStage = cardEl.querySelector('.postcard-3d-wrapper');
                cardEl.__okbmReelMediaStage = mediaStage || null;
                cardEl.__okbmReelMediaVis = '';
              }
              if (!mediaStage) continue;
              var nextVis = (Math.abs(cIdx - curIdx) <= 3) ? 'visible' : 'hidden';
              if (cardEl.__okbmReelMediaVis !== nextVis) {
                mediaStage.style.visibility = nextVis;
                cardEl.__okbmReelMediaVis = nextVis;
              }
            }
          }
        }
      });
    }, { root: reelContainer, threshold: 0.25 });

    allReelCards.forEach(function(card) {
      window.__reelWindowObserver.observe(card);
    });
  };

  window.__okbmHistoryHealthCheck = function() {
    var hasStore = !!(window.OKBMStore && window.OKBMStore.user);
    var hasOutbox = !!(window.OKBMOutbox && window.OKBMOutbox.syncNow);
    var histCount = Array.isArray(window.interactiveHistory) ? window.interactiveHistory.length : 0;
    return {
      view: 'history',
      storeReady: hasStore,
      outboxReady: hasOutbox,
      historyCount: histCount,
      activeTab: window.activeHistoryFeedTab || 'route',
      status: (hasStore && hasOutbox) ? 'HEALTHY' : 'CHECK_REQUIRED'
    };
  };


  window.okbmApplyVisibleViewportToOverlay = function(el, opts) {
    if (!el) return;
    opts = opts || {};
    var vv = window.visualViewport;
    var top = vv ? Math.round(vv.offsetTop) : 0;
    var visH = vv ? Math.round(vv.height) : window.innerHeight;
    var dockH = 0;
    if (opts.reserveDock !== false) {
      if (opts._remeasureDock === false) {
        dockH = Number(window.__okbmVvDockH || 0);
      } else {
        var dock = document.getElementById('romanticMasterBottomDock');
        if (dock) {
          var dockCs = window.getComputedStyle(dock);
          if (dockCs.display !== 'none' && dockCs.visibility !== 'hidden') {
            var dockRect = dock.getBoundingClientRect();
            var visBottom = top + visH;
            if (dockRect.top < visBottom) {
              dockH = Math.max(0, Math.round(visBottom - dockRect.top));
            }
          }
        }
        window.__okbmVvDockH = dockH;
      }
    }
    var usable = Math.max(240, visH - dockH);
    el.style.setProperty('top', top + 'px', 'important');
    el.style.setProperty('bottom', 'auto', 'important');
    el.style.setProperty('height', usable + 'px', 'important');
    el.style.setProperty('max-height', usable + 'px', 'important');
    el.classList.add('okbm-vv-fitted');
    document.documentElement.style.setProperty('--okbm-vvh', usable + 'px');
    document.documentElement.style.setProperty('--okbm-feed-bottom-space', '148px');
  };

  window.okbmBindOverlayViewportFit = function(el, opts) {
    window.okbmUnbindOverlayViewportFit();
    window.__okbmVvFitEl = el;
    window.__okbmVvFitOpts = opts || {};
    window.__okbmVvFitFn = function() {
      if (!window.__okbmVvFitEl || !document.body.contains(window.__okbmVvFitEl)) {
        window.okbmUnbindOverlayViewportFit();
        return;
      }
      window.okbmApplyVisibleViewportToOverlay(window.__okbmVvFitEl, Object.assign({}, window.__okbmVvFitOpts, { _remeasureDock: true }));
    };
    window.__okbmVvScrollFn = function() {
      if (!window.__okbmVvFitEl || !document.body.contains(window.__okbmVvFitEl)) {
        window.okbmUnbindOverlayViewportFit();
        return;
      }
      // 스크롤 중에는 독 높이를 다시 재지 않고 top만 맞춤.
      window.okbmApplyVisibleViewportToOverlay(window.__okbmVvFitEl, Object.assign({}, window.__okbmVvFitOpts, { _remeasureDock: false }));
    };
    window.okbmApplyVisibleViewportToOverlay(el, opts);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', window.__okbmVvFitFn);
      window.visualViewport.addEventListener('scroll', window.__okbmVvScrollFn);
    }
    window.addEventListener('resize', window.__okbmVvFitFn);
  };

  window.okbmUnbindOverlayViewportFit = function() {
    if (window.__okbmVvFitFn) {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', window.__okbmVvFitFn);
      }
      window.removeEventListener('resize', window.__okbmVvFitFn);
    }
    if (window.__okbmVvScrollFn && window.visualViewport) {
      window.visualViewport.removeEventListener('scroll', window.__okbmVvScrollFn);
    }
    window.__okbmVvFitFn = null;
    window.__okbmVvScrollFn = null;
    window.__okbmVvFitEl = null;
    window.__okbmVvFitOpts = null;
  };

  window.openHistoryModal = function() {
    if (typeof window.forceUpdateStableVh === 'function') {
      window.forceUpdateStableVh();
    }
    var modal = document.getElementById('romanticHistoryModal');
    var isAlreadyOpen = Boolean(modal && modal.style.display === 'flex');

    var historyContent = modal ? modal.querySelector('.romantic-history-content') : null;
    if (historyContent) {
      historyContent.style.setProperty('width', '100%', 'important');
      historyContent.style.setProperty('max-width', '100%', 'important');
      historyContent.style.setProperty('margin', '0', 'important');
    }

    if (isAlreadyOpen) {
      var scroller = document.getElementById('reelsVerticalContainer');
      if (scroller) scroller.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    var planModal = document.getElementById('romanticPlanModal');
    if (planModal) planModal.style.setProperty('display', 'none', 'important');

    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'romanticHistoryModal';
      modal.style.cssText = 'display:none; position:fixed; top:0; left:0; right:0; bottom:calc(56px + env(safe-area-inset-bottom, 8px)) !important; width:100% !important; max-width:100% !important; height:auto !important; max-height:none !important; background:#000000; z-index:1000005 !important; justify-content:center; align-items:stretch; overflow:hidden !important; touch-action:pan-y !important; transform:translateZ(0); -webkit-transform:translateZ(0); box-sizing:border-box; overscroll-behavior:none !important;';
      modal.innerHTML = '<div class="history-status-bar-scrim"></div><div class="romantic-history-content" style="width:100% !important; max-width:100% !important; margin:0; height:100%; max-height:100%; display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; box-sizing:border-box;"></div>';
      document.body.appendChild(modal);
    } else {
      if (!modal.querySelector('.history-status-bar-scrim')) {
        var scrim = document.createElement('div');
        scrim.className = 'history-status-bar-scrim';
        modal.insertBefore(scrim, modal.firstChild);
      }
      modal.style.setProperty('top', '0', 'important');
      modal.style.setProperty('bottom', 'calc(56px + env(safe-area-inset-bottom, 8px))', 'important');
      modal.style.setProperty('height', 'auto', 'important');
      modal.style.removeProperty('max-height');
      modal.style.setProperty('overscroll-behavior', 'none', 'important');
    }

    modal.style.setProperty('display', 'flex', 'important');
    modal.style.setProperty('z-index', '1000005', 'important');
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    document.body.classList.add('history-modal-open');
    window.__okbmHistoryModalOpen = true;
    if (typeof window.okbmStartNotifPoll === 'function') window.okbmStartNotifPoll();

    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock('history');
    }

    historyContent = modal.querySelector('.romantic-history-content');
    if (historyContent) historyContent.style.visibility = 'hidden';

    if (typeof window.okbmBindOverlayViewportFit === 'function') {
      window.okbmBindOverlayViewportFit(modal, { reserveDock: true });
    }

    var vaultFeedDateKey = function(rec) {
      if (typeof window.okbmRecordCalendarDateKey === 'function') {
        return window.okbmRecordCalendarDateKey(rec) || '';
      }
      if (!rec) return '';
      return '';
    };

    var vaultFeedIsMine = function(row) {
      if (!row) return false;
      var myId = '';
      try {
        myId = (typeof window.okbmGetCurrentUserId === 'function')
          ? String(window.okbmGetCurrentUserId() || '').trim()
          : '';
      } catch (eMine) { myId = ''; }
      if (!myId) return false;
      var rowUserId = String(row.user_id || row.userId || '').trim();
      if (!rowUserId) return false;
      if (typeof window.okbmSameAccountId === 'function') {
        return window.okbmSameAccountId(myId, rowUserId);
      }
      return myId === rowUserId;
    };

    var overlayVaultJustSaved = function(list) {
      var stamp = window.__okbmVaultJustSaved;
      var base = Array.isArray(list) ? list.slice() : [];
      if (!stamp || !stamp.record || !stamp.record.id) return base;
      var savedId = String(stamp.record.id).trim();
      if (!savedId) return base;
      var drop = {};
      (Array.isArray(stamp.replacedIds) ? stamp.replacedIds : []).forEach(function(id) {
        var sid = String(id || '').trim();
        if (sid) drop[sid] = true;
      });
      var dateKey = stamp.replacesSameDate ? vaultFeedDateKey(stamp.record) : '';
      var next = base.filter(function(row) {
        if (!row) return false;
        var rid = String(row.id || '').trim();
        if (rid && (rid === savedId || drop[rid])) return false;
        if (dateKey && rid !== savedId && vaultFeedDateKey(row) === dateKey && vaultFeedIsMine(row)) return false;
        return true;
      });
      next.unshift(stamp.record);
      return next;
    };

    var paintVaultFromList = function(list, fromServer) {
      var liveModal = document.getElementById('romanticHistoryModal');
      var liveContent = liveModal ? liveModal.querySelector('.romantic-history-content') : null;
      if (!window.__okbmHistoryModalOpen) return;
      if (fromServer) {
        window.__allLoadedFeeds = overlayVaultJustSaved(Array.isArray(list) ? list : []);
        window.__feedPaginationOffset = window.__allLoadedFeeds.length;
        window.__feedHasMore = window.__allLoadedFeeds.length >= 10;
      } else {
        var cachedFeeds = [];
        try {
          cachedFeeds = (typeof safeGetJSON === 'function') ? (safeGetJSON('okbm_cached_community_feeds', []) || []) : [];
        } catch (eCache) { cachedFeeds = []; }
        if (!Array.isArray(cachedFeeds)) cachedFeeds = [];
        window.__allLoadedFeeds = overlayVaultJustSaved(cachedFeeds);
      }
      if (typeof window.renderHistoryStage === 'function') {
        window.renderHistoryStage(false, { serverOnly: true });
      }
      window.__okbmVaultJustSaved = null;
      window.__okbmFeedPaintedAt = fromServer ? Date.now() : 0;
      var reel = document.getElementById('reelsVerticalContainer');
      if (reel) reel.scrollTop = 0;
      if (liveContent) liveContent.style.visibility = '';
    };

    var loadVaultFromNetwork = function() {
      var feedRefBeforeOpen = window.__allLoadedFeeds;
      return window.fetchCommunityFeeds(true).then(function(feeds) {
        var liveModal = document.getElementById('romanticHistoryModal');
        var liveContent = liveModal ? liveModal.querySelector('.romantic-history-content') : null;
        if (!window.__okbmHistoryModalOpen) return;
        if (feeds == null) {
          if (liveContent) liveContent.style.visibility = '';
          return;
        }
        var serverOk = Array.isArray(feeds) && feeds === window.__allLoadedFeeds && feeds !== feedRefBeforeOpen;
        paintVaultFromList(serverOk ? feeds : null, serverOk);
      });
    };

    // 낭만피드 맨 위에서 당겨서 새로고침(okbm-motion.js pullRefresh). 15초 안에 다시 당기면 받지 않고 움직임만 보여 준다(서버 부담)
    window.okbmRefreshVault = function() {
      if (window.__okbmFeedPaintedAt && Date.now() - window.__okbmFeedPaintedAt < 15000) {
        return new Promise(function(done) { setTimeout(done, 700); });
      }
      window.__okbmFeedPinTop = null;
      return loadVaultFromNetwork();
    };

    // 다른 탭에 다녀온 거면(10분 안) 다시 받아 처음부터 그리지 않고 보던 자리 그대로 보여 준다.
    // 다시 받으면 목록 순서가 바뀌고 맨 위로 돌아가 보던 글을 잃었다. 방금 글을 올렸으면 새로 그린다
    var keptReel = document.getElementById('reelsVerticalContainer');
    if (keptReel && keptReel.querySelector('.reel-page-snap[data-feed-id]') && !window.__okbmVaultJustSaved &&
        window.__okbmFeedPaintedAt && (Date.now() - window.__okbmFeedPaintedAt) < 10 * 60 * 1000) {
      if (historyContent) historyContent.style.visibility = '';
      keptReel.scrollTop = window.__okbmFeedScrollTop || 0;
      if (typeof window.okbmBindReelFeedObserver === 'function') window.okbmBindReelFeedObserver();
      return;
    }

    var bootFresh = window.__okbmVaultBootState === 'server'
      && window.__okbmVaultBootAt
      && (Date.now() - window.__okbmVaultBootAt) < VAULT_BOOT_FRESH_MS
      && !window.__okbmVaultBootConsumed
      && Array.isArray(window.__okbmVaultBootFeeds);
    if (bootFresh) {
      window.__okbmVaultBootConsumed = true;
      paintVaultFromList(window.__okbmVaultBootFeeds, true);
    } else if (window.__okbmVaultBootPromise && window.__okbmVaultBootState === 'pending' && !window.__okbmVaultBootConsumed) {
      window.__okbmVaultBootConsumed = true;
      window.__okbmVaultBootPromise.then(function(rows) {
        if (!window.__okbmHistoryModalOpen) return;
        if (window.__okbmVaultBootState === 'server' && Array.isArray(rows)) {
          paintVaultFromList(rows, true);
          return;
        }
        loadVaultFromNetwork();
      });
    } else {
      loadVaultFromNetwork();
    }

  };

  window.closeHistoryModal = function() {
    var reel = document.getElementById('reelsVerticalContainer');
    if (window.__okbmHistoryModalOpen && reel) window.__okbmFeedScrollTop = reel.scrollTop;
    window.__okbmHistoryModalOpen = false;
    if (typeof window.okbmUnbindOverlayViewportFit === 'function') {
      window.okbmUnbindOverlayViewportFit();
    }
    _okbmAbortCommunityFeedsFetch();
    if (typeof window.okbmCleanupModalWatchers === 'function') {
      window.okbmCleanupModalWatchers();
    } else if (typeof window.okbmReleaseReelFeedObserver === 'function') {
      window.okbmReleaseReelFeedObserver();
    }
    var modal = document.getElementById('romanticHistoryModal');
    if (modal) {
      modal.style.setProperty('display', 'none', 'important');
      document.documentElement.style.overflow = '';
      document.body.style.overflow = '';
    }
    document.body.classList.remove('history-modal-open');
    // 닫힌 뒤 실제로 보이는 창 기준으로 불을 켠다(다른 탭 창이 열려 있으면 그 탭)
    if (typeof window.ensureMasterBottomDock === 'function') {
      window.ensureMasterBottomDock();
    }
    var planStillOpen = document.getElementById('romanticPlanModal');
    if (planStillOpen && planStillOpen.style.display !== 'none' && typeof window.okbmStartNotifPoll === 'function') {
      window.okbmStartNotifPoll();
    }
  };


  // 🔄 마이리포트 프로필 사진 변경 시 보관함 피드 아바타 실시간 리렌더링
  // 🛡️ [메모리 누수 패치] 중복 등록 방지
  if (!window.__histProfilePhotoListenerBound) {
    window.__histProfilePhotoListenerBound = true;
    window.addEventListener('okbm_profile_photo_changed', function() {
      if (!window.__okbmHistoryModalOpen) return;
      if (typeof window.renderHistoryStage === 'function') {
        window.renderHistoryStage();
      }
    });
  }
})();