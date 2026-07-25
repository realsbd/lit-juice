"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const BODY =
  "We didn't make a drink — we made an excuse to get lit. THE LIT JUIICE is bold flavor spiked with 12% ABV, made for the day parties, the pregames, the pool decks, and the nights that don't end at midnight. Grab a bottle. Crack the crown. Get littyyy.";

export default function BrandStatement() {
  const root = useRef<HTMLElement>(null);
  const words = BODY.split(" ");

  useGSAP(
    () => {
      gsap.from(".statement-head", {
        y: 60,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });

      gsap.to(".reveal-word", {
        opacity: 1,
        stagger: 0.4,
        ease: "none",
        scrollTrigger: {
          trigger: ".reveal-copy",
          start: "top 75%",
          end: "bottom 55%",
          scrub: true,
        },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative py-16 md:py-24 px-6 overflow-hidden">
      <div className="absolute inset-0 grain opacity-[0.04]" />
      <div className="relative z-10 max-w-5xl mx-auto">
        <h2
          className="statement-head font-display uppercase text-graffiti text-white mb-14"
          style={{ fontSize: "clamp(2.5rem, 6.5vw, 5.5rem)" }}
        >
          Juiice. <span className="text-[#e7ff4f]">The Party Drink.</span>
        </h2>
        <p className="reveal-copy text-2xl sm:text-3xl md:text-4xl font-semibold leading-snug text-white/90">
          {words.map((w, i) => (
            <span key={i} className="reveal-word opacity-10">
              {w}{" "}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
