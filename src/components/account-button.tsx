"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { userIcon } from "./icons";
import { LoginPanel } from "./login-panel";

/** Signed-out account icon: opens the SEAME login popup under the header. */
export function AccountButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !button.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" className="p-2" aria-label="Đăng nhập" title="Đăng nhập" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {userIcon}
      </button>
      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-label="Đăng nhập"
          className="page-ink animate-drop-in absolute right-0 top-full z-40 max-h-[calc(100svh-90px)] w-full overflow-y-auto border border-t-0 border-line bg-surface p-6 text-left shadow-[0_12px_32px_rgba(0,0,0,0.08)] sm:right-5 sm:w-[400px] lg:right-12"
        >
          <div className="flex items-center justify-between">
            <p className="text-[18px] tracking-[0.04em]">Đăng nhập</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Đóng" className="-mr-1 p-1">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <p className="mt-1.5 text-[13px] text-ink/70">Đăng nhập để mua hàng, theo dõi đơn và lưu địa chỉ.</p>
          <div className="mt-5">
            <LoginPanel next={pathname || "/"} onDone={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
