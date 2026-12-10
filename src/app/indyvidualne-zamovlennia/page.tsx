import { LeadForm } from "@/components/forms/LeadForm";
import { Breadcrumbs, HonestyNote } from "@/components/ui";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Індивідуальне замовлення дерев'яного панно",
  description:
    "Рельєфне дерев'яне панно за вашим ескізом або нестандартного розміру. Опишіть ідею — ми оцінимо можливість виготовлення та підтвердимо вартість індивідуально.",
  path: "/indyvidualne-zamovlennia",
});

export default function CustomOrderPage() {
  return (
    <div className="container-x pt-6">
      <Breadcrumbs items={[{ href: "/", label: "Головна" }, { label: "Індивідуальне замовлення" }]} />
      <div className="mt-4 grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <h1 className="text-5xl sm:text-6xl">Панно за вашою ідеєю</h1>
          <p className="mt-5 text-lg text-soft">
            Потрібен нестандартний розмір, інша порода деревини або власний малюнок рельєфу? Опишіть задум — ми оцінимо, чи
            можемо його реалізувати, та запропонуємо варіанти.
          </p>
          <ul className="mt-6 space-y-2">
            <li>— розміри під конкретну стіну чи нішу;</li>
            <li>— рельєф за вашим ескізом або референсом;</li>
            <li>— серія панно для одного простору.</li>
          </ul>
          <div className="mt-8">
            <HonestyNote compact />
          </div>
        </div>
        <div className="rounded-3xl bg-white/70 p-5 ring-1 ring-clay sm:p-8">
          <h2 className="mb-6 text-3xl">Заявка на індивідуальне замовлення</h2>
          <LeadForm type="custom" submitLabel="Надіслати ідею" />
        </div>
      </div>
    </div>
  );
}
