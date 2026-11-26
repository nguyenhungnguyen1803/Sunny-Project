import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { defaultHeaderId, defaultTextId, defaultThemeId, headerThemesCss, textThemesCss, themesCss } from "@/lib/themes";
import "./globals.css";

const body = Be_Vietnam_Pro({
  variable: "--font-body",
  subsets: ["vietnamese", "latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: { default: "SEAME", template: "%s | SEAME" },
  description: "Quần áo nữ xinh xắn, giá dễ thương",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" data-scroll-behavior="smooth" data-theme={defaultThemeId} data-text={defaultTextId} data-header={defaultHeaderId} suppressHydrationWarning>
      <head>
        {/* Palette variables for every background / text / header theme (src/lib/themes.ts) */}
        <style dangerouslySetInnerHTML={{ __html: themesCss + textThemesCss + headerThemesCss }} />
      </head>
      <body className={`${body.variable} flex min-h-screen flex-col font-sans antialiased`}>{children}</body>
    </html>
  );
}
