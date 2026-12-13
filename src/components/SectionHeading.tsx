"use client";

import { motion } from "motion/react";

const ease = [0.2, 0.8, 0.2, 1] as const;

export function SectionHeading({ eyebrow, title, sub, compact }: { eyebrow: string; title: string; sub?: string; compact?: boolean }) {
  const words = title.split(" ");
  return (
    <div className={`text-center ${compact ? "mb-8 md:mb-12" : "mb-14 md:mb-20"}`}>
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.8, ease }}
        className="font-script text-3xl leading-snug text-rose md:text-4xl"
      >
        {eyebrow}
      </motion.p>
      <h2 className="font-serif text-4xl font-semibold leading-tight text-cream md:text-6xl">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
            <motion.span
              className={`inline-block ${i < words.length - 1 ? "mr-[0.25em]" : ""}`}
              initial={{ y: "110%" }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease }}
            >
              {w}
            </motion.span>
          </span>
        ))}
      </h2>
      <motion.div
        className="mx-auto mt-4 h-px w-28 bg-linear-to-r from-transparent via-gold to-transparent"
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.4, ease }}
      />
      {sub && (
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.6 }}
          className="mx-auto mt-4 max-w-xl text-muted"
        >
          {sub}
        </motion.p>
      )}
    </div>
  );
}
