"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const FLAVORS = ["Strawberry", "Green Apple", "Tropical Blue", "Mix It Up"];
const PACKS = ["1 Bottle — $10", "2 Bottles — $20", "3-Bottle Squad Pack — $24", "Littyyyy Bundle — $80"];

export default function OrderForm() {
  const root = useRef<HTMLElement>(null);
  const [submitted, setSubmitted] = useState(false);

  useGSAP(
    () => {
      gsap.from(".order-inner > *", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 0.7,
        ease: "power3.out",
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    },
    { scope: root }
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const field =
    "w-full bg-white/[0.04] border border-white/15 rounded-2xl px-5 py-4 text-white placeholder-white/30 focus:border-[#e7ff4f] focus:outline-none transition-colors";

  return (
    <section ref={root} id="order" className="relative py-32 md:py-48 px-6 overflow-hidden">
      <div className="absolute inset-0 grain opacity-[0.04]" />
      <div className="relative z-10 max-w-2xl mx-auto order-inner">
        <h2
          className="font-display uppercase text-graffiti text-white text-center"
          style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)" }}
        >
          Lock In <span className="text-[#e7ff4f]">Your Order</span>
        </h2>
        <p className="text-center text-white/60 mt-5 mb-12 text-lg">
          Drop your info below and we&apos;ll get your JUIICE to you before the
          party starts.
        </p>

        {submitted ? (
          <div className="text-center rounded-3xl border border-[#e7ff4f]/40 bg-[#e7ff4f]/5 p-12">
            <p className="font-display uppercase text-graffiti text-3xl sm:text-4xl text-[#e7ff4f]">
              You&apos;re In.
            </p>
            <p className="mt-4 text-white/70 max-w-sm mx-auto">
              We&apos;ll text you shortly to lock in your order. Get ready to get
              lit.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input required type="text" placeholder="Full Name" className={field} />
            <input required type="tel" placeholder="Phone Number" className={field} />
            <select required defaultValue="" className={field}>
              <option value="" disabled>
                Pick Your Flavor
              </option>
              {FLAVORS.map((f) => (
                <option key={f} value={f} className="bg-[#0a0a0a]">
                  {f}
                </option>
              ))}
            </select>
            <select required defaultValue="" className={field}>
              <option value="" disabled>
                Pick Your Pack
              </option>
              {PACKS.map((p) => (
                <option key={p} value={p} className="bg-[#0a0a0a]">
                  {p}
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="mt-3 px-8 py-5 bg-[#e7ff4f] text-black font-black text-base tracking-widest uppercase rounded-2xl hover:bg-white transition-colors"
            >
              Get My Juiice
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
