import LocationExplorer from "@/components/location/LocationExplorer";
import SectionHeader from "@/components/ui/SectionHeader";
import { PLACES } from "@/data/places";

export default function Location() {
  const nearest = PLACES[0];
  return (
    <section id="ubicacion" className="container-page py-24 md:py-32">
      <SectionHeader eyebrow="Ubicación" title="En el corazón de Temozón Norte">
        A {nearest.km} km de {nearest.name} y a minutos de hospitales, universidades y las principales vialidades de Mérida.
      </SectionHeader>
      <LocationExplorer />
    </section>
  );
}
