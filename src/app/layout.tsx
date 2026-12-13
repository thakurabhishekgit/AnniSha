import type { Metadata, Viewport } from "next";
import { Great_Vibes, Playfair_Display, Poppins } from "next/font/google";
import { t } from "@/lib/anniversary";
import { site } from "@/config/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-great-vibes" });
const serif = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--font-playfair" });
const sans = Poppins({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-poppins" });

export const metadata: Metadata = {
  title: t(site.pageTitle),
  description: t(site.shareText),
  icons: {
    icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>💖</text></svg>",
  },
  openGraph: { title: t(site.pageTitle), description: t(site.shareText), type: "website" },
};

export const viewport: Viewport = { themeColor: "#0e0a19" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${script.variable} ${serif.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
