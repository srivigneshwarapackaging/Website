import type { HomepageContent } from "@/shared/types/homepage";
import { LightUpText } from "@/components/motion/LightUpText";

/** The brand statement, which lights up as it is read down the page. */
export function BeliefStatement({ data }: { data: HomepageContent["belief"] }) {
  return (
    <section className="bg-[#f5f1e8] py-24 md:py-36 lg:py-48">
      <div className="mx-auto w-full max-w-[1400px] px-6 md:px-8 lg:px-16">
        <p className="text-[0.64rem] font-medium uppercase tracking-[0.22em] text-[#8f5a32]">{data.eyebrow}</p>
        <LightUpText
          as="h2"
          text={data.title}
          className="mt-7 max-w-[14ch] font-body text-[clamp(2.8rem,8vw,8rem)] font-normal leading-[0.98] tracking-[-0.045em] text-[#191817]"
        />
        <LightUpText
          text={data.description}
          start={0.95}
          end={0.6}
          className="mt-10 max-w-3xl text-[clamp(1.25rem,2.2vw,2rem)] leading-[1.4] tracking-[-0.015em] text-[#191817] lg:ml-auto lg:mt-16"
        />
      </div>
    </section>
  );
}
