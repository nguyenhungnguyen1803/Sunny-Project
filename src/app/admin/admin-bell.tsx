import { NotificationBell } from "@/components/notification-bell";
import { getCurrentProfile } from "@/lib/auth";
import { listNotifications } from "@/services/notification";

/** Streams in behind a Suspense boundary in the admin layout (reads cookies). */
export async function AdminBell() {
  const me = await getCurrentProfile();
  if (!me || (me.role !== "ADMIN" && me.role !== "STAFF")) return null;
  const notes = await listNotifications(me.id, 20);
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-zinc-600">{me.firstName || me.email}</span>
      <NotificationBell userId={me.id} initial={notes} />
    </div>
  );
}
