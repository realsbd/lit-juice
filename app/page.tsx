"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import LoadScreen from "./components/LoadScreen";
import AgeGate from "./components/AgeGate";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import BrandStatement from "./components/BrandStatement";
import Occasions from "./components/Occasions";
import Flavors from "./components/Flavors";
import Marquee from "./components/Marquee";
import Pricing from "./components/Pricing";
import OrderForm from "./components/OrderForm";
import Footer from "./components/Footer";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [entered, setEntered] = useState(false);
  const siteRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (entered && siteRef.current) {
        gsap.from(siteRef.current, { autoAlpha: 0, duration: 0.8, ease: "power2.out" });
      }
    },
    { dependencies: [entered] }
  );

  return (
    <main className="overflow-x-hidden w-full max-w-full">
      {loading && <LoadScreen onDone={() => setLoading(false)} />}
      {!entered && <AgeGate onEnter={() => setEntered(true)} />}
      {entered && (
        <div ref={siteRef as React.RefObject<HTMLDivElement>}>
          <Nav />
          <Hero />
          <BrandStatement />
          <Occasions />
          <Flavors />
          <Marquee />
          <Pricing />
          <OrderForm />
          <Footer />
        </div>
      )}
    </main>
  );
}
