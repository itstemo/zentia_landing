import Stat from "@/components/ui/Stat";
import VisualSlot from "@/components/ui/VisualSlot";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { DELIVERY, FROM_PRICE, UNITS } from "@/data/units";
import { millions } from "@/lib/format";
import { WA_GENERAL } from "@/lib/whatsapp";

const AMENITIES = ["Alberca infinity", "Gimnasio", "Rooftop", "Terraza social", "Asadores", "Cowork", "Acceso QR", "Vigilancia CCTV"];

const FACTS = [
  [String(UNITS.length), "departamentos"],
  ["1 y 2", "recámaras"],
  [millions(FROM_PRICE), "precio desde"],
  [DELIVERY, "entrega"],
];

// Staggered entrance for the copy; the image is not faded so it can paint as the LCP right away.
const delay = (ms: number) => ({ animationDelay: `${ms}ms` });

export default function Hero() {
  return (
    <section id="top" className="pt-16">
      <div className="container-page grid min-h-[calc(100svh-4rem)] grid-cols-1 items-center gap-10 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <p className="hero-in eyebrow" style={delay(80)}>
            Temozón Norte · Mérida, Yucatán
          </p>
          <h1 className="hero-in title-caps mt-5 text-5xl md:text-7xl" style={delay(160)}>
            Zentia
            <span className="mt-3 block text-2xl tracking-[0.3em] text-ink-soft md:text-3xl">Living community</span>
          </h1>
          <p className="hero-in mt-6 max-w-md text-lg leading-relaxed text-ink-soft" style={delay(260)}>
            Un exclusivo desarrollo de {UNITS.length} departamentos en el corazón de Temozón Norte, una de las zonas más
            prestigiosas y con mayor plusvalía de Mérida. Lujo, naturaleza y sustentabilidad en armonía.
          </p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-3" style={delay(360)}>
            <WhatsAppButton message={WA_GENERAL} source="hero">
              Quiero información
            </WhatsAppButton>
            <a href="#precios" className="rounded-full border border-ink/30 px-6 py-3 text-sm transition-colors hover:bg-sand-2">
              Ver precios
            </a>
          </div>
          <dl className="hero-in mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6" style={delay(460)}>
            {FACTS.map(([value, label]) => (
              <Stat key={label} value={value} label={label} />
            ))}
          </dl>
          <ul className="hero-in mt-6 flex flex-wrap gap-2" style={delay(560)}>
            {AMENITIES.map((a) => (
              <li key={a} className="rounded-full border border-line px-3 py-1 text-xs text-ink-soft">
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div className="aspect-[4/5] overflow-hidden rounded-2xl md:aspect-[5/6]">
          <VisualSlot
            visual="H1 · Video en loop: acercamiento lento a la vista aérea (luego, toma de dron)"
            source="Vista Aerea.png"
            src="/media/vista-aerea.jpg"
            alt="Vista aérea de Zentia rodeado de vegetación en Temozón Norte"
            preload
          />
        </div>
      </div>
    </section>
  );
}
