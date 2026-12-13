"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { imageSources, placeholder } from "@/lib/media";

type Props = {
  link?: string;
  alt: string;
  fallbackLabel: string;
  width?: number;
  index?: number;
  shape?: [number, number];
  className?: string;
  eager?: boolean;
};

/** Loads Google Drive / local images with fallbacks, ending in a pretty placeholder. */
export function SmartImage({ link, alt, fallbackLabel, width = 1200, index = 0, shape = [800, 1000], className = "", eager }: Props) {
  const [w, h] = shape;
  const srcs = useMemo(
    () => [...imageSources(link, width), placeholder(fallbackLabel, index, w, h)],
    [link, width, fallbackLabel, index, w, h]
  );
  const [k, setK] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const next = () => setK((i) => Math.min(i + 1, srcs.length - 1));

  // Catch loads/errors that finished before hydration attached the handlers.
  useEffect(() => {
    const img = ref.current;
    if (!img?.complete) return;
    if (img.naturalWidth) setLoaded(true);
    else next();
  }, [k]);

  return (
    <img
      ref={ref}
      src={srcs[k]}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      onLoad={() => setLoaded(true)}
      onError={next}
      className={`${className} transition-opacity duration-700 ${loaded ? "opacity-100" : "opacity-0"}`}
    />
  );
}
