import Link from "next/link";
import { disclaimers, site } from "@/config/site";

export function JsonLd({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function DemoBanner() {
  if (!site.demoMode) return null;
  return (
    <div className="bg-moss px-4 py-2 text-center text-xs font-medium text-linen sm:text-sm" role="note">
      Демонстраційний шаблон: назва бренду, моделі та ціни — тимчасові й будуть замінені.
    </div>
  );
}

export function Breadcrumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Хлібні крихти" className="text-sm text-soft">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {item.href ? (
              <Link href={item.href} className="inline-flex min-h-10 items-center underline-offset-4 hover:underline">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink">{item.label}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Чесний блок про статус колекції, зображення та ціни. */
export function HonestyNote({ compact = false }: { compact?: boolean }) {
  const items = [
    { t: "Статус", d: disclaimers.launch },
    { t: "Зображення", d: disclaimers.images },
    { t: "Вартість", d: disclaimers.price },
    { t: "Оплата", d: disclaimers.payment },
  ];
  return (
    <aside
      aria-label="Важлива інформація"
      className={`rounded-2xl border border-clay bg-sand/60 ${compact ? "p-4 text-sm" : "p-6"}`}
    >
      <dl className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        {items.map((i) => (
          <div key={i.t}>
            <dt className="font-semibold">{i.t}</dt>
            <dd className="text-soft">{i.d}</dd>
          </div>
        ))}
      </dl>
    </aside>
  );
}

export function SectionHeading({ eyebrow, title, lead, id }: { eyebrow?: string; title: string; lead?: string; id?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id} className="mt-2 text-4xl leading-tight sm:text-5xl">{title}</h2>
      {lead && <p className="mt-4 text-lg text-soft">{lead}</p>}
    </div>
  );
}
