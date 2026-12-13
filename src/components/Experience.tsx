"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig } from "motion/react";
import { site } from "@/config/site";
import { burst } from "@/lib/celebrate";
import { lockScroll } from "@/lib/scroll";
import { Background } from "./Background";
import { Nav, ScrollProgress } from "./Chrome";
import { Finale } from "./Finale";
import { Footer } from "./Footer";
import { Hero } from "./Hero";
import { Intro } from "./Intro";
import { Letter } from "./Letter";
import { Lightbox, Memories } from "./Memories";
import { MusicButton, MusicProvider } from "./Music";
import { Reasons } from "./Reasons";
import { SmoothScroll } from "./SmoothScroll";
import { Story } from "./Story";
import { ThenNow } from "./ThenNow";
import { Together } from "./Together";
import { Wishes } from "./Wishes";

export default function Experience() {
  const [opened, setOpened] = useState(!site.intro.show);
  const [photo, setPhoto] = useState<number | null>(null);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    if (!opened) window.scrollTo(0, 0);
    lockScroll(!opened);
  }, [opened]);

  return (
    <MotionConfig reducedMotion="user">
      <MusicProvider>
        <SmoothScroll />
        <Background />
        <ScrollProgress />
        <AnimatePresence>
          {!opened && (
            <Intro
              key="intro"
              onOpen={() => {
                setOpened(true);
                burst();
              }}
            />
          )}
        </AnimatePresence>
        <Nav />

        <main className="relative z-10">
          <Hero started={opened} />
          <Together />
          <ThenNow />
          <Story />
          <Memories onOpen={setPhoto} />
          <Reasons />
          <Letter />
          <Wishes />
          <Finale />
        </main>
        <Footer />

        <MusicButton visible={opened} />
        <Lightbox index={photo} onChange={setPhoto} onClose={() => setPhoto(null)} />
      </MusicProvider>
    </MotionConfig>
  );
}
