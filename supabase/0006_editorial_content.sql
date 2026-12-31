-- Apply AFTER deploying the application that supports amountVnd, priceFrom and imageUrl.
-- Only migrate the original known values; preserve unrelated and subsequent custom edits.
begin;

update public.wedding_items
set payload = payload || jsonb_build_object(
  'amountVnd', case payload->'price'->>'vi' when 'từ 299k' then 299000 when 'từ 599k' then 599000 else null end,
  'priceFrom', (payload->'price'->>'vi') in ('từ 299k', 'từ 599k'),
  'price', case when (payload->'price'->>'vi') in ('từ 299k', 'từ 599k') then '{"vi":"","en":""}'::jsonb else payload->'price' end
)
where kind = 'plan' and not payload ? 'amountVnd'
  and payload->'price' in ('{"vi":"từ 299k","en":"from 299k"}'::jsonb, '{"vi":"từ 599k","en":"from 599k"}'::jsonb, '{"vi":"Liên hệ","en":"Contact us"}'::jsonb);

update public.wedding_items
set payload = payload || jsonb_build_object('imageUrl', case payload->'title'->>'vi'
  when 'Thiệp cưới online' then '/images/wedding-editorial-1.webp'
  when 'Quản lý khách mời' then '/images/wedding-editorial-2.webp'
  when 'Album ảnh cưới' then '/images/wedding-editorial-3.webp' end)
where kind = 'product' and not payload ? 'imageUrl'
  and payload->'title'->>'vi' in ('Thiệp cưới online', 'Quản lý khách mời', 'Album ảnh cưới');

update public.wedding_settings set hero_image_url = '/images/wedding-hero.webp' where id = 1 and hero_image_url = '';
update public.wedding_sections set eyebrow = '{"vi":"Trải nghiệm thiệp cưới","en":"Invitation experience"}',
  title = '{"vi":"Một tấm thiệp, *trọn vẹn yêu thương*","en":"One invitation, *a whole love story*"}',
  subtitle = '{"vi":"Từ album ảnh đến xác nhận tham dự, mọi tính năng hội tụ trong một đường dẫn thiệp cưới online.","en":"From photo albums to RSVP, every feature lives in one online invitation link."}'
where key = 'products' and title->>'vi' = 'Mọi thứ cho ngày cưới của bạn'
  and subtitle->>'vi' = 'Từ thiệp mời đến quản lý khách mời, gói gọn trong một đường dẫn.';
update public.wedding_sections set title = '{"vi":"Bảng giá thiệp cưới online","en":"Online wedding invitation pricing"}'
where key = 'plans' and title->>'vi' = 'Chọn gói phù hợp';
update public.wedding_sections set subtitle = '{"vi":"Phong thư mở ra, nhạc nền, đếm ngược và xác nhận tham dự. Khám phá mẫu thiệp dành riêng cho câu chuyện của bạn.","en":"An opening envelope, music, countdown and RSVP. Find the invitation that tells your story."}'
where key = 'hero' and subtitle->>'vi' = 'Phong thư mở ra, nhạc nền, đếm ngược và xác nhận tham dự. Xem mẫu thật ngay bên cạnh.';
commit;
