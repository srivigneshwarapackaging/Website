import Link from "next/link";
import type { ReactNode } from "react";
import { getSiteContent } from "@/backend/services/content/get-site-content";
import { LegalPageFrame } from "@/components/legal/LegalPageFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_NAME, SITE_URL, breadcrumbJsonLd } from "@/lib/seo";

/** A guide: article markup, breadcrumb, contents list and a closing way to get help. */
export async function GuidePage({
  path, title, heading, description, published, introduction, sections, related, children,
}: {
  path: string;
  title: string;
  heading: string;
  description: string;
  published: string;
  introduction: ReactNode;
  sections: { id: string; label: string }[];
  related: { href: string; label: string }[];
  children: ReactNode;
}) {
  const content = await getSiteContent();
  const organization = { "@type": "Organization", "@id": `${SITE_URL}/#business`, name: SITE_NAME, url: SITE_URL };
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: heading, path },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: title,
          description,
          datePublished: published,
          dateModified: published,
          mainEntityOfPage: new URL(path, SITE_URL).href,
          image: `${SITE_URL}/opengraph-image`,
          author: organization,
          publisher: organization,
        }}
      />
      <LegalPageFrame content={content} eyebrow="Packaging guide" title={heading} introduction={introduction} sections={[...sections, { id: "next", label: "Get it specified" }]}>
        {children}
        <section id="next">
          <h2>Get your box specified</h2>
          <p>
            Tell us the product size, its packed weight and how it travels. We will recommend a board and quote for it.
          </p>
          <p className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/contact">Request a quote</Link>
            <Link href="/lab#configure">Work it out in the Lab</Link>
            {related.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </p>
        </section>
      </LegalPageFrame>
    </>
  );
}

export function GuideTable({ head, rows, minWidth = 520 }: { head: string[]; rows: ReactNode[][]; minWidth?: number }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-sm border border-charcoal/10 bg-white">
      <table className="w-full border-collapse text-left text-[0.88rem] leading-6" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-charcoal/10 bg-pearl/60 text-charcoal">
            {head.map((cell) => <th key={cell} scope="col" className="px-4 py-3 font-semibold">{cell}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b border-charcoal/10 align-top last:border-b-0">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="whitespace-nowrap px-4 py-3 font-semibold text-charcoal">{cell}</th>
                ) : (
                  <td key={j} className="px-4 py-3">{cell}</td>
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Question({ q, children }: { q: string; children: ReactNode }) {
  return (
    <>
      <h3 className="mt-6 font-semibold text-charcoal">{q}</h3>
      <p className="!mt-2">{children}</p>
    </>
  );
}
