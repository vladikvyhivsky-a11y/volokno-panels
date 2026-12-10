"use client";

import Link from "next/link";
import { forwardRef, useId, useImperativeHandle, useRef, useState, type ReactNode } from "react";
import { site } from "@/config/site";
import { track } from "@/lib/analytics";
import { getAttribution } from "@/lib/attribution";
import {
  CONTACT_METHODS,
  PARTNER_TYPES,
  formatPhoneInput,
  validateLead,
  type FieldErrors,
  type LeadFields,
  type LeadType,
} from "@/lib/validation";

export interface LeadFormHandle {
  focusFirst: () => void;
}

interface Props {
  type: LeadType;
  /** Для попереднього замовлення: обрані модель, розмір і матеріал. */
  preorder?: { productSlug: string; sizeId: string; materialId: string; summary: ReactNode };
  submitLabel?: string;
}

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "success"; id: string } | { kind: "error"; message: string };

const EMPTY = {
  name: "",
  phone: "",
  email: "",
  contactMethod: "phone",
  message: "",
  consent: false,
  desiredSize: "",
  materialPreference: "",
  budget: "",
  company: "",
  partnerType: "",
  websiteUrl: "",
};

export const LeadForm = forwardRef<LeadFormHandle, Props>(function LeadForm({ type, preorder, submitLabel }, ref) {
  const uid = useId();
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [hp, setHp] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useImperativeHandle(ref, () => ({ focusFirst: () => nameRef.current?.focus({ preventScroll: true }) }), []);

  const id = (f: string) => `${uid}-${f}`;

  const set = <K extends keyof typeof EMPTY>(k: K, v: (typeof EMPTY)[K]) => {
    setValues((s) => ({ ...s, [k]: v }));
    if (errors[k as keyof FieldErrors]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const fields = (): LeadFields => ({
    type,
    ...values,
    ...(preorder
      ? { productSlug: preorder.productSlug, sizeId: preorder.sizeId, materialId: preorder.materialId }
      : {}),
  });

  const onPhone = (raw: string) => {
    const prev = values.phone;
    // при видаленні службового символу маски видаляємо і останню цифру
    if (raw.length < prev.length && raw.replace(/\D/g, "") === prev.replace(/\D/g, "")) {
      const digits = prev.replace(/\D/g, "").slice(0, -1);
      set("phone", digits.length <= 3 ? "" : formatPhoneInput(digits));
      return;
    }
    set("phone", formatPhoneInput(raw));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status.kind === "sending") return;
    const data = fields();
    const errs = validateLead(data);
    setErrors(errs);
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      const el = formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
      setStatus({ kind: "error", message: "Перевірте, будь ласка, виділені поля." });
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, hp, pageUrl: window.location.href, attribution: getAttribution() }),
      });
      const json = (await res.json().catch(() => null)) as
        | { ok: true; id: string }
        | { ok: false; error?: string; message?: string; fields?: FieldErrors }
        | null;

      // Успіх показуємо ЛИШЕ якщо сервер підтвердив прийом заявки.
      if (res.ok && json && json.ok === true) {
        setStatus({ kind: "success", id: json.id });
        const common = { lead_type: type, product: preorder?.productSlug, size: preorder?.sizeId, material: preorder?.materialId };
        track("generate_lead", common);
        if (type === "custom") track("custom_order_request", common);
        if (type === "cooperation") track("cooperation_request", common);
        requestAnimationFrame(() => statusRef.current?.focus());
        return;
      }
      if (json && json.ok === false && json.fields) setErrors(json.fields);
      setStatus({
        kind: "error",
        message: (json && json.ok === false && json.message) || "Не вдалося надіслати заявку. Спробуйте ще раз трохи пізніше.",
      });
    } catch (err) {
      console.error("[lead] submit failed", err);
      setStatus({ kind: "error", message: "Немає з'єднання з сервером. Перевірте інтернет і спробуйте ще раз." });
    }
  }

  if (status.kind === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-2xl bg-moss p-6 text-linen outline-none sm:p-8">
        <p className="font-display text-3xl">Дякуємо, заявку отримано</p>
        <p className="mt-3">
          Ми зв&apos;яжемося з вами, щоб уточнити деталі, підтвердити вартість і можливість виготовлення. Оплата на сайті не
          потрібна.
        </p>
        <p className="mt-3 text-sm text-linen/80">Номер заявки: {status.id}</p>
      </div>
    );
  }

  const err = (k: keyof FieldErrors) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className="field-error">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof FieldErrors, hint?: string) => ({
    id: id(k),
    name: k,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? id(`${k}-err`) : "", hint ? id(`${k}-hint`) : ""].filter(Boolean).join(" ") || undefined,
  });

  const c = site.contacts;
  const fallback = c.phone || c.telegram || c.email;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="space-y-5" aria-describedby={id("note")}>
      {preorder && <div className="rounded-xl bg-sand/70 p-4 text-sm">{preorder.summary}</div>}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("name")} className="field-label">Ім&apos;я *</label>
          <input
            ref={nameRef}
            {...a11y("name")}
            className="field"
            autoComplete="name"
            maxLength={80}
            required
            value={values.name}
            onChange={(e) => set("name", e.target.value)}
          />
          {err("name")}
        </div>
        <div>
          <label htmlFor={id("phone")} className="field-label">Телефон *</label>
          <input
            {...a11y("phone")}
            className="field"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+38 (0__) ___ __ __"
            required
            value={values.phone}
            onChange={(e) => onPhone(e.target.value)}
          />
          {err("phone")}
        </div>
      </div>

      <fieldset>
        <legend className="field-label">Як зручніше зв&apos;язатися? *</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CONTACT_METHODS.map((m) => (
            <label
              key={m.id}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-[1.5px] border-clay bg-white/70 px-3 text-sm font-medium transition has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-linen has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bark"
            >
              <input
                type="radio"
                name="contactMethod"
                value={m.id}
                className="sr-only"
                checked={values.contactMethod === m.id}
                onChange={() => set("contactMethod", m.id)}
              />
              {m.label}
            </label>
          ))}
        </div>
        {err("contactMethod")}
      </fieldset>

      <div>
        <label htmlFor={id("email")} className="field-label">
          Email {values.contactMethod === "email" ? "*" : <span className="font-normal text-soft">(необов&apos;язково)</span>}
        </label>
        <input
          {...a11y("email")}
          className="field"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={120}
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
        />
        {err("email")}
      </div>

      {type === "custom" && (
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <label htmlFor={id("desiredSize")} className="field-label">Бажаний розмір</label>
            <input {...a11y("desiredSize")} className="field" placeholder="напр. 120 × 80 см" maxLength={120} value={values.desiredSize} onChange={(e) => set("desiredSize", e.target.value)} />
            {err("desiredSize")}
          </div>
          <div>
            <label htmlFor={id("materialPreference")} className="field-label">Деревина</label>
            <select {...a11y("materialPreference")} className="field" value={values.materialPreference} onChange={(e) => set("materialPreference", e.target.value)}>
              <option value="">Ще не знаю</option>
              <option>Дуб</option>
              <option>Ясен</option>
              <option>Горіх</option>
              <option>Інша</option>
            </select>
          </div>
          <div>
            <label htmlFor={id("budget")} className="field-label">Орієнтовний бюджет</label>
            <input {...a11y("budget")} className="field" placeholder="у гривнях" maxLength={120} value={values.budget} onChange={(e) => set("budget", e.target.value)} />
            {err("budget")}
          </div>
        </div>
      )}

      {type === "cooperation" && (
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor={id("partnerType")} className="field-label">Хто ви? *</label>
            <select {...a11y("partnerType")} className="field" required value={values.partnerType} onChange={(e) => set("partnerType", e.target.value)}>
              <option value="">Оберіть…</option>
              {PARTNER_TYPES.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
            {err("partnerType")}
          </div>
          <div>
            <label htmlFor={id("company")} className="field-label">Компанія / студія</label>
            <input {...a11y("company")} className="field" autoComplete="organization" maxLength={120} value={values.company} onChange={(e) => set("company", e.target.value)} />
            {err("company")}
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={id("websiteUrl")} className="field-label">Сайт або портфоліо</label>
            <input {...a11y("websiteUrl")} className="field" type="url" inputMode="url" placeholder="https://" maxLength={300} value={values.websiteUrl} onChange={(e) => set("websiteUrl", e.target.value)} />
            {err("websiteUrl")}
          </div>
        </div>
      )}

      <div>
        <label htmlFor={id("message")} className="field-label">
          {type === "custom" ? "Опишіть ідею *" : type === "cooperation" ? "Розкажіть про проєкт" : "Коментар"}
          {type !== "custom" && <span className="font-normal text-soft"> (необов&apos;язково)</span>}
        </label>
        <textarea
          {...a11y("message")}
          className="field min-h-32 resize-y"
          maxLength={2000}
          rows={4}
          placeholder={
            type === "custom"
              ? "Приміщення, стиль, бажаний малюнок рельєфу, кольори, референси…"
              : type === "cooperation"
                ? "Тип об'єкта, кількість панно, терміни…"
                : "Наприклад, де плануєте розмістити панно"
          }
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
        />
        {err("message")}
      </div>

      {/* honeypot — приховане від людей поле проти спам-ботів */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Не заповнюйте це поле
          <input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
        </label>
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            {...a11y("consent")}
            type="checkbox"
            className="mt-0.5 h-6 w-6 shrink-0 accent-ink"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
          />
          <span className="text-sm">Погоджуюся на обробку персональних даних *</span>
        </label>
        <p className="ml-9 mt-1 text-sm">
          <Link href="/polityka-konfidentsiinosti" className="inline-flex min-h-10 items-center underline" target="_blank" rel="noopener">
            Політика конфіденційності
          </Link>
        </p>
        {err("consent")}
      </div>

      <div aria-live="polite" role="status">
        {status.kind === "error" && (
          <div className="rounded-xl border border-danger/40 bg-danger/5 p-4 text-sm text-danger">
            <p>{status.message}</p>
            {fallback && (
              <p className="mt-1 text-ink">
                Або напишіть нам напряму:{" "}
                {c.phone ? <a className="underline" href={`tel:${c.phone}`}>{c.phone}</a> : c.telegram ? <a className="underline" href={`https://t.me/${c.telegram}`}>Telegram</a> : <a className="underline" href={`mailto:${c.email}`}>{c.email}</a>}
              </p>
            )}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={status.kind === "sending"}>
        {status.kind === "sending" ? "Надсилаємо…" : submitLabel ?? "Надіслати заявку"}
      </button>
      <p id={id("note")} className="text-xs text-soft">
        Заявка безкоштовна й ні до чого не зобов&apos;язує. Оплата на сайті не приймається — вартість і можливість
        виготовлення підтверджуємо індивідуально.
      </p>
    </form>
  );
});
