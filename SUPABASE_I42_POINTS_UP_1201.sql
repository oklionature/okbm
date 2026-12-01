-- =========================================================================
-- I42 낭만 포인트 올리기 (2026-12-01 대표님)
--
-- 대표님: 써 보니 포인트가 너무 금방 떨어진다. 활동 점수를 올린다.
-- 하루에 세는 개수는 별 누르기만 3번 → 5번, 나머지는 그대로. 점수만 올린다.
--   피드 올리기       20 → 30   (하루 3개, 60 → 90)
--   플로깅 피드       +20 → +30 (하루 2개, 40 → 60, 피드와 합쳐 60점 = 두 배)
--   댓글 쓰기         15 → 20   (하루 3개, 45 → 60, 피드·게시판 합쳐)
--   별 누르기         5 그대로  (하루 3번 → 5번, 15 → 25, 피드 별·라운지 좋아요 합쳐)
--   별 받기           1 → 2     (하루 20개까지, 20 → 40)
--   좋아요 받기       1 → 2     (하루 20개까지, 20 → 40)
--   게시판 글·투표    5 → 10    (하루 2개, 10 → 20)
--   투표 참여         2 → 5     (하루 5번, 10 → 25, 일반 투표·TOP3 투표 모두)
--   장비 후기         10 → 20   (하루 3개, 30 → 60)
--   출석·한 줄·별점 후기·제보·건의·GPX는 그대로. 지난 활동 소급 없음.
--   하루 최대(출석 포함) 330 → 500.
-- 지우면 회수하는 okbm_point_revoke는 장부에 적힌 만큼 빼므로 옛 점수로 받은 글도 맞게 빠진다.
-- 여러 번 실행해도 안전(이미 바뀐 함수는 건너뜀). 바꿀 글자를 못 찾으면 통째로 멈춘다.
-- =========================================================================
BEGIN;

DO $do$
DECLARE
  pairs text[] := ARRAY[
    'okbm_points_on_feed',      '''feed'', NEW.id, 20, 60)',                                 '''feed'', NEW.id, 30, 90)',
    'okbm_points_on_feed',      '''plog'', NEW.id, 20, 40)',                                 '''plog'', NEW.id, 30, 60)',
    'okbm_points_on_comment',   '''comment'', NEW.feed_id, 15, 45,',                         '''comment'', NEW.feed_id, 20, 60,',
    'okbm_points_on_lcomment',  '''comment'', ''lp:'' || NEW.post_id::text, 15, 45,',        '''comment'', ''lp:'' || NEW.post_id::text, 20, 60,',
    'okbm_points_on_like',      '''star_give'', NEW.feed_id, 5, 15)',                        '''star_give'', NEW.feed_id, 5, 25)',
    'okbm_points_on_like',      'NEW.feed_id || '':'' || NEW.user_id, 1, 20)',               'NEW.feed_id || '':'' || NEW.user_id, 2, 40)',
    'okbm_lounge_like_notify',  '''star_give'', ''lp:'' || NEW.post_id::text, 5, 15)',       '''star_give'', ''lp:'' || NEW.post_id::text, 5, 25)',
    'okbm_lounge_like_notify',  'NEW.post_id::text || '':'' || NEW.user_id, 1, 20)',         'NEW.post_id::text || '':'' || NEW.user_id, 2, 40)',
    'okbm_points_on_post',      '''post'', NEW.id::text, 5, 10)',                            '''post'', NEW.id::text, 10, 20)',
    'okbm_points_on_post',      '''gear_review'', NEW.id::text, 10, 30)',                    '''gear_review'', NEW.id::text, 20, 60)',
    'okbm_points_on_vote',      '''vote'', NEW.post_id::text, 2, 10)',                       '''vote'', NEW.post_id::text, 5, 25)',
    'okbm_top3_submit',         '''vote'', p_post_id::text, 2, 10)',                         '''vote'', p_post_id::text, 5, 25)'
  ];
  i integer;
  v_name text; v_old text; v_new text;
  v_oid oid; v_n integer; v_def text;
BEGIN
  FOR i IN 0 .. (array_length(pairs, 1) / 3) - 1 LOOP
    v_name := pairs[i * 3 + 1]; v_old := pairs[i * 3 + 2]; v_new := pairs[i * 3 + 3];
    SELECT count(*), min(p.oid) INTO v_n, v_oid FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public' AND p.proname = v_name;
    IF v_n <> 1 THEN RAISE EXCEPTION '% : 함수가 %개라 멈춤', v_name, v_n; END IF;
    v_def := pg_get_functiondef(v_oid);
    IF position(v_new IN v_def) > 0 THEN
      RAISE NOTICE '% : 이미 바뀌어 있음', v_name;
    ELSIF position(v_old IN v_def) > 0 THEN
      EXECUTE replace(v_def, v_old, v_new);
      RAISE NOTICE '% : 바꿈', v_name;
    ELSE
      RAISE EXCEPTION '% : 바꿀 글자를 못 찾아 멈춤 (%)', v_name, v_old;
    END IF;
  END LOOP;
END
$do$;

COMMIT;

NOTIFY pgrst, 'reload schema';

-- 확인: 피드 30,90 · 플로깅 30,60 · 댓글 20,60 · 별 5,25 · 받은 별·좋아요 2,40 · 글 10,20 · 장비 후기 20,60 · 투표 5,25
SELECT string_agg(x, ' ;; ' ORDER BY x) AS r FROM (
  SELECT p.proname || ' => ' || string_agg(m[1], ' | ') AS x
    FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace,
         LATERAL regexp_matches(pg_get_functiondef(p.oid), '(okbm_point_award\([^;]*?\))', 'g') m
   WHERE n.nspname = 'public' AND p.proname IN ('okbm_points_on_feed','okbm_points_on_comment','okbm_points_on_lcomment',
         'okbm_points_on_like','okbm_lounge_like_notify','okbm_points_on_post','okbm_points_on_vote','okbm_top3_submit')
   GROUP BY p.proname
) t;
