-- =========================================================================
-- I56: 피드 목록 '판 번호' (2026-12-07)
--
-- 왜: Cloudflare 보관함(workers/public-cache)이 홈 피드·사진지도 피드를 5분마다 Supabase에서 새로 받아
--     하루 키마다 약 310번씩 큰 목록을 다시 받았다(사진지도 3000개 한 번 약 98KB). 새 글은 하루 16개 안팎이다.
--     피드가 실제로 바뀌었을 때만 새로 받게, 바뀐 시각만 돌려주는 아주 작은 함수(get_feeds_version)를 둔다.
-- 어떻게: feeds에 글이 생기거나 지워지거나, 목록에 보이는 칸이 바뀌면 트리거가 시각을 올린다.
--         좋아요 수·댓글 수·마지막 댓글·updated_at만 바뀌면 올리지 않는다(자주 바뀌고, 홈은 좋아요 수를 따로 실시간으로 받는다).
-- 화면: Worker가 이 값을 보관 열쇠에 넣는다. 이 SQL 전에는 함수가 없어 Worker가 예전처럼 시간으로만 담아 둔다.
-- 적용: SQL 편집기에서 한 번 실행. 여러 번 실행해도 안전.
-- 되돌리기:
--   DROP TRIGGER IF EXISTS okbm_feeds_version_bump ON public.feeds;
--   DROP FUNCTION IF EXISTS public.get_feeds_version();
--   DROP FUNCTION IF EXISTS public.okbm_bump_feeds_version();
--   DROP TABLE IF EXISTS public.okbm_feeds_version;
-- =========================================================================

CREATE TABLE IF NOT EXISTS public.okbm_feeds_version (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  changed_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.okbm_feeds_version (id, changed_at) VALUES (1, now())
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.okbm_feeds_version ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.okbm_feeds_version FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.okbm_bump_feeds_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_skip text[] := ARRAY['likes_count', 'comments_count', 'last_comment', 'updated_at'];
BEGIN
  IF TG_OP = 'UPDATE' AND (to_jsonb(OLD) - v_skip) = (to_jsonb(NEW) - v_skip) THEN
    RETURN NULL;
  END IF;
  UPDATE public.okbm_feeds_version SET changed_at = clock_timestamp() WHERE id = 1;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS okbm_feeds_version_bump ON public.feeds;
CREATE TRIGGER okbm_feeds_version_bump
AFTER INSERT OR UPDATE OR DELETE ON public.feeds
FOR EACH ROW EXECUTE FUNCTION public.okbm_bump_feeds_version();

CREATE OR REPLACE FUNCTION public.get_feeds_version()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (extract(epoch FROM changed_at) * 1000)::bigint::text FROM public.okbm_feeds_version WHERE id = 1;
$$;

REVOKE ALL ON FUNCTION public.get_feeds_version() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_feeds_version() TO anon, authenticated;
