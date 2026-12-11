"use client";

import { trackWhatsApp, waLink, WA_GENERAL } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";

/** Floating WhatsApp button, mobile only (desktop has it in the nav). */
export default function WhatsAppFab() {
  return (
    <a
      href={waLink(WA_GENERAL)}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsApp("fab")}
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-black/20 transition-transform active:scale-95 md:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
