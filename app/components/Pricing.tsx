"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

export default function Pricing() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".price-cell", {
        y: 60,
        autoAlpha: 0,
        stagger: 0.1,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: ".price-grid", start: "top 80%" },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} id="pricing" className="relative py-32 md:py-48 px-6 overflow-hidden">
      <div className="absolute inset-0 mesh-lemon opacity-40" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <h2
          className="font-display uppercase text-graffiti text-white mb-16 text-center"
          style={{ fontSize: "clamp(2.5rem, 7vw, 5.5rem)" }}
        >
          Get Your <span className="text-[#e7ff4f]">Pack</span>
        </h2>

        <div className="price-grid grid grid-cols-2 md:grid-cols-4 grid-flow-dense auto-rows-[11rem] gap-4">
          {/* Bundle — hero cell 2x2 */}
          <div className="price-cell col-span-2 row-span-2 relative overflow-hidden rounded-3xl bg-[#e7ff4f] text-black p-8 flex flex-col justify-between">
            <div className="grain absolute inset-0 opacity-[0.06]" />
            <div className="relative z-10">
              <span className="inline-block px-3 py-1 bg-black text-[#e7ff4f] text-xs font-black tracking-widest uppercase rounded-full">
                Best Deal
              </span>
              <h3 className="font-display uppercase text-graffiti text-4xl sm:text-5xl mt-5 leading-none">
                The Littyyyy Bundle
              </h3>
              <p className="mt-3 text-black/70 font-semibold text-sm max-w-xs">
                Buy 10, get 2 FREE. Best value for the squad — 12 bottles, only
                pay for 10.
              </p>
            </div>
            <div className="relative z-10 flex items-end justify-between">
              <div>
                <span className="block text-xs font-black uppercase tracking-widest text-black/50 line-through">
                  $100
                </span>
                <span className="font-display text-6xl sm:text-7xl">$80</span>
              </div>
              <a
                href="#order"
                className="px-6 py-3 bg-black text-white font-black text-xs tracking-widest uppercase rounded-full hover:bg-black/80 transition-colors"
              >
                Grab It
              </a>
            </div>
          </div>

          {/* 1 Bottle — wide */}
          <div className="price-cell col-span-2 relative rounded-3xl border border-white/10 bg-white/[0.03] p-7 flex items-center justify-between hover:border-[#e7ff4f]/40 transition-colors">
            <div>
              <h3 className="font-display uppercase text-2xl text-white">1 Bottle</h3>
              <p className="text-white/50 text-sm mt-1">Solo sip.</p>
            </div>
            <span className="font-display text-4xl text-[#e7ff4f]">$10</span>
          </div>

          {/* 2 Bottles */}
          <div className="price-cell col-span-1 relative rounded-3xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between hover:border-[#e7ff4f]/40 transition-colors">
            <h3 className="font-display uppercase text-xl text-white">2 Bottles</h3>
            <span className="font-display text-3xl text-[#e7ff4f]">$20</span>
          </div>

          {/* Squad Pack */}
          <div className="price-cell col-span-1 relative rounded-3xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between hover:border-[#e7ff4f]/40 transition-colors">
            <h3 className="font-display uppercase text-xl text-white leading-tight">
              Squad<br />Pack
            </h3>
            <div>
              <span className="block text-[10px] text-white/40 uppercase tracking-widest">3 Bottles</span>
              <span className="font-display text-3xl text-[#e7ff4f]">$24</span>
              <span className="block text-[10px] text-[#8cff3a] uppercase tracking-widest mt-0.5">
                Save $6
              </span>
            </div>
          </div>

          {/* Brand fill cell — completes the 4x2 grid */}
          <div className="price-cell col-span-2 relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#ff3b6b]/20 via-transparent to-[#2ed0ff]/20 p-7 flex items-center">
            <p className="font-display uppercase text-graffiti text-2xl sm:text-3xl text-white leading-tight">
              Crack the crown.<br />
              <span className="text-[#e7ff4f]">Get littyyy.</span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
