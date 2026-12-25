"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Image from "next/image";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { BoxSceneHandle, BoxState, Surface } from "@/components/lab/box-scene";

/**
 * The 3D box as an illustration: fills its parent and follows `state`. It is
 * fetched when it comes near the screen. A photo stands in until then, and
 * stays where 3D is not available.
 */
export function SceneBox({
  state,
  surface,
  photo,
  photoClassName,
  spin = false,
}: {
  state: BoxState;
  surface?: Surface;
  photo: string;
  photoClassName?: string;
  /** Turning this on gives the box one full turn. */
  spin?: boolean;
}) {
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const handle = useRef<BoxSceneHandle | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);

  const latest = useRef(state);
  const look = useRef(surface);
  useEffect(() => {
    latest.current = state;
    handle.current?.update(state);
  });

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "900px" });
    watcher.observe(host.current!);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const el = host.current;
    if (!el || !near) return;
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
          surface: look.current,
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
  }, [near, reduced]);

  useEffect(() => {
    if (spin) handle.current?.turnBy(Math.PI * 2, 0);
  }, [spin]);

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
          src={photo}
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 100vw"
          className={cn("object-cover", photoClassName)}
        />
      )}
      {[["L", state.length], ["W", state.width], ["H", state.height]].map(([name, mm], i) => (
        <span
          key={name}
          ref={(el) => {
            labels.current[i] = el;
          }}
          className="pointer-events-none absolute left-0 top-0 whitespace-nowrap rounded-[6px] bg-warm-900/85 px-1.5 py-0.5 font-body text-[0.75rem] font-semibold tabular-nums text-white opacity-0"
        >
          {name} {mm} mm
        </span>
      ))}
    </div>
  );
}
