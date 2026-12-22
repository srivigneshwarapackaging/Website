"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { whatsappUrl } from "@/lib/whatsapp";
import { useBoxSpecStore } from "@/store/useBoxSpecStore";
import { BenchStage, type BenchView } from "@/components/lab/BenchStage";
import { Choice, Group, Measure, UnitSwitch } from "@/components/lab/controls";
import {
  BOARDS,
  PLIES,
  PRINTS,
  ROOMS,
  USES,
  advise,
  boardFor,
  fitBox,
  format,
  formatSize,
  gridCell,
  innerVolume,
  isComplete,
  stackEstimate,
  toUnit,
  type Flute,
  type Ply,
  type Print,
  type Room,
  type Size,
  type Unit,
  type Use,
} from "@/lib/box-lab";

/**
 * The Lab, as one flow. The customer says what they ship; the box is fitted,
 * the board recommended, the print chosen, the stack tested, and the finished
 * specification ordered, all on the same box, which never leaves the screen.
 *
 * Every step can be opened in any order. Later answers follow earlier ones
 * until the customer overrides them.
 */

const STEPS = [
  { id: "product", label: "Product", next: "", view: "open" },
  { id: "size", label: "Size", next: "Fit the box", view: "open" },
  { id: "board", label: "Board", next: "Choose the board", view: "wall" },
  { id: "print", label: "Print", next: "Choose the print", view: "closed" },
  { id: "test", label: "Test", next: "Test the stack", view: "closed" },
  { id: "order", label: "Order", next: "Review and order", view: "closed" },
] as const;

const FLUTES: Record<Flute, { label: string; hint: string }> = {
  C: { label: "C-flute", hint: "All-round" },
  B: { label: "B-flute", hint: "Resists punctures" },
  E: { label: "E-flute", hint: "Thin, prints finely" },
};

const QUANTITIES = [500, 1000, 2500, 5000, 10000, 25000];

const PRIMARY =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] bg-copper px-6 text-[0.9rem] font-semibold text-white transition-colors duration-200 hover:bg-copper-dark focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper disabled:cursor-not-allowed disabled:opacity-50";
const SECONDARY =
  "inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[10px] border border-charcoal/15 bg-white px-6 text-[0.9rem] font-semibold text-text-primary transition-colors duration-200 hover:border-copper hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper";
const TEXT_BUTTON =
  "min-h-[44px] text-left text-[0.875rem] font-semibold text-copper underline underline-offset-4 hover:text-copper-dark focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper";

