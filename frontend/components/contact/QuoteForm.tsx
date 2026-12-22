"use client";

// Component styles only. Astryx's reset.css is left out on purpose: it restyles the whole page.
import "@astryxdesign/core/astryx.css";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from "react";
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

const STEPS: { label: string; fields: Field[] }[] = [
  { label: "Your box", fields: ["name", "goods", "details"] },
  { label: "Your details", fields: ["email"] },
];

/**
 * Two short steps, each small enough to sit beside the box on one screen: what
 * they need, mostly taps, then where to reply. A field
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
  const [step, setStep] = useState(0);
  const moved = useRef(false);
  const [checked, setChecked] = useState<Partial<Record<Field, boolean>>>({});
  const [fileProblem, setFileProblem] = useState("");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  // Stays up while a retry is sending, so the button does not move under the pointer.
  const [failed, setFailed] = useState(false);

  const go = (next: number) => {
    moved.current = true;
    setStep(next);
  };
  // Start the new step at its first field, and bring its top back into view.
  useEffect(() => {
    if (!moved.current) return;
    form.current?.querySelector<HTMLElement>("[data-step] input:not([type=file])")?.focus({ preventScroll: true });
    if (form.current && form.current.getBoundingClientRect().top < 90) form.current.scrollIntoView({ block: "start" });
  }, [step]);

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
    const wrong = STEPS[step].fields.find((field) => problem(field, enquiry, fromLab));
    if (wrong) {
      setChecked((now) => ({ ...now, ...Object.fromEntries(STEPS[step].fields.map((field) => [field, true])) }));
      form.current?.querySelector<HTMLElement>(`[name="${wrong}"]`)?.focus();
      return;
    }
    if (step === 0) return go(1);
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
      setFailed(true);
      setStatus("idle");
    }
  };

  const goodsError = errorOf("goods");
  const detailsField = (
          <TextArea
            size="lg"
            label={fromLab ? "Your box from the Lab" : "Anything else?"}
            isOptional={!fromLab}
            placeholder={fromLab ? undefined : "Size, weight, printing, delivery date"}
            htmlName="details"
            rows={fromLab ? 8 : 3}
            htmlMaxLength={4500}
            value={enquiry.details}
            onChange={(details) => onChange({ details })}
            status={statusOf("details")}
            statusVariant="detached"
          />
  );

  return (
    <Theme theme={contactTheme} mode="light">
      {/* The fields draw their own focus ring, so the site-wide one is switched off inside them. */}
      <form
        ref={form}
        onSubmit={submit}
        noValidate
        className="scroll-mt-28 [&_input:focus-visible]:!outline-none [&_textarea:focus-visible]:!outline-none"
      >
        <input ref={honeypot} type="text" name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden />
        <ol className="mb-4 grid grid-cols-2 gap-2">
          {STEPS.map(({ label }, index) => (
            <li key={label} aria-current={index === step ? "step" : undefined}>
              <button
                type="button"
                disabled={index >= step}
                onClick={() => go(index)}
                className={cn(
                  "min-h-[36px] w-full border-t-[3px] pt-2 text-left text-[0.875rem] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper",
                  index <= step ? "border-copper" : "border-charcoal/12",
                  index === step ? "text-text-primary" : index < step ? "text-text-secondary hover:text-copper" : "text-text-muted"
                )}
              >
                {index + 1}. {label}
              </button>
            </li>
          ))}
        </ol>
        <div
          key={step}
          data-step
          className="flex flex-col gap-4 transition-[opacity,transform] duration-300 ease-out starting:translate-y-2 starting:opacity-0 lg:min-h-[487px]"
        >
          {step === 0 ? (
            <>
          <TextInput
            size="lg"
            label="Name or company"
            placeholder="Type it and watch the box"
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
                <legend className="mb-2 text-base font-medium text-text-secondary">What are you packing?</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(Object.keys(GOODS) as Goods[]).map((id) => {
                    const Icon = ICONS[id];
                    const on = enquiry.goods === id;
                    return (
                      <label
                        key={id}
                        className={cn(
                          "group relative flex min-h-[56px] cursor-pointer items-center gap-2.5 rounded-[12px] border px-3 py-2 transition-[background-color,border-color,transform] duration-200 active:scale-[0.98] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-copper",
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
                        <Icon size={20} strokeWidth={1.6} aria-hidden className={cn("shrink-0", on ? "text-white" : "text-copper")} />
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
                <legend className="mb-2 text-base font-medium text-text-secondary">Board strength</legend>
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

              {fromLab && detailsField}
            </>
          ) : (
            <>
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

              {!fromLab && detailsField}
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

          {failed && (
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

            </>
          )}

          <div className="mt-auto flex gap-2 pt-1">
            {step > 0 && <Button variant="secondary" size="lg" label="Back" onClick={() => go(step - 1)} />}
            <div className="flex-1">
              <Button
                key={step}
                type="submit"
                variant="primary"
                size="lg"
                width="100%"
                label={step === 0 ? "Next" : status === "sending" ? "Sending" : submitLabel}
                isLoading={status === "sending"}
              />
            </div>
          </div>
          {step > 0 && (
            <Text type="supporting" color="secondary">
              We use these details only to answer you. See our{" "}
              <Link as={NextLink} href="/privacy" type="supporting">Privacy Policy</Link>.
            </Text>
          )}
        </div>
      </form>
    </Theme>
  );
}
