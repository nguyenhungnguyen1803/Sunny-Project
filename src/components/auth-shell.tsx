import type { ReactNode } from "react";

/** Narrow centred column used by the sign-in / sign-up / password pages. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md px-5 py-14 lg:py-20">
      <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Tài khoản</p>
      <h1 className="mt-2 text-[28px] font-normal tracking-[0.04em] lg:text-[34px]">{title}</h1>
      {subtitle && <p className="mt-3 text-[14px] leading-relaxed text-ink/75">{subtitle}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}
