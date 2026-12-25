import type { HomepageContent } from "@/shared/types/homepage";
import { Container } from "@/components/design-system/Container";
import { Eyebrow } from "@/components/design-system/Eyebrow";

/** Kraft tones, lightest sheet at the bottom of the pile. */
const SHEETS = ["#efdfc6", "#e4cba6", "#d9b98d", "#cda676"];

/** The cut edge of corrugated board: liner, flute, liner. One wave is 24px. */
const EDGE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="14" fill="none"><path fill="#5a3a1c" d="M0 0h24v14H0z"/><path stroke="#c99a63" stroke-width="2.2" d="M-6 7C-3 1 3 1 6 7s9 6 12 0 9-6 12 0"/><path fill="#e9cfa9" d="M0 0h24v2.2H0zM0 11.8h24V14H0z"/></svg>'
)}")`;

/**
 * Why Sri Vigneshwara. Each reason is a sheet of board that slides up and
 * comes to rest on the one before, leaving its title showing. Plain CSS
 * sticky, so short screens and reduced motion simply get a list.
 */
export function WhyChooseUs({ data }: { data: HomepageContent["why"] }) {
  return (
    <section id="why" className="scroll-mt-24 py-20 md:py-28 lg:py-36">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Eyebrow>{data.eyebrow}</Eyebrow>
              <h2 className="font-hero text-[clamp(2.25rem,4vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-text-primary">
                {data.title}
              </h2>
              <p className="mt-6 max-w-lg text-lg leading-relaxed text-text-secondary">{data.description}</p>
            </div>
          </div>

          {/* A gap, not margins: margins would push the first sheets off before the last arrives. */}
          <ol className="flex flex-col gap-4 lg:col-span-7 [@media(min-height:680px)]:motion-safe:gap-[22svh] [@media(min-height:680px)]:motion-safe:after:-mt-[14svh] [@media(min-height:680px)]:motion-safe:after:h-px [@media(min-height:680px)]:motion-safe:after:content-['']">
            {data.items.map((item, index) => (
              <li
                key={index}
                style={{
                  "--i": index,
                  backgroundColor: SHEETS[index % SHEETS.length],
                  backgroundImage: EDGE,
                } as React.CSSProperties}
                className="flex min-h-[260px] flex-col justify-between bg-[length:24px_14px] bg-repeat-x px-6 pb-7 pt-9 shadow-[0_-14px_30px_-18px_rgba(60,35,10,0.45)] sm:min-h-[300px] sm:px-9 sm:pb-9 [@media(min-height:680px)]:motion-safe:sticky [@media(min-height:680px)]:motion-safe:top-[calc(88px+var(--i)*68px)]"
              >
                <h3 className="flex items-baseline gap-4 font-hero text-[1.1rem] font-bold leading-tight tracking-[-0.02em] text-charcoal sm:text-[1.7rem]">
                  <span className="text-[0.95rem] tabular-nums tracking-normal text-[#6b4520]">{index + 1}</span>
                  {item.title}
                </h3>
                <p className="max-w-lg text-[1.05rem] leading-relaxed text-[#3f2c1b] sm:text-[1.2rem]">{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
