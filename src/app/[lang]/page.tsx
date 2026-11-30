import Hero from "@/components/Hero";
import { Footer, Manifesto, Mural, ShopStrip, Vibe, WhaleTeaser } from "@/components/Sections";

export default function Home() {
  return (
    <main>
      <Hero />
      <Manifesto />
      <Vibe />
      <ShopStrip />
      <WhaleTeaser />
      <Mural />
      <Footer />
    </main>
  );
}
