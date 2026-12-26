import Link from "next/link";
import type { ReactNode } from "react";
import type { SiteContentData } from "@/shared/types/content-types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { Container } from "@/components/design-system/Container";
import { SiteImage } from "@/components/design-system/SiteImage";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { productPath } from "@/lib/public-pages";
import { SITE_SHORT_NAME } from "@/lib/seo";
import { mapsUrl } from "@/lib/whatsapp";

const LINK =
  "font-medium text-copper-dark underline decoration-copper/50 underline-offset-4 transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper";
const HEADING = "font-hero text-[clamp(1.75rem,3vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-text-primary";
const BUTTON =
  "inline-flex min-h-[48px] items-center rounded-[10px] px-7 text-[0.9rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper";

const RANGE = [
  {
    slug: "3-ply-corrugated-boxes",
    name: "3-ply boxes",
    text: "Parcels, apparel and light FMCG cartons.",
    src: "/products/ice-cream-box-3ply-01.webp",
    alt: "Open 3-ply corrugated carton with printed product details",
  },
  {
    slug: "5-ply-heavy-duty-box",
    name: "5-ply heavy-duty boxes",
    text: "Heavier goods, bulk packs and tall stacks.",
    src: "/products/heavy-duty-box-5ply-02.webp",
    alt: "Tall 5-ply corrugated box with a stitched corner joint",
  },
  {
    slug: "custom-corrugated-boxes",
    name: "Custom printed boxes",
    text: "Your size, your logo and your product details.",
    src: "/products/custom-boxes-06.webp",
    alt: "Two small printed corrugated boxes on top of larger cartons",
  },
  {
    slug: "corrugated-trays",
    name: "Die-cut trays",
    text: "Display, handling and packing lines.",
    src: "/products/corrugated-trays-09.webp",
    alt: "Open die-cut corrugated tray with printed walls and hand holes",
  },
];

/** Plain company facts, so buyers and search engines can tell us from firms with similar names. */
function companyFacts({ company, contact, trustBar }: SiteContentData): [string, ReactNode][] {
  const gstin = company.gstin?.trim();
  const certifications = (company.certifications || []).map((cert) => cert.name?.trim()).filter(Boolean);
  // Quote and production times are on the product pages; only opening hours belong here.
  const hours = contact.officeHours.filter((row) => !/quote|lead|production/i.test(row.label));
  return [
    ["Name", `${company.name}, also known as ${SITE_SHORT_NAME}`],
    [
      "Factory",
      <>
        {contact.address}
        <a href={mapsUrl(contact)} target="_blank" rel="noopener noreferrer" className={`mt-1 block w-fit ${LINK}`}>
          Get directions
        </a>
      </>,
    ],
    ["Phone", <a key="phone" href={`tel:${contact.phone.replace(/\s/g, "")}`} className={LINK}>{contact.phone}</a>],
    ["Email", <a key="email" href={`mailto:${contact.email}`} className={`${LINK} break-words`}>{contact.email}</a>],
    ...hours.map((row): [string, ReactNode] => [row.label, row.value]),
    ...(certifications.length ? [["Certificates", certifications.join(", ")] as [string, ReactNode]] : []),
    ...(gstin ? [["GSTIN", gstin] as [string, ReactNode]] : []),
    ...(trustBar.industries.length ? [["Industries", trustBar.industries.join(", ")] as [string, ReactNode]] : []),
  ];
}

