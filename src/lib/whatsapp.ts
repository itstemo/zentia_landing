// TODO: set NEXT_PUBLIC_WHATSAPP_NUMBER (country code + number, digits only, e.g. 5299XXXXXXXX).
const NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "520000000000";

export function waLink(message: string) {
  return `https://wa.me/${NUMBER}?text=${encodeURIComponent(message)}`;
}

export const WA_GENERAL = "Hola, me interesa Zentia Temozón Norte. ¿Me pueden dar más información?";

/** Fire an analytics event per WhatsApp click (wire to GA/Plausible later). */
export function trackWhatsApp(source: string, unit?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("zentia:whatsapp", { detail: { source, unit } }));
}
