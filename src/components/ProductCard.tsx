import Link from "next/link";
import { formatUah, getMaterial, minPrice, productMaterials, type Product } from "@/config/catalog";
import { ProductVisual } from "@/components/ProductVisual";

export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const material = getMaterial(product.defaultMaterialId) ?? productMaterials(product)[0];
  const image = product.images.find((i) => i.kind === "neutral") ?? product.images[0];
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white/60 ring-1 ring-clay/70 transition hover:ring-bark/50">
      <ProductVisual
        product={product}
        image={image}
        material={material}
        priority={priority}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
        className="transition duration-500 group-hover:scale-[1.015]"
      />
      <div className="flex flex-1 flex-col gap-2 p-5">
        <h3 className="text-2xl">
          <Link href={`/kolektsiia/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-soft">{product.shortDescription}</p>
        <p className="mt-auto pt-2 text-sm">
          <span className="text-soft">Орієнтовно від </span>
          <strong className="font-semibold">{formatUah(minPrice(product))}</strong>
        </p>
        <p className="text-xs text-soft">{productMaterials(product).map((m) => m.name).join(" · ")}</p>
      </div>
    </article>
  );
}
