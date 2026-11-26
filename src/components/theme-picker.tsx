"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { AUTO_HEADER, AUTO_TEXT, defaultHeaderId, defaultTextId, defaultThemeId, HEADER_THEMES, TEXT_THEMES, THEMES } from "@/lib/themes";

const KEY = "seame-theme"; // chỉ lưu trên trình duyệt đang thử, không ảnh hưởng khách
const EVENT = "seame-theme-change";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const CUSTOM = "custom";
const BG_VARS = ["--surface", "--card", "--cream", "--muted", "--line"];
const TEXT_VARS = ["--ink", "--brown", "--accent", "--ink-soft"];
const HEADER_VARS = ["--header-bg", "--header-fg"];

type State = {
  id: string; // bộ màu nền
  custom: string; // màu nền tự chọn
  text: string; // bộ màu chữ
  textCustom: string; // chữ chính tự chọn
  textSoftCustom: string; // chữ phụ tự chọn
  header: string; // bộ màu header
  headerBg: string; // nền header tự chọn
  headerFg: string; // chữ header tự chọn
};

const DEFAULTS: State = {
  id: defaultThemeId,
  custom: "#dcf5f5",
  text: defaultTextId,
  textCustom: "#121212",
  textSoftCustom: "#7d8d9a",
  header: defaultHeaderId,
  headerBg: "#dcd1c2",
  headerFg: "#121212",
};

function apply(s: State) {
  const root = document.documentElement;
  [...BG_VARS, ...TEXT_VARS, ...HEADER_VARS].forEach((v) => root.style.removeProperty(v));

  if (s.header === CUSTOM) {
    root.dataset.header = AUTO_HEADER;
    root.style.setProperty("--header-bg", s.headerBg);
    root.style.setProperty("--header-fg", s.headerFg);
  } else {
    root.dataset.header = s.header;
  }

  if (s.id === CUSTOM) {
    // Màu tự chọn: nền phụ và viền tự pha đậm hơn một chút
    root.dataset.theme = defaultThemeId;
    ["--surface", "--card", "--cream"].forEach((v) => root.style.setProperty(v, s.custom));
    root.style.setProperty("--muted", `color-mix(in srgb, ${s.custom}, #000 6%)`);
    root.style.setProperty("--line", `color-mix(in srgb, ${s.custom}, #000 13%)`);
  } else {
    root.dataset.theme = s.id;
  }

  if (s.text === CUSTOM) {
    root.dataset.text = AUTO_TEXT;
    ["--ink", "--brown", "--accent"].forEach((v) => root.style.setProperty(v, s.textCustom));
    root.style.setProperty("--ink-soft", s.textSoftCustom);
  } else {
    root.dataset.text = s.text;
  }
}

function load(raw: string): State {
  try {
    const saved = JSON.parse(raw || "null");
    if (saved && typeof saved.id === "string" && typeof saved.custom === "string") {
      const next = { ...DEFAULTS, ...saved };
      // Bỏ bộ màu đã bị xoá khỏi themes.ts
      if (next.id !== CUSTOM && !THEMES.some((t) => t.id === next.id)) next.id = DEFAULTS.id;
      if (![CUSTOM, AUTO_TEXT].includes(next.text) && !TEXT_THEMES.some((t) => t.id === next.text)) next.text = DEFAULTS.text;
      if (![CUSTOM, AUTO_HEADER].includes(next.header) && !HEADER_THEMES.some((t) => t.id === next.header)) next.header = DEFAULTS.header;
      return next;
    }
  } catch {}
  return DEFAULTS;
}

function Swatch({ top, bottom }: { top: string; bottom: string }) {
  return (
    <span className="flex h-8 w-8 shrink-0 flex-col overflow-hidden ring-1 ring-black/10" aria-hidden>
      <span className="flex-[3]" style={{ background: top }} />
      <span className="flex-1" style={{ background: bottom }} />
    </span>
  );
}

// Mẫu chữ "Aa" trên nền hiện tại để thấy độ tương phản
function TextSwatch({ ink, soft }: { ink: string; soft: string }) {
  return (
    <span className="flex h-8 w-8 shrink-0 flex-col items-center justify-center bg-surface leading-none ring-1 ring-black/10" aria-hidden>
      <span className="text-[13px] font-medium" style={{ color: ink }}>Aa</span>
      <span className="text-[9px]" style={{ color: soft }}>aa</span>
    </span>
  );
}

// Mẫu header thu nhỏ: nền header + chữ "Aa" màu chữ header
function HeaderSwatch({ bg, fg }: { bg: string; fg: string }) {
  return (
    <span className="flex h-8 w-8 shrink-0 items-start justify-center pt-1 ring-1 ring-black/10" style={{ background: bg }} aria-hidden>
      <span className="text-[11px] font-medium leading-none" style={{ color: fg }}>Aa</span>
    </span>
  );
}

