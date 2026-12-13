"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { SectionHeading } from "./SectionHeading";

const paras = site.letter.body.map(t);

export function Letter() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [pi, setPi] = useState(0);
  const [ci, setCi] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView || done) return;
    if (pi >= paras.length) {
      setDone(true);
      return;
    }
    const full = paras[pi];
    const id = setTimeout(
      () => {
        if (ci < full.length) setCi((c) => c + 1);
        else {
          setPi((p) => p + 1);
          setCi(0);
        }
      },
      ci < full.length ? 22 : 450
    );
    return () => clearTimeout(id);
  }, [inView, pi, ci, done]);

  return (
    <section id="letter" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto max-w-4xl">
        <SectionHeading eyebrow="from our hearts" title="A Letter For You" />

        <motion.article
          ref={ref}
          onClick={() => setDone(true)}
          initial={{ opacity: 0, y: 80, rotate: -5 }}
          whileInView={{ opacity: 1, y: 0, rotate: -1 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}
          className="relative mx-auto max-w-3xl cursor-pointer rounded-md bg-cream bg-[repeating-linear-gradient(transparent_0_31px,rgba(196,98,127,0.12)_31px_32px)] px-7 pb-12 pt-16 text-ink shadow-[0_40px_80px_-25px_rgba(0,0,0,0.85)] md:px-16"
        >
          <div className="absolute -top-7 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_35%,#e2708f,#8f2746)] text-xl text-cream shadow-lg">
            ♥
          </div>

          <h3 className="mb-5 font-script text-4xl text-rose-deep md:text-5xl">{t(site.letter.greeting)}</h3>

          {paras.map((full, i) => {
            const shown = done || i < pi ? full : i === pi ? full.slice(0, ci) : "";
            const typing = !done && inView && i === pi;
            return (
              <p key={i} className="relative mb-4 font-serif text-base leading-8 md:text-lg">
                <span className="invisible">{full}</span>
                <span className="absolute inset-0">
                  {shown}
                  {typing && <span className="caret" />}
                </span>
              </p>
            );
          })}

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={done ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 1.2 }}
            className="mt-6 whitespace-pre-line text-right font-script text-4xl leading-tight text-rose-deep"
          >
            {t(site.letter.signoff)}
          </motion.p>

          {!done && <p className="mt-4 text-center text-xs text-[#a18a96]">tap the letter to skip the typing</p>}
        </motion.article>
      </div>
    </section>
  );
}
