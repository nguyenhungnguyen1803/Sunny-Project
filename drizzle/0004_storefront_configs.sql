-- Storefront texts and contact links used by the SEAME design (header, footer, home page).
-- Edit them in /admin/settings. Existing values are never overwritten.
insert into public.system_configs (cfg_group, cfg_key, config_value, value_type, description) values
  ('store', 'tagline',      'Quần áo nữ xinh xắn, giá dễ thương', 'STRING', 'Câu giới thiệu ngắn (trang chủ, chân trang)'),
  ('store', 'announcement', E'Miễn phí ship cho đơn từ 500.000đ\nĐổi size trong 7 ngày\nThanh toán khi nhận hàng hoặc quét mã QR', 'TEXT', 'Dải thông báo trên cùng, mỗi dòng một câu (để trống = ẩn)'),
  ('store', 'zalo',         '', 'STRING', 'Số Zalo'),
  ('store', 'facebook',     '', 'STRING', 'Link fanpage Facebook'),
  ('store', 'instagram',    '', 'STRING', 'Link Instagram'),
  ('store', 'heroEyebrow',  'Bộ sưu tập mới', 'STRING', 'Dòng chữ nhỏ trên banner trang chủ')
on conflict (cfg_group, cfg_key) do nothing;
--> statement-breakpoint
update public.system_configs set config_value = 'SEAME' where cfg_group = 'store' and cfg_key = 'name' and config_value = 'Seame';
