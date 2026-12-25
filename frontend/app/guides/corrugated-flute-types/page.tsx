import Link from "next/link";
import { GuidePage, GuideTable, Question } from "@/components/guides/GuidePage";
import { pageMetadata } from "@/lib/seo";

const PATH = "/guides/corrugated-flute-types";
const TITLE = "Types of Flutes in Corrugated Boxes: A, B, C, E and F";
const DESCRIPTION =
  "Compare A, B, C, E and F flutes by height, cushioning, stacking and print quality, and see which flute suits your corrugated box.";

export const metadata = pageMetadata(TITLE, DESCRIPTION, PATH);

/** Approximate height in mm and waves per metre, used for the table and the drawing. */
const FLUTES = [
  { name: "A", height: "4.5 to 5 mm", mm: 4.7, waves: 110, strength: "Best cushioning and tall stacks", use: "Fragile goods, inner layers of thick board" },
  { name: "C", height: "3.5 to 4 mm", mm: 3.7, waves: 130, strength: "Good at everything", use: "Everyday shipping cartons" },
  { name: "B", height: "2.5 to 3 mm", mm: 2.7, waves: 155, strength: "Resists crushing and punctures", use: "Tins, jars, die-cut boxes and trays" },
  { name: "E", height: "1.1 to 1.6 mm", mm: 1.3, waves: 295, strength: "Smooth face, sharp print", use: "Mailers, retail and gift boxes" },
  { name: "F", height: "About 0.8 mm", mm: 0.8, waves: 410, strength: "Very thin and smooth", use: "Small premium cartons" },
];

const SCALE = 9; // drawing units per mm
const WIDTH = 400;

function Flute({ mm, waves, name }: { mm: number; waves: number; name: string }) {
  const h = mm * SCALE;
  const length = (1000 / waves) * SCALE;
  let d = `M${-length} ${h / 2}`;
  const halves = Math.ceil((WIDTH / length + 2) * 2);
  for (let i = 0; i < halves; i++) {
    d += ` q${length / 4} ${i % 2 === 0 ? -h : h} ${length / 2} 0`;
  }
  return (
    <svg viewBox={`0 -3 ${WIDTH} ${h + 6}`} className="block w-full" role="img" aria-label={`${name}-flute board seen from the edge, drawn to scale`}>
      <path d={d} fill="none" stroke="#a5632a" strokeWidth="2.5" />
      <path d={`M0 -1.5H${WIDTH}M0 ${h + 1.5}H${WIDTH}`} stroke="#5a3a1c" strokeWidth="3" />
    </svg>
  );
}

export default function FluteGuide() {
  return (
    <GuidePage
      path={PATH}
      title={TITLE}
      heading="Types of flutes in corrugated boxes"
      description={DESCRIPTION}
      published="2026-12-25"
      introduction="The flute is the wavy paper inside corrugated board. Its height decides how well a box cushions, how high it stacks and how cleanly it prints. This guide compares the common types and shows how to pick one."
      sections={[
        { id: "compare", label: "Flutes compared" },
        { id: "to-scale", label: "Drawn to scale" },
        { id: "which", label: "Which to choose" },
        { id: "combined", label: "Combined flutes" },
        { id: "questions", label: "Common questions" },
      ]}
      related={[{ href: "/products/3-ply-corrugated-boxes", label: "See our 3-ply boxes" }]}
    >
      <section id="compare">
        <h2>A, B, C, E and F flutes compared</h2>
        <GuideTable
          minWidth={600}
          head={["Flute", "Approx. height", "Waves per metre", "Strong point", "Typical use"]}
          rows={FLUTES.map((flute) => [`${flute.name}-flute`, flute.height, `About ${flute.waves}`, flute.strength, flute.use])}
        />
        <p className="text-sm text-text-muted">
          Figures are typical and vary between corrugating machines. The letters follow the order the flutes were
          introduced, not their size, which is why B is smaller than C.
        </p>
      </section>

      <section id="to-scale">
        <h2>What they look like, drawn to scale</h2>
        <p>Taller waves leave more air between the liners. Smaller waves support the surface at more points.</p>
        <div className="mt-6 space-y-5">
          {FLUTES.map((flute) => (
            <div key={flute.name} className="grid grid-cols-[4.5rem_1fr] items-center gap-4">
              <span className="font-semibold text-charcoal">{flute.name}-flute</span>
              <Flute {...flute} />
            </div>
          ))}
        </div>
      </section>

      <section id="which">
        <h2>Which flute should you choose?</h2>
        <ul className="mt-4 list-disc space-y-3 pl-5">
          <li><strong>Shipping cartons:</strong> start with C-flute. It cushions and stacks well at a sensible cost.</li>
          <li><strong>Tins, jars and hard edges:</strong> B-flute. Its closer waves resist being crushed or pierced.</li>
          <li><strong>Boxes your customer opens:</strong> E-flute, for a smooth face that prints sharply.</li>
          <li><strong>Fragile goods:</strong> C-flute or a board that includes A-flute, with inserts if the item can move.</li>
          <li><strong>Heavy or tall stacks:</strong> look at a combined board such as BC before choosing a single flute.</li>
        </ul>
        <p>
          The flute is only half the answer. The paper around it matters as much, so read it together with the{" "}
          <Link href="/guides/gsm-bf-bursting-strength">GSM and BF of the paper</Link>.
        </p>
      </section>

      <section id="combined">
        <h2>Combined flutes in 5-ply and 7-ply board</h2>
        <p>
          Boards with more than one fluted layer usually mix heights, so each layer covers the other&rsquo;s weakness.
        </p>
        <ul className="mt-4 list-disc space-y-3 pl-5">
          <li><strong>BC:</strong> the common <Link href="/products/5-ply-heavy-duty-box">5-ply board</Link>. B resists punctures and C cushions.</li>
          <li><strong>EB:</strong> a thinner 5-ply with a smooth outer face, for strong boxes that also need good print.</li>
          <li><strong>AAC, BCA and similar:</strong> 7-ply boards for heavy and export loads.</li>
        </ul>
        <p>
          See <Link href="/guides/3-ply-vs-5-ply-vs-7-ply">3-ply vs 5-ply vs 7-ply</Link> for when each is worth it.
        </p>
      </section>

      <section id="questions">
        <h2>Common questions</h2>
        <Question q="Which flute is best for a corrugated box?">
          For most shipping cartons, C-flute. Choose B for punctures and tight die-cut shapes, and E when print quality
          matters more than cushioning.
        </Question>
        <Question q="What is the difference between B-flute and C-flute?">
          C-flute is about 1 mm taller, so it cushions better and holds more weight in a stack. B-flute has more waves
          per metre, so it resists crushing better and gives a flatter surface for print.
        </Question>
        <Question q="Does a thicker flute always mean a stronger box?">
          No. A taller flute helps with stacking and cushioning, but it crushes more easily under a sharp point. Paper
          quality can matter more than flute height.
        </Question>
        <Question q="How can I tell which flute my box has?">
          Measure the thickness of a clean cut edge that has not been crushed. About 4 mm is usually C, about 3 mm is B,
          and about 1.5 mm is E. A board with two rows of waves is 5-ply.
        </Question>
      </section>
    </GuidePage>
  );
}
