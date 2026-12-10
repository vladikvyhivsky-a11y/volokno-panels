import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductConfigurator } from "@/components/ProductConfigurator";
import { ProductGallery } from "@/components/ProductGallery";
import { KIND_LABEL, ProductVisual } from "@/components/ProductVisual";
import { Breadcrumbs, HonestyNote, JsonLd } from "@/components/ui";
import { getMaterial, getProduct, productMaterials, products } from "@/config/catalog";
import { disclaimers, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return pageMetadata({
    title: product.seo.title,
    description: product.seo.description,
    path: `/kolektsiia/${product.slug}`,
  });
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const material = getMaterial(product.defaultMaterialId) ?? productMaterials(product)[0];
  const others = products.filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <div className="container-x pt-6">
      <Breadcrumbs
        items={[
          { href: "/", label: "Головна" },
          { href: "/kolektsiia", label: "Колекція" },
          { label: `Панно «${product.name}»` },
        ]}
      />

      <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery
            labels={product.images.map((i) => KIND_LABEL[i.kind])}
            slides={product.images.map((img, i) => (
              <ProductVisual key={img.kind} product={product} image={img} material={material} priority={i === 0} instance="s" />
            ))}
            thumbs={product.images.map((img) => (
              <ProductVisual key={img.kind} product={product} image={img} material={material} instance="t" showBadge={false} sizes="20vw" className="!aspect-square" />
            ))}
          />
          <p className="mt-3 text-sm text-soft">{disclaimers.images}</p>
        </div>

        <div>
          <p className="eyebrow">{site.launchStatus}</p>
          <h1 className="mt-2 text-5xl sm:text-6xl">Панно «{product.name}»</h1>
          <p className="mt-2 text-xl text-soft">{product.subtitle}</p>
          <div className="prose-wood mt-6 text-lg">
            {product.description.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <ul className="mt-6 grid gap-2 text-sm">
            {product.features.map((f) => (
              <li key={f} className="flex gap-2">
                <span aria-hidden="true" className="text-bark">—</span>
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <ProductConfigurator slug={product.slug} />
          </div>
        </div>
      </div>

      <div className="mt-16">
        <HonestyNote />
      </div>

      <section aria-labelledby="others-title" className="mt-20">
        <h2 id="others-title" className="text-4xl">Інші моделі</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: `Панно «${product.name}»`,
            description: product.seo.description,
            brand: { "@type": "Brand", name: site.name },
            material: productMaterials(product).map((m) => m.name).join(", "),
            url: `${site.url}/kolektsiia/${product.slug}`,
            image: `${site.url}/kolektsiia/${product.slug}/opengraph-image`,
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Головна", item: site.url },
              { "@type": "ListItem", position: 2, name: "Колекція", item: `${site.url}/kolektsiia` },
              { "@type": "ListItem", position: 3, name: `Панно «${product.name}»`, item: `${site.url}/kolektsiia/${product.slug}` },
            ],
          },
        ]}
      />
    </div>
  );
}
