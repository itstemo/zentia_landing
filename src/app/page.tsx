import Hero from "@/components/sections/Hero";
import Location from "@/components/sections/Location";
import Amenities from "@/components/sections/Amenities";
import Apartment from "@/components/sections/Apartment";
import Prices from "@/components/sections/Prices";
import Nav from "@/components/Nav";
import WhatsAppFab from "@/components/WhatsAppFab";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Location />
        <Amenities />
        <Apartment />
        <Prices />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
