import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Icon, type IconName } from "./icons";

/**
 * SEAME admin design system: neutral surfaces, white rounded-xl cards, brand
 * green accent, one table style for every list (DataTable). Server-safe: no
 * hooks here, so pages and client components can both import it.
 */

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

// ---------- buttons ----------

const buttonVariants = {
  primary: "bg-brand text-white shadow-sm hover:bg-brand/90",
  secondary: "border border-line bg-card text-ink shadow-sm hover:border-brand/50 hover:text-brand",
  ghost: "text-ink-soft hover:bg-muted hover:text-ink",
  danger: "border border-warn/30 bg-card text-warn hover:bg-warn hover:text-white",
} as const;
type Variant = keyof typeof buttonVariants;
const buttonBase =
  "inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";

export function Button({
  variant = "primary",
  icon,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; icon?: IconName }) {
  return (
    <button className={cn(buttonBase, buttonVariants[variant], className)} {...props}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </button>
  );
}

/** Same look as Button, for <Link>. */
export function ButtonLink({
  variant = "primary",
  icon,
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; icon?: IconName }) {
  return (
    <Link className={cn(buttonBase, buttonVariants[variant], className)} {...props}>
      {icon && <Icon name={icon} size={16} />}
      {children}
    </Link>
  );
}

/** Square icon-only button for table row actions. `label` is the tooltip + screen-reader text. */
export function IconButton({
  icon,
  label,
  tone = "default",
  className,
  ...props
}: ComponentProps<"button"> & { icon: IconName; label: string; tone?: "default" | "danger" | "brand" }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(
        "inline-flex size-8 items-center justify-center rounded-lg text-ink-soft transition disabled:opacity-40",
        tone === "danger" ? "hover:bg-warn/10 hover:text-warn" : tone === "brand" ? "hover:bg-brand/10 hover:text-brand" : "hover:bg-muted hover:text-ink",
        className,
      )}
      {...props}
    >
      <Icon name={icon} size={17} />
    </button>
  );
}

export function IconLink({ icon, label, className, ...props }: ComponentProps<typeof Link> & { icon: IconName; label: string }) {
  return (
    <Link
      title={label}
      aria-label={label}
      className={cn("inline-flex size-8 items-center justify-center rounded-lg text-ink-soft transition hover:bg-brand/10 hover:text-brand", className)}
      {...props}
    >
      <Icon name={icon} size={17} />
    </Link>
  );
}

// ---------- form fields ----------

export const inputClass =
  "h-9 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none transition placeholder:text-ink-soft/70 focus:border-brand focus:ring-2 focus:ring-brand/15 disabled:opacity-60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputClass, "h-auto min-h-20 py-2", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(inputClass, "pr-8", className)} {...props} />;
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-xs font-medium text-ink/80">{label}</span>
      {children}
      {hint && !error && <span className="text-xs text-ink-soft">{hint}</span>}
      {error && <span className="text-xs text-warn">{error}</span>}
    </label>
  );
}

/** Search input with a leading icon, submits as GET. `keep` = other query params to preserve. */
export function SearchBox({
  defaultValue,
  placeholder,
  keep = {},
  name = "q",
  className,
}: {
  defaultValue?: string;
  placeholder: string;
  keep?: Record<string, string | undefined>;
  name?: string;
  className?: string;
}) {
  return (
    <form className={cn("relative w-full sm:w-72", className)} role="search">
      {Object.entries(keep).map(([k, v]) => v && <input key={k} type="hidden" name={k} value={v} />)}
      <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" />
      <input name={name} defaultValue={defaultValue} placeholder={placeholder} className={cn(inputClass, "pl-9")} />
    </form>
  );
}

// ---------- feedback ----------

export function Alert({ kind = "error", children }: { kind?: "error" | "success" | "info" | "warning"; children: ReactNode }) {
  const styles = {
    error: "border-warn/25 bg-warn/5 text-warn",
    success: "border-emerald-600/25 bg-emerald-50 text-emerald-800",
    info: "border-line bg-muted/60 text-ink-soft",
    warning: "border-amber-500/30 bg-amber-50 text-amber-900",
  };
  const icon: IconName = kind === "success" ? "check" : kind === "info" ? "eye" : "alert";
  return (
    <div role={kind === "error" ? "alert" : "status"} className={cn("flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm", styles[kind])}>
      <Icon name={icon} size={16} className="mt-0.5 shrink-0" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex flex-1 items-center justify-center py-20" role="status" aria-label="Đang tải">
      <div className="size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
    </div>
  );
}

