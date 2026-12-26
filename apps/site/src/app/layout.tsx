import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Analytics } from "@vercel/analytics/next";
import { releaseMetadata } from "../lib/release";
import "./styles.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://camttools.com";
const previewBuild = process.env.VERCEL_ENV === "preview" || (process.env.NEXT_PUBLIC_RELEASE_CHANNEL ?? process.env.RELEASE_CHANNEL) === "development";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "CAMT Tools", template: "%s · CAMT Tools" },
  description: "Private, version-aware tools and references for CAMT account-reporting files.",
  applicationName: "CAMT Tools",
  category: "finance",
  creator: "CAMT Tools",
  publisher: "CAMT Tools",
  referrer: "strict-origin-when-cross-origin",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "CAMT Tools", title: "CAMT Tools", description: "Private, version-aware tools for CAMT account-reporting files.", url: "/" },
  twitter: { card: "summary_large_image", title: "CAMT Tools", description: "Private, version-aware tools for CAMT account-reporting files." },
  robots: previewBuild ? { index: false, follow: false } : { index: true, follow: true }
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="site-header">
          <Link className="brand" href="/">CAMT Tools</Link>
          <nav aria-label="Primary">
            <Link href="/tools">Tools</Link>
            <Link href="/formats/iso20022-camt">Formats</Link>
            <Link href="/guides">Guides</Link>
            <Link href="/how-it-works">Privacy model</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div><strong>CAMT Tools</strong><p>Independent CAMT tooling. Not affiliated with ISO, Swift, or any bank.</p><small>Release {releaseMetadata.version} · {releaseMetadata.channel}</small></div>
          <nav aria-label="Footer"><Link href="/about">About</Link><Link href="/privacy">Privacy</Link><Link href="/cookies">Cookies</Link><Link href="/security">Security</Link><Link href="/terms">Terms</Link><Link href="/contact">Contact</Link><Link href="/changelog">Changelog</Link></nav>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
