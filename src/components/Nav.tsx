import WhatsAppButton from "@/components/ui/WhatsApp";
import { WA_GENERAL } from "@/lib/whatsapp";

const LINKS = [
  ["#ubicacion", "Ubicación"],
  ["#amenidades", "Amenidades"],
  ["#departamentos", "Departamentos"],
  ["#precios", "Precios"],
] as const;

/** Fixed top bar; `.nav-scrolled` (global.css) adds the blur and divider once the page scrolls. */
export default function Nav() {
  return (
    <header className="nav-scrolled fixed inset-x-0 top-0 z-40 bg-sand">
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