const optionCls = (active: boolean) =>
  `flex w-full items-center gap-2 border p-1.5 text-left ${active ? "border-ink" : "border-line hover:border-ink/40"}`;

// Bảng thử màu nền và màu chữ, nổi ở góc dưới bên phải
export function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"bg" | "text" | "header">("bg");
  // Saved choice lives in localStorage (external store); the DOM follows it.
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem(KEY) ?? "", () => "");
  const state = useMemo(() => load(raw), [raw]);
  useEffect(() => apply(state), [state]);

  const update = (patch: Partial<State>) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...state, ...patch }));
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };

  const bgTheme = THEMES.find((t) => t.id === state.id);
  const textTheme = TEXT_THEMES.find((t) => t.id === state.text);
  // Màu chữ đi kèm bộ nền (dùng cho ô "Theo màu nền")
  const bgInk = bgTheme ?? THEMES.find((t) => t.id === defaultThemeId)!;

  const envLine = (name: string, value: string) => (
    <>Dùng chính thức: thêm <code className="text-ink">{name}={value}</code> vào .env.local rồi build lại.</>
  );

  return (
    <div className="fixed bottom-3 right-3 z-40 text-[13px]">
      {open && (
        <div className="animate-drop-in mb-2 w-[300px] max-w-[calc(100vw-24px)] border border-line bg-surface p-4 shadow-[0_12px_32px_rgba(0,0,0,0.12)]">
          <div className="flex items-center justify-between">
            <div className="flex gap-4" role="tablist">
              {([["bg", "Màu nền"], ["text", "Màu chữ"], ["header", "Header"]] as const).map(([key, label]) => (
                <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
                  className={`pb-1 text-[14px] tracking-[0.04em] ${tab === key ? "border-b border-ink" : "text-ink-soft hover:text-ink"}`}>
                  {label}
                </button>
              ))}
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Đóng" className="p-1">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          {tab === "bg" ? (
            <>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                {THEMES.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => update({ id: t.id })} className={optionCls(state.id === t.id)}>
                      <Swatch top={t.surface} bottom={t.muted} />
                      <span className="min-w-0">
                        <span className="block truncate text-[12px]">{t.name}</span>
                        <span className="block text-[10px] uppercase text-ink-soft">{t.surface}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <label className={`mt-2 flex cursor-pointer items-center gap-2 border p-1.5 ${state.id === CUSTOM ? "border-ink" : "border-line"}`}>
                <input type="color" value={state.custom} onChange={(e) => update({ id: CUSTOM, custom: e.target.value })}
                  className="h-8 w-8 shrink-0 cursor-pointer border-0 bg-transparent p-0" aria-label="Chọn màu nền tùy ý" />
                <span>
                  <span className="block text-[12px]">Tùy chọn màu bất kỳ</span>
                  <span className="block text-[10px] uppercase text-ink-soft">{state.custom}</span>
                </span>
              </label>

              <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
                Chỉ đổi trên trình duyệt này.{" "}
                {state.id === CUSTOM ? (
                  <>Ưng màu này thì gửi mã <code className="text-ink">{state.custom}</code> để thêm thành bộ màu trong src/lib/themes.ts.</>
                ) : (
                  envLine("NEXT_PUBLIC_THEME", state.id)
                )}
              </p>
              {state.id !== defaultThemeId && (
                <button type="button" onClick={() => update({ id: defaultThemeId })} className="mt-2 text-[12px] underline underline-offset-4">
                  Về màu nền mặc định
                </button>
              )}
            </>
          ) : tab === "text" ? (
            <>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                <li>
                  <button type="button" onClick={() => update({ text: AUTO_TEXT })} className={optionCls(state.text === AUTO_TEXT)}>
                    <TextSwatch ink={bgInk.ink} soft={bgInk.inkSoft} />
                    <span className="min-w-0">
                      <span className="block truncate text-[12px]">Theo màu nền</span>
                      <span className="block text-[10px] uppercase text-ink-soft">{bgInk.ink}</span>
                    </span>
                  </button>
                </li>
                {TEXT_THEMES.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => update({ text: t.id })} className={optionCls(state.text === t.id)}>
                      <TextSwatch ink={t.ink} soft={t.inkSoft} />
                      <span className="min-w-0">
                        <span className="block truncate text-[12px]">{t.name}</span>
                        <span className="block text-[10px] uppercase text-ink-soft">{t.ink}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className={`mt-2 border p-1.5 ${state.text === CUSTOM ? "border-ink" : "border-line"}`}>
                <p className="mb-1.5 text-[12px]">Tùy chọn màu bất kỳ</p>
                <div className="grid grid-cols-2 gap-2">
                  {([["textCustom", "Chữ chính"], ["textSoftCustom", "Chữ phụ"]] as const).map(([key, label]) => (
                    <label key={key} className="flex cursor-pointer items-center gap-2">
                      <input type="color" value={state[key]} onChange={(e) => update({ text: CUSTOM, [key]: e.target.value })}
                        className="h-8 w-8 shrink-0 cursor-pointer border-0 bg-transparent p-0" aria-label={`Chọn màu ${label.toLowerCase()}`} />
                      <span>
                        <span className="block text-[11px]">{label}</span>
                        <span className="block text-[10px] uppercase text-ink-soft">{state[key]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
                Màu chữ chính cũng là màu nút và logo. Chỉ đổi trên trình duyệt này.{" "}
                {state.text === CUSTOM ? (
                  <>Ưng màu này thì gửi mã <code className="text-ink">{state.textCustom}</code> / <code className="text-ink">{state.textSoftCustom}</code> để thêm thành bộ màu chữ trong src/lib/themes.ts.</>
                ) : state.text === AUTO_TEXT ? (
                  <>Đang dùng màu chữ đi kèm bộ màu nền.</>
                ) : (
                  envLine("NEXT_PUBLIC_TEXT_THEME", state.text)
                )}
              </p>
              {state.text !== defaultTextId && (
                <button type="button" onClick={() => update({ text: defaultTextId })} className="mt-2 text-[12px] underline underline-offset-4">
                  Về màu chữ mặc định
                </button>
              )}
            </>
          ) : (
            <>
              <ul className="mt-3 grid grid-cols-2 gap-2">
                <li>
                  <button type="button" onClick={() => update({ header: AUTO_HEADER })} className={optionCls(state.header === AUTO_HEADER)}>
                    <HeaderSwatch bg="var(--surface)" fg="var(--page-ink)" />
                    <span className="min-w-0">
                      <span className="block truncate text-[12px]">Theo nền trang</span>
                      <span className="block text-[10px] text-ink-soft">Mặc định</span>
                    </span>
                  </button>
                </li>
                {HEADER_THEMES.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => update({ header: t.id })} className={optionCls(state.header === t.id)}>
                      <HeaderSwatch bg={t.bg} fg={t.fg} />
                      <span className="min-w-0">
                        <span className="block truncate text-[12px]">{t.name}</span>
                        <span className="block text-[10px] uppercase text-ink-soft">{t.bg}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className={`mt-2 border p-1.5 ${state.header === CUSTOM ? "border-ink" : "border-line"}`}>
                <p className="mb-1.5 text-[12px]">Tùy chọn màu bất kỳ</p>
                <div className="grid grid-cols-2 gap-2">
                  {([["headerBg", "Nền header"], ["headerFg", "Chữ, icon"]] as const).map(([key, label]) => (
                    <label key={key} className="flex cursor-pointer items-center gap-2">
                      <input type="color" value={state[key]} onChange={(e) => update({ header: CUSTOM, [key]: e.target.value })}
                        className="h-8 w-8 shrink-0 cursor-pointer border-0 bg-transparent p-0" aria-label={`Chọn màu ${label.toLowerCase()}`} />
                      <span>
                        <span className="block text-[11px]">{label}</span>
                        <span className="block text-[10px] uppercase text-ink-soft">{state[key]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <p className="mt-3 text-[11px] leading-relaxed text-ink-soft">
                Màu chữ header dùng cho menu, icon và logo. Chỉ đổi trên trình duyệt này.{" "}
                {state.header === CUSTOM ? (
                  <>Ưng màu này thì gửi mã <code className="text-ink">{state.headerBg}</code> / <code className="text-ink">{state.headerFg}</code> để thêm thành bộ màu header trong src/lib/themes.ts.</>
                ) : state.header === AUTO_HEADER ? (
                  <>Header đang cùng màu nền trang.</>
                ) : (
                  envLine("NEXT_PUBLIC_HEADER_THEME", state.header)
                )}
              </p>
              {state.header !== defaultHeaderId && (
                <button type="button" onClick={() => update({ header: defaultHeaderId })} className="mt-2 text-[12px] underline underline-offset-4">
                  Về header mặc định
                </button>
              )}
            </>
          )}
        </div>
      )}

      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open}
        className="ml-auto flex h-10 items-center gap-2 border border-line bg-surface px-3 shadow-[0_4px_16px_rgba(0,0,0,0.1)]">
        <span className="h-4 w-4 rounded-full ring-1 ring-black/15"
          style={{ background: state.id === CUSTOM ? state.custom : bgTheme?.surface }} aria-hidden />
        <span className="h-4 w-4 -ml-3 rounded-full ring-1 ring-black/15"
          style={{ background: state.text === CUSTOM ? state.textCustom : (textTheme?.ink ?? bgInk.ink) }} aria-hidden />
        Màu
      </button>
    </div>
  );
}
