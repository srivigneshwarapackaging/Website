"use client";

import dynamic from "next/dynamic";
import { PackagingIntro } from "@/components/layout/PackagingIntro";
import { Section } from "@/components/design-system/Container";
import { ScrollSpy } from "@/components/layout/ScrollSpy";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileQuoteBar } from "@/components/layout/MobileQuoteBar";
import { HeroSection } from "@/components/sections/Hero";
import { BeliefStatement } from "@/components/sections/BeliefStatement";
import { MaterialFilm } from "@/components/sections/MaterialFilm";
import { TrustBar } from "@/components/sections/TrustBar";
import { AboutSection } from "@/components/sections/About";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { ProductRange } from "@/components/sections/ProductRange";
import { ProcessLine } from "@/components/sections/ProcessLine";
import { LabEntry } from "@/components/sections/LabEntry";
import { Applications } from "@/components/sections/Applications";
import { SustainabilitySection } from "@/components/sections/Sustainability";
import type { SiteContentData } from "@/shared/types/content-types";
import { SITE_URL, geoJsonLd, openingHoursJsonLd } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

const SmoothScroll = dynamic(
  () => import("@/components/providers/SmoothScroll").then((m) => m.SmoothScroll),
  { ssr: false }
);
const ContactSection = dynamic(
  () => import("@/components/sections/Contact").then((m) => m.ContactSection)
);

/**
 * Home page order: who we are and why, then the products, then how an order is
 * made, then the Lab and the enquiry. The process line is the one section that
 * holds the page still, and it sits after the products so nobody looking for
 * them has to scroll through it.
 */
export function HomeExperience({ content }: { content: SiteContentData }) {
  const postalCode = content.contact.address.match(/\b\d{6}\b/)?.[0];
  const sameAs = (content.siteSettings.socialLinks || [])
    .map((link) => link.url?.trim())
    .filter((url): url is string => Boolean(url && /^https:\/\//i.test(url)));
  const geo = geoJsonLd(content.contact.coordinates);
  const hasMap = /^https:\/\//i.test(content.contact.mapUrl?.trim() ?? "") ? content.contact.mapUrl!.trim() : undefined;
  const openingHoursSpecification = openingHoursJsonLd(content.contact.officeHours || []);
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#business`,
    url: SITE_URL,
    image: `${SITE_URL}/opengraph-image`,
    logo: `${SITE_URL}/brand/svp-badge.png`,
    name: content.company.name,
    description: content.hero.subtitle,
    email: content.contact.email,
    telephone: content.contact.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: content.contact.address,
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
      ...(postalCode ? { postalCode } : {}),
    },
    areaServed: "Bengaluru, Karnataka, India",
    ...(geo ? { geo } : {}),
    ...(hasMap ? { hasMap } : {}),
    ...(openingHoursSpecification.length ? { openingHoursSpecification } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: content.company.name,
    publisher: { "@id": `${SITE_URL}/#business` },
  };

  return (
    <>
      <JsonLd data={localBusiness} />
      <JsonLd data={webSite} />
      <ScrollSpy />
      <PackagingIntro name={content.company.name} tagline={content.company.tagline} />
      <SmoothScroll enabled />

      {/* 01 — Navigation */}
      <SiteHeader company={content.company} siteSettings={content.siteSettings} />

      {/*
        overflow-x must be `clip`, not `hidden`: per spec `overflow-x: hidden`
        computes overflow-y to `auto`, turning this into a scroll container and
        silently breaking every sticky element and ScrollTrigger pin inside it.
        `clip` clips overflow without creating one.
      */}
      <main id="main-content" className="relative w-full overflow-x-clip bg-white">
        {/* 02 — Hero */}
        <HeroSection data={content.hero} />

        {/* 03 — Brand statement */}
        <BeliefStatement data={content.homepage.belief} />

        {/* 04 — Material story */}
        <MaterialFilm data={content.homepage} />

        {/* 05 — Capability metrics */}
        <TrustBar stats={content.about.stats} />

        {/* 06 — Who we are */}
        <Section id="about" className="border-t border-charcoal/10 bg-alabaster">
          <AboutSection data={content.about} showFullPageLink />
        </Section>

        {/* 07 — Why Sri Vigneshwara */}
        <WhyChooseUs data={content.homepage.why} />

        {/* 08 — Products */}
        <Section id="products" className="border-t border-charcoal/10">
          <ProductRange data={content.products} />
        </Section>

        {/* 09 — How an order is made */}
        <ProcessLine data={content.process} />

        {/* 10 — The Lab (tools live on /lab) */}
        <LabEntry data={content.homepage.lab} />

        {/* 11 — Applications / industries */}
        <Applications trustBar={content.trustBar} data={content.homepage.applications} />

        {/* 12 — Sustainability */}
        <Section id="sustainability" className="border-t border-charcoal/10">
          <SustainabilitySection data={content.sustainability} principles={content.homepage.principles} />
        </Section>

        {/* 13 — One closing invitation and enquiry surface */}
        <Section id="contact" className="scroll-mt-20 border-t border-charcoal/10 bg-[#f5f1e8]">
          <ContactSection data={content.contact} />
        </Section>
      </main>

      {/* 14 — Footer */}
      <SiteFooter
        company={content.company}
        contact={content.contact}
        siteSettings={content.siteSettings}
        trustBar={content.trustBar}
        products={content.products}
      />

      <MobileQuoteBar
        phone={content.contact.phone}
        whatsappMessage={content.contact.whatsappMessage}
      />
    </>
  );
}
