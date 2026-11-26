// Các bộ màu nền để thử. Thêm bộ mới: copy một dòng, đổi id/tên/mã màu.
// Dùng chính thức: đặt NEXT_PUBLIC_THEME=<id> trong .env.local rồi build lại.
//   surface: nền trang      muted: nền phụ (khung ảnh, khối xám)      line: đường kẻ, viền
//   ink: chữ chính, nút đen  inkSoft: chữ phụ
//   brand (tuỳ chọn): màu thương hiệu – logo, nút chính, chip đang chọn, badge,
//                     thanh thông báo; bỏ trống = dùng ink (giao diện đen trắng cũ)
export type Theme = {
  id: string;
  name: string;
  surface: string;
  muted: string;
  line: string;
  ink: string;
  inkSoft: string;
  brand?: string;
};

export const THEMES: Theme[] = [
  // Bảng màu chính: be + xanh lá lấy từ huelley.com (xanh #4a6716 ≈ màu logo #4a6619), chữ đen ánh olive
  { id: "seame", name: "SEAME Be + xanh lá", surface: "#f5f1ec", muted: "#e2d8c5", line: "#e4dccf", ink: "#1e2415", inkSoft: "#5f6450", brand: "#4a6716" },
  // Bảng màu cũ của SEAME: nền Porcelain Cream, chữ đen, beige phụ
  { id: "porcelain", name: "Porcelain Cream", surface: "#fcf9f4", muted: "#dcd1c2", line: "#e9e2d9", ink: "#121212", inkSoft: "#7d8d9a" },
  // Lấy cảm hứng từ huelley.com: nền kem, chữ nâu đất, xanh olive làm màu thương hiệu
  { id: "olive", name: "Kem olive", surface: "#f5f1ec", muted: "#e2d8c5", line: "#e4dccf", ink: "#413726", inkSoft: "#735f3f", brand: "#4d5c2e" },
  { id: "trang", name: "Trắng", surface: "#ffffff", muted: "#f4f4f4", line: "#e6e6e6", ink: "#121212", inkSoft: "#707070" },
  { id: "babyblue", name: "Xanh babyblue", surface: "#dcf5f5", muted: "#c6ebeb", line: "#acdddd", ink: "#13292b", inkSoft: "#557c7e" },
  { id: "babyblue-nhat", name: "Babyblue nhạt", surface: "#eefafa", muted: "#dcf5f5", line: "#c6e8e8", ink: "#121212", inkSoft: "#667f80" },
  { id: "kem", name: "Kem", surface: "#faf6ef", muted: "#f0e9dd", line: "#e4dacb", ink: "#1e1a16", inkSoft: "#7a6f63" },
  { id: "hong-phan", name: "Hồng phấn", surface: "#fceef0", muted: "#f6dce1", line: "#edc9d0", ink: "#2a1a1e", inkSoft: "#8a6870" },
  { id: "be", name: "Be cát", surface: "#f3ede4", muted: "#e8dfd2", line: "#d9cdbc", ink: "#1f1b16", inkSoft: "#7c7064" },
  { id: "mint", name: "Xanh mint", surface: "#eaf5ef", muted: "#d6ebdf", line: "#c1decd", ink: "#14231b", inkSoft: "#5e7a6a" },
  { id: "xam-da", name: "Xám đá", surface: "#f1f1ef", muted: "#e4e4e1", line: "#d4d4d0", ink: "#161616", inkSoft: "#6e6e6a" },
];

const ids = new Set(THEMES.map((t) => t.id));
const envTheme = process.env.NEXT_PUBLIC_THEME || "";
export const defaultThemeId = ids.has(envTheme) ? envTheme : "seame";

// Hiện bảng thử màu: luôn hiện khi chạy local (npm run dev); trên web thật chỉ hiện khi NEXT_PUBLIC_THEME_PICKER=1
export const showThemePicker =
  process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_THEME_PICKER === "1";

