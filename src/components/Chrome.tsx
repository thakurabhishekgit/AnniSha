"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { scrollToId } from "@/lib/scroll";

const LINKS = [
  ["together", "Together"],
  ["then-now", "Then & Now"],
  ["story", "Story"],
  ["memories", "Memories"],
  ["reasons", "Reasons"],
  ["letter", "Letter"],
  ["wishes", "Wishes"],
  ["celebrate", "Celebrate"],
] as const;

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-linear-to-r from-rose via-gold to-rose" />;
}

export function Nav() {
  const [show, setShow] = useState(false);
  const [active, setActive] = useState("");

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.7);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    LINKS.forEach(([id]) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-40 flex justify-center px-3">
      <motion.nav
        initial={false}
        animate={{ y: show ? 0 : -90, opacity: show ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 30 }}
        className="no-scrollbar pointer-events-auto flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-night/70 p-1.5 backdrop-blur-xl"
      >
        {LINKS.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => scrollToId(id)}
            className={`relative whitespace-nowrap rounded-full px-4 py-1.5 text-xs transition-colors md:text-sm ${active === id ? "text-night" : "text-muted hover:text-cream"}`}
          >
            {active === id && (
              <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-gold-light" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            )}
            <span className="relative">{label}</span>
          </button>
        ))}
      </motion.nav>
    </div>
  );
}
