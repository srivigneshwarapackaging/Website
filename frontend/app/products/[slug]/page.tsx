import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteContent } from "@/backend/services/content/get-site-content";
import { Container } from "@/components/design-system/Container";
import { SiteImage } from "@/components/design-system/SiteImage";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES, PRODUCT_PAGES } from "@/lib/public-pages";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";

export const dynamicParams = false;
export const generateStaticParams = () => PRODUCT_PAGES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => PRODUCT_PAGES.find((page) => page.slug === slug);

export async function generateMetadata({ params }: Props) {
  const page = find((await params).slug);
  if (!page) return {};
  return pageMetadata(page.title, page.description, `/products/${page.slug}`);
}

const LINK =
  "font-medium text-copper-dark underline decoration-copper/50 underline-offset-4 transition-colors hover:text-charcoal focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper";
const HEADING = "font-hero text-[clamp(1.5rem,2.4vw,2.1rem)] font-bold leading-[1.15] tracking-[-0.025em] text-text-primary";

export default async function ProductRoute({ params }: Props) {
  const page = find((await params).slug);
  if (!page) notFound();
  const content = await getSiteContent();
  const { contact } = content;
  const [lead, ...others] = page.photos;
  // "Mon – Fri" is a contact detail; output, turnaround and lead time belong here.
  const timing = [
    ...(page.showOutput ? content.about.stats.filter((stat) => /box/i.test(stat.label)) : []),
    ...contact.officeHours.filter((row) => /quote|lead|production/i.test(row.label)),
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Products", path: "/products" },
          { name: page.name, path: `/products/${page.slug}` },
        ])}
      />

      <header className="border-b border-charcoal/10 bg-white">
        <Container className="flex min-h-[72px] items-center justify-between gap-5">
          <Link href="/" aria-label="Sri Vigneshwara Packaging — home" className="inline-flex shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-copper">
            <BrandLogo logoUrl={content.company.logoUrl} variant="header" />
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
              <li><Link href="/products" className="inline-flex min-h-[44px] items-center hover:text-copper">Products</Link></li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="font-semibold text-text-primary">{page.name}</li>
            </ol>
          </nav>

          <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
            <div>
              <h1 className="max-w-[18ch] text-balance font-hero text-[clamp(2.25rem,4.4vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.035em]">
                {page.heading}
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-text-secondary">{page.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/contact" className="inline-flex min-h-[48px] items-center rounded-[10px] bg-copper px-7 text-[0.9rem] font-semibold text-white transition-colors hover:bg-copper-dark focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper">
                  Request a quote
                </Link>
                <a href={whatsappUrl(contact.phone, `Hi, I'd like a quote for ${page.name}.`)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[48px] items-center rounded-[10px] border border-charcoal/15 px-7 text-[0.9rem] font-semibold transition-colors hover:border-copper hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper">
                  Ask on WhatsApp
                </a>
              </div>
            </div>
            <div>
              <div className="relative aspect-[5/4] overflow-hidden rounded-[14px] sm:aspect-square lg:aspect-[8/7] bg-pearl">
                <SiteImage src={lead.src} alt={lead.alt} fill priority sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {others.map((photo) => (
                  <div key={photo.src} className="relative aspect-square overflow-hidden rounded-[10px] bg-pearl">
                    <SiteImage src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 22vw, 50vw" className="object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>

        <div className="border-t border-charcoal/10 bg-alabaster">
          <Container className="grid gap-12 py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
            <section aria-labelledby="spec">
              <h2 id="spec" className={HEADING}>Specification</h2>
              <dl className="mt-6 border-t border-charcoal/12">
                {[...page.facts, ...timing.map((row) => [row.label, row.value] as [string, string])].map(([term, value]) => (
                  <div key={term} className="grid gap-1 border-b border-charcoal/12 py-4 sm:grid-cols-[10rem_1fr] sm:gap-6">
                    <dt className="text-text-secondary">{term}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section aria-labelledby="good-for">
              <h2 id="good-for" className={HEADING}>What it is good for</h2>
              <ul className="mt-6 border-t border-charcoal/12">
                {page.goodFor.map((item) => (
                  <li key={item} className="border-b border-charcoal/12 py-4">{item}</li>
                ))}
              </ul>
            </section>
          </Container>
        </div>

        <Container className="grid gap-14 py-16 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-20 lg:py-24">
          <div className="max-w-[44rem] space-y-14 text-[1.05rem] leading-[1.75] text-text-secondary">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className={HEADING}>{section.heading}</h2>
                {section.paragraphs.map((text) => <p key={text} className="mt-4">{text}</p>)}
              </section>
            ))}
            <section>
              <h2 className={HEADING}>Common questions</h2>
              {page.questions.map(({ q, a }) => (
                <div key={q} className="mt-6">
                  <h3 className="text-[1.05rem] font-semibold text-text-primary">{q}</h3>
                  <p className="mt-1.5">{a}</p>
                </div>
              ))}
            </section>
          </div>

          <aside className="self-start rounded-[14px] bg-alabaster p-7 lg:sticky lg:top-8">
            <h2 className="font-hero text-[1.35rem] font-bold leading-tight tracking-[-0.02em]">For a quote, tell us</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-text-secondary">
              {page.tell.map((item) => <li key={item}>{item}</li>)}
            </ul>
            <p className="mt-6">
              <Link href="/contact" className={LINK}>Send your requirement</Link>
            </p>
            <p className="mt-2">
              or call <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={LINK}>{contact.phone}</a>
            </p>
            <h2 className="mt-8 font-hero text-[1.35rem] font-bold leading-tight tracking-[-0.02em]">Related</h2>
            <ul className="mt-3 space-y-1">
              {page.related.map((slug) => (
                <li key={slug}><Link href={`/products/${slug}`} className={`inline-flex min-h-[40px] items-center ${LINK}`}>{find(slug)!.name}</Link></li>
              ))}
              {page.guides.map((path) => (
                <li key={path}><Link href={path} className={`inline-flex min-h-[40px] items-center ${LINK}`}>Guide: {GUIDES.find((guide) => guide.path === path)!.label}</Link></li>
              ))}
              <li><Link href="/lab#configure" className={`inline-flex min-h-[40px] items-center ${LINK}`}>Work out your box in the Lab</Link></li>
            </ul>
          </aside>
        </Container>
      </main>

      <SiteFooter company={content.company} contact={contact} siteSettings={content.siteSettings} trustBar={content.trustBar} products={content.products} />
    </>
  );
}
