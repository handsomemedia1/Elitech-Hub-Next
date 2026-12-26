"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";

/**
 * An iframe that loads only when the visitor scrolls near it. LinkedIn's post
 * box downloads over 2 MB, and loading="lazy" still fetches it on slow phones
 * long before it can be seen.
 */
export default function InViewFrame({ height, title, ...frame }: ComponentProps<"iframe"> & { height: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (!box.current) return;
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        seen.disconnect();
      },
      { rootMargin: "200px 0px" },
    );
    seen.observe(box.current);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={box} style={{ minHeight: height }}>
      {near && <iframe title={title} height={height} {...frame} />}
    </div>
  );
}
