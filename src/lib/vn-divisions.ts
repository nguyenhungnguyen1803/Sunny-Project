/**
 * Đơn vị hành chính SAU SÁP NHẬP (từ 1/7/2025): 34 tỉnh/thành → phường/xã, không còn quận/huyện.
 * Dữ liệu: public/vn-divisions.json, sinh từ package Python `vietnam-provinces`
 * bằng `python scripts/export-vn-divisions.py`. Tải lười (chỉ khi mở form địa chỉ).
 */
export type Division = { name: string; wards: string[] };

let cache: Promise<Division[]> | null = null;

export function loadDivisions(): Promise<Division[]> {
  cache ??= fetch("/vn-divisions.json")
    .then((r) => {
      if (!r.ok) throw new Error(`vn-divisions.json: HTTP ${r.status}`);
      return r.json() as Promise<[string, string[]][]>;
    })
    .then((rows) => rows.map(([name, wards]) => ({ name, wards })))
    .catch((e) => {
      cache = null; // thử lại ở lần mở sau
      throw e;
    });
  return cache;
}

/** "Thành phố Hà Nội" → "thanh pho ha noi": so khớp không dấu, không phân biệt hoa thường. */
export function foldVi(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

const PREFIX = /^(thanh pho|tinh|phuong|xa|dac khu|tp\.?)\s+/;
const SUFFIX = /\s+(city|province|ward|commune)$/; // tên tiếng Anh: "Ho Chi Minh City"

/** Tên đã bỏ dấu và bỏ tiền tố hành chính: "Tỉnh Đắk Lắk" → "dak lak", "Ho Chi Minh City" → "ho chi minh". */
export function coreName(s: string) {
  return foldVi(s).replace(PREFIX, "").replace(SUFFIX, "");
}

/** Tên chuẩn trong danh sách ứng với một tên cũ/viết tắt ("Hà Nội" → "Thành phố Hà Nội"), hoặc null. */
export function canonical(value: string, options: string[]) {
  if (!value) return null;
  if (options.includes(value)) return value;
  const key = coreName(value);
  return options.find((o) => coreName(o) === key) ?? null;
}
