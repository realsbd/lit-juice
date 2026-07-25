"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

// Video plays for 3s after confirming before entering the site
const VIDEO_HOLD_MS = 3000;

export default function AgeGate({ onEnter }: { onEnter: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [declined, setDeclined] = useState(false);
  const [confirming, setConfirming] = useState(false);

  // Card entrance — rises + fades in on mount (respects reduced motion)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(cardRef.current, {
          y: 60,
          autoAlpha: 0,
          scale: 0.96,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.15,
        });
      });
    },
    { scope: root, dependencies: [declined] }
  );

  const handleConfirm = async () => {
    setConfirming(true);

    // Start the video (unmuted if the browser allows it)
    const video = videoRef.current;
    if (video) {
      video.muted = false;
      try {
        await video.play();
      } catch {
        video.muted = true;
        await video.play();
      }
    }

    // Shrink the card away while the video plays, then enter the site
    if (cardRef.current) {
      gsap.to(cardRef.current, {
        scale: 0.4,
        autoAlpha: 0,
        y: 40,
        duration: 0.9,
        ease: "power3.inOut",
      });
    }

    setTimeout(onEnter, VIDEO_HOLD_MS);
  };

  return (
    <div ref={root} className="fixed inset-0 z-50 overflow-hidden">
      <video
        ref={videoRef}
        src="/Intro%20video.mp4"
        className="absolute inset-0 h-full w-full object-cover scale-105"
        loop
        playsInline
        muted
        preload="auto"
      />
      {/* Bottom-weighted scrim: keeps the character visible up top, darkens toward
          the card so text stays readable. */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/15" />
      <div className="absolute inset-0 flex flex-col items-center justify-end text-center px-6 pb-10 sm:pb-14">
        {declined ? (
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-black/50 backdrop-blur-md p-8 sm:p-10">
            <p className="text-2xl font-black text-white uppercase tracking-tight">
              Sorry, you gotta be 21+ to get lit with us.
            </p>
            <p className="mt-3 text-white/60 text-sm">
              Come back when it&apos;s your time.
            </p>
          </div>
        ) : (
          <div
            ref={cardRef}
            className="relative w-full max-w-lg overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-b from-white/[0.08] to-black/60 px-7 py-9 sm:px-12 sm:py-11 shadow-[0_24px_80px_-12px_rgba(0,0,0,0.85)] backdrop-blur-xl will-change-transform origin-bottom"
          >
            {/* Brand glow accent along the top edge */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#e7ff4f]/80 to-transparent" />
            <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-[#e7ff4f]/20 blur-3xl" />

            <span className="inline-block rounded-full border border-[#e7ff4f]/30 bg-[#e7ff4f]/10 px-4 py-1.5 text-[0.65rem] font-bold tracking-[0.3em] text-[#e7ff4f] uppercase">
              12% ABV · SPIKED LEMONADE
            </span>
            <h1
              className="font-display text-white uppercase mt-6 [text-shadow:0_2px_24px_rgba(0,0,0,0.6)]"
              style={{ fontSize: "clamp(2.5rem, 6vw, 4rem)", lineHeight: 0.9 }}
            >
              ARE YOU <span className="text-[#e7ff4f]">21+?</span>
            </h1>
            <p className="mt-4 text-white/75 text-sm sm:text-base max-w-sm mx-auto leading-relaxed">
              THE LIT JUIICE is a spiked lemonade — 12% ABV. You gotta be legal
              drinking age to come in.
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <button
                onClick={handleConfirm}
                disabled={confirming}
                className="group relative px-8 py-4 bg-[#e7ff4f] text-black font-black text-sm tracking-widest uppercase rounded-full shadow-[0_8px_30px_-6px_rgba(231,255,79,0.6)] transition-all duration-200 hover:bg-white hover:shadow-[0_10px_36px_-6px_rgba(231,255,79,0.75)] active:scale-95 disabled:opacity-60 disabled:active:scale-100"
              >
                {confirming ? "LET’S GO…" : "I’M 21+ — LET ME IN"}
              </button>
              <button
                onClick={() => setDeclined(true)}
                disabled={confirming}
                className="px-8 py-4 border border-white/25 text-white/90 font-bold text-sm tracking-widest uppercase rounded-full transition-all duration-200 hover:border-white/60 hover:bg-white/5 active:scale-95 disabled:opacity-40"
              >
                {"I’M NOT 21"}
              </button>
            </div>
            <p className="mt-7 text-white/35 text-xs max-w-xs mx-auto leading-relaxed">
              By entering, you confirm you&apos;re of legal drinking age in your
              location. Please drink responsibly.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
