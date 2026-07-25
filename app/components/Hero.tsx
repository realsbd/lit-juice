"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export default function Hero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Entrance: slow, and each element plays one after the other (no overlap).
      // A small gap (+=0.15) sits between steps so they're clearly sequential.
      const intro = () => {
        const tl = gsap.timeline({
          defaults: { ease: "power4.out" },
        });
        tl.from(".hero-eyebrow", { x: 60, autoAlpha: 0, duration: 1.1 })
          .from(".hero-line", { x: 80, autoAlpha: 0, stagger: 0.45, duration: 1.2 }, "+=0.15")
          .from(".hero-sub", { x: 60, autoAlpha: 0, duration: 1.1 }, "+=0.15")
          .from(".hero-cta", { x: 60, autoAlpha: 0, stagger: 0.35, duration: 0.9 }, "+=0.15")
          // Bottle last: from bottom, straight up, NO bounce
          .from(
            ".bottle-wrap",
            { yPercent: 120, autoAlpha: 0, duration: 1.6, ease: "power3.out" },
            "+=0.15"
          );
      };

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const st = (el: string, yEnd: number, scrub: number) =>
          gsap.to(el, {
            yPercent: yEnd,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub },
          });

        // Background slides in from the right, slowly — plays as the Hero
        // reveals (right after the age-gate video). Skipped in reduced motion.
        gsap.from([".layer-bg", ".layer-mid"], {
          xPercent: 55,
          autoAlpha: 0,
          duration: 2.6,
          ease: "power2.out",
        });

        // Parallax on background layers only — bottle stays anchored (no bounce/float)
        st(".layer-bg", 22, 1);      // deepest → slowest
        st(".layer-mid", 40, 1.3);   // mid splash → faster

        intro();
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        intro();
      });
    },
    { scope: root }
  );

  return (
    <section
      ref={root}
      id="top"
      className="relative min-h-screen flex flex-col justify-center overflow-hidden py-24"
    >
      {/* Layer 0 — deep background: fruit splash, slowest */}
      <div
        className="layer-bg absolute inset-0 h-[130%] -top-[15%] bg-cover bg-center"
        style={{ backgroundImage: "url('/strawberry-bg-only.png')" }}
      />

      {/* Layer 1 — mid: second instance, tighter crop, faster */}
      <div
        className="layer-mid absolute inset-0 h-[130%] -top-[15%] bg-cover bg-center opacity-55 mix-blend-luminosity"
        style={{
          backgroundImage: "url('/strawberry-bg-only.png')",
          backgroundSize: "160%",
          backgroundPosition: "center 40%",
          filter: "contrast(1.15) saturate(1.3)",
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_50%,transparent_30%,#0a0a0a_100%)]" />
      <div className="absolute inset-0 bg-[#0a0a0a]/35" />

      {/* Text content — slides in from right, sits BEHIND bottle */}
      <div className="hero-content relative z-20 w-full max-w-6xl mx-auto px-6 text-center">
        <p className="hero-eyebrow text-xs sm:text-sm font-bold tracking-[0.35em] text-[#e7ff4f] uppercase mb-6">
          12% ABV · SPIKED LEMONADE · 21+ ONLY
        </p>
        <h1
          className="font-display text-graffiti uppercase text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.55)]"
          style={{ fontSize: "clamp(3rem, 8.5vw, 7rem)" }}
        >
          <span className="block overflow-hidden">
            <span className="hero-line inline-block">Get Lit With</span>
          </span>
          <span className="block overflow-hidden">
            <span className="hero-line inline-block text-[#e7ff4f]">Da Juiice</span>
          </span>
        </h1>
        <p className="hero-sub mx-auto mt-7 max-w-xl text-lg sm:text-xl text-white/80 leading-relaxed [text-shadow:0_2px_20px_rgba(0,0,0,0.7)]">
          The spiked lemonade that turns any day into a party.
          Real fruit flavor, real buzz, real lit.
        </p>

        {/* CTAs widen apart on desktop to make room for the bottle base */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 sm:gap-0 sm:justify-between items-center max-w-md sm:max-w-3xl mx-auto">
          <a
            href="#order"
            className="hero-cta w-full sm:w-auto px-9 py-4 bg-[#e7ff4f] text-black font-black text-sm tracking-widest uppercase rounded-full hover:bg-white transition-colors"
          >
            Order Now
          </a>
          <a
            href="#flavors"
            className="hero-cta w-full sm:w-auto px-9 py-4 border border-white/40 bg-black/20 backdrop-blur-sm text-white font-bold text-sm tracking-widest uppercase rounded-full hover:border-white/70 transition-colors"
          >
            See The Flavors ↓
          </a>
        </div>
      </div>

      {/* Bottle — rises from bottom, sits ABOVE text (z-30), anchored bottom-center.
          Centered via flexbox (not transform) so the GSAP yPercent entrance can't
          knock it off-center. Stays put after entrance — no float, no parallax. */}
      <div className="bottle-wrap absolute inset-x-0 bottom-0 z-30 flex justify-center pointer-events-none">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/Strawberry.png"
          alt="Strawberry Lit Juiice bottle"
          className="layer-bottle w-auto h-[70vh] sm:h-[85vh] lg:h-[95vh] max-h-[60rem] object-contain object-bottom drop-shadow-[0_40px_80px_rgba(255,59,107,0.45)] select-none"
        />
      </div>
    </section>
  );
}
