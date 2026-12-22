"use client";

// Component styles only. Astryx's reset.css is left out on purpose: it restyles the whole page.
import "@astryxdesign/core/astryx.css";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import NextLink from "next/link";
import { Armchair, Cog, Cpu, Package, ShoppingBag, UtensilsCrossed, type LucideIcon } from "lucide-react";
import { Banner } from "@astryxdesign/core/Banner";
import { Button } from "@astryxdesign/core/Button";
import { FileInput } from "@astryxdesign/core/FileInput";
import { Link } from "@astryxdesign/core/Link";
import { Slider } from "@astryxdesign/core/Slider";
import { Text } from "@astryxdesign/core/Text";
import { TextArea } from "@astryxdesign/core/TextArea";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Theme } from "@astryxdesign/core/theme";
import { VStack } from "@astryxdesign/core/VStack";
import { ACCEPTED_FILE_TYPES, MAX_ATTACHMENT_BYTES, type ContactInput } from "@/shared/validation/contact";
import { cn } from "@/lib/utils";
import { contactTheme } from "./contactTheme";
import {
  GOODS, QUANTITIES, messageFrom, problem, quantityLabel, readAttachment,
  type Enquiry, type Field, type Goods,
} from "./enquiry";

const ICONS: Record<Goods, LucideIcon> = {
  food: UtensilsCrossed,
  online: ShoppingBag,
  electronics: Cpu,
  parts: Cog,
  furniture: Armchair,
  other: Package,
};

const PLIES = [
  ["", "Not sure"],
  ["3", "3-ply"],
  ["5", "5-ply"],
  ["7", "7-ply"],
  ["diecut", "Die-cut"],
] as const;

const FIELDS: Field[] = ["name", "goods", "details", "email"];

/**
 * Mostly taps: a name, what they pack, how many, and where to reply. A field
 * is only marked wrong once the visitor has left it or tried to send, and
 * clears as soon as it is right.
 */