// ---------- layout ----------

export function Card({
  className,
  title,
  icon,
  action,
  children,
  ...props
}: Omit<ComponentProps<"section">, "title"> & { title?: ReactNode; icon?: IconName; action?: ReactNode }) {
  return (
    <section className={cn("min-w-0 scroll-mt-6 rounded-xl border border-line bg-card p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]", className)} {...props}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && (
            <h2 className="flex items-center gap-2 text-[15px] font-semibold">
              {icon && <Icon name={icon} size={18} className="text-brand" />}
              {title}
            </h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageTitle({
  children,
  actions,
  subtitle,
  icon,
  back,
}: {
  children: ReactNode;
  actions?: ReactNode;
  subtitle?: ReactNode;
  icon?: IconName;
  back?: { href: string; label: string };
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-brand">
          <Icon name="chevronLeft" size={16} /> {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {icon && (
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Icon name={icon} />
            </span>
          )}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>
            {subtitle && <p className="mt-0.5 text-sm text-ink-soft">{subtitle}</p>}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  href,
  tone = "default",
}: {
  icon: IconName;
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  href?: string;
  tone?: "default" | "brand" | "warn";
}) {
  const body = (
    <div
      className={cn(
        "flex h-full items-start gap-3 rounded-xl border p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition",
        tone === "brand" ? "border-brand bg-brand text-white" : "border-line bg-card",
        href && "hover:-translate-y-0.5 hover:shadow-md",
        href && tone !== "brand" && "hover:border-brand/40",
      )}
    >
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-lg",
          tone === "brand" ? "bg-white/15" : tone === "warn" ? "bg-warn/10 text-warn" : "bg-brand/10 text-brand",
        )}
      >
        <Icon name={icon} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-xs font-medium", tone === "brand" ? "text-white/75" : "text-ink-soft")}>{label}</p>
        <p className="mt-1 truncate text-xl font-semibold tabular-nums">{value}</p>
        {sub && <p className={cn("mt-0.5 truncate text-xs", tone === "brand" ? "text-white/70" : "text-ink-soft")}>{sub}</p>}
      </div>
    </div>
  );
  return href ? <Link href={href} className="block">{body}</Link> : body;
}

// ---------- badges ----------

export const TONE = {
  neutral: "bg-muted text-ink/80 ring-1 ring-inset ring-line",
  dark: "bg-brand text-white",
  brand: "bg-brand/10 text-brand ring-1 ring-inset ring-brand/20",
  good: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/20",
  info: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-600/20",
  amber: "bg-amber-50 text-amber-800 ring-1 ring-inset ring-amber-600/25",
  warn: "bg-warn/10 text-warn ring-1 ring-inset ring-warn/20",
  muted: "bg-transparent text-ink-soft ring-1 ring-inset ring-line",
} as const;
export type Tone = keyof typeof TONE;

export function Badge({ className, tone, dot, children, ...props }: ComponentProps<"span"> & { tone?: Tone; dot?: boolean }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", tone && TONE[tone], className)}
      {...props}
    >
      {dot && <span className="size-1.5 rounded-full bg-current opacity-80" />}
      {children}
    </span>
  );
}

export function Avatar({ name, className }: { name: string; className?: string }) {
  const letter = name.trim().split(/\s+/).at(-1)?.[0]?.toUpperCase() ?? "?";
  return (
    <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand", className)}>
      {letter}
    </span>
  );
}

// ---------- filters ----------

/** Segmented filter row with optional counts. */
export function FilterTabs({ items }: { items: { href: string; label: ReactNode; active: boolean; count?: number; icon?: IconName }[] }) {
  return (
    <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm transition",
            t.active ? "bg-brand text-white shadow-sm" : "text-ink-soft hover:bg-muted hover:text-ink",
          )}
        >
          {t.icon && <Icon name={t.icon} size={15} />}
          {t.label}
          {t.count != null && (
            <span className={cn("min-w-5 rounded-full px-1.5 text-center text-[11px] font-medium tabular-nums", t.active ? "bg-white/20" : "bg-muted text-ink/70")}>
              {t.count}
            </span>
          )}
        </Link>
      ))}
    </nav>
  );
}

