"use client";

export default function Nav() {
  const links = [
    { label: "Flavors", href: "#flavors" },
    { label: "Pricing", href: "#pricing" },
    { label: "Order", href: "#order" },
  ];

  return (
    <nav className="fixed top-5 left-1/2 -translate-x-1/2 z-40 w-[92%] max-w-5xl">
      <div className="flex items-center justify-between rounded-full border border-white/10 bg-black/40 backdrop-blur-xl px-5 py-3 shadow-2xl">
        <a href="#top" className="font-display text-xl uppercase tracking-tight text-[#e7ff4f]">
          THE LIT JUIICE
        </a>
        <div className="hidden sm:flex items-center gap-7">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-semibold text-white/70 hover:text-white transition-colors uppercase tracking-wide"
            >
              {l.label}
            </a>
          ))}
        </div>
        <a
          href="#order"
          className="px-5 py-2 bg-[#e7ff4f] text-black font-black text-xs tracking-widest uppercase rounded-full hover:bg-white transition-colors"
        >
          Order Now
        </a>
      </div>
    </nav>
  );
}
