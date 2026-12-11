export default function Footer() {
  return (
    <footer className="bg-ink px-5 py-14 text-sand/70 md:px-8">
      <div className="mx-auto grid max-w-[1200px] gap-8 text-sm md:grid-cols-[1fr_2fr]">
        <div>
          <p className="font-display text-3xl text-sand">Zentia</p>
          <p className="mt-2">Avenida Temozón 39466, Temozón Norte, Mérida, Yucatán</p>
          <p className="mt-1">Desarrolladora Vertical HA · Grupo DVHA, S. de R.L. de C.V.</p>
        </div>
        <p className="text-xs leading-relaxed">
          Las especificaciones, medidas, distribuciones y/o acabados contenidos en las imágenes son aproximadas e
          ilustrativas, las mismas podrán presentar algunas variaciones por necesidades del proyecto. Por lo anterior, el
          presente documento no es vinculante ni para el desarrollador ni para el respectivo cliente. Precios sujetos a
          cambio sin previo aviso.
        </p>
      </div>
    </footer>
  );
}
