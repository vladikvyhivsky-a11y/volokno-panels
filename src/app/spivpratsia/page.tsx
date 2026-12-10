import { LeadForm } from "@/components/forms/LeadForm";
import { Breadcrumbs } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Співпраця для дизайнерів, архітекторів і шоурумів",
  description:
    "Пропонуємо дизайнерам інтер'єру, архітектурним бюро та шоурумам обговорити співпрацю щодо рельєфних дерев'яних панно. Залиште заявку — умови узгоджуємо індивідуально.",
  path: "/spivpratsia",
});

export default function CooperationPage() {
  return (
    <div className="container-x pt-6">
      <Breadcrumbs items={[{ href: "/", label: "Головна" }, { label: "Співпраця" }]} />
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h1 className="text-5xl sm:text-6xl">Співпраця</h1>
          <p className="mt-5 text-lg text-soft">
            Ми відкриті до роботи з дизайнерами інтер&apos;єру, архітекторами, шоурумами та компаніями, що облаштовують
            житлові й комерційні простори.
          </p>
          <p className="mt-4 text-soft">
            Розкажіть про себе та проєкт — ми зв&apos;яжемося, щоб обговорити формат співпраці. Умови узгоджуються
            індивідуально; колекція наразі готується до запуску.
          </p>
        </div>
        <div className="rounded-3xl bg-white/70 p-5 ring-1 ring-clay sm:p-8">
          <h2 className="mb-6 text-3xl">Заявка на співпрацю</h2>
          <LeadForm type="cooperation" submitLabel="Надіслати заявку" />
        </div>
      </div>
    </div>
  );
}
