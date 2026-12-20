import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { Message } from "./components/Message";
import { Guardians } from "./components/Guardians";
import { Vigil } from "./components/Vigil";
import { Letters } from "./components/Letters";
import { Quiz } from "./components/Quiz";
import { Share } from "./components/Share";
import { Gallery } from "./components/Gallery";
import { Finale } from "./components/Finale";
import { Footer } from "./components/Footer";

export default function App() {
  return (
    <div dir="rtl" lang="ar" className="min-h-screen bg-night font-sans text-ivory">
      <Navbar />
      <main>
        <Hero />
        <Message />
        <Guardians />
        <Vigil />
        <Letters />
        <Quiz />
        <Share />
        <Gallery />
        <Finale />
      </main>
      <Footer />
    </div>
  );
}
