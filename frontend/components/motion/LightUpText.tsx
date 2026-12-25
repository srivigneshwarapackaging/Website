"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

/** Text that brightens word by word as it is scrolled up the screen. */
export function LightUpText({
  text,
  as: Tag = "p",
  className,
  start = 0.9,
  end = 0.45,
}: {
  text: string;
  as?: "p" | "h2";
  className?: string;
  /** Where on the screen it starts and finishes, from 0 at the top to 1 at the bottom. */
  start?: number;
  end?: number;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${start}`, `end ${end}`] });
  const words = text.split(/\s+/);
  return (
    <Tag ref={ref as never} className={className}>
      {reduced
        ? text
        : words.map((word, i) => (
            <Word key={i} progress={scrollYProgress} from={i / words.length} to={(i + 1) / words.length}>
              {word}
              {i < words.length - 1 ? " " : ""}
            </Word>
          ))}
    </Tag>
  );
}

function Word({ progress, from, to, children }: { progress: MotionValue<number>; from: number; to: number; children: React.ReactNode }) {
  const opacity = useTransform(progress, [from, to], [0.16, 1]);
  return <motion.span style={{ opacity }}>{children}</motion.span>;
}