export function AboutPage({ content }: { content: SiteContentData }) {
  const { about, company, contact } = content;

  return (
    <>
      <header className="border-b border-charcoal/10 bg-white">
        <Container className="flex min-h-[72px] items-center justify-between gap-5">
          <Link href="/" aria-label={`${company.name} — home`} className="inline-flex shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper">
            <BrandLogo logoUrl={company.logoUrl} variant="header" />
          </Link>
          <Link href="/contact" className="flex min-h-[44px] items-center rounded-[10px] bg-copper px-6 text-[0.85rem] font-semibold text-white transition-colors hover:bg-copper-dark focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper">
            Get a quote
          </Link>
        </Container>
      </header>

      <main id="main-content" className="bg-white text-text-primary">
        <Container className="pb-16 pt-6 lg:pb-24">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-x-2 text-[0.875rem] text-text-secondary">
              <li><Link href="/" className="inline-flex min-h-[44px] items-center hover:text-copper">Home</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="font-semibold text-text-primary">About</li>
            </ol>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h1 className="max-w-[16ch] text-balance font-hero text-[clamp(2.25rem,4.4vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.035em]">
                {about.title}
              </h1>
              <p className="mt-6 max-w-xl whitespace-pre-line text-lg leading-relaxed text-text-secondary">{about.description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact" className={`${BUTTON} bg-copper text-white hover:bg-copper-dark`}>Request a quote</Link>
                <Link href="/products" className={`${BUTTON} border border-charcoal/15 hover:border-copper hover:text-copper`}>See our boxes</Link>
              </div>
            </div>
            <div className="relative aspect-[5/4] overflow-hidden rounded-[14px] bg-pearl">
              <SiteImage
                src={about.imageUrl || "/products/custom-boxes-03.webp"}
                alt={about.imageUrl ? `${company.name} in Bengaluru` : "Printed SVP corrugated boxes in three sizes, stacked"}
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover object-[50%_35%]"
              />
            </div>
          </div>

          {about.stats.length > 0 && (
            <dl className="mt-14 grid grid-cols-2 gap-x-8 gap-y-8 border-t border-charcoal/12 pt-10 lg:mt-20 lg:grid-cols-4">
              {about.stats.slice(0, 4).map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end">
                  <dt className="mt-2 text-text-secondary">{stat.label}</dt>
                  <dd className="font-hero text-[clamp(2rem,3.4vw,3.25rem)] font-bold leading-none tracking-[-0.03em]">{stat.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </Container>

        <section aria-labelledby="range" className="border-t border-charcoal/10 bg-alabaster py-16 lg:py-24">
          <Container>
            <h2 id="range" className={HEADING}>What we make</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-text-secondary">
              3, 5 and 7-ply corrugated boxes, printed cartons and die-cut trays, made to your size. Ordering in
              thousands? See <Link href={productPath("bulk-corrugated-boxes")} className={LINK}>bulk orders</Link>.
            </p>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {RANGE.map((item) => (
                <li key={item.slug}>
                  <Link href={productPath(item.slug)} className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper">
                    <div className="relative aspect-square overflow-hidden rounded-[10px] bg-pearl">
                      <SiteImage src={item.src} alt={item.alt} fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
                    </div>
                    <h3 className="mt-4 text-[1.05rem] font-semibold transition-colors group-hover:text-copper">{item.name}</h3>
                    <p className="mt-1 text-text-secondary">{item.text}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section aria-labelledby="details" className="border-t border-charcoal/10 py-16 lg:py-24">
          <Container className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
            <div>
              <h2 id="details" className={HEADING}>Company details</h2>
              <p className="mt-4 max-w-md text-lg leading-relaxed text-text-secondary">
                Where to find us and how to reach us.
              </p>
            </div>
            <div>
              <dl className="border-t border-charcoal/12">
                {companyFacts(content).map(([term, value]) => (
                  <div key={term} className="grid gap-1 border-b border-charcoal/12 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-text-secondary">{term}</dt>
                    <dd className="min-w-0 font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
              {/* For search engines and anyone holding an old listing; most visitors can skip it. */}
              <p className="mt-4 text-[0.8rem] text-text-muted">We were earlier at Peenya, Bengaluru.</p>
            </div>
          </Container>
        </section>

        <section className="border-t border-charcoal/10 bg-alabaster py-16 lg:py-20">
          <Container className="flex flex-wrap items-center justify-between gap-8">
            <h2 className={`max-w-xl ${HEADING}`}>Tell us what you need packed.</h2>
            <Link href="/contact" className={`${BUTTON} bg-copper text-white hover:bg-copper-dark`}>Request a quote</Link>
          </Container>
        </section>
      </main>

      <SiteFooter
        company={company}
        contact={contact}
        siteSettings={content.siteSettings}
        trustBar={content.trustBar}
        products={content.products}
      />
    </>
  );
}
