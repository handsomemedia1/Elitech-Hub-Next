"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  delay?: number; // stagger delay in ms
  direction?: "up" | "left" | "right" | "fade";
  threshold?: number;
  style?: React.CSSProperties;
}

// Small, quick entrance: enough to feel finished, not enough to make readers
// wait for content. Large slides and springy bounces read as template-made.
const OFFSET = 12;
const MAX_DELAY_MS = 150;

/**
 * Fades content in once as it scrolls into view. For visitors who ask for
 * reduced motion, the [data-reveal] rule in globals.css shows it at once.
 * Keep that in CSS: checking the setting here makes the browser's first render
 * differ from the server's.
 */
export default function AnimateOnScroll({
  children,
  className = "",
  delay = 0,
  direction = "up",
  style,
}: Props) {
  const hidden =
    direction === "up"
      ? { opacity: 0, y: OFFSET }
      : direction === "left"
        ? { opacity: 0, x: -OFFSET }
        : direction === "right"
          ? { opacity: 0, x: OFFSET }
          : { opacity: 0 };

  return (
    <motion.div
      data-reveal
      className={className}
      style={style}
      variants={{ hidden, visible: { opacity: 1, x: 0, y: 0 } }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0, margin: "0px 0px -40px 0px" }}
      transition={{
        duration: 0.4,
        ease: [0.25, 0.1, 0.25, 1],
        delay: Math.min(delay, MAX_DELAY_MS) / 1000,
      }}
    >
      {children}
    </motion.div>
  );
}
