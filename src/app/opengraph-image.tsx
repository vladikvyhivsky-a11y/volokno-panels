import { renderOg, OG_SIZE } from "@/lib/og";
import { site } from "@/config/site";

export const alt = `${site.name} — ${site.tagline}`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderOg({ title: site.tagline, subtitle: "Попереднє замовлення без оплати на сайті" });
}
