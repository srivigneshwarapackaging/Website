/**
 * What the Lab works out from a customer's answers: the box that fits, the
 * board that carries it, and how high it can be stacked. Millimetres and
 * kilograms throughout. No React and no three.js.
 */

export type Ply = "3" | "5" | "7" | "diecut";
export type Flute = "B" | "C" | "E";
export type Board = "B" | "C" | "E" | "BC" | "ABC" | "mailer";
export type Use = "parcel" | "warehouse" | "export" | "retail";
export type Room = "snug" | "standard" | "cushioned";
export type Print = "plain" | "one-color" | "multi-color";
export type Unit = "mm" | "cm" | "in";

export interface Size {
  length: number;
  width: number;
  height: number;
}

export interface BoardInfo {
  /** Typical thickness. */
  mm: number;
  layers: string;
  /**
   * Edge crush, lb/in: the low end of the published range for the profile.
   * Null where a carton stacking estimate does not apply.
   */
  ect: number | null;
}

export const BOARDS: Record<Board, BoardInfo> = {
  B: { mm: 2.8, layers: "2 liners, 1 flute, about 3 mm", ect: 32 },
  C: { mm: 3.8, layers: "2 liners, 1 flute, about 4 mm", ect: 32 },
  E: { mm: 1.5, layers: "2 liners, 1 fine flute, about 1.5 mm", ect: 26 },
  BC: { mm: 6.6, layers: "3 liners, 2 flutes, about 7 mm", ect: 48 },
  ABC: { mm: 11.5, layers: "4 liners, 3 flutes, about 11 mm", ect: 67 },
  mailer: { mm: 1.5, layers: "2 liners, 1 fine flute, about 1.5 mm", ect: null },
};

export const PLIES: Record<
  Ply,
  { short: string; label: string; maxKg: number | null; use: string; burst: string; paper: string }
> = {
  "3": {
    short: "3-ply",
    label: "3-ply single wall",
    maxKg: 15,
    use: "Parcels, apparel, retail cartons",
    burst: "120 – 180 psi",
    paper: "120 – 230 GSM semi-kraft",
  },
  "5": {
    short: "5-ply",
    label: "5-ply double wall",
    maxKg: 45,
    use: "Appliances, spares, bulk goods",
    burst: "240 – 350 psi",
    paper: "180 – 280 GSM high-BF kraft",
  },
  "7": {
    short: "7-ply",
    label: "7-ply triple wall",
    maxKg: 120,
    use: "Machinery, castings, export",
    burst: "450 – 600 psi",
    paper: "250 – 400 GSM high-burst kraft",
  },
  diecut: {
    short: "Die-cut",
    label: "Die-cut mailer",
    maxKg: null,
    use: "Retail, gifting, subscriptions",
    burst: "Specified per job",
    paper: "White coated or kraft",
  },
};

export const USES: Record<Use, { label: string; hint: string; stack: number; reason: string; noun: string }> = {
  parcel: { label: "Courier or local", hint: "Handled one at a time", stack: 3, reason: "courier handling", noun: "courier delivery" },
  warehouse: { label: "Stored in stacks", hint: "Pallets or shelves", stack: 5, reason: "stacking 5 high in storage", noun: "stacked storage" },
  export: { label: "Export", hint: "Sea or air freight", stack: 6, reason: "stacking 6 high in transit", noun: "export" },
  retail: { label: "Retail or gift", hint: "Opened by the customer", stack: 1, reason: "retail presentation", noun: "retail" },
};

export const ROOMS: Record<Room, { label: string; hint: string; gap: number }> = {
  snug: { label: "Snug", hint: "5 mm a side", gap: 5 },
  standard: { label: "Standard", hint: "15 mm a side", gap: 15 },
  cushioned: { label: "Cushioned", hint: "40 mm a side", gap: 40 },
};

export const PRINTS: Record<Print, { label: string; hint: string }> = {
  plain: { label: "Plain kraft", hint: "Unprinted" },
  "one-color": { label: "1-colour flexo", hint: "Logo and handling marks" },
  "multi-color": { label: "Multi-colour", hint: "Full brand artwork" },
};

/** Mailers above this are an awkward format; suggest a carton instead. */
const MAILER_MAX_KG = 3;
/** Share of the box's peak strength used up by time, humidity and handling. */
const SAFETY = 5;
const MAX_STACK = 10;

