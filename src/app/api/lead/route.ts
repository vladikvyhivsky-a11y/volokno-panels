import { NextResponse } from "next/server";
import { sanitizeAttribution } from "@/lib/attribution";
import { buildLeadRecord, deliverLead } from "@/lib/leads";
import { validateLead, type LeadFields, type LeadType } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TYPES: LeadType[] = ["preorder", "custom", "cooperation"];

// Простий захист від флуду (у межах одного екземпляра функції).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > 8;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const text = await req.text();
    if (text.length > 20_000) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { ok: false, error: "rate_limited", message: "Забагато спроб. Спробуйте за кілька хвилин." },
      { status: 429 },
    );
  }

  // Honeypot: боти заповнюють приховане поле. Відповідаємо помилкою, нічого не зберігаючи.
  if (str(body.hp)) return NextResponse.json({ ok: false, error: "rejected" }, { status: 400 });

  const type = str(body.type) as LeadType;
  if (!TYPES.includes(type)) return NextResponse.json({ ok: false, error: "bad_type" }, { status: 400 });

  const fields: LeadFields = {
    type,
    name: str(body.name),
    phone: str(body.phone),
    email: str(body.email),
    contactMethod: str(body.contactMethod),
    message: str(body.message),
    consent: body.consent === true,
    productSlug: str(body.productSlug),
    sizeId: str(body.sizeId),
    materialId: str(body.materialId),
    desiredSize: str(body.desiredSize),
    materialPreference: str(body.materialPreference),
    budget: str(body.budget),
    company: str(body.company),
    partnerType: str(body.partnerType),
    websiteUrl: str(body.websiteUrl),
  };

  const errors = validateLead(fields);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });
  }

  const record = buildLeadRecord(fields, {
    pageUrl: str(body.pageUrl),
    attribution: sanitizeAttribution(body.attribution),
    userAgent: req.headers.get("user-agent") || "",
  });

  const result = await deliverLead(record);
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.reason,
        message: "Не вдалося надіслати заявку. Спробуйте пізніше або зв'яжіться з нами напряму.",
      },
      { status: 503 },
    );
  }

  return NextResponse.json({ ok: true, id: record.id });
}

export function GET() {
  return NextResponse.json({ ok: false, error: "method_not_allowed" }, { status: 405 });
}
