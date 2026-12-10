import Image from "next/image";
import type { ImageKind, Material, Product, ProductImage } from "@/config/catalog";
import { PanelArt } from "@/components/PanelArt";

export const KIND_LABEL: Record<ImageKind, string> = {
  neutral: "Нейтральний фон",
  interior: "В інтер'єрі",
  detail: "Рельєф і текстура",
};

/**
 * Зображення товару: реальний файл (якщо задано src) або SVG-плейсхолдер.
 * На кожному зображенні є чесна позначка «Концептуальна візуалізація».
 */
export function ProductVisual({
  product,
  image,
  material,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  showBadge = true,
  className = "",
  instance,
}: {
  product: Product;
  image: ProductImage;
  material: Material;
  priority?: boolean;
  sizes?: string;
  showBadge?: boolean;
  className?: string;
  instance?: string;
}) {
  return (
    <figure className={`relative aspect-[4/5] overflow-hidden bg-sand ${className}`}>
      {image.src ? (
        <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className="object-cover" />
      ) : (
        <>
          <PanelArt product={product} material={material} variant={image.kind} instance={instance} className="absolute inset-0 h-full w-full" />
          <span className="sr-only">{image.alt}</span>
        </>
      )}
      {showBadge && (
        <figcaption className="absolute left-3 top-3 rounded-full bg-ink/75 px-3 py-1 text-[0.7rem] font-semibold tracking-wide text-linen backdrop-blur-sm">
          Концептуальна візуалізація
        </figcaption>
      )}
    </figure>
  );
}
