"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { SmartImage } from "../SmartImage";

const input =
  "w-full rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-sm text-cream placeholder:text-muted/50 outline-none transition focus:border-gold/60 focus:bg-white/[0.07]";

export function Field({
  label,
  value,
  onChange,
  hint,
  placeholder,
  multiline,
  rows = 3,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  placeholder?: string;
  multiline?: boolean;
  rows?: number;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted">{label}</span>
      {multiline ? (
        <textarea className={`${input} resize-y leading-relaxed`} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className={input} type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
      {hint && <span className="mt-1 block text-xs text-muted/70">{hint}</span>}
    </label>
  );
}

export function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex items-center gap-3 text-sm text-cream">
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? "bg-gold" : "bg-white/15"}`}>
        <motion.span layout className={`absolute top-1 h-4 w-4 rounded-full bg-cream ${checked ? "right-1" : "left-1"}`} />
      </span>
      {label}
    </button>
  );
}

export function Card({ id, title, subtitle, children }: { id: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 rounded-3xl border border-white/10 bg-white/[0.03] p-5 md:p-7">
      <h2 className="font-serif text-2xl font-semibold text-cream">{title}</h2>
      {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

const iconBtn = "grid h-8 w-8 place-items-center rounded-lg border border-white/10 text-muted transition hover:border-gold/50 hover:text-cream disabled:opacity-30";

export function ListEditor<T>({
  items,
  onChange,
  make,
  addLabel,
  render,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  make: () => T;
  addLabel: string;
  render: (item: T, set: (next: T) => void, i: number) => React.ReactNode;
}) {
  const move = (i: number, d: number) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="flex gap-3 rounded-2xl border border-white/10 bg-night/40 p-3 md:p-4">
          <span className="mt-2 w-6 shrink-0 text-center font-serif text-sm text-gold-light/70">{i + 1}</span>
          <div className="min-w-0 flex-1 space-y-3">
            {render(
              item,
              (v) => onChange(items.map((x, j) => (j === i ? v : x))),
              i
            )}
          </div>
          <div className="flex shrink-0 flex-col gap-1.5">
            <button type="button" aria-label="Move up" className={iconBtn} disabled={i === 0} onClick={() => move(i, -1)}>
              ↑
            </button>
            <button type="button" aria-label="Move down" className={iconBtn} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
              ↓
            </button>
            <button
              type="button"
              aria-label="Remove"
              className={`${iconBtn} hover:border-rose-deep hover:text-rose`}
              onClick={() => onChange(items.filter((_, j) => j !== i))}
            >
              ✕
            </button>
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, make()])}
        className="w-full rounded-2xl border border-dashed border-white/15 py-3 text-sm text-muted transition hover:border-gold/50 hover:text-gold-light"
      >
        + {addLabel}
      </button>
    </div>
  );
}

export function PhotoInput({ label, link, onChange, index = 0 }: { label: string; link: string; onChange: (v: string) => void; index?: number }) {
  return (
    <div className="flex gap-3">
      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-white/5">
        <SmartImage key={link} link={link} alt="" fallbackLabel="No photo" index={index} width={200} className="h-full w-full object-cover" />
      </div>
      <div className="min-w-0 flex-1">
        <Field label={label} value={link} onChange={onChange} placeholder="https://drive.google.com/file/d/…/view" />
      </div>
    </div>
  );
}

const TOKENS = ["{dad}", "{mom}", "{dadName}", "{momName}", "{kids}", "{years}", "{ordinal}", "{date}", "{weddingYear}"];

export function TokenHelp() {
  const [copied, setCopied] = useState("");
  return (
    <div className="rounded-2xl border border-gold/20 bg-gold/5 p-4 text-sm">
      <p className="text-gold-light">Magic words: type these in any text and they become the real value everywhere. Tap to copy.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {TOKENS.map((tk) => (
          <button
            key={tk}
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(tk);
              setCopied(tk);
              setTimeout(() => setCopied(""), 1200);
            }}
            className="rounded-full border border-white/10 bg-night/50 px-3 py-1 font-mono text-xs text-cream transition hover:border-gold/60"
          >
            {copied === tk ? "copied ✓" : tk}
          </button>
        ))}
      </div>
    </div>
  );
}
