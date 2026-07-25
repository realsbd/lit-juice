"use client";

export default function Footer() {
  const links = [
    { label: "Flavors", href: "#flavors" },
    { label: "Pricing", href: "#pricing" },
    { label: "Order", href: "#order" },
    { label: "Contact", href: "#order" },
  ];

  return (
    <footer className="relative border-t border-white/10 px-6 pt-24 pb-12 overflow-hidden">
      <div className="max-w-6xl mx-auto">
        <p
          className="font-display uppercase text-graffiti text-white leading-none"
          style={{ fontSize: "clamp(2.5rem, 9vw, 8rem)" }}
        >
          Get Lit With <span className="text-[#e7ff4f]">Da Juiice.</span>
        </p>

        <div className="mt-14 flex flex-col md:flex-row justify-between gap-8 border-t border-white/10 pt-10">
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            {links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="text-sm font-semibold uppercase tracking-wide text-white/60 hover:text-[#e7ff4f] transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>
          <p className="text-xs text-white/40 max-w-md leading-relaxed">
            12% ABV. Must be 21+ to purchase. Valid ID required upon
            delivery/pickup. Please drink responsibly.
          </p>
        </div>

        <p className="mt-10 text-xs text-white/25">
          © {new Date().getFullYear()} THE LIT JUIICE. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
