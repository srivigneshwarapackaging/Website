"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { BoxSceneHandle } from "@/components/lab/box-scene";
import { GOODS, type Enquiry } from "./enquiry";

const BOARDS = { "": "C", "3": "C", "5": "BC", "7": "ABC", diecut: "mailer" } as const;
const SURFACE = { floor: "#f3ece1", line: "#dfd3c0", background: "#f3ece1" };

/**
 * The visitor's own box: their name printed on it, shaped by what they pack
 * and piled up with the quantity. A photo stands in until three.js arrives,
 * and stays where 3D is not available.
 */
export function NameBox({ enquiry, load, sent }: { enquiry: Enquiry; load: boolean; sent: boolean }) {
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const handle = useRef<BoxSceneHandle | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [ready, setReady] = useState(false);

  const state = {
    ...GOODS[enquiry.goods || "food"].box,
    board: BOARDS[enquiry.ply],
    print: "one-color" as const,
    words: enquiry.name.trim().toUpperCase().slice(0, 26) || "YOUR NAME",
    open: false,
    wall: false,
    dimensions: false,
    product: null,
    stack: Math.max(0, enquiry.quantity - 1),
  };
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
    handle.current?.update(state);
  });

  useEffect(() => {
    const el = host.current;
    if (!el || !load) return;
    let cancelled = false;
    void (async () => {
      try {
        const { createBoxScene } = await import("@/components/lab/box-scene");
        await document.fonts.ready;
        if (cancelled) return;
        const [length, width, height] = labels.current;
        handle.current = createBoxScene(el, { length: length!, width: width!, height: height! }, latest.current, {
          reducedMotion: Boolean(reduced),
          font: getComputedStyle(el).fontFamily,
          surface: SURFACE,
          onStack: () => {},
          onLost: () => {
            handle.current?.dispose();
            handle.current = null;
            setReady(false);
          },
        });
        setReady(true);
      } catch {
        // The photo is already there.
      }
    })();
    return () => {
      cancelled = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, [load, reduced]);

  // One full turn to show the finished box off.
  useEffect(() => {
    if (sent) handle.current?.turnBy(Math.PI * 2, 0);
  }, [sent]);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    handle.current?.turnBy(
      (event.clientX - drag.current.x) * 0.009,
      event.pointerType === "touch" ? 0 : (event.clientY - drag.current.y) * 0.006
    );
    drag.current = { x: event.clientX, y: event.clientY };
  };
  const endDrag = () => {
    drag.current = null;
  };

  return (
    <div
      ref={host}
      aria-hidden
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      className={cn("absolute inset-0 touch-pan-y select-none font-hero", ready && "cursor-grab active:cursor-grabbing")}
    >
      {!ready && (
        <Image
          src="/materials/hero-kraft-box.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="object-cover object-[78%_50%]"
        />
      )}
      {[0, 1, 2].map((i) => (
        <span key={i} ref={(el) => { labels.current[i] = el; }} className="hidden" />
      ))}
    </div>
  );
}
