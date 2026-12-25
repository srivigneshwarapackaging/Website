"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Board, Print, Size } from "@/lib/box-lab";
import type { BoxSceneHandle } from "@/components/lab/box-scene";

/**
 * The bench: the 3D box, its measurements and the buttons that open it up.
 * three.js is fetched after the page itself is ready. Until then, and wherever
 * WebGL is missing, a flat drawing in the right proportions stands in.
 */

/** "product" shows the goods before there is a box, "paper" the kraft reel. */
export type BenchView = "product" | "paper" | "closed" | "open" | "wall";

const LABEL =
  "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[6px] bg-warm-900/85 px-1.5 py-0.5 text-[0.75rem] font-semibold tabular-nums text-white opacity-0";

export function BenchStage({
  size,
  board,
  print,
  product,
  stack,
  view,
  onView,
  onStack,
  label,
  measurements,
  wallNote,
  gridNote,
  paperNote,
  dimensions,
  className,
}: {
  size: Size;
  board: Board;
  print: Print;
  product: Size | null;
  stack: number;
  view: BenchView;
  onView: (view: BenchView) => void;
  onStack: (count: number) => void;
  /** Plain description for screen readers. */
  label: string;
  measurements: { length: string; width: string; height: string };
  wallNote: string;
  gridNote: string;
  paperNote: string;
  /** Off until the size has been worked out. */
  dimensions: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const lengthLabel = useRef<HTMLSpanElement>(null);
  const widthLabel = useRef<HTMLSpanElement>(null);
  const heightLabel = useRef<HTMLSpanElement>(null);
  const handle = useRef<BoxSceneHandle | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

  const state = {
    ...size,
    board,
    print,
    product,
    stack,
    open: view === "open" || view === "product",
    shell: view !== "product",
    wall: view === "wall",
    dimensions: dimensions && stack === 0,
  };
  const latest = useRef(state);
  const report = useRef(onStack);
  useEffect(() => {
    latest.current = state;
    report.current = onStack;
    handle.current?.update(state);
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    void (async () => {
      try {
        const { createBoxScene } = await import("@/components/lab/box-scene");
        if (cancelled) return;
        handle.current = createBoxScene(
          el,
          { length: lengthLabel.current!, width: widthLabel.current!, height: heightLabel.current! },
          latest.current,
          {
            reducedMotion: Boolean(reduced),
            font: getComputedStyle(el).fontFamily,
            onStack: (count) => report.current(count),
            onLost: () => {
              handle.current?.dispose();
              handle.current = null;
              setStatus("failed");
            },
          }
        );
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    })();
    return () => {
      cancelled = true;
      handle.current?.dispose();
      handle.current = null;
    };
  }, [reduced]);

  // Without the 3D box nothing lands, so the test reports its result at once.
  useEffect(() => {
    if (status === "failed") report.current(stack);
  }, [status, stack]);

  // `touch-action: pan-y` leaves vertical swipes to the page, so a finger can
  // turn the box sideways without trapping the scroll.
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
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const turns: Record<string, [number, number]> = {
      ArrowLeft: [-0.25, 0],
      ArrowRight: [0.25, 0],
      ArrowUp: [0, -0.15],
      ArrowDown: [0, 0.15],
    };
    const turn = turns[event.key];
    if (!turn) return;
    event.preventDefault();
    handle.current?.turnBy(...turn);
  };

  const ready = status === "ready";

  return (
    <div className={cn("relative overflow-hidden bg-warm-900", className)}>
      <div
        ref={host}
        role="group"
        aria-label={ready ? `${label} Use the arrow keys to turn it.` : label}
        tabIndex={ready ? 0 : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
        className={cn(
          "absolute inset-0 touch-pan-y select-none font-hero focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-copper-light",
          ready && "cursor-grab active:cursor-grabbing"
        )}
      >
        {!ready && <FlatBox size={size} />}
        <div aria-hidden className={cn("font-body", !ready && "hidden")}>
          <span ref={lengthLabel} className={LABEL}>{measurements.length}</span>
          <span ref={widthLabel} className={LABEL}>{measurements.width}</span>
          <span ref={heightLabel} className={LABEL}>{measurements.height}</span>
        </div>
      </div>

      <Image
        src="/materials/kraft-roll.webp"
        alt=""
        fill
        sizes="(min-width: 1024px) 55vw, 100vw"
        className={cn(
          "pointer-events-none object-cover transition-opacity duration-500",
          view === "paper" ? "opacity-100" : "opacity-0"
        )}
      />
      {(ready || view === "paper") && (
        <>
          <div
            role="group"
            aria-label="View"
            className="absolute left-4 top-4 flex gap-1 rounded-[10px] bg-warm-900/85 p-1 lg:left-6 lg:top-6"
          >
            {(
              [
                ["closed", "Closed"],
                ["open", "Open"],
                ["wall", "Wall"],
              ] as const
            ).map(([id, text]) => (
              <button
                key={id}
                type="button"
                onClick={() => onView(id)}
                aria-pressed={view === id}
                className={cn(
                  "min-h-[40px] rounded-[7px] px-3.5 text-[0.8rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper-light",
                  view === id ? "bg-white text-charcoal" : "text-white/75 hover:text-white"
                )}
              >
                {text}
              </button>
            ))}
          </div>
          <p className="pointer-events-none absolute bottom-3 left-4 rounded-[6px] bg-warm-900/85 px-2 py-1 text-[0.75rem] text-white/75 lg:bottom-5 lg:left-6">
            {view === "paper" ? paperNote : view === "wall" ? wallNote : gridNote}
          </p>
        </>
      )}
    </div>
  );
}

function FlatBox({ size }: { size: Size }) {
  const max = Math.max(size.length, size.width, size.height, 1);
  const w = Math.max(0.12, size.length / max) * 100;
  const d = Math.max(0.12, size.width / max) * 100;
  const h = Math.max(0.12, size.height / max) * 100;
  // Isometric: length runs to the left of the near corner, width to the right.
  const [lx, ly, rx, ry] = [-w * 0.87, -w * 0.5, d * 0.87, -d * 0.5];
  const points = (list: number[][]) => list.map((pair) => pair.join()).join(" ");
  return (
    <svg viewBox="-110 -165 220 230" className="absolute inset-0 m-auto h-[62%] w-[62%]" aria-hidden>
      <g transform={`translate(${-(lx + rx) / 2} ${h / 2})`} stroke="#8B5A2B" strokeLinejoin="round">
        <polygon points={points([[0, 0], [lx, ly], [lx, ly - h], [0, -h]])} fill="#C9A073" />
        <polygon points={points([[0, 0], [rx, ry], [rx, ry - h], [0, -h]])} fill="#A87B49" />
        <polygon points={points([[0, -h], [lx, ly - h], [lx + rx, ly + ry - h], [rx, ry - h]])} fill="#DDB98E" />
      </g>
    </svg>
  );
}
