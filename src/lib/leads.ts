import "server-only";
import { estimatePrice, formatUah, getMaterial, getProduct } from "@/config/catalog";
import { site } from "@/config/site";
import type { Attribution } from "@/lib/attribution";
import { CONTACT_METHODS, PARTNER_TYPES, normalizePhone, type LeadFields } from "@/lib/validation";

export interface LeadRecord {
  id: string;
  createdAt: string;
  type: LeadFields["type"];
  typeLabel: string;
  name: string;
  phone: string;
  email: string;
  contactMethod: string;
  message: string;
  product: string;
  size: string;
  material: string;
  estimatedPrice: string;
  desiredSize: string;
  materialPreference: string;
  budget: string;
  company: string;
  partnerType: string;
  websiteUrl: string;
  pageUrl: string;
  attribution: Attribution;
  userAgent: string;
}

const TYPE_LABELS: Record<LeadFields["type"], string> = {
  preorder: "Попереднє замовлення",
  custom: "Індивідуальне замовлення",
  cooperation: "Співпраця",
};

export function buildLeadRecord(
  f: LeadFields,
  extra: { pageUrl: string; attribution: Attribution; userAgent: string },
): LeadRecord {
  const product = f.productSlug ? getProduct(f.productSlug) : undefined;
  const size = product?.sizes.find((s) => s.id === f.sizeId);
  const material = f.materialId ? getMaterial(f.materialId) : undefined;
  const t = (v?: string, max = 300) => (v || "").trim().slice(0, max);

  return {
    id: `L${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    type: f.type,
    typeLabel: TYPE_LABELS[f.type],
    name: t(f.name, 80),
    phone: normalizePhone(f.phone) || "",
    email: t(f.email, 120),
    contactMethod: CONTACT_METHODS.find((c) => c.id === f.contactMethod)?.label || "",
    message: t(f.message, 2000),
    product: f.type === "preorder" && product ? product.name : "",
    size: f.type === "preorder" && size ? size.label : "",
    material: f.type === "preorder" && material ? material.name : "",
    estimatedPrice: f.type === "preorder" && size && material ? formatUah(estimatePrice(size, material)) : "",
    desiredSize: f.type === "custom" ? t(f.desiredSize, 120) : "",
    materialPreference: f.type === "custom" ? t(f.materialPreference, 120) : "",
    budget: f.type === "custom" ? t(f.budget, 120) : "",
    company: f.type === "cooperation" ? t(f.company, 120) : "",
    partnerType: f.type === "cooperation" ? PARTNER_TYPES.find((p) => p.id === f.partnerType)?.label || "" : "",
    websiteUrl: f.type === "cooperation" ? t(f.websiteUrl, 300) : "",
    pageUrl: t(extra.pageUrl, 300),
    attribution: extra.attribution,
    userAgent: t(extra.userAgent, 300),
  };
}

// ---------------------------------------------------------------------------
// Канали доставки
// ---------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function touchLine(label: string, t?: Attribution["first"]) {
  if (!t) return "";
  const parts = [
    t.utm_source && `source=${t.utm_source}`,
    t.utm_medium && `medium=${t.utm_medium}`,
    t.utm_campaign && `campaign=${t.utm_campaign}`,
    t.utm_term && `term=${t.utm_term}`,
    t.utm_content && `content=${t.utm_content}`,
    t.gclid && "gclid",
    t.fbclid && "fbclid",
    t.referrer && `ref=${t.referrer}`,
    t.landingPage && `landing=${t.landingPage}`,
  ].filter(Boolean);
  return parts.length ? `${label}: ${parts.join(", ")}` : "";
}

function telegramText(r: LeadRecord): string {
  const rows: [string, string][] = [
    ["Тип", r.typeLabel],
    ["Ім'я", r.name],
    ["Телефон", r.phone],
    ["Email", r.email],
    ["Зв'язок", r.contactMethod],
    ["Модель", r.product],
    ["Розмір", r.size],
    ["Матеріал", r.material],
    ["Орієнтовна ціна", r.estimatedPrice],
    ["Бажаний розмір", r.desiredSize],
    ["Матеріал (побажання)", r.materialPreference],
    ["Бюджет", r.budget],
    ["Компанія", r.company],
    ["Хто", r.partnerType],
    ["Сайт", r.websiteUrl],
    ["Коментар", r.message],
    ["Сторінка", r.pageUrl],
  ];
  const lines = [`<b>Нова заявка · ${esc(site.name)}</b>`, `ID: <code>${r.id}</code>`, ""];
  for (const [k, v] of rows) if (v) lines.push(`<b>${esc(k)}:</b> ${esc(v)}`);
  const first = touchLine("Перший візит", r.attribution.first);
  const last = touchLine("Останній візит", r.attribution.last);
  if (first || last) lines.push("", ...[first, last].filter(Boolean).map(esc));
  return lines.join("\n").slice(0, 4000);
}

async function sendTelegram(r: LeadRecord): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: telegramText(r), parse_mode: "HTML", disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; description?: string } | null;
  if (!res.ok || !data?.ok) throw new Error(`Telegram: ${res.status} ${data?.description ?? ""}`);
}

/** Плоский рядок для Google Sheets (через Apps Script, див. docs/google-apps-script.gs). */
function sheetRow(r: LeadRecord) {
  const f = r.attribution.first || {};
  const l = r.attribution.last || {};
  return {
    id: r.id,
    createdAt: r.createdAt,
    type: r.typeLabel,
    name: r.name,
    phone: r.phone,
    email: r.email,
    contactMethod: r.contactMethod,
    product: r.product,
    size: r.size,
    material: r.material,
    estimatedPrice: r.estimatedPrice,
    desiredSize: r.desiredSize,
    materialPreference: r.materialPreference,
    budget: r.budget,
    company: r.company,
    partnerType: r.partnerType,
    websiteUrl: r.websiteUrl,
    message: r.message,
    pageUrl: r.pageUrl,
    first_utm_source: f.utm_source || "",
    first_utm_medium: f.utm_medium || "",
    first_utm_campaign: f.utm_campaign || "",
    first_utm_term: f.utm_term || "",
    first_utm_content: f.utm_content || "",
    first_referrer: f.referrer || "",
    first_landing: f.landingPage || "",
    last_utm_source: l.utm_source || "",
    last_utm_medium: l.utm_medium || "",
    last_utm_campaign: l.utm_campaign || "",
    last_utm_term: l.utm_term || "",
    last_utm_content: l.utm_content || "",
    last_referrer: l.referrer || "",
    last_landing: l.landingPage || "",
    gclid: l.gclid || f.gclid || "",
    fbclid: l.fbclid || f.fbclid || "",
    userAgent: r.userAgent,
  };
}

async function sendSheets(r: LeadRecord): Promise<void> {
  const url = process.env.GOOGLE_SHEETS_WEBHOOK_URL as string;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ secret: process.env.GOOGLE_SHEETS_WEBHOOK_SECRET || "", row: sheetRow(r) }),
    redirect: "follow",
    signal: AbortSignal.timeout(10000),
  });
  const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!res.ok || !data?.ok) throw new Error(`Google Sheets: ${res.status} ${data?.error ?? ""}`);
}

export type DeliveryResult =
  | { ok: true; channels: string[] }
  | { ok: false; reason: "not_configured" | "delivery_failed" };

/**
 * Доставляє заявку в усі налаштовані канали.
 * Успіх — лише якщо хоча б один канал підтвердив прийом.
 */
export async function deliverLead(r: LeadRecord): Promise<DeliveryResult> {
  const channels: { name: string; send: (r: LeadRecord) => Promise<void> }[] = [];
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) channels.push({ name: "telegram", send: sendTelegram });
  if (process.env.GOOGLE_SHEETS_WEBHOOK_URL) channels.push({ name: "sheets", send: sendSheets });

  if (channels.length === 0) {
    // Лише для локальної розробки: заявка виводиться в консоль сервера.
    if (process.env.NODE_ENV !== "production" && process.env.LEADS_DEV_CONSOLE === "true") {
      console.info("[lead:dev-console]", JSON.stringify(r, null, 2));
      return { ok: true, channels: ["dev-console"] };
    }
    console.error("[lead] Жоден канал доставки заявок не налаштовано (див. .env.example).");
    return { ok: false, reason: "not_configured" };
  }

  const results = await Promise.allSettled(channels.map((c) => c.send(r)));
  const delivered: string[] = [];
  results.forEach((res, i) => {
    if (res.status === "fulfilled") delivered.push(channels[i].name);
    else console.error(`[lead] ${channels[i].name} failed for ${r.id}:`, res.reason);
  });
  return delivered.length ? { ok: true, channels: delivered } : { ok: false, reason: "delivery_failed" };
}
