"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useTransform, type Variants } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { lockScroll } from "@/lib/scroll";
import { SectionHeading } from "./SectionHeading";
import { SmartImage } from "./SmartImage";

const photos = site.photos.map((p, i) => ({ link: p.link, caption: t(p.caption), label: `Memory #${i + 1}` }));

export function Memories({ onOpen }: { onOpen: (i: number) => void }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dist = useMotionValue(0);
  const [height, setHeight] = useState<string>("100vh");

  useEffect(() => {
    const measure = () => {
      const el = track.current;
      if (!el) return;
      const d = Math.max(0, el.scrollWidth - window.innerWidth);
      dist.set(d);
      setHeight(`calc(100vh + ${d}px)`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      removeEventListener("resize", measure);
    };
  }, [dist]);

  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const x = useTransform(() => -scrollYProgress.get() * dist.get());
  const bgX = useTransform(scrollYProgress, [0, 1], ["10%", "-40%"]);

  return (
    <section id="memories" ref={section} style={{ height }} className="relative">
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden">
        <motion.div
          aria-hidden
          style={{ x: bgX }}
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap font-script text-[28vw] leading-none text-white/[0.03]"
        >
          Memory Lane · Memory Lane
        </motion.div>

        <div className="px-5">
          <SectionHeading compact eyebrow="frozen in time" title="Memory Lane" sub="Keep scrolling — tap any photo to see it up close." />
        </div>

        <motion.div ref={track} style={{ x }} className="flex w-max items-center gap-10 px-[10vw] py-6 md:gap-16">
          {photos.map((p, i) => (
            <motion.button
              key={i}
              type="button"
              onClick={() => onOpen(i)}
              initial={{ opacity: 0, y: 80 }}
              whileInView={{ opacity: 1, y: i % 2 ? 24 : -24 }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
              whileHover={{ rotate: 0, scale: 1.06, zIndex: 10 }}
              style={{ rotate: (i % 2 ? 1 : -1) * (2 + (i % 3)) }}
              className="group relative w-[min(300px,62vw,36vh)] shrink-0 cursor-zoom-in"
            >
              <span className="absolute -top-9 left-1 font-serif text-sm tracking-widest text-gold-light/70">
                {String(i + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
              </span>
              <span className="absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-3 bg-gold-light/70 shadow-sm" />
              <div className="rounded-sm bg-cream p-3 pb-0 shadow-[0_25px_50px_-15px_rgba(0,0,0,0.75)] transition-shadow duration-500 group-hover:shadow-[0_40px_70px_-15px_rgba(0,0,0,0.85)]">
                <div className="aspect-[4/5] overflow-hidden bg-[#efe3dc]">
                  <SmartImage
                    link={p.link}
                    alt={p.caption}
                    fallbackLabel={p.label}
                    index={i}
                    width={900}
                    className="h-full w-full object-cover transition-transform duration-[1.2s] group-hover:scale-110"
                  />
                </div>
                <p className="py-3 text-center font-script text-2xl leading-tight text-ink">{p.caption}</p>
              </div>
            </motion.button>
          ))}
          <div className="w-[min(320px,70vw)] shrink-0 text-center">
            <p className="font-script text-4xl text-rose md:text-5xl">…and a million more</p>
            <p className="mt-2 font-serif italic text-muted">memories still to make together</p>
          </div>
        </motion.div>

        <div className="mx-auto mt-6 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-linear-to-r from-rose to-gold" />
        </div>
      </div>
    </section>
  );
}

const slide: Variants = {
  enter: (d: number) => ({ x: d * 140, opacity: 0, scale: 0.94 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (d: number) => ({ x: d * -140, opacity: 0, scale: 0.94 }),
};

export function Lightbox({ index, onChange, onClose }: { index: number | null; onChange: (i: number) => void; onClose: () => void }) {
  const [dir, setDir] = useState(1);
  const open = index !== null;

  const go = (d: number) => {
    if (index === null) return;
    setDir(d);
    onChange((index + d + photos.length) % photos.length);
  };

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    return () => lockScroll(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  });

  const p = index !== null ? photos[index] : null;
  const btn = "absolute z-10 grid h-12 w-12 place-items-center rounded-full border border-white/20 bg-white/10 text-2xl text-white backdrop-blur transition hover:bg-white/20";

  return (
    <AnimatePresence>
      {p && index !== null && (
        <motion.div
          className="fixed inset-0 z-[70] grid place-items-center bg-[#08050e]/95 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <AnimatePresence custom={dir} initial={false} mode="popLayout">
            <motion.figure
              key={index}
              custom={dir}
              variants={slide}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.6}
              onDragEnd={(_, info) => {
                if (info.offset.x < -80) go(1);
                else if (info.offset.x > 80) go(-1);
              }}
              onClick={(e) => e.stopPropagation()}
              className="flex cursor-grab flex-col items-center px-4 active:cursor-grabbing"
            >
              <SmartImage
                link={p.link}
                alt={p.caption}
                fallbackLabel={p.label}
                index={index}
                width={2000}
                eager
                className="max-h-[74vh] max-w-[92vw] rounded-xl object-contain shadow-[0_40px_100px_rgba(0,0,0,0.7)]"
              />
              <figcaption className="mt-4 font-script text-3xl text-gold-light md:text-4xl">{p.caption}</figcaption>
            </motion.figure>
          </AnimatePresence>

          <button type="button" aria-label="Close" onClick={onClose} className={`${btn} right-5 top-5 text-base`}>
            ✕
          </button>
          <button type="button" aria-label="Previous" onClick={(e) => (e.stopPropagation(), go(-1))} className={`${btn} bottom-6 left-5 md:bottom-auto md:top-1/2`}>
            ‹
          </button>
          <button type="button" aria-label="Next" onClick={(e) => (e.stopPropagation(), go(1))} className={`${btn} bottom-6 right-5 md:bottom-auto md:top-1/2`}>
            ›
          </button>
          <span className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs tracking-[0.3em] text-muted">
            {index + 1} / {photos.length}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
