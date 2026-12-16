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
  title: "PARAGON FALCON | Heavyweight Everyday Apparel Pakistan",
  description:
    "280 GSM combed cotton boxy tees, pleated wide trousers, relaxed twill cargos, and 440 GSM hoodies. Stocked locally in Pakistan with 2-4 day Cash on Delivery and 14-day size exchanges.",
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
