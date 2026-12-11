"use client";

import { useEffect, useState } from "react";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { WA_GENERAL } from "@/lib/whatsapp";

const LINKS = [
  ["#ubicacion", "Ubicación"],
  ["#amenidades", "Amenidades"],
  ["#departamentos", "Departamentos"],
  ["#precios", "Precios"],
] as const;

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled ? "bg-sand/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md" : "bg-sand"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between">
        <a href="#top" className="flex items-baseline gap-2" aria-label="Zentia, inicio">
          <span className="font-display text-2xl leading-none tracking-[0.18em] uppercase">Zentia</span>
          <span className="hidden text-[10px] tracking-[0.25em] uppercase opacity-70 sm:inline">Temozón Norte</span>
        </a>
        <div className="hidden items-center gap-7 text-sm md:flex">
          {LINKS.map(([href, label]) => (
            <a key={href} href={href} className="opacity-80 transition-opacity hover:opacity-100">
              {label}
            </a>
          ))}
        </div>
        <WhatsAppButton message={WA_GENERAL} source="nav" size="sm">
          Contáctanos
        </WhatsAppButton>
      </nav>
    </header>
  );
}
