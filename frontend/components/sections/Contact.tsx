"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from "lucide-react";
import type { ContactContent } from "@/shared/types/content-types";
import { Eyebrow } from "@/components/design-system/Eyebrow";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { NameBox } from "@/components/contact/NameBox";
import { EMPTY_ENQUIRY, GOODS, quantityLabel, type Enquiry } from "@/components/contact/enquiry";
import { openingHoursJsonLd } from "@/lib/seo";
import { whatsappUrl } from "@/lib/whatsapp";
import { useBoxSpecStore } from "@/store/useBoxSpecStore";

const FormSpace = () => (
  <div role="status" className="min-h-[560px]">
    <span className="sr-only">Loading the form</span>
  </div>
);
// Fetched as the section comes near, with its component library's styles.
const QuoteForm = dynamic(() => import("@/components/contact/QuoteForm").then((m) => m.QuoteForm), {
  ssr: false,
  loading: FormSpace,
});

/** The visitor's own box beside a short form that shapes it, then the direct lines. */
export function ContactSection({ data, showIntro = true }: { data: ContactContent; showIntro?: boolean }) {
  // Set when the visitor arrives from the Lab with a box already worked out.
  const spec = useBoxSpecStore((store) => store.spec);
  const setSpec = useBoxSpecStore((store) => store.setSpec);
  const [enquiry, setEnquiry] = useState<Enquiry>({
    ...EMPTY_ENQUIRY,
    ply: spec?.ply ?? "",
    details: spec?.message ?? "",
  });
  const [fromLab, setFromLab] = useState(Boolean(spec));
  const [sent, setSent] = useState(false);
  const [near, setNear] = useState(false);
  const section = useRef<HTMLDivElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), {
      rootMargin: "900px",
    });
    watcher.observe(section.current!);
    return () => watcher.disconnect();
  }, []);
  useEffect(() => {
    if (sent) thanks.current?.focus();
  }, [sent]);

  const tel = `tel:${data.phone.replace(/\s/g, "")}`;
  const caption = fromLab
    ? "Your box from the Lab"
    : `${quantityLabel(enquiry.quantity)} boxes${enquiry.goods && enquiry.goods !== "other" ? ` for ${GOODS[enquiry.goods].label.toLowerCase()}` : ""}`;

  return (
    <div ref={section}>
      {showIntro && (
        <ScrollReveal kind="fade" className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <div>
            <Eyebrow>{data.eyebrow}</Eyebrow>
            <h2 className="max-w-2xl font-hero text-[clamp(2.25rem,4vw,4.25rem)] font-bold leading-[1.05] tracking-[-0.03em] text-text-primary">
              {data.title}
            </h2>
          </div>
          <p className="max-w-md text-base leading-[1.75] text-text-secondary lg:pb-1">{data.description}</p>
        </ScrollReveal>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-[24px] bg-white p-2 shadow-[0_24px_60px_-30px_rgba(80,50,20,0.35)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:p-3">
        <div className="h-[300px] overflow-clip rounded-[18px] bg-[#f3ece1] sm:h-[400px] lg:h-auto lg:min-h-[560px]">
          {/* Follows along, so the box is in view beside whichever field changes it. */}
          <div className="relative h-full lg:sticky lg:top-[84px] lg:h-[min(100%,calc(100svh-100px))]">
            <NameBox enquiry={enquiry} sent={sent} />
            <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-28 lg:block bg-gradient-to-t from-[#f3ece1] to-transparent" />
          <p
            aria-hidden
            className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-4 py-2 text-[0.875rem] font-semibold tabular-nums text-text-primary lg:bottom-5 lg:left-5 lg:top-auto"
          >
            {caption}
          </p>
          </div>
        </div>

        <div className="px-3 pb-5 pt-6 sm:px-8 sm:pb-7 sm:pt-7 lg:px-9">
          {sent ? (
            <div className="flex h-full min-h-[340px] flex-col justify-center">
              <span className="flex size-14 items-center justify-center rounded-full bg-eco-deep text-white">
                <Check size={28} aria-hidden />
              </span>
              <h3
                ref={thanks}
                tabIndex={-1}
                className="mt-6 font-hero text-[clamp(1.9rem,3vw,2.75rem)] font-bold leading-[1.08] tracking-[-0.03em] text-text-primary outline-none"
              >
                We have your request.
              </h3>
              <p className="mt-4 max-w-md text-base leading-relaxed text-text-secondary">
                We will send your packaging recommendation and quote to{" "}
                <span className="break-words font-semibold text-text-primary">{enquiry.email.trim()}</span> within 24 hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFromLab(false);
                  setEnquiry({ ...EMPTY_ENQUIRY, name: enquiry.name, email: enquiry.email });
                  setSent(false);
                }}
                className="mt-8 min-h-[48px] self-start rounded-[10px] border border-charcoal/20 px-6 text-[0.9rem] font-semibold text-text-primary transition-colors duration-200 hover:border-copper hover:text-copper focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-copper"
              >
                Send another request
              </button>
            </div>
          ) : (
            <>
              <h3 className="font-hero text-balance text-[clamp(1.45rem,1.9vw,1.8rem)] font-bold leading-[1.12] tracking-[-0.03em] text-text-primary">
                {data.infoHeadline}
              </h3>
              <p className="mb-5 mt-2 max-w-[34rem] text-[0.95rem] leading-normal text-text-secondary">
                {fromLab ? "Your box is filled in below. Change anything you like." : data.infoSubtext}
                {!fromLab && (
                  <>
                    {" "}
                    <Link href="/lab" className="font-semibold text-copper-dark underline underline-offset-4 hover:text-charcoal">
                      Need exact sizes? Use the Lab
                    </Link>
                  </>
                )}
              </p>
              {near ? (
                <QuoteForm
                  enquiry={enquiry}
                  onChange={(change) => setEnquiry((now) => ({ ...now, ...change }))}
                  onSent={() => {
                    setSpec(null);
                    setSent(true);
                  }}
                  fromLab={fromLab}
                  submitLabel={data.formSubmitLabel}
                  email={data.email}
                  phone={data.phone}
                />
              ) : (
                <FormSpace />
              )}
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
        <Direct icon={MessageCircle} label="WhatsApp" value="Send photos and sizes" href={whatsappUrl(data.phone, data.whatsappMessage)} external />
        <Direct icon={Phone} label="Call" value={data.phone} href={tel} note={<OpenNow rows={data.officeHours} />} />
        <Direct icon={Mail} label="Email" value={data.email} href={`mailto:${data.email}`} action={<CopyButton text={data.email} />} />
        <Direct
          icon={MapPin}
          label="Visit"
          value={data.mapLabel}
          href={data.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(data.address)}`}
          external
        />
      </div>
      <div className="mt-6 flex flex-col gap-x-10 gap-y-2 text-[0.875rem] text-text-secondary lg:flex-row lg:justify-between">
        <address className="max-w-[44rem] not-italic leading-relaxed">{data.address}</address>
        <dl className="flex shrink-0 flex-wrap gap-x-6 gap-y-1">
          {data.officeHours.map((row) => (
            <div key={row.label} className="flex gap-1.5">
              <dt>{row.label}</dt>
              <dd className="font-semibold text-text-primary">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

function Direct({
  icon: Icon,
  label,
  value,
  href,
  external,
  note,
  action,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href: string;
  external?: boolean;
  note?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="group relative flex min-h-[108px] flex-col justify-between rounded-[18px] bg-white p-4 sm:p-5 transition-colors duration-200 hover:bg-charcoal has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-copper">
      <div className="flex items-start justify-between">
        <Icon size={22} strokeWidth={1.6} aria-hidden className="text-copper transition-colors duration-200 group-hover:text-copper-light" />
        {action ?? (
          <ArrowUpRight
            size={18}
            aria-hidden
            className="text-text-muted transition-[color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
          />
        )}
      </div>
      <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })} className="outline-none after:absolute after:inset-0 after:rounded-[18px]">
        <span className="flex items-center gap-3 text-[0.875rem] text-text-secondary transition-colors duration-200 group-hover:text-white/70">
          {label}
          {note}
        </span>
        <span className="mt-0.5 block break-words text-[1.05rem] font-semibold tracking-[-0.01em] text-text-primary transition-colors duration-200 group-hover:text-white">
          {value}
        </span>
      </a>
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <button
      type="button"
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}
      className="relative z-10 -mr-2.5 -mt-2.5 flex h-11 items-center gap-1.5 rounded-[10px] px-2.5 text-[0.8rem] font-semibold text-text-secondary transition-colors duration-200 hover:!text-copper-light group-hover:text-white focus-visible:outline-2 focus-visible:outline-copper"
    >
      {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
      <span className="sr-only">email address</span>
    </button>
  );
}

const everyMinute = (callback: () => void) => {
  const timer = setInterval(callback, 60_000);
  return () => clearInterval(timer);
};

/** Whether the office is open right now in Bengaluru, from the hours in the CMS. */
function OpenNow({ rows }: { rows: ContactContent["officeHours"] }) {
  const status = useSyncExternalStore(
    everyMinute,
    () => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata", weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
      }).formatToParts(new Date());
      const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
      const time = `${part("hour")}:${part("minute")}`;
      const hours = openingHoursJsonLd(rows) as { dayOfWeek: string[]; opens: string; closes: string }[];
      if (!hours.length) return "";
      return hours.some(
        (h) => h.dayOfWeek.some((day) => day.endsWith(part("weekday"))) && time >= h.opens && time < h.closes
      )
        ? "Open now"
        : "Closed now";
    },
    () => ""
  );
  if (!status) return null;
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden className={status === "Open now" ? "size-2 rounded-full bg-eco" : "size-2 rounded-full bg-warm-400"} />
      {status}
    </span>
  );
}
