-- =========================================================================
-- I45: 후기 글과 새 박지 제보를 묶는다 (2026-12-05, 대표님: 미등록 박지 후기가 나만 보기로 묻히는 문제)
--
-- 왜: 등록 안 된 곳의 후기는 나만 보기로 저장된다. 박지가 나중에 등록돼도 글을 잇는 일은
--     박지를 등록한 사람 폰에서, 그 사람 본인 글에만 돌았다(romantic-sync.js _pastTripLinkUnregisteredRecordsToSpot).
--     그래서 남의 후기는 박지가 생겨도 영영 나만 보기였고 피드 포인트도 못 받았다(12-05 오봉산 절벽데크 건).
-- 어떻게:
--   1) proposals.feed_id: 후기 글쓰기에서 같이 보낸 새 박지 제보에 그 글 번호를 남긴다.
--   2) 제보가 반영완료(approved_spot_id 있음)되면 묶인 글에 박지 번호·이름을 붙이고,
--      작성자가 '박지 생기면 공개'를 켰고(want_public) 현장 사진이 있으면 공개한다.
--      공개되면 기존 피드 포인트 트리거(trg_okbm_points_feed)가 포인트를 준다.
--      작성자 본인 글이고 아직 박지가 없는 글만 고친다.
--   3) 반영·반려 알림(trg_okbm_proposal_decision_notice가 먼저 만든다. 트리거는 이름 순으로 돈다)
--      끝에 후기가 어떻게 됐는지 한 줄을 붙인다.
-- 적용: SQL 편집기에서 한 번 실행. 여러 번 실행해도 안전.
-- 되돌리기:
--   DROP TRIGGER IF EXISTS trg_okbm_proposal_feed_link ON public.proposals;
--   DROP FUNCTION IF EXISTS public.okbm_trg_proposal_feed_link();
--   ALTER TABLE public.proposals DROP COLUMN IF EXISTS feed_id;
-- =========================================================================

ALTER TABLE public.proposals ADD COLUMN IF NOT EXISTS feed_id text;
CREATE INDEX IF NOT EXISTS proposals_feed_id_idx ON public.proposals (feed_id) WHERE feed_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.okbm_trg_proposal_feed_link()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_feed text := NULLIF(btrim(COALESCE(NEW.feed_id, '')), '');
  v_spot text := NULLIF(btrim(COALESCE(NEW.approved_spot_id, '')), '');
  v_status text := COALESCE(NEW.status, '');
  v_name text;
  v_pub boolean;
BEGIN
  IF v_feed IS NULL THEN RETURN NULL; END IF;

  IF v_status ~ '(반영완료|채택|승인)' AND v_spot IS NOT NULL THEN
    SELECT COALESCE(NULLIF(btrim(s."fullName"), ''), btrim(concat_ws(' ', s.spot_main, NULLIF(btrim(s.spot_sub), ''))))
      INTO v_name FROM public.spots s WHERE s.id::text = v_spot;
    IF v_name IS NULL THEN RETURN NULL; END IF;

    UPDATE public.feeds f
       SET spot_id = v_spot,
           spot = v_name,
           is_published = (f.want_public IS TRUE AND public.okbm_feed_field_photo_count(f.photos, f.ready_shot_photo) > 0),
           updated_at = now()
     WHERE f.id = v_feed
       AND f.user_id = NEW.user_id
       AND NULLIF(btrim(COALESCE(f.spot_id, '')), '') IS NULL
    RETURNING f.is_published INTO v_pub;

    IF FOUND THEN
      UPDATE public.user_notifications
         SET body = body || CASE WHEN v_pub THEN ' 같이 올리신 후기는 이제 공개 피드로 바뀌었어요.'
                                 ELSE ' 같이 올리신 후기에도 이 박지를 붙였어요.' END
       WHERE id = left('pn_proposal_accepted_' || NEW.id, 180)
         AND position('같이 올리신 후기' IN body) = 0;
    END IF;

  ELSIF v_status ~ '(반려|거절)' THEN
    UPDATE public.user_notifications
       SET body = body || ' 같이 올리신 후기는 나만 보기로 남아요.'
     WHERE id = left('pn_proposal_rejected_' || NEW.id, 180)
       AND position('같이 올리신 후기' IN body) = 0;
  END IF;

  RETURN NULL;
END;
$$;
REVOKE ALL ON FUNCTION public.okbm_trg_proposal_feed_link() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_okbm_proposal_feed_link ON public.proposals;
CREATE TRIGGER trg_okbm_proposal_feed_link
  AFTER UPDATE OF status, approved_spot_id ON public.proposals
  FOR EACH ROW EXECUTE FUNCTION public.okbm_trg_proposal_feed_link();

-- 확인: 칸과 트리거가 생겼는지
SELECT (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'proposals' AND column_name = 'feed_id') AS feed_id_col,
       (SELECT count(*) FROM pg_trigger WHERE tgname = 'trg_okbm_proposal_feed_link') AS link_trigger;
