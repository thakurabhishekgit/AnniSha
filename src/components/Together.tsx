"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useInView } from "motion/react";
import { nextAnniversary, ordinal, together, weddingDate } from "@/lib/anniversary";
import { SectionHeading } from "./SectionHeading";

const ease = [0.2, 0.8, 0.2, 1] as const;
const UNITS = [
  ["years", "Years"],
  ["months", "Months"],
  ["days", "Days"],
  ["hours", "Hours"],
  ["minutes", "Minutes"],
  ["seconds", "Seconds"],
] as const;

function Digit({ d }: { d: string }) {
  return (
    <span className="relative inline-block h-[1.15em] w-[0.6em] overflow-hidden align-bottom">
      <AnimatePresence initial={false}>
        <motion.span
          key={d}
          className="absolute inset-0 grid place-items-center"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-100%", opacity: 0 }}
          transition={{ duration: 0.55, ease }}
        >
          {d}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  useEffect(() => {
    if (!inView || !to) return;
    const c = animate(0, to, {
      duration: 2.6,
      ease,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = Math.round(v).toLocaleString("en-IN");
      },
    });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>0</span>;
}

export function Together() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const p = now ? together(now) : null;
  const ms = now ? Math.max(0, now.getTime() - weddingDate().getTime()) : 0;
  const next = now ? nextAnniversary(now) : null;
  const stats = [
    [p?.totalMonths ?? 0, "Months together"],
    [Math.floor(ms / 6048e5), "Weeks of love"],
    [Math.floor(ms / 864e5), "Days side by side"],
    [Math.floor(ms / 36e5), "Hours of memories"],
  ] as const;

  return (
    <section id="together" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="and counting…" title="Together For" />

        <div className="mx-auto grid max-w-4xl grid-cols-3 gap-3 md:grid-cols-6 md:gap-4">
          {UNITS.map(([k, label], i) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, y: 40, rotateX: -60 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: i * 0.08, ease }}
              whileHover={{ y: -6, borderColor: "rgba(233,196,106,0.5)" }}
              className="glass rounded-3xl px-2 py-6 text-center"
            >
              <div className="font-serif text-4xl font-semibold text-gold-light md:text-5xl">
                {String(p?.[k] ?? 0)
                  .padStart(2, "0")
                  .split("")
                  .map((d, j, arr) => (
                    <Digit key={arr.length - j} d={d} />
                  ))}
              </div>
              <div className="mt-1 text-[0.65rem] uppercase tracking-[0.25em] text-muted">{label}</div>
            </motion.div>
          ))}
        </div>

        {next && (
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
            className="mt-8 text-center text-rose"
          >
            {next.days === 0
              ? `🎉 Today is your ${ordinal(next.number)} anniversary!`
              : `💫 ${next.days} day${next.days > 1 ? "s" : ""} to go until your ${ordinal(next.number)} anniversary`}
          </motion.p>
        )}

        <div className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([value, label], i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.1, ease }}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-linear-to-br from-rose/10 to-gold/5 p-6 text-center"
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-gold/20 blur-2xl transition-transform duration-700 group-hover:scale-150" />
              <div className="font-serif text-3xl font-semibold text-cream md:text-4xl">
                <CountUp to={value} />
              </div>
              <div className="mt-1 text-[0.65rem] uppercase tracking-[0.25em] text-muted">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
