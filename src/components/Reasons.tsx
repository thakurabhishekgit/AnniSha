"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { burst } from "@/lib/celebrate";
import { SectionHeading } from "./SectionHeading";

const reasons = site.reasons.map(t);

function ReasonCard({ i, text, flipped, onFlip }: { i: number; text: string; flipped: boolean; onFlip: () => void }) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), { stiffness: 200, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-12, 12]), { stiffness: 200, damping: 20 });

  return (
    <motion.button
      type="button"
      onClick={onFlip}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      initial={{ opacity: 0, y: 40, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.7, delay: (i % 6) * 0.06, ease: [0.2, 0.8, 0.2, 1] }}
      style={{ rotateX, rotateY, transformPerspective: 800 }}
      className={`flip aspect-square w-full ${flipped ? "flipped" : ""}`}
    >
      <div className="flip-inner">
        <div className="flip-face grid place-items-center content-center rounded-3xl border border-white/10 bg-linear-to-br from-rose/15 to-gold/10 p-4 transition-colors hover:border-gold/60">
          <span className="font-serif text-5xl font-semibold leading-none text-gold-light">{i + 1}</span>
          <span className="mt-3 text-lg text-rose">♥</span>
          <span className="mt-1 text-[0.6rem] uppercase tracking-[0.3em] text-muted">tap to reveal</span>
        </div>
        <div className="flip-face flip-back grid place-items-center rounded-3xl bg-linear-to-br from-[#f8d9e2] to-[#f4e5c6] p-4 text-center font-serif text-sm italic leading-snug text-ink md:text-base">
          {text}
        </div>
      </div>
    </motion.button>
  );
}

export function Reasons() {
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set());
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const celebrated = useRef(false);

  const flip = (i: number) => {
    setFlipped((f) => {
      const n = new Set(f);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });
    setSeen((s) => (s.has(i) ? s : new Set(s).add(i)));
  };

  useEffect(() => {
    if (seen.size === reasons.length && !celebrated.current) {
      celebrated.current = true;
      burst();
    }
  }, [seen]);

  const allOpen = flipped.size === reasons.length;
  const toggleAll = () => {
    const all = new Set<number>(reasons.map((_, i) => i));
    setFlipped(allOpen ? new Set<number>() : all);
    setSeen(all);
  };

  return (
    <section id="reasons" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="tap each card" title={t("{reasonsCount} Reasons We Love You")} />

        <div className="mx-auto mb-10 flex max-w-md flex-col items-center gap-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full rounded-full bg-linear-to-r from-rose to-gold"
              animate={{ width: `${(seen.size / reasons.length) * 100}%` }}
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            />
          </div>
          <div className="flex w-full items-center justify-between text-sm text-muted">
            <span>
              {seen.size} / {reasons.length} discovered {seen.size === reasons.length && "💖"}
            </span>
            <button type="button" onClick={toggleAll} className="text-gold-light underline-offset-4 hover:underline">
              {allOpen ? "Hide all" : "Reveal all"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-5 lg:grid-cols-5">
          {reasons.map((r, i) => (
            <ReasonCard key={i} i={i} text={r} flipped={flipped.has(i)} onFlip={() => flip(i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
