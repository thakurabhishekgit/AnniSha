"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { site } from "@/config/site";
import { audioUrl } from "@/lib/media";

type MusicState = { available: boolean; playing: boolean; play: () => void; toggle: () => void };

const MusicContext = createContext<MusicState>({ available: false, playing: false, play: () => {}, toggle: () => {} });
export const useMusic = () => useContext(MusicContext);

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [available, setAvailable] = useState(Boolean(site.music));
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!site.music) return;
    const a = new Audio(audioUrl(site.music));
    a.loop = true;
    a.volume = 0.5;
    a.preload = "auto";
    a.addEventListener("error", () => setAvailable(false));
    a.addEventListener("play", () => setPlaying(true));
    a.addEventListener("pause", () => setPlaying(false));
    audio.current = a;
    return () => a.pause();
  }, []);

  const play = useCallback(() => {
    audio.current?.play().catch(() => {});
  }, []);
  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => {});
    else a.pause();
  }, []);

  return <MusicContext.Provider value={{ available, playing, play, toggle }}>{children}</MusicContext.Provider>;
}

export function MusicButton({ visible }: { visible: boolean }) {
  const { available, playing, toggle } = useMusic();
  return (
    <AnimatePresence>
      {visible && available && (
        <motion.button
          type="button"
          aria-label={playing ? "Pause music" : "Play music"}
          onClick={toggle}
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full border border-gold/50 bg-night/80 backdrop-blur-md shadow-[0_10px_30px_-10px_rgba(233,196,106,0.6)]"
        >
          <motion.span
            className="absolute inset-1 rounded-full border border-dashed border-gold/40"
            animate={{ rotate: playing ? 360 : 0 }}
            transition={playing ? { duration: 8, repeat: Infinity, ease: "linear" } : { duration: 0.6 }}
          />
          <span className="flex h-5 items-end gap-[3px]">
            {[0, 0.2, 0.4, 0.1].map((d, i) => (
              <i
                key={i}
                className="block w-[3px] rounded-sm bg-gold-light"
                style={{ height: "30%", animation: playing ? `eq 0.9s ease-in-out ${d}s infinite alternate` : "none" }}
              />
            ))}
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
