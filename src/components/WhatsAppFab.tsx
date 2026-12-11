import { WhatsAppIcon, WhatsAppLink } from "@/components/ui/WhatsApp";
import { WA_GENERAL } from "@/lib/whatsapp";

/** Floating WhatsApp button, mobile only (desktop has it in the nav). Hidden over the hero, which has its own CTA. */
export default function WhatsAppFab() {
  return (
    <WhatsAppLink
      message={WA_GENERAL}
      source="fab"
      aria-label="Escríbenos por WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-black/20 pressable fab-reveal md:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </WhatsAppLink>
  );
}
