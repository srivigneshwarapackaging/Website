import type { ContactInput } from "@/shared/validation/contact";
import type { Size } from "@/lib/box-lab";

/** What the visitor has entered so far. Shared by the form and the 3D box. */
export interface Enquiry {
  name: string;
  email: string;
  goods: Goods | "";
  /** Position in QUANTITIES. */
  quantity: number;
  ply: NonNullable<ContactInput["ply"]> | "";
  details: string;
  file: File | null;
}

export type Goods = "food" | "online" | "electronics" | "parts" | "furniture" | "other";

/** `box` is only a likely shape for the drawing; the real size comes with the quote. */
export const GOODS: Record<Goods, { label: string; box: Size }> = {
  food: { label: "Food and drink", box: { length: 380, width: 280, height: 230 } },
  online: { label: "Online orders", box: { length: 320, width: 240, height: 130 } },
  electronics: { label: "Electronics", box: { length: 440, width: 200, height: 320 } },
  parts: { label: "Machine parts", box: { length: 300, width: 280, height: 280 } },
  furniture: { label: "Furniture", box: { length: 620, width: 200, height: 420 } },
  other: { label: "Something else", box: { length: 340, width: 300, height: 260 } },
};

export const QUANTITIES = [500, 1000, 2500, 5000, 10000, 25000];
export const quantityLabel = (index: number) =>
  `${QUANTITIES[index].toLocaleString("en-IN")}${index === QUANTITIES.length - 1 ? "+" : ""}`;

export const EMPTY_ENQUIRY: Enquiry = {
  name: "", email: "", goods: "", quantity: 1, ply: "", details: "", file: null,
};

export type Field = "name" | "goods" | "email" | "details";

/** The problem with a field in plain words, or nothing when it is fine. */
export function problem(field: Field, enquiry: Enquiry, fromLab: boolean): string | undefined {
  if (field === "name") return enquiry.name.trim() ? undefined : "Add your name or company.";
  if (field === "goods") return enquiry.goods || fromLab ? undefined : "Pick the closest one.";
  if (field === "details") {
    return fromLab && enquiry.details.trim().length < 10 ? "Add the size or quantity you need." : undefined;
  }
  const email = enquiry.email.trim();
  if (!email) return "Add an email so we can send the quote.";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? undefined : "This email looks incomplete.";
}

export function messageFrom(enquiry: Enquiry, fromLab: boolean) {
  const details = enquiry.details.trim();
  if (fromLab || !enquiry.goods) return details;
  return [`Packing: ${GOODS[enquiry.goods].label}`, `Quantity: ${quantityLabel(enquiry.quantity)} boxes`, details && `\n${details}`]
    .filter(Boolean)
    .join("\n");
}

/** File contents as base64, the way the contact API takes them. */
export function readAttachment(file: File): Promise<NonNullable<ContactInput["attachment"]>> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve({
        filename: file.name,
        mimeType: file.type as NonNullable<ContactInput["attachment"]>["mimeType"],
        data: String(reader.result).split(",")[1] ?? "",
      });
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });
}
