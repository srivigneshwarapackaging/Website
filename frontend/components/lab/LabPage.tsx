import Link from "next/link";
import type { SiteContentData } from "@/shared/types/content-types";
import { LabBench } from "@/components/lab/LabBench";
import { SiteFooter } from "@/components/layout/SiteFooter";

/**
 * The Lab — one bench, from "what are you packing?" to a sent order request.
 * The page is the tool, so there is no introduction to scroll past.
 */
export function LabPage({ content }: { content: SiteContentData }) {
  return (
    <>
      <header className="z-50 border-b border-charcoal/[0.07] bg-white lg:sticky lg:top-0">
        <div className="grid h-[64px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-6 md:px-10 lg:h-[72px] lg:px-12">
          <Link
            href="/"
            className="flex min-h-[44px] items-center gap-2 justify-self-start text-[0.85rem] font-semibold text-text-secondary transition-colors hover:text-copper"
          >
            <span aria-hidden>←</span>
            Home
          </Link>
          <h1 className="font-hero text-[1.05rem] font-bold tracking-[-0.02em] text-text-primary sm:text-[1.2rem]">
            The box lab
          </h1>
          <a
            href={`tel:${content.contact.phone.replace(/\s/g, "")}`}
            className="flex min-h-[44px] items-center justify-self-end text-[0.85rem] font-semibold text-text-secondary transition-colors hover:text-copper"
          >
            Call us
          </a>
        </div>
      </header>

      <main id="main-content" className="bg-white">
        <LabBench phone={content.contact.phone} whatsappMessage={content.contact.whatsappMessage} />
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
