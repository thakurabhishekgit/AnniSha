"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/config/site";
import { ordinal, t, years } from "@/lib/anniversary";
import { fireworks } from "@/lib/celebrate";
import { SectionHeading } from "./SectionHeading";

const ease = [0.2, 0.8, 0.2, 1] as const;
const candles = Array.from({ length: Math.min(years, 40) }, (_, i) => ({ h: 24 + (i % 3) * 5, d: ((i * 37) % 60) / 100 }));

export function Finale() {
  const [blown, setBlown] = useState(false);
  const [listening, setListening] = useState(false);
  const stopMic = useRef<() => void>(() => {});

  const blow = useCallback(() => {
    stopMic.current();
    setBlown(true);
    setTimeout(() => fireworks(4500), 500);
  }, []);

  useEffect(() => () => stopMic.current(), []);

  const listen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      let hits = 0;
      let raf = 0;
      stopMic.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((tr) => tr.stop());
        ctx.close().catch(() => {});
        setListening(false);
        stopMic.current = () => {};
      };
      setListening(true);
      const loop = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        const rms = Math.sqrt(sum / data.length);
        hits = rms > 0.2 ? hits + 1 : Math.max(0, hits - 1);
        if (hits > 8) return blow();
        raf = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setListening(false);
    }
  };

  const closing = t(site.finale.closing);

  return (
    <section id="celebrate" className="relative px-5 py-28 md:py-40">
      <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
        <SectionHeading eyebrow="one last thing…" title="Let's Celebrate!" sub="Make a wish together, then blow out the candles." />

        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.9 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease }}
          className={`relative mb-12 mt-16 h-[220px] w-[min(340px,86vw)] ${blown ? "blown" : ""}`}
        >
          <div className="absolute -inset-10 rounded-full bg-gold/20 blur-3xl transition-opacity duration-1000" style={{ opacity: blown ? 0 : 1 }} />
          <div className="absolute inset-x-[16%] bottom-[192px] flex items-end justify-evenly">
            {candles.map((c, i) => (
              <span key={i} className="candle" style={{ height: c.h }}>
                <i className="flame" style={{ animationDelay: `${c.d}s`, transitionDelay: blown ? `${c.d}s` : "0s" }} />
              </span>
            ))}
          </div>
          <div className="tier bottom-[114px] h-[78px] w-[72%] bg-linear-to-b from-[#f8dbe3] to-[#eaa6bb]" />
          <div className="tier bottom-[18px] grid h-[96px] w-full place-items-center bg-linear-to-b from-[#f5c6d3] to-[#de8aa3] pt-5">
            <span className="font-script text-3xl text-[#8a2f4c]">Happy {ordinal(years)}</span>
          </div>
          <div className="absolute bottom-1 left-1/2 -z-10 h-[22px] w-[116%] -translate-x-1/2 rounded-[50%] bg-linear-to-b from-[#f4ece4] to-[#cbbfb5] shadow-[0_14px_30px_rgba(0,0,0,0.5)]" />
        </motion.div>

        <AnimatePresence mode="wait">
          {!blown ? (
            <motion.div key="actions" exit={{ opacity: 0, y: -10 }} className="flex flex-wrap items-center justify-center gap-4">
              <motion.button type="button" onClick={blow} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="btn-gold">
                Blow the candles 🌬️
              </motion.button>
              <button type="button" onClick={listening ? () => stopMic.current() : listen} className="btn-ghost">
                {listening ? (
                  <>
                    <motion.span animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="h-2 w-2 rounded-full bg-rose" />
                    Listening… blow into the mic!
                  </>
                ) : (
                  "🎤 Blow for real"
                )}
              </button>
            </motion.div>
          ) : (
            <motion.div key="message" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
              <motion.h3
                initial="hidden"
                animate="show"
                variants={{ hidden: {}, show: { transition: { staggerChildren: 0.035, delayChildren: 0.6 } } }}
                className="font-script text-[clamp(2.6rem,8vw,5rem)] leading-tight text-gradient-gold"
              >
                {closing.split(" ").map((word, w) => (
                  <span key={w} className="inline-block whitespace-nowrap">
                    {Array.from(word).map((ch, i) => (
                      <motion.span
                        key={i}
                        className="inline-block"
                        variants={{ hidden: { opacity: 0, y: 30, filter: "blur(8px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)" } }}
                      >
                        {ch}
                      </motion.span>
                    ))}
                    {" "}
                  </span>
                ))}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + closing.length * 0.035, duration: 1 }}
                className="mt-4 max-w-xl font-serif text-xl italic text-cream/90"
              >
                {t(site.finale.message)}
              </motion.p>
              <button type="button" onClick={() => setBlown(false)} className="btn-ghost mt-8 text-sm">
                Light them again 🕯️
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
