import type { ComponentProps, ReactNode } from "react";

/**
 * Storefront UI primitives in the SEAME style (D:\SEAME_shop): square corners,
 * ink buttons, hairline borders, wide letter-spacing. Admin pages use
 * components/admin-ui.tsx (same API, admin look).
 */

export function cn(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

const buttonVariants = {
  primary: "bg-brand text-white hover:bg-brand/90",
  secondary: "border border-ink bg-surface hover:outline hover:outline-1",
  ghost: "px-2 underline-offset-4 hover:underline",
  danger: "border border-warn/40 text-warn hover:bg-warn hover:text-white",
} as const;

export function Button({
  variant = "primary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: keyof typeof buttonVariants }) {
  return (
    <button
      className={cn(
        "inline-flex h-12 items-center justify-center gap-2 px-8 text-[13px] tracking-[0.08em] transition disabled:cursor-not-allowed disabled:opacity-40",
        variant === "ghost" && "h-auto",
        buttonVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

export const inputClass =
  "h-12 w-full border border-ink/25 bg-surface px-4 text-[14px] outline-none transition focus:border-ink disabled:opacity-60";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputClass, "h-auto min-h-24 py-3", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(inputClass, "pr-8", className)} {...props} />;
}

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13px] tracking-[0.04em] text-ink/75">{label}</span>
      {children}
      {hint && !error && <span className="text-[12px] text-ink-soft">{hint}</span>}
      {error && <span className="text-[12px] text-warn">{error}</span>}
    </label>
  );
}

export function Alert({ kind = "error", children }: { kind?: "error" | "success" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-warn/30 text-warn",
    success: "border-ink/20 text-ink",
    info: "border-line text-ink/75",
  };
  return (
    <div role={kind === "error" ? "alert" : "status"} className={cn("border bg-surface px-4 py-3 text-[13px]", styles[kind])}>
      {kind === "success" && "✓ "}
      {children}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("border border-line bg-card p-6", className)} {...props} />;
}

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-[11px] tracking-[0.06em]", className)}
      {...props}
    />
  );
}

export function PageTitle({ children, actions, eyebrow }: { children: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">{eyebrow}</p>}
        <h1 className={cn("text-[28px] font-normal tracking-[0.04em] lg:text-[34px]", eyebrow && "mt-2")}>{children}</h1>
      </div>
      {actions}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex flex-1 items-center justify-center py-24" role="status" aria-label="Đang tải">
      <div className="size-5 animate-spin rounded-full border border-ink/20 border-t-ink" />
    </div>
  );
}

/** Underlined text link in the SEAME style. */
export const linkClass = "underline underline-offset-4 hover:text-ink";
