"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

type Flavor = {
  name: string;
  tag: string;
  copy: string;
  bg: string;
  bottle: string;
  accent: string;
};

const FLAVORS: Flavor[] = [
  {
    name: "Strawberry",
    tag: "Sweet. Bold. Spiked.",
    copy: "Ripe strawberry crushed into a red wave of flavor, spiked with 12% ABV. Sweet up front, hits different by the second sip. This is the one that started the crown.",
    bg: "/strawberry-bg-only.png",
    bottle: "/Juice%20strawberry.png",
    accent: "#ff3b6b",
  },
  {
    name: "Green Apple",
    tag: "Crisp. Tart. Electric.",
    copy: "A sharp, tangy bite of green apple with a buzz built in. Cool, crisp, and a little rebellious — for when smooth just isn't enough.",
    bg: "/green-apple-bg-only.png",
    bottle: "/Juice%20apple.png",
    accent: "#8cff3a",
  },
  {
    name: "Tropical Blue",
    tag: "Island Heat. Spiked Cool.",
    copy: "Pineapple, coconut, and citrus collide in a wave of tropical blue — spiked and ready for the pool. It's a beach party in a bottle.",
    bg: "/tropical-bg-only.png",
    bottle: "/Juice%20Tropical.png",
    accent: "#2ed0ff",
  },
];

function FlavorPanel({ flavor, index }: { flavor: Flavor; index: number }) {
  const root = useRef<HTMLDivElement>(null);
  const reversed = index % 2 === 1;

  useGSAP(
    () => {
      // Background drifts slow (deep layer)
      gsap.to(".flavor-bg", {
        yPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 1 },
      });

      // Bottle: scale up entering, darken + fade leaving
      gsap.fromTo(
        ".flavor-bottle",
        { yPercent: 12, scale: 0.82 },
        {
          yPercent: -18,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: 1.2 },
        }
      );
      gsap.to(".flavor-bottle", {
        opacity: 0.25,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "center center", end: "bottom top", scrub: 1 },
      });

      // Idle float — sells the "alive" feel independent of scroll
      gsap.to(".flavor-bottle", {
        y: "+=16",
        rotate: reversed ? -2 : 2,
        duration: 2.6,
        yoyo: true,
        repeat: -1,
        ease: "sine.inOut",
      });

      gsap.from(".flavor-text > *", {
        y: 50,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 55%" },
      });
    },
    { scope: root }
  );

  return (
    <div
      ref={root}
      className="relative min-h-screen flex items-center overflow-hidden border-t border-white/5"
    >
      <div
        className="flavor-bg absolute inset-0 h-[125%] bg-cover bg-center opacity-30"
        style={{ backgroundImage: `url(${flavor.bg})` }}
      />
      <div className="absolute inset-0 bg-[#0a0a0a]/60" />
      <div
        className="absolute -z-0 w-[60vw] h-[60vw] max-w-[36rem] max-h-[36rem] rounded-full blur-3xl opacity-20"
        style={{
          backgroundColor: flavor.accent,
          top: "20%",
          [reversed ? "left" : "right"]: "-10%",
        }}
      />

      <div
        className={`relative z-10 w-full max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-10 items-center ${
          reversed ? "md:[direction:rtl]" : ""
        }`}
      >
        <div className="flex justify-center [direction:ltr]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={flavor.bottle}
            alt={`${flavor.name} bottle`}
            className="flavor-bottle w-auto h-[60vh] max-h-[34rem] object-contain drop-shadow-[0_35px_60px_rgba(0,0,0,0.6)]"
          />
        </div>

        <div className="flavor-text [direction:ltr]">
          <span
            className="inline-block text-xs font-bold tracking-[0.3em] uppercase mb-5"
            style={{ color: flavor.accent }}
          >
            {flavor.tag}
          </span>
          <h3
            className="font-display uppercase text-graffiti text-white mb-6"
            style={{ fontSize: "clamp(3rem, 8vw, 6rem)" }}
          >
            {flavor.name}
          </h3>
          <p className="text-lg sm:text-xl text-white/70 leading-relaxed max-w-md">
            {flavor.copy}
          </p>
          <a
            href="#order"
            className="inline-block mt-8 px-8 py-3.5 font-black text-sm tracking-widest uppercase rounded-full text-black transition-transform hover:scale-105"
            style={{ backgroundColor: flavor.accent }}
          >
            Grab {flavor.name}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Flavors() {
  return (
    <section id="flavors" className="relative">
      {FLAVORS.map((f, i) => (
        <FlavorPanel key={f.name} flavor={f} index={i} />
      ))}
    </section>
  );
}