const PER_UNIT: Record<Unit, number> = { mm: 1, cm: 10, in: 25.4 };
export const toUnit = (mm: number, unit: Unit) => {
  const value = mm / PER_UNIT[unit];
  return unit === "mm" ? Math.round(value) : Math.round(value * 10) / 10;
};
export const fromUnit = (value: number, unit: Unit) => value * PER_UNIT[unit];
export const formatSize = (size: Size, unit: Unit) =>
  `${toUnit(size.length, unit)} × ${toUnit(size.width, unit)} × ${toUnit(size.height, unit)} ${unit}`;

export const isComplete = (size: Size) => size.length > 0 && size.width > 0 && size.height > 0;

export function boardFor(ply: Ply, flute: Flute): Board {
  if (ply === "3") return flute;
  return ply === "5" ? "BC" : ply === "7" ? "ABC" : "mailer";
}

/** Outside size of a box around the product: the gap, plus the board itself. */
export function fitBox(product: Size, room: Room, board: Board): Size {
  const { gap } = ROOMS[room];
  const { mm } = BOARDS[board];
  const up = (value: number) => Math.ceil(value / 5) * 5;
  return {
    length: up(product.length + 2 * gap + 2 * mm),
    width: up(product.width + 2 * gap + 2 * mm),
    // Flaps fold double at the top and the bottom.
    height: up(product.height + 2 * gap + 4 * mm),
  };
}

export function innerVolume(size: Size, board: Board) {
  const { mm } = BOARDS[board];
  const inside = [size.length - 2 * mm, size.width - 2 * mm, size.height - 4 * mm];
  return inside.some((n) => n <= 0) ? 0 : (inside[0] * inside[1] * inside[2]) / 1_000_000;
}

export interface StackResult {
  /** Load the bottom box can hold over time, in kg. */
  workingKg: number;
  /** Boxes in the tallest safe stack, bottom one included. */
  high: number;
  /** True when the limit is our display ceiling, not the box. */
  capped: boolean;
}

/**
 * McKee's short formula: peak load = 5.87 × ECT × √(perimeter × thickness),
 * in inches and pounds, divided by a safety factor. It only holds for ordinary
 * carton proportions, so squat boxes and mailers get no estimate.
 */
export function stackEstimate(size: Size, board: Board, kg: number): StackResult | null {
  const { ect, mm } = BOARDS[board];
  const perimeter = 2 * (size.length + size.width);
  if (ect === null || !isComplete(size) || !(kg > 0) || perimeter / size.height > 7) return null;
  const peakLb = 5.87 * ect * Math.sqrt((perimeter / 25.4) * (mm / 25.4));
  const workingKg = (peakLb * 0.45359) / SAFETY;
  const high = Math.floor(workingKg / kg) + 1;
  return { workingKg, high: Math.min(high, MAX_STACK), capped: high > MAX_STACK };
}

export interface Advice {
  ply: Ply;
  reason: string;
  /** Beyond what a standard construction is rated for. */
  overRange: boolean;
}

/**
 * The lightest construction that carries the weight and survives the journey.
 * `sizeFor` gives the box each candidate would need, as thicker board makes a
 * slightly bigger box.
 */
export function advise(kg: number, use: Use, sizeFor: (ply: Ply) => Size): Advice {
  if (use === "retail" && kg <= MAILER_MAX_KG) {
    return { ply: "diecut", reason: `A mailer suits ${format(kg)} kg and ${USES.retail.reason}.`, overRange: false };
  }
  const { stack, reason } = USES[use];
  for (const ply of ["3", "5", "7"] as const) {
    if (use === "export" && ply === "3") continue;
    if (kg > PLIES[ply].maxKg!) continue;
    const estimate = stackEstimate(sizeFor(ply), boardFor(ply, "C"), kg);
    if (estimate && estimate.high < stack) continue;
    return {
      ply,
      reason: `The lightest board that carries ${format(kg)} kg and suits ${reason}.`,
      overRange: false,
    };
  }
  return {
    ply: "7",
    reason:
      kg > PLIES["7"].maxKg!
        ? `${format(kg)} kg is above our standard 120 kg rating. Send it and we will engineer the box.`
        : `Our strongest board. It may need support for ${reason}, so our team will check this one.`,
    overRange: true,
  };
}

export const format = (value: number) =>
  value.toLocaleString("en-IN", { maximumFractionDigits: value < 10 ? 1 : 0 });

/** Floor squares under the box, in mm: whichever reads clearly at this size. */
export function gridCell(size: Size) {
  const max = Math.max(size.length, size.width, size.height);
  return max <= 150 ? 10 : max <= 400 ? 50 : max <= 1500 ? 100 : 500;
}
