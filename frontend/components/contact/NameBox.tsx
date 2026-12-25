import { SceneBox } from "@/components/lab/SceneBox";
import { GOODS, type Enquiry } from "./enquiry";

const BOARDS = { "": "C", "3": "C", "5": "BC", "7": "ABC", diecut: "mailer" } as const;
const SURFACE = { floor: "#f3ece1", line: "#dfd3c0", background: "#f3ece1" };

/**
 * The visitor's own box: their name printed on it, shaped by what they pack
 * and piled up with the quantity. It turns once when the request is sent.
 */
export function NameBox({ enquiry, sent }: { enquiry: Enquiry; sent: boolean }) {
  return (
    <SceneBox
      surface={SURFACE}
      photo="/materials/hero-kraft-box.webp"
      photoClassName="object-[78%_50%]"
      spin={sent}
      state={{
        ...GOODS[enquiry.goods || "food"].box,
        board: BOARDS[enquiry.ply],
        print: "one-color",
        words: enquiry.name.trim().toUpperCase().slice(0, 26) || "YOUR NAME",
        open: false,
        wall: false,
        dimensions: false,
        product: null,
        stack: Math.max(0, enquiry.quantity - 1),
      }}
    />
  );
}
