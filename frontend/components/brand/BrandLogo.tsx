"use client";

import { SiteImage as Image } from "@/components/design-system/SiteImage";
import { cn } from "@/lib/utils";

/** Isometric SVP cube — S on top, V on the left face, P on the right. */
const CUBE = { src: "/brand/svp-cube.png", width: 232, height: 264 } as const;

export function BrandMark({
  size = 36,
  className,
}: {
  /** Rendered height in px; width follows the cube's aspect ratio. */
  size?: number;
  className?: string;
  /** Kept for callers of the old SVG mark; no longer used. */
  gradientId?: string;
}) {
  return (
    <Image
      src={CUBE.src}
      alt=""
      aria-hidden
      width={CUBE.width}
      height={CUBE.height}
      className={cn("w-auto shrink-0", className)}
      style={{ height: size }}
    />
  );
}

function BrandWordmark({
  className,
  compact,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn("flex flex-col leading-none", className)}>
      <span
        className={cn(
          "font-body font-bold uppercase tracking-[0.22em] text-kraft",
          compact ? "text-[8px]" : "text-[9px] md:text-[10px]"
        )}
      >
        Sri Vigneshwara
      </span>
      <span
        className={cn(
          "mt-1 font-body font-semibold uppercase tracking-[0.38em] text-kraft-light/90",
          compact ? "text-[7px]" : "text-[8px] md:text-[9px]"
        )}
      >
        Packaging
      </span>
      <span
        aria-hidden
        className={cn(
          "mt-1.5 h-px bg-emerald-800/80",
          compact ? "w-10" : "w-12 md:w-14"
        )}
      />
    </span>
  );
}

export function BrandLogo({
  logoUrl,
  variant = "header",
  className,
  onDark = false,
}: {
  logoUrl?: string;
  variant?: "header" | "footer" | "mark";
  className?: string;
  onDark?: boolean;
}) {
  if (logoUrl?.trim()) {
    const h = variant === "footer" ? 40 : variant === "mark" ? 32 : 36;
    return (
      <Image
        src={logoUrl}
        alt="Sri Vigneshwara Packaging"
        width={variant === "footer" ? 180 : 140}
        height={h}
        className={cn("h-auto w-auto object-contain", className)}
        style={{ maxHeight: h }}
        priority={variant === "header"}
      />
    );
  }

  if (variant === "mark") {
    return <BrandMark size={32} className={className} />;
  }

  const markSize = variant === "footer" ? 52 : 42;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-3.5",
        onDark && "text-kraft-light",
        className
      )}
    >
      <BrandMark size={markSize} />
      <BrandWordmark compact={variant === "header"} />
    </span>
  );
}
