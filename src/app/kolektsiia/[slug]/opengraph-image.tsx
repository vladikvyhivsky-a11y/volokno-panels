import { getProduct, products } from "@/config/catalog";
import { OG_SIZE, renderOg } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Рельєфне дерев'яне панно — концептуальна візуалізація";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProduct(slug);
  return renderOg({ title: `Панно «${product?.name ?? ""}»`, subtitle: product?.subtitle ?? "" });
}
