import { Suspense } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ThemePicker } from "@/components/theme-picker";
import { showThemePicker } from "@/lib/themes";

/** Storefront frame: header, footer and (locally) the palette picker. /admin has its own frame. */
export default function ShopLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Header />
      <main className="flex min-h-[70vh] flex-1 flex-col">{children}</main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
      {showThemePicker && <ThemePicker />}
    </>
  );
}
