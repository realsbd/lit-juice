"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const MOMENTS = [
  { title: "Frat Parties", copy: "The drink that starts the chant.", bg: "/Juice strawberry.png", accent: "#e7ff4f" },
  { title: "Pool Parties", copy: "Cold, spiked, and soaking up the sun.", bg: "/Juice Tropical.png", accent: "#2ed0ff" },
  { title: "Night Out", copy: "Pregame fuel for the club.", bg: "/Juice strawberry.png", accent: "#ff3b6b" },
  { title: "Day Parties", copy: "Lit before the sun even sets.", bg: "/Juice apple.png", accent: "#8cff3a" },
  { title: "Brunch Squad", copy: "Mimosas who?", bg: "/Juice Tropical.png", accent: "#e7ff4f" },
  { title: "Dorm Pregames", copy: "The pack that gets everybody right.", bg: "/Juice apple.png", accent: "#2ed0ff" },
];

export default function Occasions() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.from(".moment-slice", {
        y: 80,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: { trigger: ".moment-rail", start: "top 80%" },
      });

      gsap.from(".callout-word", {
        scale: 0.6,
        autoAlpha: 0,
        stagger: 0.06,
        ease: "back.out(1.7)",
        immediateRender: false,
        scrollTrigger: { trigger: ".callout", start: "top 75%" },
      });
    },
    { scope: root }
  );

  return (
    <section ref={root} className="relative py-16 md:py-24 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <h2
          className="font-display uppercase text-graffiti text-white mb-16"
          style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)" }}
        >
          Made For <span className="text-[#e7ff4f]">The Moment</span>
        </h2>

        <div className="moment-rail flex flex-col md:flex-row gap-3 h-auto md:h-[26rem]">
          {MOMENTS.map((m) => (
            <div
              key={m.title}
              className="moment-slice group relative flex-1 md:hover:flex-[3] transition-all duration-700 ease-out overflow-hidden rounded-3xl border border-white/10 cursor-pointer min-h-[9rem]"
            >
              <div
                className="absolute inset-0 bg-cover bg-center opacity-40 group-hover:opacity-70 transition-all duration-700 grayscale group-hover:grayscale-0 group-hover:scale-110"
                style={{ backgroundImage: `url('${m.bg}')` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
              <div className="relative z-10 h-full flex flex-col justify-end p-6">
                <div
                  className="w-10 h-1 mb-4 rounded-full"
                  style={{ backgroundColor: m.accent }}
                />
                <h3 className="font-display uppercase text-2xl md:text-3xl text-white leading-none">
                  {m.title}
                </h3>
                <p className="mt-2 text-sm text-white/60 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-500 max-w-[16rem]">
                  {m.copy}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="callout mt-28 md:mt-40 text-center">
          <p
            className="font-display text-graffiti uppercase leading-none"
            style={{ fontSize: "clamp(2.8rem, 12vw, 11rem)" }}
          >
            {"LET'S GET LITTTYYYYY".split(" ").map((w, i) => (
              <span
                key={i}
                className="callout-word inline-block mx-2"
                style={{ color: i % 2 === 0 ? "#e7ff4f" : "#ffffff" }}
              >
                {w}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