// ---------- tables ----------

export type Column = { label: ReactNode; align?: "left" | "right" | "center"; className?: string };

const alignCls = { left: "text-left", right: "text-right", center: "text-center" } as const;

/**
 * The one table style for every admin list: a card with an optional toolbar
 * (filters / search / actions), sticky header, hover rows and an optional footer.
 */
export function DataTable({
  columns,
  children,
  toolbar,
  footer,
  minWidth = 720,
  className,
}: {
  columns: Column[];
  children: ReactNode;
  toolbar?: ReactNode;
  footer?: ReactNode;
  minWidth?: number;
  className?: string;
}) {
  return (
    <section className={cn("min-w-0 overflow-hidden rounded-xl border border-line bg-card shadow-[0_1px_2px_rgba(0,0,0,0.03)]", className)}>
      {toolbar && <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">{toolbar}</div>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm" style={{ minWidth }}>
          <thead>
            <tr className="border-b border-line bg-muted/50">
              {columns.map((c, i) => (
                <th
                  key={i}
                  scope="col"
                  className={cn("whitespace-nowrap px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-ink-soft", alignCls[c.align ?? "left"], c.className)}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">{children}</tbody>
        </table>
      </div>
      {footer && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-ink-soft">{footer}</div>}
    </section>
  );
}

/** Row + cell helpers so every table has the same spacing. */
export function Tr({ className, muted, ...props }: ComponentProps<"tr"> & { muted?: boolean }) {
  return <tr className={cn("transition-colors hover:bg-muted/40", muted && "opacity-60", className)} {...props} />;
}
export function Td({ className, align = "left", ...props }: ComponentProps<"td"> & { align?: "left" | "right" | "center" }) {
  return <td className={cn("px-4 py-3 align-middle", alignCls[align], align === "right" && "tabular-nums", className)} {...props} />;
}

export function EmptyRow({ colSpan, icon = "list", children, action }: { colSpan: number; icon?: IconName; children: ReactNode; action?: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-14">
        <div className="flex flex-col items-center gap-3 text-center text-sm text-ink-soft">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-ink-soft">
            <Icon name={icon} size={22} />
          </span>
          {children}
          {action}
        </div>
      </td>
    </tr>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="py-10 text-center text-sm text-ink-soft">{children}</p>;
}

/** "1–20 / 134" + prev / numbered / next links. `href(page)` builds each link. */
export function Pagination({ page, pageSize, total, href }: { page: number; pageSize: number; total: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const from = total ? (page - 1) * pageSize + 1 : 0;
  const to = Math.min(total, page * pageSize);
  // 1 … p-1 p p+1 … last
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  const btn = "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-2 text-sm transition";
  return (
    <>
      <span>
        Hiển thị <span className="font-medium text-ink">{from}–{to}</span> / {total}
      </span>
      {pages > 1 && (
        <nav className="flex items-center gap-1" aria-label="Phân trang">
          {page > 1 ? (
            <Link href={href(page - 1)} className={cn(btn, "hover:bg-muted")} aria-label="Trang trước"><Icon name="chevronLeft" size={16} /></Link>
          ) : (
            <span className={cn(btn, "opacity-30")}><Icon name="chevronLeft" size={16} /></span>
          )}
          {nums.map((p, i) => (
            <span key={p} className="flex items-center gap-1">
              {i > 0 && p - nums[i - 1] > 1 && <span className="px-1 text-ink-soft">…</span>}
              <Link href={href(p)} aria-current={p === page ? "page" : undefined} className={cn(btn, p === page ? "bg-brand text-white" : "text-ink hover:bg-muted")}>
                {p}
              </Link>
            </span>
          ))}
          {page < pages ? (
            <Link href={href(page + 1)} className={cn(btn, "hover:bg-muted")} aria-label="Trang sau"><Icon name="chevronRight" size={16} /></Link>
          ) : (
            <span className={cn(btn, "opacity-30")}><Icon name="chevronRight" size={16} /></span>
          )}
        </nav>
      )}
    </>
  );
}

/** Legacy simple table (kept for compatibility). Prefer DataTable. */
export function Table({ head, children, minWidth = 560 }: { head: ReactNode[]; children: ReactNode; minWidth?: number }) {
  return (
    <DataTable columns={head.map((label) => ({ label }))} minWidth={minWidth}>
      {children}
    </DataTable>
  );
}
