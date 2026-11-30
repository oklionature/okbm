-- =========================================================================
-- I41 낭만 포인트 손보기 (2026-11-30, 지성철 님·Jiyeon 님 문의)
--
-- 1) 회원 줄(public.users)이 없는 구글·애플 계정 채우기
--    같은 이메일로 카카오 계정이 먼저 있으면 users_email_lower_unique에 걸려 화면의 회원 줄 저장이 409로 실패했다.
--    화면은 400일 때만 이메일을 빼고 다시 시도해서 줄이 끝내 안 생겼고, okbm_point_award는 users에 없는 사람에게
--    0점을 주고 끝내 출석·피드·시작 선물이 모두 막혔다(지성철 님 google_101491712439952158535, 피드 3개·0점).
--    화면 쪽은 romantic-sync.js saveUserToSupabase가 409에도 이메일을 빼고 다시 시도하게 고쳤다.
--    여기서는 이미 막힌 계정(같은 이메일 카카오 계정이 있는 구글·애플 계정, 관리자 본인 계정 빼고)에 줄을 만든다.
--    이메일은 비워 둔다(중복 금지). 줄이 생기면 trg_okbm_points_user_new가 시작 선물 50점을 넣는다.
-- 2) 지성철 님이 못 받은 몫 채우기: 11-29 피드 3개(20점씩)와 11-29·11-30 출석(20점씩). 그 날짜로 넣는다.
-- 3) 포인트 내역에 어느 박지 정보창인지 보이게: okbm_my_points가 spot_open 줄에 박지 이름('n')을 붙인다.
--    같은 섬의 다른 박지(장봉도 3곳 등)를 열면 '박지 정보창 열기 −5'만 이어져 두 번 깎인 것처럼 보였다.
--    (서버는 user_id+reason+ref_id 유일 키라 같은 박지를 두 번 깎은 적이 없다. 11-30 전체 장부 확인 0건)
--
-- 여러 번 실행해도 안전(줄은 없을 때만, 장부는 유일 키로 한 번만).
-- =========================================================================
BEGIN;

-- 1) 회원 줄 채우기 --------------------------------------------------------------
WITH miss AS (
  SELECT i.provider || '_' || i.provider_id AS okid, a.created_at,
         COALESCE(a.raw_user_meta_data ->> 'avatar_url', a.raw_user_meta_data ->> 'picture', '') AS pic,
         COALESCE(
           (SELECT f.author FROM public.feeds f
             WHERE f.user_id = i.provider || '_' || i.provider_id AND btrim(COALESCE(f.author, '')) <> ''
             ORDER BY f.created_at DESC LIMIT 1),
           NULLIF(btrim(COALESCE(a.raw_user_meta_data ->> 'full_name', a.raw_user_meta_data ->> 'name', '')), ''),
           '낭만백패커') AS nick
    FROM auth.identities i
    JOIN auth.users a ON a.id = i.user_id
   WHERE i.provider IN ('google', 'apple')
     AND COALESCE(a.email, '') <> ''
     AND NOT EXISTS (SELECT 1 FROM public.users u WHERE u.id = i.provider || '_' || i.provider_id)
     AND EXISTS (SELECT 1 FROM public.users u WHERE lower(u.email) = lower(a.email) AND NOT COALESCE(u.is_admin, false))
)
INSERT INTO public.users (id, nickname, photo_url, hero_cover_url, created_at, updated_at)
SELECT m.okid,
       public.okbm_nickname_unique(
         CASE WHEN public.okbm_nickname_is_valid(m.nick) THEN m.nick ELSE public.okbm_nickname_sanitize(m.nick) END, m.okid),
       NULLIF(m.pic, ''), NULLIF(m.pic, ''), m.created_at, now()
  FROM miss m
ON CONFLICT (id) DO NOTHING;

-- 2) 지성철 님 못 받은 몫 ---------------------------------------------------------
INSERT INTO public.point_ledger (user_id, delta, reason, ref_id, note, created_at)
SELECT f.user_id, 20, 'feed', f.id, '지급 누락 보정', f.created_at
  FROM public.feeds f
 WHERE f.user_id = 'google_101491712439952158535'
   AND COALESCE(f.is_published, false)
   AND jsonb_typeof(f.photos) = 'array' AND jsonb_array_length(f.photos) > 0
   AND EXISTS (SELECT 1 FROM public.users u WHERE u.id = f.user_id)
ON CONFLICT (user_id, reason, ref_id) DO NOTHING;

INSERT INTO public.point_ledger (user_id, delta, reason, ref_id, note, created_at)
SELECT 'google_101491712439952158535', 20, 'attend', d::date::text, '지급 누락 보정', (d::date + time '12:00') AT TIME ZONE 'Asia/Seoul'
  FROM (VALUES ('2026-11-29'), ('2026-11-30')) v(d)
 WHERE EXISTS (SELECT 1 FROM public.users u WHERE u.id = 'google_101491712439952158535')
ON CONFLICT (user_id, reason, ref_id) DO NOTHING;

-- 3) 내역에 박지 이름 ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.okbm_my_points(p_limit integer DEFAULT 30)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v_uid text := public.okbm_uid();
  v_lim integer := LEAST(GREATEST(COALESCE(p_limit, 30), 0), 100);
BEGIN
  IF auth.uid() IS NULL OR v_uid IS NULL OR btrim(v_uid) = ''
     OR COALESCE((auth.jwt() ->> 'is_anonymous')::boolean, false) THEN
    RAISE EXCEPTION 'not authenticated' USING ERRCODE = '28000';
  END IF;
  PERFORM public.okbm_rpc_rate_limit('my_points', 60);
  RETURN jsonb_build_object(
    'streak', public.okbm_point_streak(v_uid),
    'balance', (SELECT COALESCE(sum(delta), 0) FROM public.point_ledger WHERE user_id = v_uid),
    'today', (SELECT COALESCE(jsonb_object_agg(reason, s), '{}'::jsonb) FROM (
                SELECT reason, sum(delta) AS s FROM public.point_ledger
                 WHERE user_id = v_uid AND delta > 0 AND created_at >= public.okbm_point_day_start()
                   AND reason NOT IN ('admin', 'proposal', 'correction', 'gpx', 'gear_req')
                 GROUP BY reason) t),
    'history', (SELECT COALESCE(jsonb_agg(jsonb_build_object('r', reason, 'd', delta, 't', created_at,
                  'n', CASE WHEN reason = 'admin' THEN note
                            WHEN reason = 'spot_open' THEN (SELECT s."fullName" FROM public.spots s WHERE s.id::text = h.ref_id)
                       END) ORDER BY created_at DESC, id DESC), '[]'::jsonb)
                FROM (SELECT id, reason, delta, created_at, note, ref_id FROM public.point_ledger
                       WHERE user_id = v_uid ORDER BY created_at DESC, id DESC LIMIT v_lim) h)
  );
END;
$function$;

COMMIT;

NOTIFY pgrst, 'reload schema';

-- 확인: 줄이 생긴 계정과 지성철 님 잔액(시작 50 + 피드 60 + 출석 40 = 150)
SELECT string_agg(u.id || ' ' || u.nickname || ' 잔액=' ||
         (SELECT COALESCE(sum(delta), 0) FROM public.point_ledger l WHERE l.user_id = u.id), ' ;; ')
  FROM public.users u
 WHERE u.id IN (SELECT i.provider || '_' || i.provider_id FROM auth.identities i WHERE i.provider IN ('google', 'apple'))
   AND u.created_at < now() - interval '1 minute' AND u.updated_at > now() - interval '10 minutes';
