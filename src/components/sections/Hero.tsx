import VisualSlot from "@/components/ui/VisualSlot";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { DELIVERY, UNITS } from "@/data/units";
import { millions } from "@/lib/format";
import { WA_GENERAL } from "@/lib/whatsapp";

const AMENITIES = ["Alberca infinity", "Gimnasio", "Rooftop", "Terraza social", "Asadores", "Cowork", "Acceso QR", "Vigilancia CCTV"];

export default function Hero() {
  const fromPrice = Math.min(...UNITS.filter((u) => u.status === "libre").map((u) => u.price));
  const facts = [
    ["36", "departamentos"],
    ["1 y 2", "recámaras"],
    [millions(fromPrice), "precio desde"],
    [DELIVERY, "entrega"],
  ];

  return (
    <section id="top" className="bg-sand pt-16">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1200px] items-center gap-10 px-5 py-12 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:px-8">
        <div>
          <p className="hero-in eyebrow" style={{ animationDelay: "80ms" }}>
            Temozón Norte · Mérida, Yucatán
          </p>
          <h1
            className="hero-in font-display title-caps mt-5 text-5xl text-ink md:text-7xl"
            style={{ animationDelay: "160ms" }}
          >
            Zentia
            <span className="mt-3 block text-2xl tracking-[0.3em] text-ink-soft md:text-3xl">Living community</span>
          </h1>
          <p className="hero-in mt-6 max-w-md text-lg leading-relaxed text-ink-soft" style={{ animationDelay: "260ms" }}>
            Un exclusivo desarrollo de 36 departamentos en el corazón de Temozón Norte, una de las zonas más prestigiosas y
            con mayor plusvalía de Mérida. Lujo, naturaleza y sustentabilidad en armonía.
          </p>
          <div className="hero-in mt-8 flex flex-wrap items-center gap-3" style={{ animationDelay: "360ms" }}>
            <WhatsAppButton message={WA_GENERAL} source="hero">
              Quiero información
            </WhatsAppButton>
            <a href="#precios" className="rounded-full border border-ink/30 px-6 py-3 text-sm transition-colors hover:bg-sand-2">
              Ver precios
            </a>
          </div>
          <dl
            className="hero-in mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-line pt-6"
            style={{ animationDelay: "460ms" }}
          >
            {facts.map(([value, label]) => (
              <div key={label}>
                <dt className="sr-only">{label}</dt>
                <dd className="font-display text-3xl text-ink tabular-nums">{value}</dd>
                <dd className="mt-1 text-[11px] tracking-[0.2em] text-ink-soft uppercase">{label}</dd>
              </div>
            ))}
          </dl>
          <ul className="hero-in mt-6 flex flex-wrap gap-2" style={{ animationDelay: "560ms" }}>
            {AMENITIES.map((a) => (
              <li key={a} className="rounded-full border border-line px-3 py-1 text-xs text-ink-soft">
                {a}
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-in aspect-[4/5] overflow-hidden rounded-2xl md:aspect-[5/6]" style={{ animationDelay: "200ms" }}>
          <VisualSlot
            visual="H1 · Video en loop: acercamiento lento a la vista aérea (luego, toma de dron)"
            source="Vista Aerea.png"
            src="/media/vista-aerea.jpg"
            alt="Vista aérea de Zentia rodeado de vegetación en Temozón Norte"
            priority
          />
        </div>
      </div>
    </section>
  );
}
