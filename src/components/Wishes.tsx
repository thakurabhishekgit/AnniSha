"use client";

import { site } from "@/config/site";
import { t } from "@/lib/anniversary";
import { SectionHeading } from "./SectionHeading";

const wishes = site.wishes.map((w) => ({ from: t(w.from), message: t(w.message) }));

function Row({ reverse }: { reverse?: boolean }) {
  let row = reverse ? [...wishes].reverse() : wishes;
  while (row.length < 6) row = [...row, ...row];
  return (
    <div className="group flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
      <div
        className={`flex w-max py-3 group-hover:[animation-play-state:paused] ${
          reverse ? "animate-[marquee_55s_linear_infinite_reverse]" : "animate-[marquee_45s_linear_infinite]"
        }`}
      >
        {[...row, ...row].map((w, i) => (
          <figure key={i} className="glass relative mr-6 w-[290px] shrink-0 rounded-3xl p-7 md:w-[360px]">
            <span className="absolute left-5 top-1 font-serif text-7xl leading-none text-gold/30">“</span>
            <blockquote className="relative mt-6 italic">{w.message}</blockquote>
            <figcaption className="mt-4 font-script text-2xl text-rose">— {w.from}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export function Wishes() {
  return (
    <section id="wishes" className="relative py-28 md:py-40">
      <div className="px-5">
        <SectionHeading eyebrow="love from everyone" title="Wishes For You" />
      </div>
      <div className="flex flex-col gap-4">
        <Row />
        <Row reverse />
      </div>
    </section>
  );
}
