import { getMaterial, getProduct } from "@/config/catalog";

/** Спільна валідація заявок — використовується і у формі, і на сервері. */

export type LeadType = "preorder" | "custom" | "cooperation";

export const CONTACT_METHODS = [
  { id: "phone", label: "Дзвінок" },
  { id: "telegram", label: "Telegram" },
  { id: "viber", label: "Viber" },
  { id: "email", label: "Email" },
] as const;

export const PARTNER_TYPES = [
  { id: "designer", label: "Дизайнер інтер'єру" },
  { id: "architect", label: "Архітектор / бюро" },
  { id: "retail", label: "Магазин / шоурум" },
  { id: "developer", label: "Девелопер / HoReCa" },
  { id: "other", label: "Інше" },
] as const;

export type ContactMethod = (typeof CONTACT_METHODS)[number]["id"];

export interface LeadFields {
  type: LeadType;
  name: string;
  phone: string;
  email: string;
  contactMethod: string;
  message: string;
  consent: boolean;
  // preorder
  productSlug?: string;
  sizeId?: string;
  materialId?: string;
  // custom
  desiredSize?: string;
  materialPreference?: string;
  budget?: string;
  // cooperation
  company?: string;
  partnerType?: string;
  websiteUrl?: string;
}

export type FieldErrors = Partial<Record<keyof LeadFields, string>>;

export const LIMITS = { name: 80, message: 2000, short: 120, url: 300 } as const;

/** Повертає телефон у форматі +380XXXXXXXXX або null. */
export function normalizePhone(raw: string): string | null {
  let d = (raw || "").replace(/\D/g, "");
  if (d.length === 10 && d.startsWith("0")) d = "38" + d;
  if (d.length === 11 && d.startsWith("80")) d = "3" + d;
  if (d.length === 12 && d.startsWith("380")) return "+" + d;
  return null;
}

/** Маска для поля телефону: +38 (0XX) XXX XX XX */
export function formatPhoneInput(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("380")) d = d.slice(2);
  else if (d.startsWith("38")) d = d.slice(2);
  else if (d.startsWith("80")) d = d.slice(1);
  if (d && !d.startsWith("0")) d = "0" + d;
  d = d.slice(0, 10);
  if (!d) return "";
  let out = "+38 (" + d.slice(0, 3);
  if (d.length >= 3) out += ")";
  if (d.length > 3) out += " " + d.slice(3, 6);
  if (d.length > 6) out += " " + d.slice(6, 8);
  if (d.length > 8) out += " " + d.slice(8, 10);
  return out;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateLead(f: LeadFields): FieldErrors {
  const e: FieldErrors = {};
  const name = (f.name || "").trim();
  if (name.length < 2) e.name = "Вкажіть ім'я (щонайменше 2 символи).";
  else if (name.length > LIMITS.name) e.name = `Не більше ${LIMITS.name} символів.`;

  if (!normalizePhone(f.phone)) e.phone = "Вкажіть український номер у форматі +38 (0XX) XXX XX XX.";

  const email = (f.email || "").trim();
  if (f.contactMethod === "email" && !email) e.email = "Вкажіть email, якщо бажаєте зв'язок поштою.";
  else if (email && !EMAIL_RE.test(email)) e.email = "Перевірте адресу email.";

  if (!CONTACT_METHODS.some((c) => c.id === f.contactMethod)) e.contactMethod = "Оберіть спосіб зв'язку.";

  if ((f.message || "").length > LIMITS.message) e.message = `Не більше ${LIMITS.message} символів.`;

  if (f.consent !== true) e.consent = "Потрібна згода на обробку персональних даних.";

  if (f.type === "preorder") {
    const product = f.productSlug ? getProduct(f.productSlug) : undefined;
    if (!product) e.productSlug = "Оберіть модель.";
    else {
      if (!product.sizes.some((s) => s.id === f.sizeId)) e.sizeId = "Оберіть розмір.";
      if (!f.materialId || !product.materialIds.includes(f.materialId) || !getMaterial(f.materialId))
        e.materialId = "Оберіть матеріал.";
    }
  }

  if (f.type === "custom") {
    const msg = (f.message || "").trim();
    if (msg.length < 10) e.message = "Опишіть ідею хоча б кількома словами (від 10 символів).";
    if ((f.desiredSize || "").length > LIMITS.short) e.desiredSize = "Занадто довге значення.";
    if ((f.budget || "").length > LIMITS.short) e.budget = "Занадто довге значення.";
  }

  if (f.type === "cooperation") {
    if (!PARTNER_TYPES.some((p) => p.id === f.partnerType)) e.partnerType = "Оберіть, хто ви.";
    if ((f.company || "").length > LIMITS.short) e.company = "Занадто довга назва.";
    const url = (f.websiteUrl || "").trim();
    if (url && (url.length > LIMITS.url || !/^(https?:\/\/)?[^\s.]+\.[^\s]{2,}$/i.test(url)))
      e.websiteUrl = "Перевірте посилання.";
  }

  return e;
}
