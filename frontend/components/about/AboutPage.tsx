"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import type { SiteContentData } from "@/shared/types/content-types";
import { Container } from "@/components/design-system/Container";
import { Eyebrow } from "@/components/design-system/Eyebrow";
import { DisplayHeading } from "@/components/design-system/Heading";
import { Button } from "@/components/design-system/Button";
import { GrainOverlay } from "@/components/design-system/PremiumEffects";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Cursor } from "@/components/motion/Cursor";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SplitHeadline } from "@/components/motion/SplitHeadline";
import { Magnetic } from "@/components/motion/MagneticButton";
import { AboutSection } from "@/components/sections/About";
import { productPath } from "@/lib/public-pages";
import { SITE_SHORT_NAME } from "@/lib/seo";
import { mapsUrl } from "@/lib/whatsapp";

function Certifications({ company }: { company: SiteContentData["company"] }) {
  if (!company.certifications?.length) return null;

  return (
    <ScrollReveal kind="fade" className="mt-20">
      <p className="mb-6 text-[10px] font-black uppercase tracking-[0.3em] text-stone-400">
        Certifications
      </p>
      <div className="flex flex-wrap gap-3">
        {company.certifications.map((cert) => (
          <span
            key={cert.name}
            className="rounded-xl border border-stone-200/80 bg-white px-4 py-3 text-xs font-bold uppercase tracking-[0.12em] text-stone-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-stone-300"
          >
            {cert.name}
          </span>
        ))}
      </div>
    </ScrollReveal>
  );
}

const LINK =
  "font-medium text-copper-dark underline decoration-copper/50 underline-offset-4 transition-colors hover:text-charcoal";

/** Plain company facts, so buyers and search engines can tell us from firms with similar names. */
function CompanyFacts({ content }: { content: SiteContentData }) {
  const { about, company, contact } = content;
  const output = about.stats.find((stat) => /box/i.test(stat.label));
  const gstin = company.gstin?.trim();
  const facts: [string, ReactNode][] = [
    ["Name", `${company.name}, also known as ${SITE_SHORT_NAME}`],
    [
      "What we make",
      <>
        3, 5 and 7-ply corrugated boxes, printed cartons and die-cut trays. See the{" "}
        <Link href="/products" className={LINK}>product range</Link> or{" "}
        <Link href={productPath("bulk-corrugated-boxes")} className={LINK}>bulk orders</Link>.
      </>,
    ],
    ...(output ? [[output.label, output.value] as [string, ReactNode]] : []),
    [
      "Factory",
      <>
        {contact.address}{" "}
        <a href={mapsUrl(contact)} target="_blank" rel="noopener noreferrer" className={LINK}>
          Get directions
        </a>
      </>,
    ],
    ["Earlier address", "Peenya, Bengaluru. We no longer work from there."],
    ["Phone", <a key="phone" href={`tel:${contact.phone.replace(/\s/g, "")}`} className={LINK}>{contact.phone}</a>],
    ["Email", <a key="email" href={`mailto:${contact.email}`} className={`${LINK} break-words`}>{contact.email}</a>],
    ...(gstin ? [["GSTIN", gstin] as [string, ReactNode]] : []),
  ];

  return (
    <section aria-labelledby="company-facts" className="mt-20 grid gap-8 border-t border-charcoal/10 pt-12 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <h2 id="company-facts" className="font-hero text-[clamp(1.5rem,2.4vw,2.1rem)] font-bold leading-[1.15] tracking-[-0.025em] text-text-primary">
          {`About ${SITE_SHORT_NAME}`}
        </h2>
        <p className="mt-4 leading-relaxed text-text-secondary">
          Other packaging firms have names close to ours, and old listings may still show our Peenya
          address. Use the details here to be sure you have reached us.
        </p>
      </div>
      <dl className="border-t border-charcoal/12 lg:col-span-8">
        {facts.map(([term, value]) => (
          <div key={term} className="grid gap-1 border-b border-charcoal/12 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
            <dt className="text-text-secondary">{term}</dt>
            <dd className="min-w-0 text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function AboutPage({ content }: { content: SiteContentData }) {
  const { about, company, trustBar } = content;

  return (
    <>
      <GrainOverlay />
      <ScrollProgress />
      <Cursor />
      <SmoothScroll />

      <div className="sticky top-0 z-50 border-b border-stone-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/80">
        <Container className="flex flex-wrap items-center justify-between gap-3 py-5">
          <Link
            href="/"
            className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-500 transition-colors hover:text-accent"
            data-cursor="link"
          >
            ← Home
          </Link>
          <span className="hidden font-hero text-sm font-bold sm:inline">{company.name}</span>
          <Magnetic>
            <Link href="/contact" data-cursor="link">
              <Button className="!px-5 !py-2.5 !text-xs">Get quote</Button>
            </Link>
          </Magnetic>
        </Container>
      </div>

      <main id="main-content" className="relative z-10 bg-surface dark:bg-surface-dark">
        <section className="relative overflow-hidden py-20 md:py-28">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 50% -10%, rgba(196,165,116,0.18), transparent 65%)",
            }}
          />
          <Container className="relative">
            <Eyebrow>{about.eyebrow}</Eyebrow>
            <DisplayHeading as="h1" className="max-w-3xl">
              <SplitHeadline text={about.title} />
            </DisplayHeading>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-stone-500 dark:text-stone-400">
              {company.tagline} — engineering corrugated packaging with precision, sustainability,
              and decades of manufacturing expertise from Bengaluru.
            </p>
          </Container>
        </section>

        <section className="pb-16 md:pb-24">
          <Container>
            <AboutSection data={about} showHeading={false} />
            <CompanyFacts content={content} />
            <Certifications company={company} />
          </Container>
        </section>

        {trustBar.industries.length > 0 && (
          <section className="border-t border-stone-200/80 py-14 dark:border-zinc-800">
            <Container>
              <p className="mb-6 text-[10px] font-black uppercase tracking-[0.3em] text-stone-400">
                Industries we serve
              </p>
              <div className="flex flex-wrap gap-2">
                {trustBar.industries.map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-stone-200/80 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.15em] text-stone-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-stone-400"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </Container>
          </section>
        )}

        <section className="border-y border-stone-200/80 bg-charcoal py-16 text-white dark:border-zinc-800">
          <Container className="flex flex-wrap items-center justify-between gap-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-kraft-light">
                Work with us
              </p>
              <h2 className="mt-2 font-hero text-2xl font-bold tracking-[-0.03em] md:text-4xl">
                Ready for a packaging partner you can trust?
              </h2>
            </div>
            <Magnetic>
              <Link href="/contact" data-cursor="link">
                <Button className="group">
                  Get in touch
                  <ArrowUpRight
                    size={16}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </Button>
              </Link>
            </Magnetic>
          </Container>
        </section>
      </main>

      <SiteFooter
        company={content.company}
        contact={content.contact}
        siteSettings={content.siteSettings}
        trustBar={content.trustBar}
        products={content.products}
      />
    </>
  );
}
