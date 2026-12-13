"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { scrollToId } from "@/lib/scroll";

export function Footer() {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const data = { title: document.title, text: t(site.shareText), url: location.href };
    if (navigator.share) {
      try {
        await navigator.share(data);
      } catch {}
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
    }
  };

  return (
    <footer className="relative z-10 border-t border-white/10 px-5 pb-28 pt-20 text-center">
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="font-script text-5xl text-rose"
      >
        {t("{dad} & {mom}")}
      </motion.p>
      <p className="mt-2 text-muted">{t(site.footer)}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={share} className="btn-ghost text-sm">
          {copied ? "Link copied ✓" : "Share with family 💌"}
        </button>
        <button type="button" onClick={() => scrollToId("home")} className="btn-ghost text-sm">
          Back to top ↑
        </button>
      </div>
    </footer>
  );
}
