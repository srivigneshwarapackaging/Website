"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import type { ProcessContent } from "@/shared/types/content-types";
import type { BoxState } from "@/components/lab/box-scene";
import { SceneBox } from "@/components/lab/SceneBox";
import { cn } from "@/lib/utils";

const BOX: BoxState = {
  length: 380, width: 280, height: 230,
  board: "BC", print: "one-color", open: false, wall: false, dimensions: false,
  product: null, stack: 0,
};
const PRODUCT = { length: 330, width: 230, height: 190 };

/** One order, step by step: the product, its box, the board, the check, the load. */
const SCENES: BoxState[] = [
  { ...BOX, shell: false, open: true, product: PRODUCT },
  { ...BOX, open: true, product: PRODUCT, dimensions: true },
  { ...BOX, wall: true },
  { ...BOX, dimensions: true },
  { ...BOX, stack: 2 },
];

const HELD = "(min-height: 560px) and (prefers-reduced-motion: no-preference)";
const watchHeld = (callback: () => void) => {
  const query = window.matchMedia(HELD);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};

/**
 * How an order is made. The section holds still while the steps slide along a
 * dotted line and the box above goes through each one. Where motion is reduced
 * or the screen is too short to hold it, the steps are an ordinary list.
 *
 * Not on any page at the moment, kept for later. To bring it back, render
 * <ProcessLine data={content.process} /> in HomeExperience after the products
 * and point `process` in lib/nav-target.ts at "/#process".
 */
export function ProcessLine({ data }: { data: ProcessContent }) {
  const section = useRef<HTMLElement>(null);
  const count = data.steps.length;
  const [current, setCurrent] = useState(0);
  const held = useSyncExternalStore(watchHeld, () => window.matchMedia(HELD).matches, () => true);
  // As a plain list there is nothing to step through, so show the finished load.
  const active = held ? current : count - 1;
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setCurrent(Math.min(count - 1, Math.max(0, Math.floor(p * count)))));
  // Each step rests on its mark halfway through its share of the scroll.
  const position = useTransform(scrollYProgress, (p) => Math.min(count - 1, Math.max(0, p * count - 0.5)));
  const transform = useTransform(position, (at) => `translateX(calc(${-at} * var(--step)))`);
  const done = useTransform(position, (at) => at / Math.max(1, count - 1));

  if (!count) return null;
  return (
    <section
      ref={section}
      id="process"
      style={{ "--steps": count } as React.CSSProperties}
      className="relative bg-warm-900 text-white [@media(min-height:560px)]:motion-safe:h-[calc(100svh+var(--steps)*62svh)]"
    >
      <div className="flex flex-col overflow-clip pb-28 pt-20 lg:pb-12 [@media(min-height:560px)]:motion-safe:sticky [@media(min-height:560px)]:motion-safe:top-0 [@media(min-height:560px)]:motion-safe:h-svh [@media(min-height:560px)]:motion-safe:pt-[104px] [@media(min-height:560px)]:motion-safe:lg:pt-[116px]">
        <div className="relative z-10 mx-auto grid w-full max-w-[1400px] gap-x-16 gap-y-3 px-6 md:px-8 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:px-16">
          <h2 className="max-w-[16ch] font-hero text-[clamp(1.9rem,4vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.03em]">
            {data.title}
          </h2>
          <p className="max-w-md text-base leading-relaxed text-white/70 max-sm:hidden lg:pb-1.5">{data.intro}</p>
        </div>

        <div className="relative min-h-[260px] flex-1 motion-reduce:h-[420px] motion-reduce:flex-none">
          <SceneBox state={SCENES[Math.min(active, SCENES.length - 1)]} photo="/materials/open-diecut-box.webp" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-warm-900 to-transparent" />
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-warm-900 to-transparent" />
        </div>

        <motion.ol
          style={{ transform }}
          className="relative z-10 flex px-6 [--step:min(78vw,300px)] motion-reduce:!transform-none motion-reduce:flex-wrap motion-reduce:gap-y-8 md:px-8 lg:px-[max(4rem,calc((100vw-1400px)/2+4rem))] lg:[--step:min(32vw,440px)] [@media(max-height:559px)]:!transform-none [@media(max-height:559px)]:flex-wrap [@media(max-height:559px)]:gap-y-8"
        >
          {/* Dotted line, with the travelled part in copper. */}
          <span aria-hidden className="absolute left-6 top-[7px] h-[3px] w-[calc((var(--steps)-1)*var(--step))] bg-[radial-gradient(circle,rgba(255,255,255,0.35)_1.5px,transparent_1.6px)] bg-[length:14px_3px] motion-reduce:hidden md:left-8 lg:left-[max(4rem,calc((100vw-1400px)/2+4rem))] [@media(max-height:559px)]:hidden" />
          <motion.span
            aria-hidden
            style={{ scaleX: done }}
            className="absolute left-6 top-[7.5px] h-[2px] w-[calc((var(--steps)-1)*var(--step))] origin-left bg-copper-light motion-reduce:hidden md:left-8 lg:left-[max(4rem,calc((100vw-1400px)/2+4rem))] [@media(max-height:559px)]:hidden"
          />
          {data.steps.map((step, index) => (
            <li key={index} className={cn("shrink-0 pr-8", held ? "w-[var(--step)]" : "w-1/2 lg:w-1/5")}>
              <span
                aria-hidden
                className={cn(
                  "relative block size-4 rounded-full border-2 transition-colors duration-300",
                  index <= active ? "border-copper-light bg-copper-light" : "border-white/40 bg-warm-900"
                )}
              />
              <div className={cn("transition-opacity duration-300", !held || index === active ? "opacity-100" : "opacity-75")}>
                <h3 className={cn("mt-5 font-hero text-[1.35rem] font-bold leading-tight tracking-[-0.02em]", held && "lg:text-[1.75rem]")}>
                  <span className="mr-3 text-[0.95rem] tabular-nums tracking-normal text-copper-light">{index + 1}</span>
                  {step.title}
                </h3>
                <p className="mt-2 text-base leading-relaxed text-white/75">{step.description}</p>
              </div>
            </li>
          ))}
        </motion.ol>
      </div>
    </section>
  );
}
