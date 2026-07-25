# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Critical: Next.js version

This project runs **Next.js 16.2.11** with **React 19.2.4**. This is newer than most training data — APIs and conventions may differ from what you expect. Before writing framework code, read the relevant guide bundled in the repo at `node_modules/next/dist/docs/01-app/01-getting-started/`. Key files there cover layouts/pages, server vs. client components, data fetching/mutating, caching, route handlers, and the `16-proxy.md` guide (the renamed middleware concept).

## Commands

- `npm run dev` — start the dev server (http://localhost:3000)
- `npm run build` — production build
- `npm run start` — serve the production build
- `npm run lint` — run ESLint

There is no test runner configured in this project.

## Architecture

- **App Router** (`app/` directory), TypeScript, React Server Components by default. Add `"use client"` only when a component needs browser APIs or interactivity.
- **Styling**: Tailwind CSS v4, configured via `@import "tailwindcss"` in `app/globals.css` and the `@tailwindcss/postcss` plugin (`postcss.config.mjs`). There is no `tailwind.config.js` — theme tokens are declared inline in `globals.css` under `@theme inline`. Dark mode is driven by `prefers-color-scheme`.
- **Fonts**: Geist Sans/Mono loaded via `next/font/google` in `app/layout.tsx`, exposed as CSS variables (`--font-geist-sans`, `--font-geist-mono`).
- **Path alias**: `@/*` maps to the project root (see `tsconfig.json`).
- **Static assets**: served from `public/` (product images and intro video for the "lit-juice" brand).

## Notes

The `app/page.tsx` and `app/layout.tsx` metadata are still the create-next-app defaults — expect to replace them when building out the actual juice-brand site.

# THE LIT JUIICE — Advanced GSAP Scroll Implementation Guide

Built around the assets you've got:
`logo-big`, `Intro video`, `Strawberry` / `strawberry-bg-only`, `Green apple` / `green-apple-bg-only`, `Tropical Blue` / `tropical-bg-only`, `Juice apple`, `Juice strawberry`, `Juice Tropical`.

Stack: Next.js (App Router), GSAP + ScrollTrigger, Framer Motion for micro-interactions, no Three.js needed for this approach.

---

## 1. Setup

```bash
npm install gsap
```

```tsx
// lib/gsap.ts
"use client";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
```

Register once, import `gsap`/`ScrollTrigger` from this file everywhere else — avoids double-registration issues with Next's client/server split.

---

## 2. Age Gate + Video Sequencing

The trickiest non-scroll piece: video must NOT autoplay until the user clicks "I'm 21+."

```tsx
"use client";
import { useRef, useState } from "react";

export default function AgeGate({ onEnter }: { onEnter: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [confirmed, setConfirmed] = useState(false);

  const handleConfirm = async () => {
    setConfirmed(true);
    const video = videoRef.current;
    if (video) {
      video.muted = false; // or keep muted if you want silent loop
      try {
        await video.play();
      } catch (e) {
        // autoplay-with-sound can be blocked; fall back to muted play
        video.muted = true;
        await video.play();
      }
    }
    // wait for a beat / video intro to play, then reveal page
    setTimeout(onEnter, 1800); // tune to match video intro length
  };

  return (
    <div className="fixed inset-0 z-50">
      <video
        ref={videoRef}
        src="/videos/intro.mp4"
        className="absolute inset-0 h-full w-full object-cover"
        loop
        playsInline
        muted // starts muted/paused; only .play() is called on confirm
      />
      <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center px-6">
        {!confirmed ? (
          <>
            <h1 className="text-5xl font-black text-white">ARE YOU 21+?</h1>
            <p className="text-white/80 mt-4 max-w-md">
              THE LIT JUIICE is a spiked lemonade — 12% ABV. You gotta be legal
              drinking age to come in.
            </p>
            <div className="mt-8 flex gap-4">
              <button onClick={handleConfirm} className="btn-primary">
                I'M 21+ — LET ME IN
              </button>
              <button className="btn-secondary">I'M NOT 21</button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
```

Parent component holds `entered` state; renders `<AgeGate onEnter={() => setEntered(true)} />` OR the full landing page. Fade the gate out with a GSAP timeline (`gsap.to(gateRef.current, { autoAlpha: 0, duration: 0.8 })`) right before unmount for a clean handoff instead of a hard cut.

---

## 3. Parallax Layering Per Flavor Section (bg-only + cutout)

You've got two-layer assets per flavor (e.g. `strawberry-bg-only` + `Strawberry` cutout). Stack them and move at different scroll speeds — this is what sells the "alive" feel without a 3D engine.

```tsx
"use client";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function FlavorSection({
  bg, bottle, name,
}: { bg: string; bottle: string; name: string }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const bottleRef = useRef<HTMLImageElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // background drifts slowest (deep layer)
      gsap.to(bgRef.current, {
        yPercent: -15,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });

      // bottle moves faster, slight rotation for "alive" feel
      gsap.fromTo(
        bottleRef.current,
        { yPercent: 10, rotate: -3 },
        {
          yPercent: -25,
          rotate: 3,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          },
        }
      );

      // text reveals once section is ~60% in view
      gsap.from(textRef.current, {
        y: 60,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 60%",
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="relative h-[120vh] overflow-hidden">
      <img ref={bgRef} src={bg} className="absolute inset-0 h-full w-full object-cover" alt="" />
      <img
        ref={bottleRef}
        src={bottle}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[70%] drop-shadow-2xl"
        alt={`${name} bottle`}
      />
      <div ref={textRef} className="absolute bottom-16 left-8 md:left-16 text-white">
        <h2 className="text-4xl md:text-6xl font-black">{name.toUpperCase()}</h2>
      </div>
    </section>
  );
}
```

Key trick for "alive": give the bottle a subtle idle animation independent of scroll (gentle float/rotate loop via `gsap.to(bottleRef.current, { y: "+=10", rotate: 1, duration: 2.5, yoyo: true, repeat: -1, ease: "sine.inOut" })`), then layer the scroll-driven parallax on top. Real product photography rarely reads as "alive" from parallax alone — the idle float sells it.

---

## 4. Pinned Section-to-Section Transition (Strawberry → Green Apple → Tropical Blue)

To crossfade backgrounds as the user scrolls through flavors rather than hard-cutting between sections:

```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    const sections = gsap.utils.toArray<HTMLElement>(".flavor-section");

    sections.forEach((section, i) => {
      if (i === sections.length - 1) return;
      const next = sections[i + 1];

      ScrollTrigger.create({
        trigger: next,
        start: "top bottom",
        end: "top top",
        scrub: true,
        onUpdate: (self) => {
          gsap.set(section, { autoAlpha: 1 - self.progress });
        },
      });
    });
  });
  return () => ctx.revert();
}, []);
```

Combine with `position: sticky` on each `.flavor-section` background layer so the outgoing flavor's background fades out while the incoming one is already visible underneath.

---

## 5. Big Quote Moments ("LET'S GET LITTTYYYYY")

Use a pinned, scrub-driven text scale/reveal for high-impact one-liners between sections:

```tsx
useEffect(() => {
  const ctx = gsap.context(() => {
    gsap.fromTo(
      quoteRef.current,
      { scale: 0.6, autoAlpha: 0 },
      {
        scale: 1,
        autoAlpha: 1,
        ease: "power2.out",
        scrollTrigger: {
          trigger: quoteRef.current,
          start: "top 80%",
          end: "top 30%",
          scrub: true,
        },
      }
    );
  });
  return () => ctx.revert();
}, []);
```

Split the text into characters with a simple wrapper (or GSAP's `SplitText` if you have Club GreenSock access) for a letter-by-letter stagger reveal on the biggest quotes — reserve this for 1-2 moments max so it stays impactful.

---

## 6. Pricing Cards — Staggered Reveal

Give the "Littyyyy Bundle" (best deal) card a slightly delayed extra pop — a small scale bounce after the stagger completes — so it reads as the featured option.

---

## 7. Order Form Entrance + Validation Feedback

- Entrance: same `gsap.from` fade/slide pattern as pricing cards, triggered at `"top 80%"`.
- On successful submit: brief celebratory burst — `gsap.to(".confirm-badge", { scale: 1.15, duration: 0.2, yoyo: true, repeat: 1 })` paired with the confirmation copy swapping in.
- Keep field validation feedback (errors, phone format) handled by React state/Framer Motion micro-shakes (`x: [0, -8, 8, -8, 0]`) rather than GSAP — keeps form logic and animation concerns separate.

---

## 8. Performance Notes

- Use `gsap.context()` scoped to each component + `ctx.revert()` in cleanup — critical in Next.js App Router where components mount/unmount on navigation, otherwise ScrollTriggers leak and stack up.
- Preload the intro video (`<link rel="preload" as="video">`) and the first flavor's bg/bottle images so the age-gate-to-hero handoff has zero pop-in.
- `scrub: true` ties animation directly to scroll position (no easing lag) — use a numeric value like `scrub: 1` for a slight smoothing catch-up instead, it reads less mechanical.
- Cap simultaneous parallax layers per section to 2-3 (bg, bottle, text) — more than that and mobile scroll perf drops noticeably on mid-range phones, which matters a lot for this audience (college/party crowd browsing on phones at events).
- Wrap all ScrollTrigger-heavy sections in `next/dynamic` with `ssr: false` if you hit hydration mismatches from window-dependent GSAP code.