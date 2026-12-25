import Link from "next/link";
import { GuidePage, GuideTable, Question } from "@/components/guides/GuidePage";
import { pageMetadata } from "@/lib/seo";

const PATH = "/guides/corrugated-box-price";
const TITLE = "Corrugated Box Price: What Decides the Cost";
const DESCRIPTION =
  "What decides the price of a corrugated box: size, ply, paper, printing, quantity and delivery, plus how to compare quotes and lower the cost.";

export const metadata = pageMetadata(TITLE, DESCRIPTION, PATH);

export default function PriceGuide() {
  return (
    <GuidePage
      path={PATH}
      title={TITLE}
      heading="What decides the price of a corrugated box"
      description={DESCRIPTION}
      published="2026-12-25"
      introduction="Most of the cost of a corrugated box is paper, and paper prices move. That is why makers quote per job and do not print a price list. Here is what goes into a quote, how to compare two of them, and where you can save."
      sections={[
        { id: "factors", label: "What affects the price" },
        { id: "paper", label: "Estimate the paper used" },
        { id: "compare", label: "Compare quotes fairly" },
        { id: "save", label: "Ways to spend less" },
        { id: "questions", label: "Common questions" },
      ]}
      related={[{ href: "/products/custom-corrugated-boxes", label: "See custom printed boxes" }]}
    >
      <section id="factors">
        <h2>What affects the price</h2>
        <GuideTable
          minWidth={0}
          head={["Factor", "Why it matters"]}
          rows={[
            ["Size", "A larger box uses more board. Height and width add flaps as well as walls."],
            ["Ply", "More layers mean more paper in every box."],
            ["Paper", "Heavier (GSM) and stronger (BF) kraft costs more per box."],
            ["Printing", "Each colour needs its own plate and setting up. Plain boxes cost least."],
            ["Style", "Die-cut shapes need a cutting die, made once for the design."],
            ["Quantity", "Setting up a machine takes the same time for a small run as a large one."],
            ["Delivery", "Empty boxes are light but bulky, so distance and vehicle size count."],
          ]}
        />
      </section>

      <section id="paper">
        <h2>Estimate the paper in your box</h2>
        <p>
          You can work out roughly how much board a regular flap carton uses. Multiply the length of the flat sheet by
          its width:
        </p>
        <div className="mt-6 rounded-sm border border-copper/30 bg-white px-6 py-5">
          <p className="!mt-0 font-semibold text-charcoal">Sheet area = (2 × length + 2 × width + joint) × (width + height)</p>
          <p className="!mt-3 tabular-nums">For a 400 × 300 × 250 mm box with a 35 mm joint:</p>
          <p className="!mt-1 tabular-nums">(800 + 600 + 35) × (300 + 250) = 1,435 × 550 mm, or about 0.79 m²</p>
        </div>
        <p>
          This is useful for comparing two sizes. Trimming 20 mm off the height of this box saves about 0.03 m² each,
          or nearly 290 m² of board over 10,000 boxes.
        </p>
      </section>

      <section id="compare">
        <h2>How to compare quotes fairly</h2>
        <p>A lower price is often a lighter paper. Ask every supplier for the same details:</p>
        <ol className="mt-4 list-decimal space-y-3 pl-5">
          <li>Inside or outside dimensions, and which one the quote uses.</li>
          <li>Ply, flute, and the <Link href="/guides/gsm-bf-bursting-strength">GSM and BF of each layer</Link>.</li>
          <li>Number of print colours, and whether plates and dies are included.</li>
          <li>Quantity, and the price at the next quantity up.</li>
          <li>GST and delivery, included or extra.</li>
          <li>How long the price is held, as paper prices change.</li>
        </ol>
      </section>

      <section id="save">
        <h2>Ways to spend less without a weaker box</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5">
          <li><strong>Fit the box to the product.</strong> Empty space costs board, filler and freight.</li>
          <li><strong>Try better paper before more layers.</strong> A strong 3-ply can replace a weak 5-ply.</li>
          <li><strong>Print fewer colours.</strong> One colour on kraft looks clean and costs less to set up.</li>
          <li><strong>Share sizes.</strong> One box that suits two products gives you a larger, cheaper run.</li>
          <li><strong>Plan repeats.</strong> Regular orders let the maker plan paper and machine time.</li>
        </ul>
      </section>

      <section id="questions">
        <h2>Common questions</h2>
        <Question q="Why won’t a manufacturer give a price over the phone?">
          Without the size, board and quantity, any figure would be a guess. With those three, a quote is quick.
        </Question>
        <Question q="Is it cheaper to buy ready-made box sizes?">
          For a few boxes, usually. For regular orders, a made-to-size box often works out better once filler, damage
          and freight are counted.
        </Question>
        <Question q="Do I pay for printing plates every time?">
          Plates and dies are normally made once and reused for repeat orders of the same design. Confirm this in the
          quote, along with who keeps them.
        </Question>
      </section>
    </GuidePage>
  );
}
