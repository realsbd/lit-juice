import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "THE LIT JUIICE — Get Lit With Da JUIICE",
  description:
    "THE LIT JUIICE is a spiked lemonade — 12% ABV, real fruit flavor, real buzz. Made for day parties, pregames, pool decks, and nights that don't end at midnight.",
  keywords: ["spiked lemonade", "hard lemonade", "lit juice", "party drink", "12% ABV", "flavored malt beverage"],
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    apple: { url: "/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: "THE LIT JUIICE — Get Lit With Da JUIICE",
    description:
      "Spiked lemonade. 12% ABV. Real fruit flavor, real buzz, real lit. Strawberry, Green Apple, and Tropical Blue.",
    url: "https://thelitjuiice.com",
    siteName: "THE LIT JUIICE",
    images: [{ url: "/logo-big.jpeg", width: 1200, height: 630, alt: "THE LIT JUIICE" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "THE LIT JUIICE — Get Lit With Da JUIICE",
    description: "Spiked lemonade. 12% ABV. Real fruit flavor, real buzz, real lit.",
    images: ["/logo-big.jpeg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${outfit.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#0a0a0a] text-[#f5f5f0] antialiased">
        {children}
      </body>
    </html>
  );
}
