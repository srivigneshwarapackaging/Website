"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/design-system/Eyebrow";
import { BoxStage } from "@/components/lab/BoxStage";

/**
 * Board & flute explorer — §18
 * One question answered: what does the wall of the box actually look like, and
 * what does each flute profile do. The box is the same 3D model as step 03;
 * picking a profile zooms in on its cut edge. Both it and the cross-section
 * use the wave count and thickness listed below.
 *
 * The ECT and burst figures below are published reference ranges for each
 * flute profile, not measurements of a specific order — the copy says so.
 */

export interface FluteProfile {
  id: string;
  name: string;
  short: string;
  thickness: string;
  frequency: string;
  flutesPerMeter: number;
  ectRating: string;
  burstIndex: string;
  bestFor: string;
  /** Which board the 3D box is drawn in. */
  board: "B" | "C" | "E" | "BC";
  layers: string;
  /** From the outside in: waves per metre and depth in mm. */
  waves: { perMeter: number; depth: number }[];
}

export const FLUTE_PROFILES: FluteProfile[] = [
  {
    id: "c-flute",
    name: "C-flute",
    short: "The default",
    thickness: "3.8 mm",
    frequency: "Medium flute",
    flutesPerMeter: 128,
    ectRating: "32 – 44 ECT",
    burstIndex: "200 – 275 psi",
    bestFor: "Standard shipping cartons, FMCG goods, master packaging.",
    board: "C",
    layers: "2 liners, 1 flute, about 4 mm",
    waves: [{ perMeter: 128, depth: 3.8 }],
  },
  {
    id: "b-flute",
    name: "B-flute",
    short: "Puncture resistance",
    thickness: "2.8 mm",
    frequency: "Fine flute",
    flutesPerMeter: 164,
    ectRating: "32 – 40 ECT",
    burstIndex: "175 – 250 psi",
    bestFor: "High-graphic retail boxes, canned foods, die-cut mailers.",
    board: "B",
    layers: "2 liners, 1 flute, about 3 mm",
    waves: [{ perMeter: 164, depth: 2.8 }],
  },
  {
    id: "e-flute",
    name: "E-flute",
    short: "Thin wall, fine print",
    thickness: "1.5 mm",
    frequency: "Micro flute",
    flutesPerMeter: 295,
    ectRating: "26 – 32 ECT",
    burstIndex: "150 – 200 psi",
    bestFor: "Premium e-commerce mailers, cosmetics, electronics, retail packs.",
    board: "E",
    layers: "2 liners, 1 fine flute, about 1.5 mm",
    waves: [{ perMeter: 295, depth: 1.5 }],
  },
  {
    id: "bc-flute",
    name: "BC-flute",
    short: "Double wall",
    thickness: "6.6 mm",
    frequency: "Heavy-duty combination",
    flutesPerMeter: 292,
    ectRating: "48 – 71 ECT",
    burstIndex: "350 – 500 psi",
    bestFor: "Industrial machinery, automotive parts, export bulk containers.",
    board: "BC",
    layers: "3 liners, 2 flutes, about 7 mm",
    waves: [{ perMeter: 164, depth: 2.8 }, { perMeter: 128, depth: 3.8 }],
  },
];

/**
 * End-on view of the board. Every profile is drawn at the same scale, so a
 * fine flute looks fine and a double wall looks twice the board.
 */
function CrossSection({ profile, className }: { profile: FluteProfile; className?: string }) {
  const span = 60; // mm of board shown
  const liner = 0.35;
  const paper = 0.28;
  const lines: number[] = [];
  const paths: string[] = [];
  let y = 0;
  for (const wave of profile.waves) {
    lines.push(y);
    const top = y + liner;
    const mid = top + wave.depth / 2;
    const swing = wave.depth / 2 - paper / 2;
    const points: string[] = [];
    for (let x = 0; x <= span; x += 0.25) {
      const at = mid - Math.cos((x / 1000) * wave.perMeter * Math.PI * 2) * swing;
      points.push(`${x} ${at.toFixed(3)}`);
    }
    paths.push(`M${points.join("L")}`);
    y = top + wave.depth;
  }
  lines.push(y);
  const total = y + liner;
  const frame = 8;

  return (
    <svg
      viewBox={`0 ${(total - frame) / 2} ${span} ${frame}`}
      className={cn("block w-full", className)}
      role="img"
      aria-label={`${profile.name} from the side: ${profile.layers}`}
    >
      {paths.map((d) => (
        <path key={d.slice(0, 40)} d={d} fill="none" stroke="#A5632A" strokeWidth={paper} strokeLinejoin="round" />
      ))}
      {lines.map((top) => (
        <rect key={top} x="0" y={top} width={span} height={liner} fill="#8B5A2B" />
      ))}
    </svg>
  );
}

