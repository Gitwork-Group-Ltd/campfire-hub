import type { Metadata } from "next";
import { Caveat, DM_Sans, Libre_Caslon_Text } from "next/font/google";
import "./globals.css";

// Body and display. Bold (700) is the deck's display weight for big headings.
const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
});

// Stands in for the deck's Libre Caslon Condensed Bold Italic (the condensed cut
// is not freely available). Reserved for standout figures and short stage names.
const libreCaslon = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-libre-caslon",
});

// Handwritten aside, used sparingly (DESIGN.md).
const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-caveat",
});

export const metadata: Metadata = {
  title: "Campfire Hub",
  description: "Campfire's client hub: approvals, delivery and performance in one place.",
  robots: { index: false, follow: false },
  // Served as a plain static file from /public, not an App Router metadata
  // route (those 404 on Vercel under cacheComponents). SVG works in every
  // current browser; the mark tints to brand orange.
  icons: { icon: [{ url: "/campfire-mark.svg", type: "image/svg+xml" }] },
};

/**
 * Layouts MUST NOT read the session or protected data: they do not re-render
 * on navigation and do not run for route handlers. Check access in each page.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${dmSans.variable} ${libreCaslon.variable} ${caveat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
