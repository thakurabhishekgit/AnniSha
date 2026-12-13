"use client";

import { useEffect, useRef } from "react";

function heart(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const top = y - s / 2;
  ctx.beginPath();
  ctx.moveTo(x, top + s * 0.3);
  ctx.bezierCurveTo(x, top, x - s / 2, top, x - s / 2, top + s * 0.3);
  ctx.bezierCurveTo(x - s / 2, top + s * 0.6, x, top + s * 0.8, x, top + s);
  ctx.bezierCurveTo(x, top + s * 0.8, x + s / 2, top + s * 0.6, x + s / 2, top + s * 0.3);
  ctx.bezierCurveTo(x + s / 2, top, x, top, x, top + s * 0.3);
  ctx.fill();
}

function useCanvas(draw: (ctx: CanvasRenderingContext2D, cv: HTMLCanvasElement) => () => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d")!;
    const fit = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = innerWidth * d;
      cv.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    fit();
    addEventListener("resize", fit);
    const stop = draw(ctx, cv);
    return () => {
      removeEventListener("resize", fit);
      stop();
    };
  }, [draw]);
  return ref;
}

const COLORS = ["242,167,189", "233,196,106", "255,248,240"];

function floatingHearts(ctx: CanvasRenderingContext2D) {
  const make = (anywhere: boolean) => ({
    x: Math.random() * innerWidth,
    y: anywhere ? Math.random() * innerHeight : innerHeight + 30,
    s: 6 + Math.random() * 16,
    v: 0.2 + Math.random() * 0.5,
    a: 0.06 + Math.random() * 0.2,
    ph: Math.random() * 6.28,
    c: COLORS[(Math.random() * COLORS.length) | 0],
  });
  const hs = Array.from({ length: innerWidth < 700 ? 14 : 28 }, () => make(true));
  let id = 0;
  const loop = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    hs.forEach((h, i) => {
      h.y -= h.v;
      h.ph += 0.01;
      if (h.y < -30) hs[i] = make(false);
      ctx.fillStyle = `rgba(${h.c},${h.a})`;
      heart(ctx, h.x + Math.sin(h.ph) * 20, h.y, h.s);
    });
    id = requestAnimationFrame(loop);
  };
  loop();
  return () => cancelAnimationFrame(id);
}

function cursorTrail(ctx: CanvasRenderingContext2D) {
  if (!window.matchMedia("(pointer: fine)").matches) return () => {};
  type P = { x: number; y: number; vx: number; vy: number; s: number; life: number; c: string };
  let ps: P[] = [];
  let id = 0;
  let running = false;
  const loop = () => {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.02;
      p.life -= 0.02;
      ctx.fillStyle = `rgba(${p.c},${Math.max(0, p.life)})`;
      heart(ctx, p.x, p.y, p.s);
    });
    ps = ps.filter((p) => p.life > 0);
    if (ps.length) id = requestAnimationFrame(loop);
    else running = false;
  };
  let last = 0;
  const onMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - last < 40) return;
    last = now;
    ps.push({
      x: e.clientX,
      y: e.clientY,
      vx: (Math.random() - 0.5) * 0.8,
      vy: -0.4 - Math.random() * 0.6,
      s: 5 + Math.random() * 7,
      life: 0.8,
      c: COLORS[(Math.random() * 2) | 0],
    });
    if (!running) {
      running = true;
      id = requestAnimationFrame(loop);
    }
  };
  addEventListener("pointermove", onMove, { passive: true });
  return () => {
    removeEventListener("pointermove", onMove);
    cancelAnimationFrame(id);
  };
}

export function Background() {
  const hearts = useCanvas(floatingHearts);
  const trail = useCanvas(cursorTrail);
  return (
    <>
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 top-1/4 h-[32rem] w-[32rem] rounded-full bg-rose/20 blur-[120px] animate-[blob_18s_ease-in-out_infinite]" />
        <div className="absolute -right-40 -top-20 h-[30rem] w-[30rem] rounded-full bg-gold/15 blur-[120px] animate-[blob_22s_ease-in-out_infinite_reverse]" />
        <div className="absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full bg-violet-500/15 blur-[120px] animate-[blob_26s_ease-in-out_infinite]" />
      </div>
      <canvas ref={hearts} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-full w-full" />
      <canvas ref={trail} aria-hidden className="pointer-events-none fixed inset-0 z-[45] h-full w-full" />
      <div aria-hidden className="grain" />
    </>
  );
}
