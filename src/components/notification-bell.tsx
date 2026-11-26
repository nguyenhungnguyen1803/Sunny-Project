"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { markNotificationsReadAction } from "@/app/(shop)/actions";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/client";

type Note = { id: number; title: string; message: string; targetUrl: string | null; isRead: boolean; createdAt: string | Date };

/** Live via Supabase Realtime (RLS lets each user read only their own rows). */
export function NotificationBell({ userId, initial }: { userId: string; initial: Note[] }) {
  const [notes, setNotes] = useState(initial);
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  const unread = notes.filter((n) => !n.isRead).length;

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          const r = payload.new as { id: number; title: string; message: string; target_url: string | null; is_read: boolean; created_at: string };
          setNotes((ns) => [{ id: r.id, title: r.title, message: r.message, targetUrl: r.target_url, isRead: r.is_read, createdAt: r.created_at }, ...ns].slice(0, 20));
        },
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId]);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread) {
      setNotes((ns) => ns.map((n) => ({ ...n, isRead: true })));
      start(async () => void (await markNotificationsReadAction()));
    }
  }

  return (
    <div className="relative">
      <button type="button" onClick={toggle} className="relative p-2" aria-label={`Thông báo${unread ? `, ${unread} chưa đọc` : ""}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9Z" strokeLinejoin="round" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
        {unread > 0 && (
          <span className="absolute right-0.5 top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-medium text-white">{unread}</span>
        )}
      </button>
      {open && (
        <div className="page-ink animate-drop-in absolute right-0 z-40 mt-2 max-h-96 w-80 overflow-y-auto border border-line bg-surface text-left shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
          {notes.length === 0 && <p className="p-4 text-center text-sm text-ink-soft">Chưa có thông báo.</p>}
          {notes.map((n) => {
            const body = (
              <>
                <p className="font-medium">{n.title}</p>
                <p className="text-ink/75">{n.message}</p>
                <p className="mt-0.5 text-xs text-ink/40">{formatDateTime(n.createdAt)}</p>
              </>
            );
            return n.targetUrl ? (
              <Link key={n.id} href={n.targetUrl} onClick={() => setOpen(false)} className="block border-b border-line px-4 py-3 text-sm hover:bg-muted/40">{body}</Link>
            ) : (
              <div key={n.id} className="border-b border-line px-4 py-3 text-sm">{body}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
