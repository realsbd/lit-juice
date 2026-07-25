"use client";
import { useRef, useEffect } from "react";
import { gsap } from "@/lib/gsap";
import Image from "next/image";

export default function LoadScreen({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.to(ref.current, {
      autoAlpha: 0,
      duration: 0.7,
      ease: "power2.inOut",
      delay: 1.4,
      onComplete: onDone,
    });
  }, [onDone]);

  return (
    <div
      ref={ref}
      className="fixed inset-0 z-[100] bg-[#0a0a0a] flex items-center justify-center"
    >
      <Image
        src="/logo-big.jpeg"
        alt="THE LIT JUIICE"
        width={260}
        height={260}
        className="object-contain"
        priority
      />
    </div>
  );
}
