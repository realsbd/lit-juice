"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { gsap, useGSAP } from "@/lib/gsap";
import { FLAVORS, nextTier, summarize, usd, type Cart, type FlavorId } from "@/lib/pricing";

type Status = "idle" | "submitting" | "success" | "error";
type FieldErrors = Partial<Record<"name" | "email" | "phone" | "cart", string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OrderForm() {
  const root = useRef<HTMLElement>(null);

  const [cart, setCart] = useState<Cart>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [formError, setFormError] = useState("");

  const summary = useMemo(() => summarize(cart), [cart]);
  const tier = useMemo(() => nextTier(summary.totalBottles), [summary.totalBottles]);

  useGSAP(
    () => {
      gsap.from(".order-col", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.12,
        duration: 0.7,
        ease: "power3.out",
        immediateRender: false,
        scrollTrigger: { trigger: root.current, start: "top 75%" },
      });
    },
    { scope: root }
  );

  const setQty = (id: FlavorId, delta: number) =>
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      const updated = { ...prev, [id]: next };
      if (next === 0) delete updated[id];
      return updated;
    });

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (name.trim().length < 2) e.name = "Tell us your name.";
    if (!EMAIL_RE.test(email.trim())) e.email = "Enter a valid email.";
    if (phone.replace(/\D/g, "").length < 7) e.phone = "Enter a valid phone number.";
    if (summary.totalBottles === 0) e.cart = "Add at least one bottle to your order.";
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setStatus("submitting");
    setFormError("");
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), phone: phone.trim(), cart }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        setFormError(data.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setFormError("Network error — check your connection and try again.");
      setStatus("error");
    }
  };

  const field =
    "w-full bg-white/[0.04] border rounded-2xl px-5 py-4 text-white placeholder-white/30 focus:outline-none transition-colors";
  const border = (has: boolean) =>
    has ? "border-[#ff3b6b] focus:border-[#ff3b6b]" : "border-white/15 focus:border-[#e7ff4f]";
  const label = "block text-xs font-bold uppercase tracking-widest text-white/50 mb-2";

  return (
    <section ref={root} id="order" className="relative py-28 md:py-40 px-6 overflow-hidden">
      <div className="absolute inset-0 grain opacity-[0.04]" />
      <div className="relative z-10 max-w-6xl mx-auto">
        <h2
          className="font-display uppercase text-graffiti text-white text-center"
          style={{ fontSize: "clamp(2.5rem, 7vw, 5rem)" }}
        >
          Build <span className="text-[#e7ff4f]">Your Order</span>
        </h2>
        <p className="text-center text-white/60 mt-5 mb-12 md:mb-16 text-lg max-w-xl mx-auto">
          Stack your flavors, dial in the count, and we&apos;ll get your JUIICE to you before the
          party starts.
        </p>

        {status === "success" ? (
          <div
            role="status"
            className="max-w-xl mx-auto text-center rounded-3xl border border-[#e7ff4f]/40 bg-[#e7ff4f]/5 p-12"
          >
            <p className="font-display uppercase text-graffiti text-3xl sm:text-4xl text-[#e7ff4f]">
              You&apos;re In.
            </p>
            <p className="mt-4 text-white/70 max-w-sm mx-auto">
              Order locked — {summary.delivered} bottles for {usd(summary.total)}
              {summary.free > 0 && `, ${summary.free} of them free`}. Check your inbox for a
              confirmation; we&apos;ll reach out shortly to finish up. Get ready to get lit.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid lg:grid-cols-[1fr_22rem] gap-6 lg:gap-8 items-start">
            {/* ---------- LEFT: configure ---------- */}
            <div className="order-col flex flex-col gap-8">
              {/* Flavors */}
              <fieldset>
                <legend className="font-display uppercase text-xl text-white mb-1">
                  1 · Pick Your Flavors
                </legend>
                <p className="text-sm text-white/45 mb-5">
                  $10 a bottle — 3 or more drops it to $8. Hit 10 and 2 more ride free.
                </p>
                {errors.cart && (
                  <p role="alert" className="mb-4 text-sm text-[#ff3b6b]">
                    {errors.cart}
                  </p>
                )}
                <div className="grid sm:grid-cols-3 gap-4">
                  {FLAVORS.map((f) => {
                    const qty = cart[f.id] ?? 0;
                    const active = qty > 0;
                    return (
                      <div
                        key={f.id}
                        className="relative rounded-3xl border p-5 flex flex-col items-center transition-colors"
                        style={{
                          borderColor: active ? f.accent : "rgba(255,255,255,0.12)",
                          background: active ? `${f.accent}12` : "rgba(255,255,255,0.02)",
                        }}
                      >
                        <div className="relative h-28 w-full">
                          <Image
                            src={f.img}
                            alt={`${f.name} bottle`}
                            fill
                            sizes="120px"
                            className="object-contain drop-shadow-xl"
                          />
                        </div>
                        <h3 className="mt-3 font-display uppercase text-base text-white text-center leading-tight">
                          {f.name}
                        </h3>
                        <div className="mt-4 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setQty(f.id, -1)}
                            disabled={qty === 0}
                            aria-label={`Remove one ${f.name}`}
                            className="h-11 w-11 rounded-full border border-white/20 text-white text-2xl leading-none grid place-items-center hover:border-white/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                          >
                            −
                          </button>
                          <span
                            aria-live="polite"
                            className="w-7 text-center text-xl font-bold text-white tabular-nums"
                          >
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(f.id, 1)}
                            aria-label={`Add one ${f.name}`}
                            className="h-11 w-11 rounded-full text-black text-2xl leading-none grid place-items-center hover:brightness-110 transition-all"
                            style={{ backgroundColor: f.accent }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              {/* Contact info */}
              <fieldset className="flex flex-col gap-5">
                <legend className="font-display uppercase text-xl text-white mb-1">
                  2 · Your Info
                </legend>
                <div>
                  <label htmlFor="ord-name" className={label}>
                    Full Name <span className="text-[#e7ff4f]">*</span>
                  </label>
                  <input
                    id="ord-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onBlur={() => setErrors((p) => ({ ...p, name: validate().name }))}
                    placeholder="Jane Partier"
                    aria-invalid={!!errors.name}
                    className={`${field} ${border(!!errors.name)}`}
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1.5 text-sm text-[#ff3b6b]">
                      {errors.name}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="ord-email" className={label}>
                    Email <span className="text-[#e7ff4f]">*</span>
                  </label>
                  <input
                    id="ord-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setErrors((p) => ({ ...p, email: validate().email }))}
                    placeholder="you@email.com"
                    aria-invalid={!!errors.email}
                    className={`${field} ${border(!!errors.email)}`}
                  />
                  <p className="mt-1.5 text-xs text-white/35">
                    We&apos;ll send your order confirmation here.
                  </p>
                  {errors.email && (
                    <p role="alert" className="mt-1 text-sm text-[#ff3b6b]">
                      {errors.email}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="ord-phone" className={label}>
                    Phone <span className="text-[#e7ff4f]">*</span>
                  </label>
                  <input
                    id="ord-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={() => setErrors((p) => ({ ...p, phone: validate().phone }))}
                    placeholder="(555) 012-3456"
                    aria-invalid={!!errors.phone}
                    className={`${field} ${border(!!errors.phone)}`}
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 text-sm text-[#ff3b6b]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </fieldset>
            </div>

            {/* ---------- RIGHT: summary ---------- */}
            <aside className="order-col lg:sticky lg:top-8 rounded-3xl border border-white/12 bg-white/[0.03] p-6">
              <h3 className="font-display uppercase text-xl text-white mb-5">Order Summary</h3>

              {summary.lines.length === 0 ? (
                <p className="text-white/40 text-sm py-6">
                  No bottles yet. Add some flavors to see your total.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {summary.lines.map((l) => (
                    <li key={l.id} className="flex justify-between text-white/80 text-sm">
                      <span>
                        {l.name} <span className="text-white/40">× {l.qty}</span>
                      </span>
                      <span className="tabular-nums">{usd(l.lineTotal)}</span>
                    </li>
                  ))}
                  {summary.free > 0 && (
                    <li className="flex justify-between text-[#e7ff4f] text-sm font-semibold">
                      <span>
                        Bonus bottles <span className="text-[#e7ff4f]/60">× {summary.free}</span>
                      </span>
                      <span className="tabular-nums">FREE</span>
                    </li>
                  )}
                </ul>
              )}

              <div className="my-5 h-px bg-white/12" />

              <div className="flex flex-col gap-2 text-sm">
                <div className="flex justify-between text-white/50">
                  <span>Bottles</span>
                  <span className="tabular-nums">
                    {summary.free > 0 ? `${summary.delivered} (${summary.totalBottles} paid)` : summary.totalBottles}
                  </span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>Price / bottle</span>
                  <span className="tabular-nums">{usd(summary.unit)}</span>
                </div>
                {summary.savings > 0 && (
                  <div className="flex justify-between text-[#8cff3a]">
                    <span>Volume discount</span>
                    <span className="tabular-nums">−{usd(summary.savings)}</span>
                  </div>
                )}
              </div>

              {tier && (
                <p className="mt-3 text-xs text-[#e7ff4f]/80">
                  Add {tier.need} more to unlock {tier.reward}.
                </p>
              )}

              <div className="mt-5 flex items-end justify-between">
                <span className="font-display uppercase text-white text-lg">Total</span>
                <span className="font-display text-3xl text-[#e7ff4f] tabular-nums">
                  {usd(summary.total)}
                </span>
              </div>

              <button
                type="submit"
                disabled={status === "submitting" || summary.totalBottles === 0}
                className="mt-6 w-full px-8 py-5 bg-[#e7ff4f] text-black font-black text-base tracking-widest uppercase rounded-2xl hover:bg-white transition-colors disabled:opacity-40 disabled:cursor-not-allowed grid place-items-center"
              >
                {status === "submitting" ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 rounded-full border-2 border-black/30 border-t-black animate-spin" />
                    Placing Order…
                  </span>
                ) : (
                  "Checkout"
                )}
              </button>

              {formError && (
                <p role="alert" className="mt-3 text-sm text-[#ff3b6b] text-center">
                  {formError}
                </p>
              )}

              <p className="mt-4 text-[11px] leading-relaxed text-white/30 text-center">
                No payment now — we confirm your order by email &amp; text first. 21+ only.
              </p>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
