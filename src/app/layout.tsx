import type { Metadata, Viewport } from "next";
import { Cormorant, Figtree } from "next/font/google";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

// Brochure fonts: AQRADA (headings), Avenir LT Pro (body), Minion Pro. Free web stand-ins until licenses are sorted.
const display = Cormorant({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600"] });
const body = Figtree({ variable: "--font-body", subsets: ["latin"], weight: ["300", "400", "500", "700"] });

export const metadata: Metadata = {
  title: "Zentia Temozón Norte | Departamentos en Mérida",
  description:
    "36 departamentos en Temozón Norte, Mérida. Modelos Ceiba (1 recámara) y Chaká (2 recámaras), alberca infinity, gimnasio, rooftop y cowork. Entrega abril 2028.",
};

export const viewport: Viewport = { themeColor: "#422e22" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${display.variable} ${body.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
