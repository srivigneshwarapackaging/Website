/**
 * What the Lab works out from a customer's answers: the box that fits, the
 * board that carries it, and how high it can be stacked. Millimetres and
 * kilograms throughout. No React and no three.js.
 */

export type Ply = "3" | "5" | "7" | "diecut";
export type Flute = "B" | "C" | "E";
export type Board = "B" | "C" | "E" | "BC" | "ABC" | "mailer";
export type Use = "parcel" | "warehouse" | "export" | "retail";
export type Goods = "food" | "fragile" | "electronics" | "parts" | "soft" | "other";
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

/**
 * `burst` is the board's bursting strength in psi and `gsm` the paper it is
 * normally made from, both as published on the product pages.
 */
export const PLIES: Record<
  Ply,
  {
    short: string; label: string; maxKg: number | null; use: string;
    burst: [number, number]; gsm: [number, number]; bf: number[];
    liners: number; flutes: (Flute | "A")[];
  }
> = {
  "3": {
    short: "3-ply", label: "3-ply single wall", maxKg: 15, use: "Parcels, apparel, retail cartons",
    burst: [120, 180], gsm: [120, 230], bf: [18, 20, 22], liners: 2, flutes: ["C"],
  },
  "5": {
    short: "5-ply", label: "5-ply double wall", maxKg: 45, use: "Appliances, spares, bulk goods",
    burst: [240, 350], gsm: [180, 280], bf: [22, 24], liners: 3, flutes: ["B", "C"],
  },
  "7": {
    short: "7-ply", label: "7-ply triple wall", maxKg: 120, use: "Machinery, castings, export",
    burst: [450, 600], gsm: [250, 400], bf: [24, 28], liners: 4, flutes: ["A", "B", "C"],
  },
  diecut: {
    short: "Die-cut", label: "Die-cut mailer", maxKg: null, use: "Retail, gifting, subscriptions",
    burst: [120, 180], gsm: [120, 230], bf: [18, 20, 22], liners: 2, flutes: ["E"],
  },
};

/** Heights and strengths as given in the ply guide. */
export const FLUTES: Record<Flute | "A", { label: string; height: string; best: string; takeUp: number }> = {
  A: { label: "A-flute", height: "4.5 to 5 mm", best: "Most cushioning, bulky", takeUp: 1.54 },
  B: { label: "B-flute", height: "2.5 to 3 mm", best: "Resists punctures, folds and prints well", takeUp: 1.35 },
  C: { label: "C-flute", height: "3.5 to 4 mm", best: "All-rounder: cushions and stacks", takeUp: 1.45 },
  E: { label: "E-flute", height: "1.1 to 1.6 mm", best: "Thin and smooth, prints finely", takeUp: 1.25 },
};

export const GOODS: Record<Goods, { label: string; room: Room }> = {
  food: { label: "Food and drink", room: "standard" },
  fragile: { label: "Glass or fragile", room: "cushioned" },
  electronics: { label: "Electronics", room: "cushioned" },
  parts: { label: "Metal or machine parts", room: "standard" },
  soft: { label: "Clothing, soft goods", room: "snug" },
  other: { label: "Something else", room: "standard" },
};

export interface Paper {
  /** Weight, grams per square metre. */
  gsm: number;
  /** Burst factor: strength for that weight. */
  bf: number;
}
export const GSMS = [120, 150, 180, 200, 230, 250, 280, 300, 350, 400];
export const BFS = [16, 18, 20, 22, 24, 28];
const PSI_PER_KG_CM2 = 14.223;

export const gsmsFor = (ply: Ply) => GSMS.filter((gsm) => gsm >= PLIES[ply].gsm[0] && gsm <= PLIES[ply].gsm[1]);

/**
 * The trade formula for bursting strength: GSM × BF ÷ 1000 for each layer, in
 * kg/cm², with fluted layers counted at half. One paper throughout.
 */
export function burstOf({ gsm, bf }: Paper, ply: Ply) {
  const { liners, flutes } = PLIES[ply];
  return ((liners + flutes.length / 2) * gsm * bf * PSI_PER_KG_CM2) / 1000;
}

/** Bursting strength to aim for: up the board's range as the load nears its limit. */
export function burstNeeded(kg: number, use: Use, ply: Ply) {
  const [low, high] = PLIES[ply].burst;
  const load = Math.min(1, kg / (PLIES[ply].maxKg ?? MAILER_MAX_KG * 4));
  return low + (high - low) * Math.max(load, use === "export" ? 0.5 : 0);
}

/** The least paper that reaches the strength needed. */
export function suggestPaper(kg: number, use: Use, ply: Ply): Paper {
  const needed = burstNeeded(kg, use, ply);
  const papers = gsmsFor(ply).flatMap((gsm) => PLIES[ply].bf.map((bf) => ({ gsm, bf })));
  const strength = (paper: Paper) => paper.gsm * paper.bf;
  const enough = papers.filter((paper) => burstOf(paper, ply) >= needed);
  return (enough.length ? enough : papers.sort((a, b) => strength(b) - strength(a)).slice(0, 1)).sort(
    (a, b) => strength(a) - strength(b) || a.gsm - b.gsm
  )[0];
}

export function suggestFlute(goods: Goods, use: Use): { flute: Flute; reason: string } {
  if (use === "retail") return { flute: "E", reason: "It is thin and smooth, so the print stays sharp on a box your customer opens." };
  if (goods === "parts") return { flute: "B", reason: "It resists punctures, which matters with hard edges inside." };
  if (goods === "soft" && use === "parcel") {
    return { flute: "B", reason: "It folds and prints well, and soft goods need little cushioning." };
  }
  if (goods === "fragile" || goods === "electronics") {
    return { flute: "C", reason: "It is taller, so it cushions knocks and still stacks well." };
  }
  return { flute: "C", reason: "It is the all-rounder: good cushioning and good stacking." };
}

/** Weight of the empty box in grams, from a standard carton blank. Mailers vary too much. */
export function boxGrams(size: Size, ply: Ply, flute: Flute, { gsm }: Paper) {
  if (ply === "diecut" || !isComplete(size)) return null;
  const { liners, flutes } = PLIES[ply];
  const layers = liners + (ply === "3" ? [flute] : flutes).reduce((sum, id) => sum + FLUTES[id].takeUp, 0);
  const blank = ((2 * (size.length + size.width) + 35) * (size.width + size.height)) / 1_000_000;
  return blank * layers * gsm;
}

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
 * carton proportions, so squat boxes and mailers get no estimate. `strength`
 * marks down paper weaker than the board is normally made from.
 */
export function stackEstimate(size: Size, board: Board, kg: number, strength = 1): StackResult | null {
  const { ect, mm } = BOARDS[board];
  const perimeter = 2 * (size.length + size.width);
  if (ect === null || !isComplete(size) || !(kg > 0) || perimeter / size.height > 7) return null;
  const peakLb = 5.87 * ect * Math.min(1, strength) * Math.sqrt((perimeter / 25.4) * (mm / 25.4));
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
export function advise(kg: number, use: Use, sizeFor: (ply: Ply) => Size, flute: Flute = "C"): Advice {
  if (use === "retail" && kg <= MAILER_MAX_KG) {
    return { ply: "diecut", reason: `A mailer suits ${format(kg)} kg and ${USES.retail.reason}.`, overRange: false };
  }
  const { stack, reason } = USES[use];
  for (const ply of ["3", "5", "7"] as const) {
    if (use === "export" && ply === "3") continue;
    if (kg > PLIES[ply].maxKg!) continue;
    const estimate = stackEstimate(sizeFor(ply), boardFor(ply, flute), kg);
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
