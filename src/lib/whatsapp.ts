import { MODELS, totalM2, type Unit } from "@/data/units";
import { money } from "@/lib/format";

// TODO: set PUBLIC_WHATSAPP_NUMBER (repo variable WHATSAPP_NUMBER in CI).
const NUMBER = import.meta.env.PUBLIC_WHATSAPP_NUMBER || "520000000000";

/** Where a WhatsApp click came from; sent with the `zentia:whatsapp` event (see Layout.astro). */
export type WhatsAppSource = "nav" | "fab" | "hero" | "ubicacion" | "amenidades" | "departamentos" | "precios";

export const waLink = (message: string) => `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;

export const WA_GENERAL = "Hola, me interesa Zentia Temozón Norte. ¿Me pueden dar más información?";
export const WA_VISIT = "Hola, me gustaría agendar una visita a Zentia Temozón Norte.";

export function unitMessage(u: Unit) {
  const m = MODELS[u.model];
  return `Hola, me interesa el depto ${u.number} (${m.name}, ${totalM2(m)} m²) con precio ${money(u.price)}. ¿Sigue disponible?`;
}
