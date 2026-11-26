import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POLICIES } from "@/lib/policies";

export function generateStaticParams() {
  return Object.keys(POLICIES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policies/[slug]">): Promise<Metadata> {
  const policy = POLICIES[(await params).slug];
  return policy ? { title: policy.title, description: policy.summary } : {};
}

export default async function PolicyPage({ params }: PageProps<"/policies/[slug]">) {
  const { slug } = await params;
  const policy = POLICIES[slug];
  if (!policy) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-12 lg:py-16">
      <header>
        <p className="text-[11px] uppercase tracking-[0.2em] text-ink-soft">Chính sách</p>
        <h1 className="mt-2 text-[28px] tracking-[0.04em] lg:text-[34px]">{policy.title}</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-ink/75">{policy.summary}</p>
      </header>

      <div className="mt-10 divide-y divide-line border-y border-line">
        {policy.sections.map((s) => (
          <section key={s.heading} className="py-8">
            <h2 className="text-[17px] tracking-[0.04em]">{s.heading}</h2>
            <ul className="mt-4 space-y-2 text-[14px] leading-relaxed text-ink/75">
              {s.body.map((line) => (
                <li key={line} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-ink" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <nav className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[13px] tracking-[0.04em]">
        {Object.entries(POLICIES)
          .filter(([key]) => key !== slug)
          .map(([key, p]) => (
            <Link key={key} href={`/policies/${key}`} className="text-ink/70 underline underline-offset-4 hover:text-ink">
              {p.title}
            </Link>
          ))}
      </nav>
    </div>
  );
}
