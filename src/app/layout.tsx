import type { Metadata, Viewport } from "next";
import { Cormorant, Figtree } from "next/font/google";
import { css, ESPRESSO } from "@/lib/palette";
import "./globals.css";

// Free stand-ins for the brochure fonts until licenses are sorted (see docs/PLAN.md).
const cormorant = Cormorant({ variable: "--font-cormorant", subsets: ["latin"], weight: "500" });
const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Zentia Temozón Norte | Departamentos en Mérida",
  description:
    "36 departamentos en Temozón Norte, Mérida. Modelos Ceiba (1 recámara) y Chaká (2 recámaras), alberca infinity, gimnasio, rooftop y cowork. Entrega abril 2028.",
};

export const viewport: Viewport = { themeColor: css(ESPRESSO) };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${cormorant.variable} ${figtree.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
