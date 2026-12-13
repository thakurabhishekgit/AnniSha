"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { SectionHeading } from "./SectionHeading";

const ease = [0.2, 0.8, 0.2, 1] as const;

export function Story() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 28 });

  return (
    <section id="story" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow="once upon a time…" title="Our Love Story" />

        <ol ref={ref} className="relative">
          <div className="absolute bottom-0 left-6 top-0 w-px bg-white/10 md:left-1/2" />
          <motion.div
            style={{ scaleY }}
            className="absolute bottom-0 left-6 top-0 -ml-px w-[3px] origin-top rounded-full bg-linear-to-b from-gold via-rose to-rose-deep shadow-[0_0_14px_rgba(233,196,106,0.7)] md:left-1/2"
          />

          {site.timeline.map((it, i) => {
            const right = i % 2 === 1;
            return (
              <li key={i} className="relative mb-14 pl-16 md:mb-24 md:grid md:grid-cols-2 md:gap-20 md:pl-0">
                <motion.div
                  initial={{ scale: 0, rotate: -90 }}
                  whileInView={{ scale: 1, rotate: 0 }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ type: "spring", stiffness: 260, damping: 18 }}
                  className="absolute left-6 top-5 z-10 grid h-12 w-12 -translate-x-1/2 place-items-center rounded-full border-2 border-gold bg-night-2 text-xl shadow-[0_0_0_8px_rgba(233,196,106,0.08)] md:left-1/2"
                >
                  {it.icon}
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: right ? 80 : -80, filter: "blur(8px)" }}
                  whileInView={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  viewport={{ once: true, margin: "-120px" }}
                  transition={{ duration: 1, ease }}
                  whileHover={{ y: -6 }}
                  className={`glass group relative overflow-hidden rounded-3xl p-6 md:p-8 ${right ? "md:col-start-2" : "md:text-right"}`}
                >
                  <div className="absolute -inset-px rounded-3xl bg-linear-to-br from-gold/0 via-gold/0 to-rose/20 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                  <span className="relative font-script text-4xl leading-none text-gold-light">{t(it.year)}</span>
                  <h3 className="relative mt-2 font-serif text-2xl font-semibold text-cream">{t(it.title)}</h3>
                  <p className="relative mt-2 text-muted">{t(it.text)}</p>
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