// CSS cho từng bộ màu: <html data-theme="babyblue"> → đổi biến màu của cả web
export const themesCss = THEMES.map(
  (t) =>
    `html[data-theme="${t.id}"]{--surface:${t.surface};--card:${t.surface};--cream:${t.surface};--muted:${t.muted};--line:${t.line};--ink:${t.ink};--brown:${t.ink};--accent:${t.brand ?? t.ink};--brand:${t.brand ?? t.ink};--ink-soft:${t.inkSoft}}`,
).join("");

// Các bộ màu chữ, chọn riêng với màu nền. "theo-nen" = dùng màu chữ đi kèm bộ màu nền.
// Dùng chính thức: đặt NEXT_PUBLIC_TEXT_THEME=<id> trong .env.local rồi build lại.
//   ink: chữ chính, nút, logo      inkSoft: chữ phụ (mô tả, ghi chú)
export type TextTheme = { id: string; name: string; ink: string; inkSoft: string };

export const AUTO_TEXT = "theo-nen";

export const TEXT_THEMES: TextTheme[] = [
  { id: "den", name: "Đen", ink: "#121212", inkSoft: "#707070" },
  { id: "den-xam-xanh", name: "Đen + xám xanh", ink: "#121212", inkSoft: "#7d8d9a" },
  { id: "than", name: "Xám than", ink: "#33363a", inkSoft: "#85898e" },
  { id: "nau-olive", name: "Nâu đất (olive)", ink: "#413726", inkSoft: "#735f3f" },
  { id: "nau", name: "Nâu cà phê", ink: "#3b2a20", inkSoft: "#8a7566" },
  { id: "navy", name: "Xanh navy", ink: "#1b2a41", inkSoft: "#6b7a90" },
  { id: "xanh-reu", name: "Xanh rêu", ink: "#24332a", inkSoft: "#6d7f72" },
  { id: "do-ruou", name: "Đỏ rượu", ink: "#4a1c24", inkSoft: "#8f6a70" },
];

const textIds = new Set(TEXT_THEMES.map((t) => t.id));
const envText = process.env.NEXT_PUBLIC_TEXT_THEME || "";
export const defaultTextId = textIds.has(envText) ? envText : AUTO_TEXT;

// Màu header, chọn riêng. "theo-nen" = header cùng màu nền trang.
// Dùng chính thức: đặt NEXT_PUBLIC_HEADER_THEME=<id> trong .env.local rồi build lại.
//   bg: nền header      fg: chữ, icon, logo trong header (header tối thì để chữ trắng)
export type HeaderTheme = { id: string; name: string; bg: string; fg: string };

export const AUTO_HEADER = "theo-nen";

export const HEADER_THEMES: HeaderTheme[] = [
  { id: "olive", name: "Xanh olive", bg: "#4d5c2e", fg: "#f5f1ec" },
  { id: "beige", name: "Beige phụ", bg: "#dcd1c2", fg: "#121212" },
  { id: "kem-dam", name: "Kem đậm", bg: "#f1ebe2", fg: "#121212" },
  { id: "trang", name: "Trắng", bg: "#ffffff", fg: "#121212" },
  { id: "babyblue", name: "Xanh babyblue", bg: "#dcf5f5", fg: "#121212" },
  { id: "atlantic", name: "Xanh Atlantic", bg: "#456a85", fg: "#ffffff" },
  { id: "den", name: "Đen", bg: "#121212", fg: "#ffffff" },
];

const headerIds = new Set(HEADER_THEMES.map((t) => t.id));
const envHeader = process.env.NEXT_PUBLIC_HEADER_THEME || "";
export const defaultHeaderId = headerIds.has(envHeader) ? envHeader : AUTO_HEADER;

// <html data-header="den"> → đổi --header-bg / --header-fg (xem globals.css)
export const headerThemesCss = HEADER_THEMES.map(
  (t) => `html[data-header="${t.id}"]{--header-bg:${t.bg};--header-fg:${t.fg};--header-brand:${t.fg}}`,
).join("");

// <html data-text="navy"> → đổi màu chữ, đè lên màu chữ của bộ màu nền (nên đặt sau themesCss)
export const textThemesCss = TEXT_THEMES.map(
  (t) =>
    `html[data-text="${t.id}"]{--ink:${t.ink};--brown:${t.ink};--accent:${t.ink};--ink-soft:${t.inkSoft}}`,
).join("");