export function BoxCustomizer3D({ className }: { className?: string }) {
  const [selectedFlute, setSelectedFlute] = useState<FluteProfile>(FLUTE_PROFILES[0]);
  const [picks, setPicks] = useState(0);

  const specs = [
    { term: "Board caliper", value: selectedFlute.thickness },
    { term: "Flute profile", value: selectedFlute.frequency },
    { term: "Flutes per metre", value: String(selectedFlute.flutesPerMeter) },
    { term: "Edge crush (ECT)", value: selectedFlute.ectRating },
    { term: "Burst index", value: selectedFlute.burstIndex },
  ];

  return (
    <div className={cn(className)}>
      {/* Header */}
      <div className="max-w-2xl">
        <Eyebrow>Step 02 · Board &amp; flute</Eyebrow>
        <h2 className="font-hero text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-text-primary">
          What the wall of the box is made of.
        </h2>
        <p className="mt-4 text-base leading-relaxed text-text-secondary">
          Flute is the wave between the liners. A finer flute prints better; a
          deeper flute carries more. Pick a profile to see its cut edge up close.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <BoxStage
            length={300}
            width={220}
            height={200}
            board={selectedFlute.board}
            print="one-color"
            words="SRI VIGNESHWARA"
            label={`Corrugated box in ${selectedFlute.name}.`}
            wallNote={`${selectedFlute.name}: ${selectedFlute.layers}`}
            wallCue={picks}
            startOpen
            fallback={<CrossSection profile={selectedFlute} className="max-w-md px-6" />}
            className="h-[320px] md:h-[420px]"
          />
        </div>

        {/* Profile picker + specification */}
        <div className="lg:col-span-5">
          <h3 className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-text-muted">
            Flute profile
          </h3>

          <div className="mt-4 grid grid-cols-2 gap-2">
            {FLUTE_PROFILES.map((flute) => {
              const isActive = selectedFlute.id === flute.id;
              return (
                <button
                  key={flute.id}
                  type="button"
                  onClick={() => {
                    setSelectedFlute(flute);
                    setPicks((count) => count + 1);
                  }}
                  aria-pressed={isActive}
                  className={cn(
                    "flex min-h-[64px] flex-col items-start justify-center rounded-[10px] border px-4 py-3 text-left transition-colors duration-[250ms] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper",
                    isActive
                      ? "border-copper bg-copper/[0.05]"
                      : "border-charcoal/12 hover:border-copper/45"
                  )}
                >
                  <span
                    className={cn(
                      "text-[0.85rem] font-semibold",
                      isActive ? "text-copper-dark" : "text-text-primary"
                    )}
                  >
                    {flute.name}
                  </span>
                  <span className="mt-0.5 text-[0.7rem] leading-snug text-text-muted">
                    {flute.short}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cross-section */}
          <div className="mt-6 rounded-[10px] border border-charcoal/10 bg-white p-5">
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-text-muted">
                Cross-section
              </span>
              <span className="text-[0.7rem] font-semibold tabular-nums text-copper">
                {selectedFlute.flutesPerMeter} flutes / m
              </span>
            </div>

            <CrossSection profile={selectedFlute} className="mt-4" />

            <p className="mt-4 text-[0.85rem] leading-relaxed text-text-secondary">
              {selectedFlute.bestFor}
            </p>
          </div>

          {/* Reference figures */}
          <dl className="mt-6 divide-y divide-charcoal/8 border-t border-charcoal/10 text-[0.8rem]">
            {specs.map((row) => (
              <div
                key={row.term}
                className="flex items-baseline justify-between gap-4 py-2.5"
              >
                <dt className="text-text-muted">{row.term}</dt>
                <dd className="text-right font-semibold tabular-nums text-text-primary">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>

          <p className="mt-4 text-[0.75rem] leading-relaxed text-text-muted">
            Published reference ranges for each flute profile. Your final
            specification is confirmed against your product and load.
          </p>
        </div>
      </div>
    </div>
  );
}
