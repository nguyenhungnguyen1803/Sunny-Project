import { Suspense } from "react";
import { Icon } from "@/components/icons";
import { getCurrentProfile } from "@/lib/auth";
import { signOutAction } from "../actions";
import { AccountTabs } from "./account-tabs";
import { panelCls } from "./parts";

/** Account frame: profile card + icon menu on the left, page on the right. Auth is enforced per page. */
export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 py-8 lg:px-12 lg:py-12">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-10">
        <aside className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <Suspense fallback={<div className={`${panelCls} h-[92px] animate-pulse`} />}>
            <ProfileCard />
          </Suspense>
          <div className={`${panelCls} border-0 bg-transparent lg:border lg:bg-white/60 lg:p-2`}>
            <AccountTabs />
          </div>
          <form action={signOutAction} className="hidden lg:block">
            <button className="flex w-full items-center justify-center gap-2 border border-ink/20 px-4 py-3 text-[13px] tracking-[0.04em] text-ink/75 transition hover:border-warn/50 hover:text-warn">
              <Icon name="logout" size={18} /> Đăng xuất
            </button>
          </form>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

const monthYear = new Intl.DateTimeFormat("vi-VN", { month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

async function ProfileCard() {
  const me = await getCurrentProfile();
  if (!me) return null;
  const name = [me.lastName, me.firstName].filter(Boolean).join(" ") || "Khách hàng";
  const initials = (me.firstName?.[0] ?? me.lastName?.[0] ?? me.email?.[0] ?? "S").toUpperCase();
  return (
    <div className={`${panelCls} flex items-center gap-4 p-4`}>
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-brand text-[22px] text-white">{initials}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[16px] tracking-[0.02em]">{name}</p>
        <p className="truncate text-[12px] text-ink-soft">{me.email}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-[11px] tracking-[0.04em] text-brand">
          <Icon name="star" size={12} /> Thành viên từ {monthYear.format(me.createdAt)}
        </p>
      </div>
      <form action={signOutAction} className="lg:hidden">
        <button aria-label="Đăng xuất" title="Đăng xuất" className="p-2 text-ink/60 hover:text-warn">
          <Icon name="logout" />
        </button>
      </form>
    </div>
  );
}
