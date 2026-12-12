import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { MetaPixel } from "@/components/MetaPixel";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PARAGON FALCON — Pakistan's First AI-Regulated Luxury Maison",
  description:
    "Double-faced cashmere-wool tailoring, water-repellent suede loafers, hand-stitched full-grain calfskin slides, brushed cashmere caps, and 18K PVD architectural jewelry — delivered with private concierge across Pakistan.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${cormorant.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#FAFAF8] text-[#111111] antialiased selection:bg-[#111111] selection:text-[#FAFAF8]">
        <MetaPixel />
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
