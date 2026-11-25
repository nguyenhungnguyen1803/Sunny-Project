-- Default system configs (same keys as Sunny's SystemConfigService).
-- Edit them in /admin/settings. Existing values are never overwritten.
insert into public.system_configs (cfg_group, cfg_key, config_value, value_type, description) values
  ('store',    'name',                'Seame',  'STRING',  'Tên cửa hàng'),
  ('store',    'phone',               '',       'STRING',  'Số điện thoại / Zalo'),
  ('store',    'email',               '',       'STRING',  'Email liên hệ'),
  ('store',    'address',             '',       'STRING',  'Địa chỉ cửa hàng'),
  ('shipping', 'freeShippingEnabled', 'true',   'BOOLEAN', 'Bật miễn phí vận chuyển'),
  ('shipping', 'defaultFee',          '30000',  'NUMBER',  'Phí vận chuyển mặc định (₫)'),
  ('shipping', 'freeThreshold',       '500000', 'NUMBER',  'Miễn phí vận chuyển từ (₫)'),
  ('payment',  'bankId',              '',       'STRING',  'Mã ngân hàng VietQR (vd: VCB, MB, TCB, ACB)'),
  ('payment',  'accountNo',           '',       'STRING',  'Số tài khoản nhận tiền'),
  ('payment',  'accountName',         '',       'STRING',  'Tên chủ tài khoản (không dấu, viết hoa)'),
  ('returns',  'windowHours',         '24',     'NUMBER',  'Số giờ được yêu cầu trả hàng sau khi giao')
on conflict (cfg_group, cfg_key) do nothing;
--> statement-breakpoint
-- Backfill for orders delivered before this column existed.
update public.orders set delivered_at = updated_at where status in ('DELIVERED', 'RETURNED') and delivered_at is null;
