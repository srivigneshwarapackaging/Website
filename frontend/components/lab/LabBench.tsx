"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import { useBoxSpecStore } from "@/store/useBoxSpecStore";
import { BenchStage, type BenchView } from "@/components/lab/BenchStage";
import { Choice, Group, Measure, UnitSwitch } from "@/components/lab/controls";
import {
  BFS,
  BOARDS,
  FLUTES,
  GOODS,
  PLIES,
  PRINTS,
  ROOMS,
  USES,
  advise,
  boardFor,
  boxGrams,
  burstNeeded,
  burstOf,
  fitBox,
  format,
  formatSize,
  gridCell,
  gsmsFor,
  isComplete,
  stackEstimate,
  suggestFlute,
  suggestPaper,
  toUnit,
  type Flute,
  type Goods,
  type Paper,
  type Ply,
  type Print,
  type Room,
  type Size,
  type Unit,
  type Use,
} from "@/lib/box-lab";

/**
 * The Lab, as one flow, in the order a box maker works: what the box is for
 * and what it weighs, the paper, the flute, the dimensions, the print, and
 * then the finished specification, tested and ordered. All on the same box,
 * which never leaves the screen.
 *
 * Every step can be opened in any order. Each one starts from a suggestion
 * that follows the earlier answers until the customer overrides it.
 */

const STEPS = [
  { id: "purpose", label: "Purpose", next: "", view: "product" },
  { id: "paper", label: "Paper", next: "Choose the paper", view: "paper" },
  { id: "flute", label: "Flute", next: "Choose the flute", view: "wall" },
  { id: "size", label: "Size", next: "Set the size", view: "open" },
  { id: "print", label: "Print", next: "Choose the print", view: "closed" },
  { id: "finish", label: "Finish", next: "See your box", view: "closed" },
  { id: "order", label: "Finish", next: "Order this box", view: "closed" },
] as const;
const SIZE_STEP = 3;
const RAIL = STEPS.slice(0, 6);

const QUANTITIES = [500, 1000, 2500, 5000, 10000, 25000];

const PRIMARY =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-copper px-6 text-[0.9rem] font-semibold text-white transition-colors duration-200 hover:bg-copper-dark focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-charcoal/15 bg-white px-6 text-[0.9rem] font-semibold text-text-primary transition-colors duration-200 hover:border-copper hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper";
const TEXT_BUTTON =
  "min-h-[44px] text-left text-[0.875rem] font-semibold text-copper underline underline-offset-4 hover:text-copper-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper";

