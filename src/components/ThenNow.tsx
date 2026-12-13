"use client";

import { useEffect, useRef } from "react";
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useTransform } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { SectionHeading } from "./SectionHeading";
import { SmartImage } from "./SmartImage";

export function ThenNow() {
  const p = useMotionValue(50);
  const inv = useTransform(p, (v) => 100 - v);
  const clip = useMotionTemplate`inset(0 ${inv}% 0 0)`;
  const left = useMotionTemplate`${p}%`;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  useEffect(() => {
    if (!inView) return;
    const c = animate(p, [50, 18, 82, 50], { duration: 3, ease: "easeInOut", delay: 0.4 });
    return () => c.stop();
  }, [inView, p]);

  const tn = site.thenAndNow;

  return (
    <section id="then-now" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="same love, different years" title="Then & Now" sub="Drag the slider to travel through time." />
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
          whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative mx-auto aspect-[4/3] max-w-3xl select-none overflow-hidden rounded-[28px] border-[6px] border-cream bg-[#efe3dc] shadow-[0_40px_80px_-25px_rgba(0,0,0,0.8)]"
        >
          <SmartImage link={tn.now} alt="Now" fallbackLabel="Recent photo" index={2} shape={[1200, 900]} width={1600} className="absolute inset-0 h-full w-full object-cover" />
          <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
            <SmartImage link={tn.then} alt="Then" fallbackLabel="Wedding photo" index={0} shape={[1200, 900]} width={1600} className="h-full w-full object-cover sepia-[0.3]" />
          </motion.div>

          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-night/60 px-4 py-1 font-serif text-sm text-gold-light backdrop-blur">{t(tn.thenLabel)}</span>
          <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-night/60 px-4 py-1 font-serif text-sm text-gold-light backdrop-blur">{t(tn.nowLabel)}</span>

          <motion.div className="pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-cream shadow-[0_0_20px_rgba(255,248,240,0.8)]" style={{ left }}>
            <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-cream text-lg text-rose-deep shadow-xl">
              ⟷
            </span>
          </motion.div>

          <input
            type="range"
            min={0}
            max={100}
            defaultValue={50}
            aria-label="Compare then and now"
            onChange={(e) => p.set(Number(e.target.value))}
            className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
          />
        </motion.div>
      </div>
    </section>
  );
}
