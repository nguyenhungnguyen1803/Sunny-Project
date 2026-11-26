import { Avatar } from "@/components/admin-ui";
import { NotificationBell } from "@/components/notification-bell";
import { getCurrentProfile } from "@/lib/auth";
import { listNotifications } from "@/services/notification";

const ROLE_LABEL = { ADMIN: "Quản trị viên", STAFF: "Nhân viên", CUSTOMER: "Khách hàng" } as const;

/** Streams in behind a Suspense boundary in the admin layout (reads cookies). */
export async function AdminBell() {
  const me = await getCurrentProfile();
  if (!me || (me.role !== "ADMIN" && me.role !== "STAFF")) return null;
  const notes = await listNotifications(me.id, 20);
  const name = [me.lastName, me.firstName].filter(Boolean).join(" ") || me.email;
  return (
    <div className="flex items-center gap-2">
      <NotificationBell userId={me.id} initial={notes} />
      <div className="ml-1 flex items-center gap-2.5 border-l border-line pl-3">
        <Avatar name={name} className="size-8 text-xs" />
        <div className="hidden leading-tight md:block">
          <p className="max-w-40 truncate text-sm font-medium">{name}</p>
          <p className="text-[11px] text-ink-soft">{ROLE_LABEL[me.role]}</p>
        </div>
      </div>
    </div>
  );
}
