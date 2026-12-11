import { DELIVERY } from "@/data/units";
import { millions } from "@/lib/format";
import { getUnits } from "@/components/prices/getUnits";
import PriceTable from "@/components/prices/PriceTable";

export default function Prices() {
  const units = getUnits();
  const libres = units.filter((u) => u.status === "libre");
  const min = Math.min(...libres.map((u) => u.price));

  return (
    <section id="precios" className="mx-auto w-full max-w-[1200px] px-5 py-24 md:px-8 md:py-32">
      <p className="eyebrow">Precios</p>
      <h2 className="font-display title-caps mt-3 text-4xl text-ink md:text-6xl">Elige tu departamento</h2>
      <p className="mt-4 text-ink-soft">
        {libres.length} disponibles de {units.length} · desde {millions(min)} · entrega {DELIVERY}
      </p>

      <div className="mt-10">
        <PriceTable units={units} />
      </div>

      <p className="mt-8 text-xs text-ink-soft">
        Precios de lista 0 en pesos mexicanos, sujetos a cambio sin previo aviso. Consulta precios vigentes. Imágenes y medidas ilustrativas.
      </p>
    </section>
  );
}
