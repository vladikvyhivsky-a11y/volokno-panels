import { ProductCard } from "@/components/ProductCard";
import { Breadcrumbs, HonestyNote, JsonLd } from "@/components/ui";
import { products } from "@/config/catalog";
import { site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Колекція рельєфних дерев'яних панно",
  description:
    "Усі моделі рельєфних панно з дуба, ясена та горіха: розміри, матеріали й орієнтовні ціни в гривнях. Заявка на попереднє замовлення без оплати.",
  path: "/kolektsiia",
});

export default function CollectionPage() {
  return (
    <div className="container-x pt-6">
      <Breadcrumbs items={[{ href: "/", label: "Головна" }, { label: "Колекція" }]} />
      <h1 className="mt-4 text-5xl sm:text-6xl">Колекція</h1>
      <p className="mt-4 max-w-2xl text-lg text-soft">
        {site.launchStatus}. Оберіть модель, щоб подивитися розміри, породи деревини та залишити заявку на попереднє замовлення.
      </p>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={p.slug} product={p} priority={i < 2} />
        ))}
      </div>
      <div className="mt-12">
        <HonestyNote />
      </div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: products.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site.url}/kolektsiia/${p.slug}`,
            name: p.name,
          })),
        }}
      />
    </div>
  );
}
