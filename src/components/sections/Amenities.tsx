import SectionHeader from "@/components/ui/SectionHeader";
import SplitScroll, { type Step } from "@/components/ui/SplitScroll";
import WhatsAppButton from "@/components/ui/WhatsApp";
import { WA_VISIT } from "@/lib/whatsapp";

// `visual` ids are the shot list in docs/PLAN.md.
const STEPS: Step[] = [
  {
    key: "alberca",
    title: "Alberca infinity",
    text: "Nada con la vista abierta del norte de Mérida y asoléate en el camastro al atardecer.",
    visual: "A1 · Recorrido lento a lo largo de la alberca",
    source: "Amenidades/Terraza.png",
    src: "/media/alberca.jpg",
    alt: "Alberca infinity en la terraza con vista a la selva",
  },
  {
    key: "terraza",
    title: "Terraza social",
    text: "Un espacio para reunirte con amigos y familia sin salir de casa.",
    visual: "A2 · Paneo por la terraza social",
    source: "Brochure: Terraza social",
    src: "/media/terraza-social.jpg",
    alt: "Terraza social con comedor, barra y salas",
  },
  {
    key: "rooftop",
    title: "Rooftop",
    text: "La vista desde lo más alto del edificio, para cerrar el día.",
    visual: "A3 · Rooftop al atardecer",
    source: "Pendiente: render rooftop",
  },
  {
    key: "asadores",
    title: "Asadores",
    text: "Asadores para las tardes de fin de semana.",
    visual: "A4 · Asadores",
    source: "Pendiente: render asadores",
  },
  {
    key: "gimnasio",
    title: "Gimnasio",
    text: "Equipado para entrenar a cualquier hora, a unos pasos de tu departamento.",
    visual: "A5 · Paneo por el gimnasio",
    source: "Brochure: Gimnasio",
  },
  {
    key: "cowork",
    title: "Cowork",
    text: "Trabaja cerca de casa en un espacio pensado para concentrarte.",
    visual: "A6 · Paneo por el cowork",
    source: "Brochure: Cowork",
    src: "/media/cowork.jpg",
    alt: "Cowork con sala, libreros y mesa de juntas",
  },
  {
    key: "servicios",
    title: "Acceso y servicios",
    text: "Acceso QR, elevador, recepción de paquetería, ducto de basura, caseta de vigilancia y CCTV.",
    visual: "A7 · Llegada al lobby",
    source: "Fachada 2.png",
    src: "/media/fachada-2.jpg",
    alt: "Fachada y acceso de Zentia",
  },
  {
    key: "estacionamiento",
    title: "Estacionamiento",
    text: "Un cajón de estacionamiento por departamento.",
    visual: "A8 · Estacionamiento",
    source: "Estacionamiento.png (más de 10 MB, falta descargarlo)",
  },
];

export default function Amenities() {
  return (
    <section id="amenidades" className="pt-24">
      <div className="container-page">
        <SectionHeader eyebrow="Amenidades" title="Todo dentro del edificio" />
      </div>
      <SplitScroll steps={STEPS} />
      <div className="container-page flex flex-col items-start gap-4 pb-24 md:flex-row md:items-center md:justify-between">
        <p className="font-display text-3xl">¿Quieres conocer las amenidades en persona?</p>
        <WhatsAppButton message={WA_VISIT} source="amenidades">
          Agendar una visita
        </WhatsAppButton>
      </div>
    </section>
  );
}