export function LabBench({ phone, whatsappMessage }: { phone: string; whatsappMessage?: string }) {
  const [step, setStep] = useState(0);
  const [view, setView] = useState<BenchView>("product");
  const [unit, setUnit] = useState<Unit>("mm");

  const [use, setUse] = useState<Use>("parcel");
  const [goods, setGoods] = useState<Goods>("food");
  const [kg, setKg] = useState(8);
  // What the customer chose over the suggestion; null while they follow it.
  const [ownPaper, setOwnPaper] = useState<Partial<Paper>>({});
  const [ownPly, setOwnPly] = useState<Ply | null>(null);
  const [ownFlute, setOwnFlute] = useState<Flute | null>(null);
  const [ownRoom, setOwnRoom] = useState<Room | null>(null);
  const [ownSize, setOwnSize] = useState<Size | null>(null);
  const [product, setProduct] = useState<Size>({ length: 340, width: 240, height: 180 });
  /** They came with a box size and no product to measure. */
  const [boxOnly, setBoxOnly] = useState(false);
  const [print, setPrint] = useState<Print>("one-color");
  const [quantity, setQuantity] = useState(1000);
  /** The construction they last saw on the flute step. */
  const [seenPly, setSeenPly] = useState<Ply | null>(null);
  /** Boxes to drop on the pile while the test runs; null when it is not running. */
  const [testing, setTesting] = useState<number | null>(null);
  const [landed, setLanded] = useState(0);

  const fluteAdvice = suggestFlute(goods, use);
  const flute = ownFlute ?? fluteAdvice.flute;
  const room = ownRoom ?? GOODS[goods].room;
  const sizeFor = (ply: Ply) => ownSize ?? fitBox(product, room, boardFor(ply, flute));
  // The ply is judged on the suggested flute, so trying another flute never
  // changes the number of layers under the customer's hand.
  const advice = advise(kg, use, sizeFor, fluteAdvice.flute);
  const ply = ownPly ?? advice.ply;
  const board = boardFor(ply, flute);
  const size = sizeFor(ply);

  const paperAdvice = suggestPaper(kg, use, ply);
  const gsms = gsmsFor(ply);
  const paper: Paper = {
    gsm: ownPaper.gsm && gsms.includes(ownPaper.gsm) ? ownPaper.gsm : paperAdvice.gsm,
    bf: ownPaper.bf ?? paperAdvice.bf,
  };
  const burst = burstOf(paper, ply);
  const needed = burstNeeded(kg, use, ply);
  const weakPaper = burst < needed;

  const stack = stackEstimate(size, board, kg, burst / PLIES[ply].burst[0]);
  const { maxKg } = PLIES[ply];
  const tooHeavy = maxKg !== null && kg > maxKg;
  const grams = boxGrams(size, ply, flute, paper);
  const complete = isComplete(size) && kg > 0 && (boxOnly || ownSize !== null || isComplete(product));
  const tooSmall =
    !boxOnly &&
    ownSize !== null &&
    (product.length + 2 * BOARDS[board].mm > size.length ||
      product.width + 2 * BOARDS[board].mm > size.width ||
      product.height + 4 * BOARDS[board].mm > size.height);

  // Any change to the box ends a running test: its result no longer applies.
  const key = [size.length, size.width, size.height, board, kg, burst].join();
  const [testedKey, setTestedKey] = useState(key);
  if (testedKey !== key) {
    setTestedKey(key);
    setTesting(null);
  }

  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const go = (index: number) => {
    moved.current = true;
    if (STEPS[step].id === "flute") setSeenPly(ply);
    if (index < 2) setSeenPly(null);
    setStep(index);
    setView(STEPS[index].view);
    setTesting(null);
  };
  useEffect(() => {
    if (!moved.current) return;
    heading.current?.focus({ preventScroll: true });
    // Only pull the page back when the top of the panel is hidden, by the
    // header on wide screens or by the bench on narrow ones.
    const el = panel.current;
    if (el && el.getBoundingClientRect().top < parseFloat(getComputedStyle(el).scrollMarginTop) - 1) {
      el.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [step]);

  const onStack = useCallback((count: number) => setLanded(count), []);

  const plyName = ply === "3" ? `${PLIES[ply].label}, ${FLUTES[flute].label}` : PLIES[ply].label;
  const paperName = `${paper.gsm} GSM, ${paper.bf} BF`;
  const spec = [
    `Used for: ${USES[use].label}`,
    `Packing: ${GOODS[goods].label}, ${format(kg)} kg packed`,
    `Paper: ${paperName} kraft`,
    `Board: ${plyName}`,
    `Outside size: ${formatSize(size, unit)} (L × W × H)`,
    !boxOnly && isComplete(product) ? `Product size: ${formatSize(product, unit)}` : "",
    `Printing: ${PRINTS[print].label}`,
    `Quantity: ${quantity.toLocaleString("en-IN")} boxes`,
    `Estimated bursting strength: ${Math.round(burst)} psi`,
    stack ? `Estimated stack: ${stack.capped ? "10 or more" : stack.high} high` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const summary: [string, string][] = [
    ["For", `${USES[use].label}, ${format(kg)} kg`],
    ["Paper", `${paperName} kraft`],
    ["Board", plyName],
    ["Outside size", formatSize(size, unit)],
    ["Print", PRINTS[print].label],
  ];

  /** The size can call for more layers than were shown on the flute step. */
  const plyMoved = seenPly !== null && seenPly !== ply && (
    <p role="status" className="rounded-[10px] bg-copper/[0.08] px-4 py-3 text-[0.9rem] leading-relaxed text-text-primary">
      At this size we suggest {PLIES[ply].short} instead of {PLIES[seenPly].short}, so the paper has changed to{" "}
      {paperName} too.
    </p>
  );

  const steps: Record<(typeof STEPS)[number]["id"], ReactNode> = {
    purpose: (
      <Step
        ref={heading}
        title="What is the box for?"
        text="Tell us the job and the weight. The Lab works out the paper, the flute and the size from there."
      >
        <Group label="Where is it going?">
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(USES) as Use[]).map((id) => (
              <Choice key={id} active={use === id} onClick={() => setUse(id)} title={USES[id].label} hint={USES[id].hint} />
            ))}
          </div>
        </Group>
        <Group label="What goes in it?">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(GOODS) as Goods[]).map((id) => (
              <Pill key={id} active={goods === id} onClick={() => setGoods(id)}>
                {GOODS[id].label}
              </Pill>
            ))}
          </div>
        </Group>
        <Group label="How much weight goes in one box?">
          <div className="max-w-[12rem]">
            <Measure label="Packed weight" value={kg} onChange={setKg} unit="kg" />
          </div>
        </Group>
      </Step>
    ),

    paper: (
      <Step
        ref={heading}
        title="The paper it is made from."
        text={`For ${format(kg)} kg we suggest ${paperAdvice.gsm} GSM kraft with a BF of ${paperAdvice.bf}.`}
      >
        <Group label="GSM" hint="how heavy the paper is">
          <div className="flex flex-wrap gap-2">
            {gsms.map((gsm) => (
              <Pill
                key={gsm}
                active={paper.gsm === gsm}
                suggested={gsm === paperAdvice.gsm}
                onClick={() => {
                  setOwnPaper((now) => ({ ...now, gsm: gsm === paperAdvice.gsm ? undefined : gsm }));
                  setView("paper");
                }}
              >
                {gsm}
              </Pill>
            ))}
          </div>
        </Group>
        <Group label="BF" hint="burst factor: how hard it is to tear through">
          <div className="flex flex-wrap gap-2">
            {BFS.map((bf) => (
              <Pill
                key={bf}
                active={paper.bf === bf}
                suggested={bf === paperAdvice.bf}
                onClick={() => {
                  setOwnPaper((now) => ({ ...now, bf: bf === paperAdvice.bf ? undefined : bf }));
                  setView("paper");
                }}
              >
                {bf}
              </Pill>
            ))}
          </div>
        </Group>
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-[0.9rem] font-semibold text-text-primary">Bursting strength of the board</p>
            <p className="font-hero text-2xl font-bold tabular-nums tracking-[-0.02em] text-text-primary">
              {Math.round(burst)} psi
            </p>
          </div>
          {/* The mark is what this load needs; the bar runs to one and a half times that. */}
          <div aria-hidden className="relative mt-3 h-2.5 rounded-full bg-charcoal/10">
            <div
              className={cn("h-full origin-left rounded-full transition-[width,background-color] duration-300", weakPaper ? "bg-red-600" : "bg-copper")}
              style={{ width: `${Math.min(100, (burst / needed / 1.5) * 100)}%` }}
            />
            <span className="absolute -inset-y-1 left-2/3 w-0.5 bg-charcoal" />
          </div>
          <p role="status" className={cn("mt-3 text-[0.9rem] leading-relaxed", weakPaper ? "text-red-700" : "text-text-secondary")}>
            {weakPaper
              ? `Too weak: this load needs about ${Math.round(needed)} psi. Choose a higher GSM or BF.`
              : `This load needs about ${Math.round(needed)} psi, so this paper is strong enough.`}
          </p>
        </div>
        <Facts
          rows={[
            ["More GSM", "Stiffer, heavier box"],
            ["More BF", "Stronger at the same weight"],
          ]}
        />
      </Step>
    ),

    flute: (
      <Step
        ref={heading}
        title="The flute inside the wall."
        text={
          ply === "3"
            ? `We suggest ${FLUTES[fluteAdvice.flute].label}. ${fluteAdvice.reason}`
            : ply === "diecut"
              ? "A mailer is made with E-flute, which is thin and smooth so it prints well."
              : `${PLIES[ply].short} combines ${ply === "5" ? "two flutes: B on the outside against punctures, C inside for cushioning" : "three flutes: A for cushioning, B against punctures and C to stack"}.`
        }
      >
        <Group label="Layers">
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(PLIES) as Ply[]).map((id) => (
              <Choice
                key={id}
                active={ply === id}
                onClick={() => {
                  setOwnPly(id === advice.ply ? null : id);
                  setView("wall");
                }}
                title={PLIES[id].short}
                tag={id === advice.ply ? "Suggested" : undefined}
                hint={`${PLIES[id].use}${PLIES[id].maxKg ? `. Up to\u00a0${PLIES[id].maxKg}\u00a0kg` : ""}`}
              />
            ))}
          </div>
          {tooHeavy ? (
            <p role="status" className="mt-3 text-[0.875rem] leading-relaxed text-red-700">
              {format(kg)} kg is more than the {maxKg} kg this board is rated for.
            </p>
          ) : (
            <p className="mt-3 text-[0.875rem] leading-relaxed text-text-secondary">{advice.reason}</p>
          )}
        </Group>
        <Group label={ply === "3" ? "Flute" : "Flutes in this board"} hint="what each is good for">
          <div className="grid gap-2">
            {(ply === "3" ? (["C", "B", "E"] as const) : PLIES[ply].flutes).map((id) =>
              ply === "3" ? (
                <Choice
                  key={id}
                  active={flute === id}
                  onClick={() => {
                    setOwnFlute(id === fluteAdvice.flute ? null : (id as Flute));
                    setView("wall");
                  }}
                  title={FLUTES[id].label}
                  tag={id === fluteAdvice.flute ? "Suggested" : undefined}
                  hint={`${FLUTES[id].best}. ${FLUTES[id].height}`}
                />
              ) : (
                <div key={id} className="rounded-[10px] bg-warm-50 px-4 py-3">
                  <p className="text-[0.9rem] font-semibold text-text-primary">{FLUTES[id].label}</p>
                  <p className="mt-0.5 text-[0.8rem] leading-snug text-text-secondary">
                    {FLUTES[id].best}. {FLUTES[id].height}
                  </p>
                </div>
              )
            )}
          </div>
        </Group>
      </Step>
    ),

    size: (
      <Step
        ref={heading}
        title="The dimensions."
        text={
          boxOnly
            ? "Type the outside size of your box. The box on the bench follows."
            : "Measure the product and the Lab fits the box round it. We have put a sample in; type over it with yours."
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <Pill
              active={!boxOnly}
              onClick={() => {
                setBoxOnly(false);
                setOwnSize(null);
              }}
            >
              Fit my product
            </Pill>
            <Pill
              active={boxOnly}
              onClick={() => {
                setOwnSize(size);
                setBoxOnly(true);
              }}
            >
              I know my box size
            </Pill>
          </div>
          <UnitSwitch unit={unit} onChange={setUnit} />
        </div>
        {!boxOnly && (
          <>
            <Group label="Product size">
              <SizeFields
                size={product}
                unit={unit}
                onChange={(next) => {
                  setProduct(next);
                  setOwnSize(null);
                  setView("open");
                }}
              />
            </Group>
            <Group label="Room around it">
              <div className="grid gap-2 sm:grid-cols-3">
                {(Object.keys(ROOMS) as Room[]).map((id) => (
                  <Choice
                    key={id}
                    active={!ownSize && room === id}
                    onClick={() => {
                      setOwnRoom(id === GOODS[goods].room ? null : id);
                      setOwnSize(null);
                      setView("open");
                    }}
                    title={ROOMS[id].label}
                    tag={id === GOODS[goods].room ? "Suggested" : undefined}
                    hint={ROOMS[id].hint}
                  />
                ))}
              </div>
            </Group>
          </>
        )}
        <Group label="Outside size of the box">
          <SizeFields key={boxOnly ? "own" : "fitted"} size={size} unit={unit} onChange={setOwnSize} />
          {tooSmall && (
            <p role="status" className="mt-3 text-[0.875rem] leading-relaxed text-red-700">
              Your product does not fit in this size.{" "}
              <button type="button" className="font-semibold underline underline-offset-4" onClick={() => setOwnSize(null)}>
                Fit it again
              </button>
            </p>
          )}
          {ownSize && !tooSmall && !boxOnly && (
            <button type="button" className={cn(TEXT_BUTTON, "mt-1")} onClick={() => setOwnSize(null)}>
              Go back to the fitted size
            </button>
          )}
        </Group>
        {plyMoved}
      </Step>
    ),

    print: (
      <Step
        ref={heading}
        title="What goes on the outside."
        text="The artwork on the bench is a sample. You can send yours with the order."
      >
        <Group label="Print">
          <div className="grid gap-2">
            {(Object.keys(PRINTS) as Print[]).map((id) => (
              <Choice
                key={id}
                active={print === id}
                onClick={() => {
                  setPrint(id);
                  setView("closed");
                }}
                title={PRINTS[id].label}
                hint={PRINTS[id].hint}
              />
            ))}
          </div>
        </Group>
      </Step>
    ),

    finish: (
      <Step
        ref={heading}
        title="Your box, worked out."
        text={
          advice.overRange && !ownPly
            ? advice.reason
            : "Everything the Lab suggested, with your changes. Go back to any step to adjust it."
        }
      >
        {plyMoved}
        <Facts
          rows={[
            ...summary,
            ["Bursting strength", `about ${Math.round(burst)} psi`],
            ...(grams ? ([["Empty box weighs", `about ${format(Math.round(grams / 10) * 10)} g`]] as [string, string][]) : []),
          ]}
        />
        {(weakPaper || tooHeavy) && (
          <p role="status" className="text-[0.9rem] leading-relaxed text-red-700">
            {tooHeavy
              ? `${format(kg)} kg is more than the ${maxKg} kg this board is rated for.`
              : `This paper is weaker than ${format(kg)} kg needs.`}{" "}
            <button
              type="button"
              className="font-semibold underline underline-offset-4"
              onClick={() => {
                setOwnPaper({});
                setOwnPly(null);
              }}
            >
              Use our suggestion
            </button>
          </p>
        )}
        {stack ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[0.9rem] font-semibold text-text-primary">How high can it stack?</p>
              <button
                type="button"
                className={SECONDARY}
                onClick={() => {
                  setView("closed");
                  setTesting(testing === null ? stack.high - 1 : null);
                }}
              >
                {testing === null ? "Run the stack test" : "Clear the bench"}
              </button>
            </div>
            {testing !== null && (
              <div className="mt-4">
                <Gauge
                  load={landed * kg}
                  limit={stack.workingKg}
                  done={landed >= testing}
                  high={stack.high}
                  capped={stack.capped}
                  wanted={USES[use].stack}
                  use={USES[use].noun}
                  strongest={ply === "7"}
                />
              </div>
            )}
          </div>
        ) : (
          <p className="text-[0.9rem] leading-relaxed text-text-secondary">
            This shape is outside what a standard stacking estimate covers. Tell us how you stack it and our team
            will work it out.
          </p>
        )}
        <p className="text-[0.8rem] leading-relaxed text-text-muted">
          Strengths are estimates from standard formulas, with the same paper in every layer. Our team confirms the
          final specification with you.
        </p>
      </Step>
    ),

    order: (
      <Order
        heading={heading}
        complete={complete}
        spec={spec}
        ply={ply}
        summary={summary}
        quantity={quantity}
        onQuantity={setQuantity}
        whatsappHref={whatsappUrl(
          phone,
          `${whatsappMessage?.trim() || "Hi Sri Vigneshwara Packaging, I'd like a quote for the following:"}\n\n${spec}`
        )}
        onFix={() => go(kg > 0 ? SIZE_STEP : 0)}
      />
    ),
  };

  const current = STEPS[step];
  const railStep = Math.min(step, RAIL.length - 1);
  const following = STEPS[step + 1];

  return (
    <section
      id="configure"
      aria-label="Build your box"
      className="scroll-mt-0 lg:grid lg:scroll-mt-[72px] lg:grid-cols-[minmax(0,1.2fr)_minmax(28rem,1fr)]"
    >
      <div
        className={cn(
          "z-20 self-start bg-warm-900 lg:sticky lg:top-[72px] lg:flex lg:h-[calc(100svh-72px)] lg:min-h-[540px] lg:flex-col",
          // On phones the box stays in view while it is being shaped, then
          // makes way for the keyboard on the order form.
          current.id !== "order" && "max-lg:[@media(min-height:600px)]:sticky max-lg:top-0"
        )}
      >
        <BenchStage
          className="h-[clamp(240px,38svh,360px)] lg:h-auto lg:flex-1"
          size={size}
          board={board}
          print={step > SIZE_STEP ? print : "plain"}
          dimensions={step >= SIZE_STEP}
          product={boxOnly || !isComplete(product) || tooSmall ? null : product}
          stack={testing ?? 0}
          view={view}
          onView={(next) => {
            setView(next);
            setTesting(null);
          }}
          onStack={onStack}
          label={`${plyName} box, ${formatSize(size, unit)}.`}
          measurements={{
            length: `L ${toUnit(size.length, unit)} ${unit}`,
            width: `W ${toUnit(size.width, unit)} ${unit}`,
            height: `H ${toUnit(size.height, unit)} ${unit}`,
          }}
          wallNote={`${ply === "3" ? FLUTES[flute].label : PLIES[ply].short}: ${BOARDS[board].layers}`}
          paperNote={`Kraft reel, ${paperName}`}
          gridNote={`Grid ${gridCell(size)} mm`}
        />
        <dl className="grid grid-cols-4 divide-x divide-white/10 border-t border-white/10 text-white">
          <Readout term="Board" value={ply === "3" ? `3-ply ${flute}` : PLIES[ply].short} />
          <Readout term="Paper" value={`${paper.gsm} / ${paper.bf} BF`} alert={weakPaper} />
          <Readout
            term="Load"
            value={maxKg ? `${format(kg)} / ${maxKg} kg` : `${format(kg)} kg`}
            alert={tooHeavy}
          />
          <Readout term="Stack" value={step < SIZE_STEP ? "–" : stack ? `${stack.capped ? "10+" : stack.high} high` : "Ask us"} />
        </dl>
      </div>

      <div
        ref={panel}
        className={cn(
          current.id !== "order" && "max-lg:[@media(min-height:600px)]:scroll-mt-[calc(clamp(240px,38svh,360px)+58px)]",
          "flex flex-col px-6 pb-10 pt-6 md:px-10 lg:pb-8 lg:min-h-[calc(100svh-72px)] lg:scroll-mt-[72px] lg:px-12 lg:pt-8"
        )}
      >
        <nav aria-label="Lab steps">
          <ol className="grid grid-cols-6 gap-1.5">
            {RAIL.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-current={index === railStep ? "step" : undefined}
                  className={cn(
                    "min-h-[44px] w-full border-t-2 pt-2 text-left text-[0.75rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper sm:text-[0.8rem]",
                    index === railStep
                      ? "border-copper text-text-primary"
                      : index < railStep
                        ? "border-copper/45 text-text-secondary hover:text-copper"
                        : "border-charcoal/15 text-text-muted hover:text-copper"
                  )}
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-7 flex-1">{steps[current.id]}</div>

        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <button type="button" className={SECONDARY} onClick={() => go(step - 1)}>
              Back
            </button>
          ) : (
            <span />
          )}
          {following && (
            <button type="button" className={PRIMARY} onClick={() => go(step + 1)}>
              {following.next}
              <span aria-hidden>→</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Pill({
  active,
  suggested,
  onClick,
  children,
}: {
  active: boolean;
  suggested?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex min-h-[44px] flex-col items-center justify-center rounded-[10px] border px-4 py-1 text-[0.9rem] font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper",
        active ? "border-copper bg-copper/[0.06] text-copper-dark" : "border-charcoal/12 bg-white text-text-primary hover:border-copper/50"
      )}
    >
      {children}
      {suggested && <span className="text-[0.7rem] font-semibold leading-tight text-copper">Suggested</span>}
    </button>
  );
}

