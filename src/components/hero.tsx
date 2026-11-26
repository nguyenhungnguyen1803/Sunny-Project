import Link from "next/link";
import { Logo } from "./logo";

/**
 * Full-width home banner (SEAME_shop). With NEXT_PUBLIC_HERO_VIDEO or
 * NEXT_PUBLIC_HERO_POSTER the media is shown as-is; otherwise a muted block
 * with the word mark holds the space.
 */
export function Hero({ eyebrow, tagline }: { eyebrow: string; tagline: string }) {
  const video = process.env.NEXT_PUBLIC_HERO_VIDEO || "";
  const videoMobile = process.env.NEXT_PUBLIC_HERO_VIDEO_MOBILE || "";
  const poster = process.env.NEXT_PUBLIC_HERO_POSTER || "";

  const media = video ? (
    <video className="block h-auto max-h-[85vh] w-full object-cover" autoPlay muted loop playsInline preload="auto" poster={poster || undefined} aria-hidden>
      {videoMobile && <source src={videoMobile} media="(max-width: 767px)" />}
      <source src={video} />
    </video>
  ) : poster ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={poster} alt={eyebrow} className="block h-auto max-h-[85vh] w-full object-cover" />
  ) : null;

  if (media) {
    return (
      <section>
        <Link href="/products" aria-label="Xem bộ sưu tập">{media}</Link>
      </section>
    );
  }

  return (
    <section className="bg-muted">
      <div className="mx-auto flex min-h-[46vh] max-w-[1400px] flex-col items-center justify-center px-5 py-20 text-center lg:min-h-[62vh]">
        <p className="text-[12px] uppercase tracking-[0.3em] text-ink-soft">{eyebrow}</p>
        <h1 className="mt-7">
          <Logo className="h-[clamp(2.5rem,8vw,5.5rem)]" />
        </h1>
        <p className="mt-5 max-w-md text-[14px] text-ink-soft">{tagline}</p>
        <Link href="/products" className="mt-9 inline-flex h-12 items-center bg-brand px-10 text-[13px] tracking-[0.1em] text-white transition hover:bg-brand/90">
          Mua ngay
        </Link>
      </div>
    </section>
  );
}
