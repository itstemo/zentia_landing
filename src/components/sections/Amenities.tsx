import SplitScroll, { type Step } from "@/components/ui/SplitScroll";
import WhatsAppButton from "@/components/ui/WhatsAppButton";

const STOPS: { key: string; name: string; text: string; visual: string; source: string; src?: string; alt?: string }[] = [
  { key: "alberca", name: "Alberca infinity", text: "Nada con la vista abierta del norte de Mérida y asoléate en el camastro al atardecer.", visual: "A1 · Recorrido lento a lo largo de la alberca", source: "Amenidades/Terraza.png", src: "/media/alberca.jpg", alt: "Alberca infinity en la terraza con vista a la selva" },
  { key: "terraza", name: "Terraza social", text: "Un espacio para reunirte con amigos y familia sin salir de casa.", visual: "A2 · Paneo por la terraza social", source: "Brochure: Terraza social", src: "/media/terraza-social.jpg", alt: "Terraza social con comedor, barra y salas" },
  { key: "rooftop", name: "Rooftop", text: "La vista desde lo más alto del edificio, para cerrar el día.", visual: "A3 · Rooftop al atardecer", source: "Pendiente: render rooftop" },
  { key: "asadores", name: "Asadores", text: "Asadores para las tardes de fin de semana.", visual: "A4 · Asadores", source: "Pendiente: render asadores" },
  { key: "gimnasio", name: "Gimnasio", text: "Equipado para entrenar a cualquier hora, a unos pasos de tu departamento.", visual: "A5 · Paneo por el gimnasio", source: "Brochure: Gimnasio" },
  { key: "cowork", name: "Cowork", text: "Trabaja cerca de casa en un espacio pensado para concentrarte.", visual: "A6 · Paneo por el cowork", source: "Brochure: Cowork", src: "/media/cowork.jpg", alt: "Cowork con sala, libreros y mesa de juntas" },
  { key: "servicios", name: "Acceso y servicios", text: "Acceso QR, elevador, recepción de paquetería, ducto de basura, caseta de vigilancia y CCTV.", visual: "A7 · Llegada al lobby", source: "Fachada 2 CC.png", src: "/media/fachada-2.jpg", alt: "Fachada y acceso de Zentia" },
  { key: "estacionamiento", name: "Estacionamiento", text: "Un cajón de estacionamiento por departamento.", visual: "A8 · Estacionamiento", source: "Estacionamiento.png" },
];

export default function Amenities() {
  const steps: Step[] = STOPS.map((s) => ({
    key: s.key,
    visual: s.visual,
    source: s.source,
    src: s.src,
    alt: s.alt,
    content: (
      <>
        <h3 className="font-display title-caps mt-3 text-4xl text-ink md:text-5xl">{s.name}</h3>
        <p className="mt-4 max-w-sm text-lg leading-relaxed text-ink-soft">{s.text}</p>
      </>
    ),
  }));

  return (
    <section id="amenidades" aria-label="Amenidades" className="bg-sand">
      <div className="mx-auto max-w-[1200px] px-5 pt-24 md:px-8">
        <p className="eyebrow">Amenidades</p>
        <h2 className="font-display title-caps mt-3 max-w-2xl text-4xl text-ink md:text-6xl">Todo dentro del edificio</h2>
      </div>
      <SplitScroll steps={steps} />
      <div className="mx-auto flex max-w-[1200px] flex-col items-start gap-4 px-5 pb-24 md:flex-row md:items-center md:justify-between md:px-8">
        <p className="font-display text-3xl text-ink">¿Quieres conocer las amenidades en persona?</p>
        <WhatsAppButton message="Hola, quiero agendar una visita para conocer Zentia Temozón Norte." source="amenidades">
          Agendar una visita
        </WhatsAppButton>
      </div>
    </section>
  );
}
