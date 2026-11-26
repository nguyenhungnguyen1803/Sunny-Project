import { colorHex } from "@/lib/colors";

export function Swatch({ color, size = 14, selected }: { color: string; size?: number; selected?: boolean }) {
  const hex = colorHex(color);
  return (
    <span
      title={color}
      className={`inline-block shrink-0 rounded-full ring-1 ring-black/10 ${selected ? "outline outline-1 outline-offset-2 outline-ink" : ""}`}
      style={{
        width: size,
        height: size,
        background: hex ?? "conic-gradient(#e9b8a0, #c9d6a8, #a8c6dd, #d7b8dc, #e9b8a0)",
      }}
    />
  );
}
