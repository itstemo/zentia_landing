import PriceTable from "@/components/prices/PriceTable";
import SectionHeader from "@/components/ui/SectionHeader";
import { AVAILABLE, DELIVERY, FROM_PRICE, UNITS } from "@/data/units";
import { millions } from "@/lib/format";

export default function Prices() {
  return (
    <section id="precios" className="container-page py-24 md:py-32">
      <SectionHeader eyebrow="Precios" title="Elige tu departamento">
        {AVAILABLE.length} disponibles de {UNITS.length} · desde {millions(FROM_PRICE)} · entrega {DELIVERY}
      </SectionHeader>
      <PriceTable />
      <p className="mt-8 text-xs text-ink-soft">
        Precios de lista 0 en pesos mexicanos, sujetos a cambio sin previo aviso. Consulta precios vigentes. Imágenes y medidas ilustrativas.
      </p>
    </section>
  );
}
