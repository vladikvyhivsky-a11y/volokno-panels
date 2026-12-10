import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ProductVisual } from "@/components/ProductVisual";
import { HonestyNote, JsonLd, SectionHeading } from "@/components/ui";
import { getMaterial, materials, products } from "@/config/catalog";
import { faq } from "@/config/faq";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: `${site.name} — рельєфні дерев'яні панно для інтер'єру`,
  description:
    "Колекція рельєфних панно з дуба, ясена та горіха готується до запуску. Оберіть модель, розмір і матеріал та залиште заявку на попереднє замовлення — без оплати на сайті.",
  path: "/",
});

const steps = [
  { t: "Оберіть модель", d: "Перегляньте колекцію, розмір і породу деревини. Ціна на сайті — орієнтовна." },
  { t: "Залиште заявку", d: "Це безкоштовно й ні до чого не зобов'язує. Оплата на сайті не приймається." },
  { t: "Отримайте підтвердження", d: "Ми зв'яжемося, уточнимо деталі та підтвердимо вартість, терміни й можливість виготовлення." },
  { t: "Домовляємося про виготовлення", d: "Лише після вашої згоди з умовами узгоджуємо подальші кроки окремо, поза сайтом." },
];

export default function HomePage() {
  const hero = products[0];
  const heroMat = getMaterial(hero.defaultMaterialId)!;
  const interior = hero.images.find((i) => i.kind === "interior")!;

  return (
    <>
      {/* HERO */}
      <section className="container-x grid items-center gap-8 pb-16 pt-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-16">
        <div className="order-2 lg:order-1">
          <p className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-sm font-semibold">
            <span className="h-2 w-2 rounded-full bg-moss" aria-hidden="true" />
            {site.launchStatus}
          </p>
          <h1 className="mt-5 text-5xl leading-[0.95] sm:text-6xl lg:text-7xl">
            Рельєф, який оживає
            <br className="hidden sm:block" /> від світла
          </h1>
          <p className="mt-5 max-w-xl text-lg text-soft">
            Панно з масиву дуба, ясена й горіха з фрезерованим рельєфом. Оберіть модель і залиште заявку на попереднє
            замовлення — вартість і можливість виготовлення підтвердимо індивідуально.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/kolektsiia" className="btn btn-primary">
              Переглянути колекцію
            </Link>
            <Link href="/indyvidualne-zamovlennia" className="btn btn-ghost">
              Індивідуальне замовлення
            </Link>
          </div>
          <p className="mt-4 text-sm text-soft">Без оплати на сайті · заявка ні до чого не зобов&apos;язує</p>
        </div>
        <div className="order-1 lg:order-2">
          <ProductVisual
            product={hero}
            image={interior}
            material={heroMat}
            priority
            instance="hero"
            className="!aspect-[5/4] rounded-3xl sm:!aspect-[4/5]"
            sizes="(min-width: 1024px) 45vw, 100vw"
          />
        </div>
      </section>

      {/* ЧЕСНО ПРО СТАТУС */}
      <section aria-labelledby="status-title" className="container-x">
        <h2 id="status-title" className="sr-only">Важливо знати</h2>
        <HonestyNote />
      </section>

      {/* КОЛЕКЦІЯ */}
      <section aria-labelledby="collection-title" className="container-x mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            id="collection-title"
            eyebrow="Колекція"
            title="Моделі панно"
            lead="Кожна модель доступна в кількох розмірах і породах деревини."
          />
          <Link href="/kolektsiia" className="btn btn-ghost">
            Уся колекція
          </Link>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      {/* ЯК ЦЕ ПРАЦЮЄ */}
      <section id="yak-tse-pratsiuie" aria-labelledby="how-title" className="mt-24 scroll-mt-20 bg-sand/70 py-20">
        <div className="container-x">
          <SectionHeading id="how-title" eyebrow="Попереднє замовлення" title="Як це працює" />
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-linen p-6 ring-1 ring-clay">
                <span className="font-display text-5xl text-bark" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 text-2xl">{s.t}</h3>
                <p className="mt-2 text-soft">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* МАТЕРІАЛИ */}
      <section aria-labelledby="materials-title" className="container-x mt-24">
        <SectionHeading id="materials-title" eyebrow="Матеріали" title="Три породи деревини" lead="Порода впливає на тон, малюнок волокон і вартість." />
        <ul className="mt-10 grid gap-5 md:grid-cols-3">
          {materials.map((m) => (
            <li key={m.id} className="overflow-hidden rounded-2xl ring-1 ring-clay">
              <div
                aria-hidden="true"
                className="h-28"
                style={{
                  background: `repeating-linear-gradient(100deg, ${m.tone.base} 0 14px, ${m.tone.light} 14px 18px, ${m.tone.base} 18px 30px, ${m.tone.dark} 30px 31px)`,
                }}
              />
              <div className="p-6">
                <h3 className="text-3xl">{m.name}</h3>
                <p className="mt-2 text-soft">{m.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ІНДИВІДУАЛЬНЕ + СПІВПРАЦЯ */}
      <section aria-label="Інші можливості" className="container-x mt-24 grid gap-5 lg:grid-cols-2">
        <div className="flex flex-col rounded-3xl bg-ink p-8 text-linen sm:p-10">
          <p className="eyebrow !text-[#d9b27c]">Індивідуально</p>
          <h2 className="mt-2 text-4xl">Панно за вашою ідеєю</h2>
          <p className="mt-4 text-linen/80">
            Нестандартний розмір, власний ескіз або рельєф під конкретну стіну. Опишіть задум — ми оцінимо, чи можемо його
            реалізувати, і запропонуємо варіанти.
          </p>
          <Link href="/indyvidualne-zamovlennia" className="btn mt-8 self-start bg-linen text-ink hover:bg-sand">
            Описати ідею
          </Link>
        </div>
        <div className="flex flex-col rounded-3xl bg-white/70 p-8 ring-1 ring-clay sm:p-10">
          <p className="eyebrow">Для професіоналів</p>
          <h2 className="mt-2 text-4xl">Співпраця з дизайнерами</h2>
          <p className="mt-4 text-soft">
            Дизайнерам інтер&apos;єру, архітекторам і шоурумам — пропонуємо обговорити спільні проєкти та умови співпраці.
          </p>
          <Link href="/spivpratsia" className="btn btn-ghost mt-8 self-start">
            Запропонувати співпрацю
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section id="pytannia" aria-labelledby="faq-title" className="container-x mt-24 scroll-mt-20">
        <SectionHeading id="faq-title" eyebrow="Питання" title="Часті запитання" />
        <div className="mt-8 divide-y divide-clay border-y border-clay">
          {faq.map((item) => (
            <details key={item.q} className="group">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden="true" className="text-2xl transition group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 pr-8 text-soft">{item.a}</p>
            </details>
          ))}
        </div>
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }}
        />
      </section>
    </>
  );
}
