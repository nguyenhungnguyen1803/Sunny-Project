"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { coreName, foldVi } from "@/lib/vn-divisions";
import { cn, inputClass } from "./ui";

const MAX_SHOWN = 80;

/**
 * Ô nhập có gợi ý (WAI-ARIA combobox): gõ có dấu hay không dấu đều khớp,
 * ↑/↓ để chọn, Enter để nhận, Esc để đóng. Khi có danh sách, giá trị phải nằm
 * trong danh sách (trình duyệt chặn submit và báo lỗi).
 */
export function Combobox({
  name,
  value,
  onChange,
  options,
  placeholder,
  disabled,
  required,
  loading,
  emptyText = "Không tìm thấy",
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  loading?: boolean;
  emptyText?: string;
}) {
  const id = useId();
  const listId = `${id}-list`;
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null); // null = đang hiển thị giá trị đã chọn
  const [active, setActive] = useState(0);

  const matches = useMemo(() => {
    const q = foldVi(query ?? "");
    if (!q) return options.slice(0, MAX_SHOWN);
    const starts: string[] = [];
    const contains: string[] = [];
    for (const o of options) {
      const core = coreName(o);
      if (core.startsWith(q)) starts.push(o);
      else if (foldVi(o).includes(q)) contains.push(o);
    }
    return [...starts, ...contains].slice(0, MAX_SHOWN);
  }, [options, query]);

  // Giá trị không có trong danh sách → báo lỗi khi submit.
  const invalid = options.length > 0 && value !== "" && !options.includes(value);
  useEffect(() => {
    inputRef.current?.setCustomValidity(invalid ? "Vui lòng chọn từ danh sách gợi ý" : "");
  }, [invalid]);

  useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function pick(o: string) {
    onChange(o);
    setQuery(null);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return setOpen(true);
      const n = matches.length;
      if (n) setActive((a) => (a + (e.key === "ArrowDown" ? 1 : n - 1)) % n);
    } else if (e.key === "Enter" && open) {
      e.preventDefault(); // không submit form khi đang chọn
      if (matches[active]) pick(matches[active]);
    } else if (e.key === "Escape" && open) {
      e.preventDefault(); // chỉ đóng gợi ý, không đóng popup
      e.stopPropagation();
      setOpen(false);
      setQuery(null);
    }
  }

  const shown = query ?? value;

  return (
    <div className="relative">
      <input
        ref={inputRef}
        name={name}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && matches[active] ? `${id}-${active}` : undefined}
        autoComplete="off"
        className={cn(inputClass, "pr-10", invalid && "border-warn/60")}
        value={shown}
        placeholder={loading ? "Đang tải danh sách…" : placeholder}
        disabled={disabled}
        required={required}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
          if (e.target.value === "") onChange("");
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => {
          setOpen(false);
          // Gõ đúng một tên (không dấu cũng được) mà không bấm chọn → nhận luôn.
          if (query !== null) {
            const exact = options.find((o) => foldVi(o) === foldVi(query) || coreName(o) === foldVi(query));
            if (exact) onChange(exact);
            else if (query.trim() === "") onChange("");
            else onChange(query);
            setQuery(null);
          }
        }}
        onKeyDown={onKeyDown}
      />
      <svg className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink/50" width="12" height="12" viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden>
        <path d="M1.5 3.5 5 7l3.5-3.5" />
      </svg>
      {open && !disabled && (
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-1 max-h-64 overflow-y-auto border border-line bg-surface py-1 text-[14px] shadow-[0_12px_32px_rgba(0,0,0,0.10)]"
        >
          {loading ? (
            <li className="px-4 py-2.5 text-ink-soft">Đang tải danh sách…</li>
          ) : matches.length === 0 ? (
            <li className="px-4 py-2.5 text-ink-soft">{emptyText}</li>
          ) : (
            matches.map((o, i) => (
              <li
                key={o}
                id={`${id}-${i}`}
                data-i={i}
                role="option"
                aria-selected={o === value}
                // mousedown thay vì click: chọn trước khi input mất focus
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(o);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-center justify-between px-4 py-2.5", i === active && "bg-muted/60", o === value && "text-brand")}
              >
                {o}
                {o === value && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m4 12 5 5L20 6" /></svg>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
