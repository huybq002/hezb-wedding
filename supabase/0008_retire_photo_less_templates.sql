-- Retire the original built-in text-only demos, without touching custom templates or lead history.
-- Run after seed_wedding.sql and 0007_premium_templates.sql. Safe to rerun.
BEGIN;
UPDATE public.wedding_templates t
SET is_published = false, is_featured = false
WHERE t.slug IN ('sky-veil','blush-pearl','golden-hour','sage-garden','midnight-stars','lilac-dream','rose-ribbon','ocean-breeze','vintage-letter','confetti-joy')
  AND btrim(coalesce(t.thumbnail_url,'')) = ''
  AND coalesce(t.html_portrait,'') NOT ILIKE '%<img%'
  AND coalesce(t.html_landscape,'') NOT ILIKE '%<img%'
  AND EXISTS (SELECT 1 FROM public.wedding_leads l WHERE l.template_id = t.id);

DELETE FROM public.wedding_templates t
WHERE t.slug IN ('sky-veil','blush-pearl','golden-hour','sage-garden','midnight-stars','lilac-dream','rose-ribbon','ocean-breeze','vintage-letter','confetti-joy')
  AND btrim(coalesce(t.thumbnail_url,'')) = ''
  AND coalesce(t.html_portrait,'') NOT ILIKE '%<img%'
  AND coalesce(t.html_landscape,'') NOT ILIKE '%<img%'
  AND NOT EXISTS (SELECT 1 FROM public.wedding_leads l WHERE l.template_id = t.id);
COMMIT;
