"use client";

import { useRef } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform, type Variants } from "motion/react";
import { site } from "@/config/site";
import { ordinal, t, years } from "@/lib/anniversary";
import { scrollToId } from "@/lib/scroll";

const ease = [0.2, 0.8, 0.2, 1] as const;

const lettersContainer: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.045, delayChildren: 1.1 } } };
const letter: Variants = {
  hidden: { opacity: 0, y: 50, rotate: 10, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, rotate: 0, filter: "blur(0px)", transition: { duration: 0.9, ease } },
};

function AnimatedName({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`inline-block whitespace-nowrap ${className}`}>
      {Array.from(text).map((ch, i) => (
        <motion.span key={i} variants={letter} className="inline-block">
          {ch === " " ? "\u00A0" : ch}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero({ started }: { started: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, 220]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.88]);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });
  const ringX = useTransform(sx, (v) => v * -40);
  const ringY = useTransform(sy, (v) => v * -40);
  const numX = useTransform(sx, (v) => v * 18);
  const numY = useTransform(sy, (v) => v * 18);

  const suffix = ordinal(years).replace(/^\d+/, "");
  const ringText = t(site.hero.ringText);
  const show = started ? "show" : "hidden";

  return (
    <section
      ref={ref}
      id="home"
      onMouseMove={(e) => {
        mx.set(e.clientX / window.innerWidth - 0.5);
        my.set(e.clientY / window.innerHeight - 0.5);
      }}
      className="relative grid min-h-svh place-items-center overflow-hidden px-5 pb-16 pt-24 text-center"
    >
      <motion.div style={{ y, opacity, scale }} className="relative z-10 flex flex-col items-center">
        <motion.p
          initial={{ opacity: 0, letterSpacing: "1em" }}
          animate={started ? { opacity: 1, letterSpacing: "0.5em" } : {}}
          transition={{ duration: 1.6, ease }}
          className="text-xs uppercase text-gold-light md:text-sm"
        >
          Celebrating
        </motion.p>

        <div className="relative my-10 grid place-items-center py-8 md:my-12 md:py-12">
          <motion.div style={{ x: ringX, y: ringY }} className="pointer-events-none absolute">
            <motion.svg
              viewBox="0 0 300 300"
              className="h-[18rem] w-[18rem] md:h-[25rem] md:w-[25rem]"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={started ? { opacity: 1, scale: 1, rotate: 360 } : {}}
              transition={{ opacity: { duration: 1.5, delay: 0.5 }, scale: { duration: 1.5, delay: 0.5, ease }, rotate: { duration: 60, repeat: Infinity, ease: "linear" } }}
            >
              <defs>
                <path id="ring" d="M 150,150 m -125,0 a 125,125 0 1,1 250,0 a 125,125 0 1,1 -250,0" />
              </defs>
              <circle cx="150" cy="150" r="108" fill="none" stroke="rgba(242,167,189,0.18)" strokeDasharray="2 6" />
              <text fill="rgba(247,225,168,0.55)" fontSize="10" letterSpacing="2">
                <textPath href="#ring" textLength="780" lengthAdjust="spacing">
                  {ringText + ringText}
                </textPath>
              </text>
            </motion.svg>
          </motion.div>

          <motion.div
            style={{ x: numX, y: numY }}
            initial={{ opacity: 0, scale: 0.3, filter: "blur(24px)" }}
            animate={started ? { opacity: 1, scale: 1, filter: "blur(0px)" } : {}}
            transition={{ duration: 1.6, delay: 0.3, ease }}
            className="relative flex items-start font-serif font-bold leading-none drop-shadow-[0_0_40px_rgba(233,196,106,0.35)]"
          >
            <span className="text-gradient-gold text-[clamp(6.5rem,24vw,13rem)]">{years}</span>
            <span className="text-gradient-gold mt-[0.85em] text-[clamp(1.6rem,5.5vw,3.2rem)]">{suffix}</span>
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={started ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 1, delay: 0.8, ease }}
          className="font-serif text-lg italic text-cream/90 md:text-2xl"
        >
          {t(site.hero.tagline)}
        </motion.p>

        <motion.h1
          variants={lettersContainer}
          initial="hidden"
          animate={show}
          className="mt-4 flex flex-wrap items-baseline justify-center gap-x-4 font-script text-[clamp(3rem,11vw,7rem)] font-normal leading-[1.15] text-cream [text-shadow:0_0_40px_rgba(242,167,189,0.45)]"
        >
          <AnimatedName text={site.dad.name} />
          <AnimatedName text="&" className="text-gold" />
          <AnimatedName text={site.mom.name} />
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 2 }}
          className="mt-3 text-sm tracking-[0.15em] text-muted"
        >
          {t("Together since {date}")}
        </motion.p>

        <motion.button
          type="button"
          aria-label="Scroll down"
          onClick={() => scrollToId("together")}
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : {}}
          transition={{ delay: 2.4 }}
          className="relative mt-12 h-11 w-7 rounded-full border-2 border-gold-light/60"
        >
          <motion.span
            className="absolute left-1/2 top-2 h-2 w-1 -translate-x-1/2 rounded bg-gold-light"
            animate={{ y: [0, 14, 0], opacity: [1, 0, 1] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </motion.button>
      </motion.div>
    </section>
  );
}
