import { slugify } from "./format";

/** Vietnamese colour name -> swatch hex. Add new colours here. */
const COLORS: [string, string][] = [
  ["xanh-nhat", "#bcd3e6"],
  ["xanh-duong", "#2f5d8a"],
  ["xanh-navy", "#1f2a44"],
  ["xanh-reu", "#5f6b45"],
  ["xanh-la", "#6f8a5e"],
  ["xanh-mint", "#bfe1cf"],
  ["hong-nhat", "#f4d6da"],
  ["hong", "#eeb8c1"],
  ["trang", "#faf8f3"],
  ["kem", "#efe5d3"],
  ["be", "#e2d1b8"],
  ["den", "#1d1a18"],
  ["nau", "#6b4a35"],
  ["vang", "#ecd27a"],
  ["do", "#a8322f"],
  ["xam", "#9a9692"],
  ["tim", "#b8a3cf"],
  ["cam", "#e3955a"],
  ["xanh", "#5b86b0"],
];

export function colorHex(name: string): string | null {
  const key = slugify(name);
  if (!key) return null;
  return COLORS.find(([k]) => key === k || key.startsWith(`${k}-`) || key.includes(k))?.[1] ?? null;
}
