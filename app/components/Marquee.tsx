"use client";

const ITEMS = [
  "GET LITTYYY",
  "12% ABV",
  "CRACK THE CROWN",
  "SPIKED LEMONADE",
  "REAL FRUIT",
  "21+ ONLY",
  "POOL DECK READY",
];

export default function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div className="relative py-8 border-y border-white/10 bg-[#e7ff4f] overflow-hidden">
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {row.map((item, i) => (
          <span
            key={i}
            className="font-display text-graffiti uppercase text-3xl sm:text-4xl text-black mx-6 flex items-center"
          >
            {item}
            <span className="mx-6 text-black/40">✳</span>
          </span>
        ))}
      </div>
    </div>
  );
}