export function QuoteForm({
  enquiry,
  onChange,
  onSent,
  fromLab,
  submitLabel,
  email,
  phone,
}: {
  enquiry: Enquiry;
  onChange: (change: Partial<Enquiry>) => void;
  onSent: () => void;
  /** The details already hold a full box specification. */
  fromLab: boolean;
  submitLabel: string;
  email: string;
  phone: string;
}) {
  // The outermost Theme also names itself on <html>, for pop-ups that render
  // outside it. That would restyle every heading and paragraph on the page,
  // and this form has no pop-ups. Runs right after Theme's own layout effect.
  useLayoutEffect(() => {
    document.documentElement.removeAttribute("data-astryx-theme");
  }, []);

  const form = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const [checked, setChecked] = useState<Partial<Record<Field, boolean>>>({});
  const [fileProblem, setFileProblem] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");

  const errorOf = (field: Field) => (checked[field] ? problem(field, enquiry, fromLab) : undefined);
  const statusOf = (field: Field) => {
    const message = errorOf(field);
    return message ? ({ type: "error", message } as const) : undefined;
  };

  const pick = (file: File | null) => {
    if (file && !ACCEPTED_FILE_TYPES.includes(file.type)) return setFileProblem("Use a PDF, PNG, JPG or WebP file.");
    if (file && file.size > MAX_ATTACHMENT_BYTES) return setFileProblem("That file is over 2 MB. Email it to us instead.");
    setFileProblem("");
    onChange({ file });
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status === "sending") return;
    const wrong = FIELDS.find((field) => problem(field, enquiry, fromLab));
    if (wrong) {
      setChecked({ name: true, goods: true, email: true, details: true });
      form.current?.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const payload: ContactInput = {
        name: enquiry.name.trim(),
        email: enquiry.email.trim(),
        message: messageFrom(enquiry, fromLab),
        website: honeypot.current?.value ?? "",
        ...(enquiry.ply && { ply: enquiry.ply }),
        ...(enquiry.file && { attachment: await readAttachment(enquiry.file) }),
      };
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed");
      onSent();
    } catch {
      setStatus("failed");
    }
  };

  const goodsError = errorOf("goods");

  return (
    <Theme theme={contactTheme} mode="light">
      {/* The fields draw their own focus ring, so the site-wide one is switched off inside them. */}
      <form
        ref={form}
        onSubmit={submit}
        noValidate
        className="[&_input:focus-visible]:!outline-none [&_textarea:focus-visible]:!outline-none"
      >
        <input ref={honeypot} type="text" name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden />
        <VStack gap={6}>
          <TextInput
            size="lg"
            label="Name or company"
            description="Watch it appear on the box."
            htmlName="name"
            autoComplete="organization"
            value={enquiry.name}
            onChange={(name) => onChange({ name })}
            status={statusOf("name")}
            statusVariant="detached"
          />

          {!fromLab && (
            <>
              <fieldset aria-describedby={goodsError ? "goods-error" : undefined}>
                <legend className="mb-2.5 text-base font-medium text-text-secondary">What are you packing?</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(Object.keys(GOODS) as Goods[]).map((id) => {
                    const Icon = ICONS[id];
                    const on = enquiry.goods === id;
                    return (
                      <label
                        key={id}
                        className={cn(
                          "group relative flex min-h-[84px] cursor-pointer flex-col justify-between rounded-[14px] border p-3.5 transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-copper",
                          on
                            ? "border-copper bg-copper text-white"
                            : "border-charcoal/12 bg-warm-50 text-text-primary hover:border-copper/50 hover:bg-copper/[0.05]"
                        )}
                      >
                        <input
                          type="radio"
                          name="goods"
                          value={id}
                          checked={on}
                          onChange={() => onChange({ goods: id })}
                          className="sr-only"
                        />
                        <Icon size={22} strokeWidth={1.6} aria-hidden className={on ? "text-white" : "text-copper"} />
                        <span className="text-[0.9rem] font-semibold leading-tight">{GOODS[id].label}</span>
                      </label>
                    );
                  })}
                </div>
                {goodsError && (
                  <p id="goods-error" role="alert" className="mt-2 text-[0.875rem] text-red-700">
                    {goodsError}
                  </p>
                )}
              </fieldset>

              <div>
                <p aria-hidden className="mb-1 flex items-baseline justify-between text-base font-medium text-text-secondary">
                  How many boxes?
                  <span className="font-hero text-[1.6rem] font-bold tabular-nums tracking-[-0.02em] text-text-primary">
                    {quantityLabel(enquiry.quantity)}
                  </span>
                </p>
                <Slider
                  label="How many boxes?"
                  isLabelHidden
                  min={0}
                  max={QUANTITIES.length - 1}
                  step={1}
                  valueDisplay="none"
                  formatValue={(index) => `${quantityLabel(index)} boxes`}
                  value={enquiry.quantity}
                  onChange={(quantity: number) => onChange({ quantity })}
                />
              </div>

              <fieldset>
                <legend className="mb-2.5 text-base font-medium text-text-secondary">Board strength</legend>
                <div className="flex flex-wrap gap-2">
                  {PLIES.map(([value, label]) => {
                    const on = enquiry.ply === value;
                    return (
                      <label
                        key={label}
                        className={cn(
                          "flex min-h-[44px] cursor-pointer items-center rounded-full border px-4 text-[0.9rem] font-semibold transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-copper",
                          on ? "border-charcoal bg-charcoal text-white" : "border-charcoal/15 bg-white text-text-primary hover:border-charcoal/50"
                        )}
                      >
                        <input
                          type="radio"
                          name="ply"
                          value={value}
                          checked={on}
                          onChange={() => onChange({ ply: value })}
                          className="sr-only"
                        />
                        {label}
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </>
          )}

          <TextArea
            size="lg"
            label={fromLab ? "Your box from the Lab" : "Anything else?"}
            isOptional={!fromLab}
            placeholder={fromLab ? undefined : "Size, weight, printing, delivery date"}
            htmlName="details"
            rows={fromLab ? 8 : 2}
            htmlMaxLength={4500}
            value={enquiry.details}
            onChange={(details) => onChange({ details })}
            status={statusOf("details")}
            statusVariant="detached"
          />

          <FileInput
            label="Logo or drawing"
            isOptional
            controlStyle={{ minHeight: 50 }}
            placeholder="Add a PDF or image, up to 2 MB"
            accept=".pdf,.png,.jpg,.jpeg,.webp"
            value={enquiry.file}
            onChange={(file) => pick(Array.isArray(file) ? (file[0] ?? null) : file)}
            status={fileProblem ? { type: "error", message: fileProblem } : undefined}
            statusVariant="detached"
          />

          <TextInput
            size="lg"
            type="email"
            label="Where should we send the quote?"
            placeholder="you@company.com"
            htmlName="email"
            autoComplete="email"
            value={enquiry.email}
            onChange={(value) => onChange({ email: value })}
            onBlur={() => enquiry.email.trim() && setChecked((now) => ({ ...now, email: true }))}
            status={statusOf("email")}
            statusVariant="detached"
          />

          {status === "failed" && (
            <Banner
              status="error"
              title="Your request did not go through"
              description={
                <>
                  Everything is still here, so you can try again. Or <Link href={`mailto:${email}`}>email us</Link> or{" "}
                  <Link href={`tel:${phone.replace(/\s/g, "")}`}>call {phone}</Link>.
                </>
              }
            />
          )}

          <VStack gap={3}>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              width="100%"
              label={status === "sending" ? "Sending" : submitLabel}
              isLoading={status === "sending"}
            />
            <Text type="supporting" color="secondary">
              We use these details only to answer you. See our{" "}
              <Link as={NextLink} href="/privacy" type="supporting">Privacy Policy</Link>.
            </Text>
          </VStack>
        </VStack>
      </form>
    </Theme>
  );
}
