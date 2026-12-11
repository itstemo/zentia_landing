import LocationExplorer from "@/components/location/LocationExplorer";

export default function Location() {
  return (
    <section id="ubicacion" className="bg-sand px-5 py-24 md:py-32">
      <div className="mx-auto max-w-[1200px]">
        <p className="eyebrow">Ubicación</p>
        <h2 className="font-display title-caps mt-3 max-w-2xl text-4xl text-ink md:text-6xl">En el corazón de Temozón Norte</h2>
        <p className="mt-4 max-w-2xl text-lg text-ink-soft">
          A 0.5 km de La Isla y a minutos de hospitales, universidades y las principales vialidades de Mérida.
        </p>
        <LocationExplorer />
      </div>
    </section>
  );
}
