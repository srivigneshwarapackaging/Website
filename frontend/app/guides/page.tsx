import Link from "next/link";
import { getSiteContent } from "@/backend/services/content/get-site-content";
import { LegalPageFrame } from "@/components/legal/LegalPageFrame";
import { JsonLd } from "@/components/seo/JsonLd";
import { GUIDES } from "@/lib/public-pages";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Corrugated Box Buying Guides",
  "Plain guides to corrugated boxes from a Bengaluru manufacturer: ply, flute types, GSM and BF, bursting strength and what decides the price.",
  "/guides"
);

export default async function GuidesPage() {
  const content = await getSiteContent();
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }])} />
      <LegalPageFrame
        content={content}
        eyebrow="Packaging guides"
        title="Corrugated box buying guides"
        introduction="What the terms on a quotation mean, and how to decide what your product needs. Written for people who buy boxes, not people who make them."
        sections={GUIDES.map((guide) => ({ id: guide.path.split("/").pop()!, label: guide.label }))}
      >
        {GUIDES.map((guide) => (
          <section key={guide.path} id={guide.path.split("/").pop()}>
            <h2><Link href={guide.path}>{guide.label}</Link></h2>
            <p>{guide.summary}</p>
          </section>
        ))}
      </LegalPageFrame>
    </>
  );
}
