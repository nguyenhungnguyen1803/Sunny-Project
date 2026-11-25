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
      <button type="button" onClick={toggle} className="relative px-1 hover:text-brand" aria-label={`Thông báo${unread ? `, ${unread} chưa đọc` : ""}`}>
        🔔
        {unread > 0 && (
          <span className="absolute -right-2 -top-1.5 rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white">{unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 z-40 mt-2 max-h-96 w-80 overflow-y-auto rounded-md border border-zinc-200 bg-white shadow-lg">
          {notes.length === 0 && <p className="p-4 text-center text-sm text-zinc-500">Chưa có thông báo.</p>}
          {notes.map((n) => {
            const body = (
              <>
                <p className="font-medium">{n.title}</p>
                <p className="text-zinc-600">{n.message}</p>
                <p className="mt-0.5 text-xs text-zinc-400">{formatDateTime(n.createdAt)}</p>
              </>
            );
            return n.targetUrl ? (
              <Link key={n.id} href={n.targetUrl} onClick={() => setOpen(false)} className="block border-b border-zinc-100 px-4 py-3 text-sm hover:bg-zinc-50">{body}</Link>
            ) : (
              <div key={n.id} className="border-b border-zinc-100 px-4 py-3 text-sm">{body}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
