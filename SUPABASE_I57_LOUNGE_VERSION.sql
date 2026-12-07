-- =========================================================================
-- I57: 라운지 공개 표 '판 번호' (2026-12-07)
--
-- 왜: I56 뒤로 보관함(workers/public-cache)이 라운지 5종을 하루 담아 둔다. 관리자 화면에서 고치면 /purge로 바로 바뀌지만,
--     spot-news·lounge-guide-from-link 스킬처럼 REST·SQL로 바로 넣으면 일반 사용자에게 최대 하루 늦게 보였다.
--     어느 길로 고치든 표가 바뀌면 오르는 판 번호를 두고, 보관함이 그 값을 열쇠에 넣는다(1분 안에 보임).
-- 어떻게: 다섯 표에 문장 단위 트리거를 달아 표 이름별 시각을 올린다. get_lounge_versions()가 {표: 밀리초}를 돌려준다.
-- 적용: SQL 편집기에서 한 번 실행. 여러 번 실행해도 안전.
-- 되돌리기:
--   DROP TRIGGER IF EXISTS okbm_lounge_version_bump ON public.lounge_guides;   (lounge_deals·lounge_events·lounge_news·featured_videos도 같게)
--   DROP FUNCTION IF EXISTS public.get_lounge_versions();
--   DROP FUNCTION IF EXISTS public.okbm_bump_lounge_version();
--   DROP TABLE IF EXISTS public.okbm_lounge_versions;
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.okbm_lounge_versions (
  tbl text PRIMARY KEY,
  changed_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.okbm_lounge_versions (tbl)
VALUES ('lounge_guides'), ('lounge_deals'), ('lounge_events'), ('lounge_news'), ('featured_videos')
ON CONFLICT (tbl) DO NOTHING;

ALTER TABLE public.okbm_lounge_versions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.okbm_lounge_versions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.okbm_bump_lounge_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.okbm_lounge_versions SET changed_at = clock_timestamp() WHERE tbl = TG_TABLE_NAME;
  RETURN NULL;
END;
$$;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['lounge_guides', 'lounge_deals', 'lounge_events', 'lounge_news', 'featured_videos'] LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS okbm_lounge_version_bump ON public.%I', t);
    EXECUTE format('CREATE TRIGGER okbm_lounge_version_bump AFTER INSERT OR UPDATE OR DELETE OR TRUNCATE ON public.%I
                    FOR EACH STATEMENT EXECUTE FUNCTION public.okbm_bump_lounge_version()', t);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.get_lounge_versions()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT coalesce(jsonb_object_agg(tbl, (extract(epoch FROM changed_at) * 1000)::bigint::text), '{}'::jsonb)
  FROM public.okbm_lounge_versions;
$$;

REVOKE ALL ON FUNCTION public.get_lounge_versions() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_lounge_versions() TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
