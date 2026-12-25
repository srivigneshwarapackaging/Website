import Link from "next/link";
import { GuidePage, GuideTable, Question } from "@/components/guides/GuidePage";
import { pageMetadata } from "@/lib/seo";

const PATH = "/guides/gsm-bf-bursting-strength";
const TITLE = "GSM, BF and Bursting Strength of Corrugated Boxes";
const DESCRIPTION =
  "What GSM and bursting factor (BF) mean for corrugated boxes, and how to calculate bursting strength from them, with a worked 3-ply and 5-ply example.";

export const metadata = pageMetadata(TITLE, DESCRIPTION, PATH);

/** Liners count in full and fluted layers at half, in kg/cm². */
const burst = (gsm: number, bf: number, liners: number, flutes: number) => ((liners + flutes / 2) * gsm * bf) / 1000;
const kg = (value: number) => value.toFixed(1);
const psi = (value: number) => Math.round(value * 14.22);
const EXAMPLES = [
  [120, 18],
  [150, 20],
  [180, 20],
  [180, 22],
  [200, 24],
] as const;

export default function StrengthGuide() {
  return (
    <GuidePage
      path={PATH}
      title={TITLE}
      heading="GSM, BF and bursting strength explained"
      description={DESCRIPTION}
      published="2026-12-25"
      introduction="A box quotation in India usually lists GSM, BF and ply. Together they tell you how strong the board should be. This guide explains each term, then works through the calculation so you can check a quote yourself."
      sections={[
        { id: "gsm", label: "What GSM means" },
        { id: "bf", label: "What BF means" },
        { id: "calculate", label: "Calculate bursting strength" },
        { id: "examples", label: "Worked figures" },
        { id: "limits", label: "What it does not tell you" },
        { id: "questions", label: "Common questions" },
      ]}
      related={[{ href: "/products/5-ply-heavy-duty-box", label: "See our 5-ply boxes" }]}
    >
      <section id="gsm">
        <h2>What GSM means</h2>
        <p>
          <strong>GSM</strong> is grams per square metre: the weight of one square metre of the paper. A 180 GSM kraft
          is heavier and stiffer than a 120 GSM kraft. Each layer of a box has its own GSM, so a full specification lists
          them in order, for example 180 / 120 / 150 for the outer liner, the flute and the inner liner of a 3-ply box.
        </p>
      </section>

      <section id="bf">
        <h2>What BF means</h2>
        <p>
          <strong>BF</strong>, or bursting factor, is how strong the paper is <em>for its weight</em>. It is the paper&rsquo;s
          bursting strength divided by its GSM, times 1,000. A 20 BF paper needs more pressure to burst than an 18 BF
          paper of the same GSM.
        </p>
        <p>
          So there are two ways to make a stronger board: use heavier paper, or use better paper. Better paper keeps
          the box light, which matters when freight is charged by weight.
        </p>
      </section>

      <section id="calculate">
        <h2>How to calculate bursting strength</h2>
        <p>
          For each layer, multiply GSM by BF and divide by 1,000. That gives its bursting strength in kg/cm². Then add
          the layers, counting each <strong>flat liner in full</strong> and each <strong>fluted layer at half</strong>.
        </p>
        <div className="mt-6 rounded-sm border border-copper/30 bg-white px-6 py-5">
          <p className="!mt-0 font-semibold text-charcoal">Example: a 3-ply box in 180 GSM, 20 BF paper throughout</p>
          <p className="!mt-3 tabular-nums">One layer: 180 × 20 ÷ 1,000 = 3.6 kg/cm²</p>
          <p className="!mt-1 tabular-nums">Two liners: 2 × 3.6 = 7.2</p>
          <p className="!mt-1 tabular-nums">One flute at half: 0.5 × 3.6 = 1.8</p>
          <p className="!mt-1 font-semibold tabular-nums text-charcoal">Board: 7.2 + 1.8 = {kg(burst(180, 20, 2, 1))} kg/cm², about {psi(burst(180, 20, 2, 1))} psi</p>
        </div>
        <p>If the layers use different papers, work out each one separately and add them in the same way.</p>
      </section>

      <section id="examples">
        <h2>Worked figures for common papers</h2>
        <p>These assume the same paper in every layer.</p>
        <GuideTable
          head={["Paper", "3-ply board", "5-ply board"]}
          rows={EXAMPLES.map(([gsm, bf]) => {
            const three = burst(gsm, bf, 2, 1);
            const five = burst(gsm, bf, 3, 2);
            return [`${gsm} GSM, ${bf} BF`, `${kg(three)} kg/cm² (${psi(three)} psi)`, `${kg(five)} kg/cm² (${psi(five)} psi)`];
          })}
        />
        <p className="text-sm text-text-muted">
          Calculated values. A finished box can test lower, because of moisture, gluing and creasing.
        </p>
      </section>

      <section id="limits">
        <h2>What bursting strength does not tell you</h2>
        <p>
          Bursting strength is about resisting punctures and rough handling. It does not tell you how high boxes can be
          stacked. For that, look at the <strong>edge crush test (ECT)</strong> of the board and the{" "}
          <strong>box compression test (BCT)</strong> of the finished box, which also depend on the box&rsquo;s size and
          its <Link href="/guides/corrugated-flute-types">flute</Link>.
        </p>
        <p>
          Humidity matters too. Paper gains moisture in the monsoon and in cold storage, and damp board is weaker, so
          leave a margin if your boxes will meet either.
        </p>
      </section>

      <section id="questions">
        <h2>Common questions</h2>
        <Question q="Is higher GSM or higher BF better?">
          Neither on its own. Higher GSM adds stiffness and weight. Higher BF adds strength without the weight. Compare the
          two multiplied together, then consider the cost.
        </Question>
        <Question q="What is the GSM of a 5-ply corrugated box?">
          There are five layers, each with its own GSM. If a quote gives only one number, ask whether it is the paper in
          each layer or the total weight of the board.
        </Question>
        <Question q="How do I compare two quotes with the same ply?">
          Ask both suppliers for the GSM and BF of every layer, then do the calculation above. Two boxes that are both
          5-ply can differ widely in strength.
        </Question>
        <Question q="How can I check that I received the paper I ordered?">
          Ask for a test report, or have a packaging laboratory test a sample for GSM and bursting strength. Weighing a
          few empty boxes from each delivery is a simple way to notice a change.
        </Question>
      </section>
    </GuidePage>
  );
}
