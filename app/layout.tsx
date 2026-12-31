import type { Metadata, Viewport } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import { Motion } from "@/components/motion";
import { portfolio } from "@/lib/portfolio";
import "./globals.css";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font" });

const title = `${portfolio.name}: ${portfolio.headline}`;
export const metadata: Metadata = {
  metadataBase: portfolio.siteUrl ? new URL(portfolio.siteUrl) : undefined,
  title: { default: title, template: `%s | ${portfolio.name}` },
  description: portfolio.intro,
  openGraph: { title, description: portfolio.intro, type: "website" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#eef2f6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable} suppressHydrationWarning>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="top">
          <Link href="/">Udbhav Chabbra</Link>
          <nav aria-label="Main">
            <Link href="/#work">Work</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
        </header>
        {children}
        <Motion />
      </body>
    </html>
  );
}
