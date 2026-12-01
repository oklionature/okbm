-- I40: 향수산(14번) 핀을 대표님이 밤을 보낸 자리로 옮기고, 가민 기록으로 GPX를 붙인다 (2026-12-01)
-- 대표님 12-01: 11-16 가민 일괄 등록 때 향수산이 왜 빠졌나 → 핀이 동쪽 봉우리(가민 높이 약 455m)에 찍혀 있어
--   '박지 핀 100m 안을 지나간 기록' 기준에 걸리지 않았다. 대표님이 밤을 보낸 자리는 서쪽으로 약 583m.
-- 밤 보낸 자리: 2025-07-26 19:05 백련사 앞 출발~19:47 도착(끝점) · 07-27 09:23 같은 자리 출발,
--   2025-08-01 19:01 출발~19:36 도착 · 08-02 07:52 같은 자리 출발. 네 점 평균(37.307829, 127.177437, 네 점 모두 25m 안), 가민 높이 415~425m.
-- 선: 2025-07-26 올라간 길(백련사 앞~밤 보낸 자리) 0.8km, 끝점을 핀에 이었다. 좌표만 남긴 파일.
-- 출발점은 백련사 경내 앞 에버랜드로456번길이라 대표 들머리 '백련사 주차장'에 묶는다.
-- 검수함을 거치지 않아 포인트·랭킹·최근 등록 소식에는 들어가지 않는다(user_id 없음, 오라네).

-- 핀: 지금 핀이 옛 자리일 때만 옮긴다.
UPDATE public.spots SET campsite_lat = 37.307829, campsite_lng = 127.177437, elevation = 420  -- 가민 평균 421m, 소개 글 '해발 420m'과 맞춰 420 그대로
WHERE id = '14' AND abs(campsite_lat - 37.30933) < 0.00001 AND abs(campsite_lng - 127.18375) < 0.00001;

-- 선
WITH ins AS (
  INSERT INTO public.spot_gpx_tracks (spot_id, gpx_url, trailhead, start_lat, start_lng, km, credit)
  VALUES ('14', 'https://pub-13ec7c39d2394ecc879bb2ed4b86a43c.r2.dev/gpx/d96b165d-32f5-41d1-830c-010d1307fe2a/329d5c3a-872f-49b3-a199-daaaaec3843a.gpx',
          '백련사 주차장', 37.306925, 127.181377, 0.8, '오라네')
  ON CONFLICT (spot_id, gpx_url) DO NOTHING
  RETURNING id
)
SELECT public.okbm_link_track_trailhead(id) FROM ins;

UPDATE public.spots s
SET gpx_url = t.gpx_url, gpx_credit = '오라네'
FROM (SELECT DISTINCT ON (spot_id) spot_id, gpx_url FROM public.spot_gpx_tracks WHERE spot_id = '14' ORDER BY spot_id, id) t
WHERE s.id = t.spot_id AND COALESCE(s.gpx_url, '') = '';

SELECT s.id, s.campsite_lat, s.campsite_lng, s.elevation, s.gpx_url IS NOT NULL AS has_main,
       t.id AS track_id, t.trailhead, t.km, h.name AS trailhead_row, h.is_main
FROM public.spots s
LEFT JOIN public.spot_gpx_tracks t ON t.spot_id = s.id
LEFT JOIN public.spot_trailheads h ON h.id = t.trailhead_id
WHERE s.id = '14';