function Step({
  ref,
  title,
  text,
  children,
}: {
  ref: React.Ref<HTMLHeadingElement>;
  title: string;
  text: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h2
        ref={ref}
        tabIndex={-1}
        className="font-hero text-[clamp(1.6rem,2.4vw,2.25rem)] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary outline-none"
      >
        {title}
      </h2>
      <p className="mt-3 max-w-[34rem] text-base leading-relaxed text-text-secondary">{text}</p>
      <div className="mt-6 flex flex-col gap-6">{children}</div>
    </div>
  );
}

function SizeFields({ size, unit, onChange }: { size: Size; unit: Unit; onChange: (size: Size) => void }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <Measure label="Length" value={size.length} unit={unit} onChange={(length) => onChange({ ...size, length })} />
      <Measure label="Width" value={size.width} unit={unit} onChange={(width) => onChange({ ...size, width })} />
      <Measure label="Height" value={size.height} unit={unit} onChange={(height) => onChange({ ...size, height })} />
    </div>
  );
}

function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <dl className="divide-y divide-charcoal/10 border-y border-charcoal/10">
      {rows.map(([term, value]) => (
        <div key={term} className="flex items-baseline justify-between gap-6 py-2.5 text-[0.875rem]">
          <dt className="shrink-0 text-text-muted">{term}</dt>
          <dd className="text-right font-semibold tabular-nums text-text-primary">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Readout({ term, value, alert }: { term: string; value: string; alert?: boolean }) {
  return (
    <div className="px-3 py-2.5 lg:px-6 lg:py-4">
      <dt className="text-[0.75rem] text-white/65 lg:text-[0.8rem]">{term}</dt>
      <dd
        className={cn(
          "mt-0.5 whitespace-nowrap text-[0.8rem] font-semibold tabular-nums lg:text-[1.05rem]",
          alert && "text-red-300"
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function Gauge({
  load,
  limit,
  done,
  high,
  capped,
  wanted,
  use,
  strongest,
}: {
  load: number;
  limit: number;
  done: boolean;
  high: number;
  capped: boolean;
  wanted: number;
  use: string;
  strongest: boolean;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <p className="font-hero text-3xl font-bold tabular-nums tracking-[-0.02em] text-text-primary">
          {format(load)} kg
        </p>
        <p className="text-[0.875rem] tabular-nums text-text-muted">safe limit {format(limit)} kg</p>
      </div>
      <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-charcoal/10" aria-hidden>
        <div
          className="h-full w-full origin-left rounded-full bg-copper transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${Math.min(1, load / limit)})` }}
        />
      </div>
      <p role="status" className="mt-4 min-h-[3.25rem] text-base leading-relaxed text-text-primary">
        {done &&
          `${capped ? "Stacks 10 high with load to spare." : high === 1 ? "Keep this one off the bottom of a stack." : `Stacks ${high} high. One more would pass the safe limit.`} ${
            high >= wanted
              ? `That is enough for ${use}.`
              : `We look for ${wanted} high for ${use}, so ${strongest ? "ask us about extra support" : "consider a stronger board"}.`
          }`}
      </p>
    </div>
  );
}

function Order({
  heading,
  complete,
  spec,
  ply,
  summary,
  quantity,
  onQuantity,
  whatsappHref,
  onFix,
}: {
  heading: React.Ref<HTMLHeadingElement>;
  complete: boolean;
  spec: string;
  ply: Ply;
  summary: [string, string][];
  quantity: number;
  onQuantity: (quantity: number) => void;
  whatsappHref: string;
  onFix: () => void;
}) {
  const setSpec = useBoxSpecStore((store) => store.setSpec);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [sentTo, setSentTo] = useState("");

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending" || !complete) return;
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: note.trim() ? `${spec}\n\nNote: ${note.trim()}` : spec,
          ply,
          website,
        }),
      });
      if (!response.ok) throw new Error("Failed");
      setSentTo(email.trim());
      setStatus("idle");
    } catch {
      setStatus("failed");
    }
  };

  if (sentTo) {
    return (
      <Step
        ref={heading}
        title="Your box is with our team."
        text={`We will send the quote to ${sentTo}. Reply to it with your artwork or any changes.`}
      >
        <Facts rows={[...summary, ["Quantity", `${quantity.toLocaleString("en-IN")} boxes`]]} />
        <button type="button" className={cn(TEXT_BUTTON, "self-start")} onClick={() => setSentTo("")}>
          Order another box
        </button>
      </Step>
    );
  }

  const input =
    "mt-1.5 w-full rounded-[10px] border border-charcoal/15 bg-white px-3.5 py-3 text-base text-text-primary outline-none transition-colors duration-200 focus:border-copper focus:ring-2 focus:ring-copper/15";

  return (
    <Step
      ref={heading}
      title="Order this box."
      text="Check it over, choose how many, and send it. We reply with a price; nothing is charged here."
    >
      <Facts rows={summary} />
      <Group label="How many boxes?">
        <div className="grid grid-cols-3 gap-2">
          {QUANTITIES.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => onQuantity(count)}
              aria-pressed={quantity === count}
              className={cn(
                "min-h-[44px] rounded-[10px] border text-[0.875rem] font-semibold tabular-nums transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper",
                quantity === count
                  ? "border-copper bg-copper/[0.06] text-copper-dark"
                  : "border-charcoal/12 bg-white text-text-primary hover:border-copper/50"
              )}
            >
              {count.toLocaleString("en-IN")}
              {count === 25000 && "+"}
            </button>
          ))}
        </div>
      </Group>
      {complete ? (
        <form onSubmit={send} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-[0.875rem] font-semibold text-text-primary">
              Name or company
              <input required maxLength={200} autoComplete="organization" value={name} onChange={(e) => setName(e.target.value)} className={cn(input, "font-normal")} />
            </label>
            <label className="text-[0.875rem] font-semibold text-text-primary">
              Email
              <input required type="email" maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={cn(input, "font-normal")} />
            </label>
          </div>
          <label className="text-[0.875rem] font-semibold text-text-primary">
            Anything else? <span className="font-normal text-text-muted">Optional</span>
            <textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} className={cn(input, "resize-none font-normal")} />
          </label>
          <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden />
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={status === "sending"} className={cn(PRIMARY, "flex-1 whitespace-nowrap")}>
              {status === "sending" ? "Sending…" : "Send my order request"}
            </button>
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className={cn(SECONDARY, "flex-1 whitespace-nowrap")}>
              Send on WhatsApp
            </a>
          </div>
          {status === "failed" && (
            <p role="alert" className="text-[0.875rem] leading-relaxed text-red-700">
              That did not go through. Try again, or send the same details on WhatsApp.
            </p>
          )}
          <p className="text-[0.8rem] leading-relaxed text-text-muted">
            Have artwork to attach?{" "}
            <Link href="/contact" onClick={() => setSpec({ ply, message: spec })} className="font-semibold text-copper underline underline-offset-2 hover:text-copper-dark">
              Use the full quote form
            </Link>
            , with this box filled in. We use your details to answer this request; see our{" "}
            <Link href="/privacy" className="font-semibold text-copper underline underline-offset-2 hover:text-copper-dark">
              Privacy Policy
            </Link>
            .
          </p>
        </form>
      ) : (
        <p role="status" className="text-base leading-relaxed text-text-primary">
          The box needs all three measurements and a weight before you can send it.{" "}
          <button type="button" onClick={onFix} className="font-semibold text-copper underline underline-offset-4">
            Add them
          </button>
        </p>
      )}
    </Step>
  );
}
