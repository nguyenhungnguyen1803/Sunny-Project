"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Popup dùng <dialog> gốc: tự giữ focus bên trong, Esc để đóng, nền mờ phía sau.
 * Nội dung chỉ render khi mở, nên form bên trong luôn bắt đầu sạch.
 */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const downOnBackdrop = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onClose={onClose}
      // Đóng khi bấm ra nền mờ (cả mousedown và mouseup đều ở ngoài khung, tránh đóng nhầm khi kéo bôi chữ).
      onMouseDown={(e) => (downOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (downOnBackdrop.current && e.target === e.currentTarget) onClose();
      }}
      className="page-ink m-auto max-h-[calc(100dvh-2rem)] w-[min(640px,calc(100vw-2rem))] overflow-visible bg-transparent p-0 text-ink backdrop:bg-black/40 open:animate-drop-in"
    >
      {open && (
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col border border-line bg-surface shadow-[0_24px_64px_rgba(0,0,0,0.18)]">
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <h2 id="modal-title" className="text-[17px] tracking-[0.04em]">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Đóng" className="-mr-2 p-2 text-ink/70 hover:text-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <div className="overflow-y-auto px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
