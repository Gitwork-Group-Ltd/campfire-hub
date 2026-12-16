import type { Metadata } from "next";
import { DM_Sans, Instrument_Serif } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-dm-sans",
});

// Stands in for the brand's Awesome Serif (not freely available). Instrument
// Serif is the display fallback named in DESIGN.md's --cf-font-serif stack.
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

export const metadata: Metadata = {
  title: "Campfire Hub",
  description: "Campfire's client hub: approvals, delivery and performance in one place.",
  robots: { index: false, follow: false },
};

/**
 * Layouts MUST NOT read the session or protected data: they do not re-render
 * on navigation and do not run for route handlers. Check access in each page.
 */
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" className={`${dmSans.variable} ${instrumentSerif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
