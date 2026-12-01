-- =========================================================================
-- I43 매거진 사진 한도 10장 → 12장 (2026-12-01 대표님)
--
-- 대표님: '낭만루터가 가장 많이 열어 본 박지 TOP10' 캐러셀(표지 + 열 곳 + 끝 = 12장)을
-- 낭만 매거진에 그대로 올린다. lounge_news.images 한도를 12장으로 늘린다(소식도 같은 칸이라 함께 12장).
-- 관리자 '매거진 올리기' 칸의 10장도 lounge.js에서 12장으로 맞춘다.
-- 여러 번 실행해도 된다.
-- =========================================================================

ALTER TABLE public.lounge_news DROP CONSTRAINT IF EXISTS lounge_news_images_check;
ALTER TABLE public.lounge_news
  ADD CONSTRAINT lounge_news_images_check
  CHECK (jsonb_typeof(images) = 'array' AND jsonb_array_length(images) <= 12);

-- 확인
SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint WHERE conname = 'lounge_news_images_check';
