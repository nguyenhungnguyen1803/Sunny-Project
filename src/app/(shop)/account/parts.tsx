import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { cn } from "@/components/ui";

/** Building blocks for the account area (server-safe). */

export const panelCls = "border border-line bg-white/60";

/** Round icon chip in the brand tint. */
export function IconChip({ name, className }: { name: IconName; className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand", className)}>
      <Icon name={name} />
    </span>
  );
}

export function AccountHeader({ icon, title, desc, action }: { icon: IconName; title: string; desc?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <IconChip name={icon} className="size-11" />
        <div>
          <h2 className="text-[22px] leading-tight tracking-[0.03em] lg:text-[24px]">{title}</h2>
          {desc && <p className="mt-0.5 text-[13px] text-ink-soft">{desc}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/** Card with an icon header row and optional action on the right. */
export function Panel({
  icon,
  title,
  desc,
  action,
  children,
  className,
}: {
  icon: IconName;
  title: string;
  desc?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn(panelCls, "flex flex-col", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-3">
          <Icon name={icon} className="text-brand" />
          <div>
            <h3 className="text-[15px] tracking-[0.03em]">{title}</h3>
            {desc && <p className="text-[12px] text-ink-soft">{desc}</p>}
          </div>
        </div>
        {action}
      </div>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

export function StatTile({ href, icon, label, value, highlight }: { href: string; icon: IconName; label: string; value: number; highlight?: boolean }) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 border p-4 transition hover:-translate-y-0.5 hover:border-brand hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)]",
        highlight ? "border-brand bg-brand text-white" : "border-line bg-white/60",
      )}
    >
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-full", highlight ? "bg-white/15" : "bg-brand/10 text-brand")}>
        <Icon name={icon} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[22px] leading-none">{value}</span>
        <span className={cn("mt-1 block truncate text-[12px] tracking-[0.04em]", highlight ? "text-white/80" : "text-ink-soft")}>{label}</span>
      </span>
      <Icon name="chevronRight" size={16} className={cn("transition group-hover:translate-x-0.5", highlight ? "text-white/70" : "text-ink/30")} />
    </Link>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: IconName; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className={cn(panelCls, "flex flex-col items-center px-6 py-12 text-center")}>
      <IconChip name={icon} className="size-14" />
      <p className="mt-4 text-[16px] tracking-[0.03em]">{title}</p>
      {text && <p className="mt-1 max-w-sm text-[13px] text-ink-soft">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Link styled as a button, with a leading icon. */
export function ButtonLink({ href, icon, children, variant = "primary", className }: { href: string; icon?: IconName; children: ReactNode; variant?: "primary" | "secondary" | "ghost"; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 px-5 text-[13px] tracking-[0.06em] transition",
        variant === "primary" && "bg-brand text-white hover:bg-brand/90",
        variant === "secondary" && "border border-ink/25 bg-surface hover:border-brand hover:text-brand",
        variant === "ghost" && "px-2 text-ink/75 hover:text-brand",
        className,
      )}
    >
      {icon && <Icon name={icon} size={18} />}
      {children}
    </Link>
  );
}
