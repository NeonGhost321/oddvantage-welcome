import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Inside } from "@/components/Inside";
import { Marquee } from "@/components/Marquee";
import { Nav } from "@/components/Nav";
import { Offer } from "@/components/Offer";
import { People } from "@/components/People";
import { Story } from "@/components/Story";
import { useLandingMotion } from "@/lib/motion";

export function App() {
  useLandingMotion();

  return (
    <div className="grain relative min-h-screen">
      <div className="aurora" aria-hidden />
      <div className="grid-field" aria-hidden />
      <div className="progress" aria-hidden>
        <span />
      </div>

      <Nav />

      <main>
        <Hero />
        <Marquee />
        <Story />
        <Inside />
        <People />
        <Offer />
      </main>

      <Footer />
    </div>
  );
}
