"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { BoxLabels, BoxBoard, BoxPrint, BoxSceneHandle } from "@/components/lab/box-scene";

/**
 * Frame, controls and labels around the 3D box. three.js is fetched only when
 * the stage is about to scroll into view; until then, and wherever WebGL is
 * missing, `fallback` (the flat drawing) stands in.
 */

const TOGGLE =
  "min-h-[44px] rounded-[10px] border px-4 text-[0.8rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper";

const LABEL =
  "pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[6px] bg-white/90 px-1.5 py-0.5 text-[0.7rem] font-semibold tabular-nums text-text-primary opacity-0";

export function BoxStage({
  length,
  width,
  height,
  board,
  print,
  label,
  words,
  dimensionText,
  wallNote,
  wallCue = 0,
  startOpen = false,
  fallback,
  className = "h-[300px] sm:h-[340px] lg:h-[260px]",
}: {
  /** Millimetres. */
  length: number;
  width: number;
  height: number;
  board: BoxBoard;
  print: BoxPrint;
  /** Plain description of the box for screen readers. */
  label: string;
  /** Words printed on the front, in place of the sample artwork text. */
  words?: string;
  /** Leave out to draw the box without measurements. */
  dimensionText?: { length: string; width: string; height: string };
  wallNote: string;
  /** Change this to zoom in on the wall from outside. */
  wallCue?: number;
  startOpen?: boolean;
  fallback: ReactNode;
  /** Height of the frame. */
  className?: string;
}) {
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const lengthLabel = useRef<HTMLSpanElement>(null);
  const widthLabel = useRef<HTMLSpanElement>(null);
  const heightLabel = useRef<HTMLSpanElement>(null);
  const handle = useRef<BoxSceneHandle | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");
  const [open, setOpen] = useState(startOpen);
  const [wall, setWall] = useState(false);

  const [seenCue, setSeenCue] = useState(wallCue);
  if (wallCue !== seenCue) {
    setSeenCue(wallCue);
    setWall(true);
  }

  const dimensions = Boolean(dimensionText);
  const state = { length, width, height, board, print, words, dimensions, open, wall };
  const latest = useRef(state);
  useEffect(() => {
    latest.current = { length, width, height, board, print, words, dimensions, open, wall };
    handle.current?.update(latest.current);
  }, [length, width, height, board, print, words, dimensions, open, wall]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;

    const start = async () => {
      try {
        const { createBoxScene } = await import("@/components/lab/box-scene");
        if (cancelled) return;
        const labels: BoxLabels = {
          length: lengthLabel.current!,
          width: widthLabel.current!,
          height: heightLabel.current!,
        };
        handle.current = createBoxScene(el, labels, latest.current, {
          reducedMotion: Boolean(reduced),
          font: getComputedStyle(el).fontFamily,
          onLost: () => {
            handle.current?.dispose();
            handle.current = null;
            setStatus("failed");
          },
        });
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void start();
      },
      { rootMargin: "400px" }
    );
    near.observe(el);

    return () => {
      cancelled = true;
      near.disconnect();
      handle.current?.dispose();
      handle.current = null;
    };
  }, [reduced]);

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
    <div>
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
          "relative w-full touch-pan-y select-none overflow-hidden rounded-[10px] border border-charcoal/10 bg-white font-hero",
          className,
          "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper",
          ready && "cursor-grab active:cursor-grabbing"
        )}
      >
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center">{fallback}</div>
        )}
        <div aria-hidden className={cn("font-body", !ready && "hidden")}>
          <span ref={lengthLabel} className={LABEL}>{dimensionText?.length}</span>
          <span ref={widthLabel} className={LABEL}>{dimensionText?.width}</span>
          <span ref={heightLabel} className={LABEL}>{dimensionText?.height}</span>
        </div>
        {wall && (
          <p className="pointer-events-none absolute bottom-3 left-3 rounded-[6px] bg-white/90 px-2.5 py-1.5 font-body text-[0.75rem] font-semibold text-text-primary">
            {wallNote}
          </p>
        )}
      </div>

      {ready && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOpen(!(open || wall));
              setWall(false);
            }}
            className={cn(TOGGLE, "border-charcoal/15 text-text-secondary hover:border-copper hover:text-copper")}
          >
            {open || wall ? "Close the box" : "Open the box"}
          </button>
          <button
            type="button"
            onClick={() => setWall(!wall)}
            aria-pressed={wall}
            className={cn(
              TOGGLE,
              wall
                ? "border-copper bg-copper/[0.06] text-copper-dark"
                : "border-charcoal/15 text-text-secondary hover:border-copper hover:text-copper"
            )}
          >
            See the wall
          </button>
          <span className="ml-auto text-[0.75rem] text-text-muted">Drag to turn</span>
        </div>
      )}
    </div>
  );
}
