"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { useMusic } from "./Music";

const curtain = [0.76, 0, 0.24, 1] as const;
const ease = [0.2, 0.8, 0.2, 1] as const;

const rand = (i: number) => {
  const x = Math.sin(i * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const STARS = Array.from({ length: 50 }, (_, i) => ({ x: rand(i) * 100, y: rand(i + 99) * 100, s: 1 + rand(i + 7) * 2, d: rand(i + 3) * 4 }));

export function Intro({ onOpen }: { onOpen: () => void }) {
  const [opening, setOpening] = useState(false);
  const music = useMusic();

  const open = () => {
    if (opening) return;
    setOpening(true);
    music.play();
    setTimeout(onOpen, 1800);
  };

  return (
    <motion.div className="fixed inset-0 z-[60] overflow-hidden" exit={{ opacity: 1 }} transition={{ duration: 1.3 }}>
      <motion.div
        className="absolute inset-y-0 left-0 w-1/2 bg-[radial-gradient(circle_at_100%_45%,#2d1b40,#0c0815_75%)]"
        exit={{ x: "-100%" }}
        transition={{ duration: 1.3, ease: curtain }}
      />
      <motion.div
        className="absolute inset-y-0 right-0 w-1/2 bg-[radial-gradient(circle_at_0%_45%,#2d1b40,#0c0815_75%)]"
        exit={{ x: "100%" }}
        transition={{ duration: 1.3, ease: curtain }}
      />

      <motion.div className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
        {STARS.map((s, i) => (
          <motion.span
            key={i}
            className="absolute rounded-full bg-gold-light"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s }}
            animate={{ opacity: [0.1, 0.9, 0.1] }}
            transition={{ duration: 3 + s.d, repeat: Infinity, delay: s.d }}
          />
        ))}
      </motion.div>

      <motion.div
        className="relative flex h-full flex-col items-center justify-center gap-10 px-6"
        exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
        transition={{ duration: 0.5 }}
      >
        <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-rose/25 blur-[100px]" />

        <motion.div initial={{ opacity: 0, y: 60, scale: 0.85 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1.3, ease }}>
          <div className={`mt-12 ${opening ? "" : "animate-[float_3s_ease-in-out_infinite]"}`}>
            <motion.div
              className={`envelope ${opening ? "open" : ""}`}
              onClick={open}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && open()}
              role="button"
              tabIndex={0}
              aria-label="Open the envelope"
              whileHover={opening ? undefined : { rotate: -2, scale: 1.03 }}
            >
              <div className="env-back" />
              <div className="env-letter">{t(site.intro.letter)}</div>
              <div className="env-front" />
              <div className="env-flap" />
              <motion.div
                className="env-seal"
                animate={opening ? undefined : { boxShadow: ["0 0 0 0 rgba(233,196,106,0.6)", "0 0 0 18px rgba(233,196,106,0)"] }}
                transition={{ duration: 1.6, repeat: Infinity }}
              >
                ♥
              </motion.div>
            </motion.div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6, ease }}
          className="text-center font-serif text-xl italic text-gold-light md:text-2xl"
        >
          {t(site.intro.title)}
        </motion.p>

        <motion.button
          type="button"
          onClick={open}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
          className="btn-gold"
        >
          {t(site.intro.button)} <span aria-hidden>💌</span>
        </motion.button>
      </motion.div>
    </motion.div>
  );
}
