import Link from "next/link";
import { products } from "@/config/catalog";
import { disclaimers, site } from "@/config/site";

export function Footer() {
  const c = site.contacts;
  const hasContacts = Boolean(c.phone || c.email || c.telegram || c.instagram);
  return (
    <footer className="mt-24 bg-ink pb-28 pt-14 text-linen/85 lg:pb-14">
      <div className="container-x grid gap-10 md:grid-cols-3">
        <div>
          <p className="font-display text-3xl font-semibold text-linen">{site.name}</p>
          <p className="mt-2 max-w-xs text-sm">{site.tagline}. {site.launchStatus}.</p>
        </div>

        <nav aria-label="Колекція">
          <p className="eyebrow !text-[#d9b27c]">Колекція</p>
          <ul className="mt-3 space-y-1">
            {products.map((p) => (
              <li key={p.slug}>
                <Link href={`/kolektsiia/${p.slug}`} className="inline-flex min-h-10 items-center hover:text-linen hover:underline">
                  Панно «{p.name}»
                </Link>
              </li>
            ))}
            <li>
              <Link href="/indyvidualne-zamovlennia" className="inline-flex min-h-10 items-center hover:text-linen hover:underline">
                Індивідуальне замовлення
              </Link>
            </li>
            <li>
              <Link href="/spivpratsia" className="inline-flex min-h-10 items-center hover:text-linen hover:underline">
                Співпраця для дизайнерів
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="eyebrow !text-[#d9b27c]">Контакти</p>
          {hasContacts ? (
            <ul className="mt-3 space-y-1">
              {c.phone && (
                <li><a className="inline-flex min-h-10 items-center hover:underline" href={`tel:${c.phone}`}>{c.phone}</a></li>
              )}
              {c.email && (
                <li><a className="inline-flex min-h-10 items-center hover:underline" href={`mailto:${c.email}`}>{c.email}</a></li>
              )}
              {c.telegram && (
                <li><a className="inline-flex min-h-10 items-center hover:underline" href={`https://t.me/${c.telegram}`} rel="noopener" target="_blank">Telegram</a></li>
              )}
              {c.instagram && (
                <li><a className="inline-flex min-h-10 items-center hover:underline" href={`https://instagram.com/${c.instagram}`} rel="noopener" target="_blank">Instagram</a></li>
              )}
            </ul>
          ) : (
            <p className="mt-3 text-sm">Найшвидший спосіб зв&apos;язатися — залишити заявку на сайті.</p>
          )}
          <Link href="/polityka-konfidentsiinosti" className="mt-4 inline-flex min-h-10 items-center text-sm underline">
            Політика конфіденційності
          </Link>
        </div>
      </div>
      <div className="container-x mt-10 space-y-1 border-t border-linen/15 pt-6 text-xs text-linen/60">
        <p>{disclaimers.images}</p>
        <p>{disclaimers.price} {disclaimers.payment}</p>
        <p>© {new Date().getFullYear()} {site.name}</p>
      </div>
    </footer>
  );
}