export function LabBench({ phone, whatsappMessage }: { phone: string; whatsappMessage?: string }) {
  const [step, setStep] = useState(0);
  const [view, setView] = useState<BenchView>("open");
  const [unit, setUnit] = useState<Unit>("mm");

  const [product, setProduct] = useState<Size>({ length: 340, width: 240, height: 180 });
  const [kg, setKg] = useState(8);
  const [use, setUse] = useState<Use>("parcel");
  const [room, setRoom] = useState<Room>("standard");
  /** Set once the customer types a box size of their own. */
  const [ownSize, setOwnSize] = useState<Size | null>(null);
  /** They came with a box size and no product to measure. */
  const [boxOnly, setBoxOnly] = useState(false);
  const [ownPly, setOwnPly] = useState<Ply | null>(null);
  const [flute, setFlute] = useState<Flute>("C");
  const [print, setPrint] = useState<Print>("one-color");
  const [quantity, setQuantity] = useState(1000);
  /** Boxes to drop on the pile while the test runs; null when it is not running. */
  const [testing, setTesting] = useState<number | null>(null);
  const [landed, setLanded] = useState(0);

  const sizeFor = (ply: Ply) => ownSize ?? fitBox(product, room, boardFor(ply, flute));
  const advice = advise(kg, use, sizeFor);
  const ply = ownPly ?? advice.ply;
  const board = boardFor(ply, flute);
  const size = sizeFor(ply);
  const stack = stackEstimate(size, board, kg);
  const { maxKg } = PLIES[ply];
  const tooHeavy = maxKg !== null && kg > maxKg;
  const complete = isComplete(size) && kg > 0 && (boxOnly || ownSize !== null || isComplete(product));
  const tooSmall =
    !boxOnly &&
    ownSize !== null &&
    (product.length + 2 * BOARDS[board].mm > size.length ||
      product.width + 2 * BOARDS[board].mm > size.width ||
      product.height + 4 * BOARDS[board].mm > size.height);

  // Any change to the box ends a running test: its result no longer applies.
  const key = [size.length, size.width, size.height, board, kg].join();
  const [testedKey, setTestedKey] = useState(key);
  if (testedKey !== key) {
    setTestedKey(key);
    setTesting(null);
  }

  const heading = useRef<HTMLHeadingElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);
  const go = useCallback((index: number) => {
    moved.current = true;
    setStep(index);
    setView(STEPS[index].view);
    setTesting(null);
  }, []);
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
  const spec = [
    `Box type: ${plyName}`,
    `Outside size: ${formatSize(size, unit)} (L × W × H)`,
    !boxOnly && isComplete(product) ? `Product: ${formatSize(product, unit)}` : "",
    `Weight packed: ${format(kg)} kg`,
    `Used for: ${USES[use].label}`,
    `Printing: ${PRINTS[print].label}`,
    `Quantity: ${quantity.toLocaleString("en-IN")} boxes`,
    stack ? `Estimated stack: ${stack.capped ? "10 or more" : stack.high} high` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const steps: Record<(typeof STEPS)[number]["id"], ReactNode> = {
    product: (
      <Step
        ref={heading}
        title="What are you packing?"
        text="Measure the product and the Lab works out the box. We have put a sample on the bench; type over it with yours."
      >
        <div>
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-[0.9rem] font-semibold text-text-primary">Product size</p>
            <UnitSwitch unit={unit} onChange={setUnit} />
          </div>
          <SizeFields
            size={product}
            unit={unit}
            onChange={(next) => {
              setProduct(next);
              setBoxOnly(false);
              setOwnSize(null);
              setView("open");
            }}
          />
        </div>
        <div className="max-w-[12rem]">
          <Measure label="Packed weight" value={kg} onChange={setKg} unit="kg" />
        </div>
        <Group label="How will it be used?">
          <div className="grid gap-2 sm:grid-cols-2">
            {(Object.keys(USES) as Use[]).map((id) => (
              <Choice
                key={id}
                active={use === id}
                onClick={() => setUse(id)}
                title={USES[id].label}
                hint={USES[id].hint}
              />
            ))}
          </div>
        </Group>
      </Step>
    ),

    size: (
      <Step
        ref={heading}
        title={boxOnly ? "Enter your box size." : "The box that fits it."}
        text={
          boxOnly
            ? "Outside measurements. The box on the bench follows as you type."
            : "Choose how much room the product needs. The Lab adds the thickness of the board."
        }
      >
        {!boxOnly && (
          <Group label="Room around the product">
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(ROOMS) as Room[]).map((id) => (
                <Choice
                  key={id}
                  active={!ownSize && room === id}
                  onClick={() => {
                    setRoom(id);
                    setOwnSize(null);
                    setView("open");
                  }}
                  title={ROOMS[id].label}
                  hint={ROOMS[id].hint}
                />
              ))}
            </div>
          </Group>
        )}
        <div>
          <div className="mb-3 flex items-center justify-between gap-4">
            <p className="text-[0.9rem] font-semibold text-text-primary">Outside size of the box</p>
            <UnitSwitch unit={unit} onChange={setUnit} />
          </div>
          <SizeFields size={size} unit={unit} onChange={setOwnSize} />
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
          {boxOnly && (
            <button
              type="button"
              className={cn(TEXT_BUTTON, "mt-1")}
              onClick={() => {
                setBoxOnly(false);
                setOwnSize(null);
                go(0);
              }}
            >
              Fit a box to my product instead
            </button>
          )}
        </div>
        {boxOnly && (
          <div className="max-w-[12rem]">
            <Measure label="Packed weight" value={kg} onChange={setKg} unit="kg" />
          </div>
        )}
      </Step>
    ),

    board: (
      <Step ref={heading} title="The board it needs." text={`We suggest ${PLIES[advice.ply].short}. ${advice.reason}`}>
        <Group label="Construction">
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
                tag={id === advice.ply ? "Recommended" : undefined}
                hint={`${PLIES[id].use}${PLIES[id].maxKg ? `. Up to\u00a0${PLIES[id].maxKg}\u00a0kg` : ""}`}
              />
            ))}
          </div>
          {tooHeavy && (
            <p role="status" className="mt-3 text-[0.875rem] leading-relaxed text-red-700">
              {format(kg)} kg is more than the {maxKg} kg this board is rated for.
            </p>
          )}
        </Group>
        {ply === "3" && (
          <Group label="Flute" hint="the wave inside the wall">
            <div className="grid gap-2 sm:grid-cols-3">
              {(Object.keys(FLUTES) as Flute[]).map((id) => (
                <Choice
                  key={id}
                  active={flute === id}
                  onClick={() => {
                    setFlute(id);
                    setView("wall");
                  }}
                  title={FLUTES[id].label}
                  hint={FLUTES[id].hint}
                />
              ))}
            </div>
          </Group>
        )}
        <Facts
          rows={[
            ["Wall", BOARDS[board].layers],
            ["Bursting strength", PLIES[ply].burst],
            ["Paper", PLIES[ply].paper],
          ]}
        />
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

    test: (
      <Step
        ref={heading}
        title="How high can it stack?"
        text={
          stack
            ? `Load the bench with full boxes of ${format(kg)} kg and see where the bottom one reaches its limit.`
            : "This shape is outside what a standard stacking estimate covers. Tell us how you stack it and our team will work it out."
        }
      >
        {stack && (
          <>
            <button
              type="button"
              className={cn(PRIMARY, "self-start")}
              onClick={() => {
                setView("closed");
                setTesting(testing === null ? stack.high - 1 : null);
              }}
            >
              {testing === null ? "Run the stack test" : "Clear the bench"}
            </button>
            <Gauge
              load={testing === null ? 0 : landed * kg}
              limit={stack.workingKg}
              done={testing !== null && landed >= testing}
              high={stack.high}
              capped={stack.capped}
              wanted={USES[use].stack}
              use={USES[use].noun}
              strongest={ply === "7"}
            />
            <p className="text-[0.8rem] leading-relaxed text-text-muted">
              An estimate from the box size and typical board strength, with a fivefold safety margin for
              humidity, time and handling. Our team confirms the final specification with you.
            </p>
          </>
        )}
      </Step>
    ),

    order: (
      <Order
        heading={heading}
        complete={complete}
        spec={spec}
        ply={ply}
        summary={[
          ["Box", plyName],
          ["Outside size", formatSize(size, unit)],
          ["Packed weight", `${format(kg)} kg`],
          ["Used for", USES[use].label],
          ["Print", PRINTS[print].label],
        ]}
        quantity={quantity}
        onQuantity={setQuantity}
        whatsappHref={whatsappUrl(
          phone,
          `${whatsappMessage?.trim() || "Hi Sri Vigneshwara Packaging, I'd like a quote for the following:"}\n\n${spec}`
        )}
        onFix={() => go(0)}
      />
    ),
  };

  const current = STEPS[step];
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
          print={print}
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
          gridNote={`Grid ${gridCell(size)} mm`}
        />
        <dl className="grid grid-cols-4 divide-x divide-white/10 border-t border-white/10 text-white">
          <Readout term="Board" value={ply === "3" ? `3-ply ${flute}` : PLIES[ply].short} />
          <Readout term="Holds" value={complete ? `${innerVolume(size, board).toFixed(1)} L` : "–"} />
          <Readout
            term="Load"
            value={maxKg ? `${format(kg)} / ${maxKg} kg` : `${format(kg)} kg`}
            alert={tooHeavy}
          />
          <Readout term="Stack" value={stack ? `${stack.capped ? "10+" : stack.high} high` : "Ask us"} />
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
            {STEPS.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-current={index === step ? "step" : undefined}
                  className={cn(
                    "min-h-[44px] w-full border-t-2 pt-2 text-left text-[0.75rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper sm:text-[0.8rem]",
                    index === step
                      ? "border-copper text-text-primary"
                      : index < step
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
            <button
              type="button"
              className={TEXT_BUTTON}
              onClick={() => {
                setOwnSize(size);
                setBoxOnly(true);
                go(1);
              }}
            >
              I already know my box size
            </button>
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
