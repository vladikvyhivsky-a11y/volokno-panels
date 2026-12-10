"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/config/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const btnRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => btnRef.current?.focus());
  };

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-clay/60 bg-linen/90 backdrop-blur-md">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex min-h-12 items-center gap-2.5" aria-label={`${site.name} — на головну`}>
          <svg viewBox="0 0 64 64" className="h-8 w-8" aria-hidden="true">
            <rect width="64" height="64" rx="14" fill="#1e1a16" />
            <g fill="none" stroke="#d9b27c" strokeWidth="4" strokeLinecap="round">
              <path d="M14 22c6-6 12 6 18 0s12 6 18 0" />
              <path d="M14 32c6-6 12 6 18 0s12 6 18 0" />
              <path d="M14 42c6-6 12 6 18 0s12 6 18 0" />
            </g>
          </svg>
          <span className="font-display text-2xl font-semibold tracking-wide">{site.name}</span>
        </Link>

        <nav aria-label="Головне меню" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = !item.href.includes("#") && pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-12 items-center rounded-full px-4 text-[0.95rem] font-medium transition hover:bg-sand ${active ? "bg-sand" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <button
          ref={btnRef}
          type="button"
          className="inline-flex h-12 items-center gap-2 rounded-full px-3 font-semibold lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen(true)}
        >
          <span>Меню</span>
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
      </div>

    </header>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Меню" className="fixed inset-0 z-50 overflow-y-auto bg-linen lg:hidden">
          <div className="container-x flex h-16 items-center justify-between border-b border-clay/60">
            <span className="font-display text-2xl font-semibold tracking-wide">{site.name}</span>
            <button ref={closeRef} type="button" onClick={close} className="inline-flex h-12 items-center gap-2 rounded-full px-3 font-semibold">
              Закрити
              <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <nav aria-label="Мобільне меню" className="container-x py-6" style={{ paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))" }}>
            <ul className="divide-y divide-clay/70">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={() => setOpen(false)} className="flex min-h-14 items-center justify-between py-3 font-display text-2xl">
                    {item.label}
                    <span aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/kolektsiia" onClick={() => setOpen(false)} className="btn btn-primary mt-8 w-full">
              Обрати панно
            </Link>
            <p className="mt-4 text-center text-sm text-soft">{site.launchStatus}</p>
          </nav>
        </div>
      )}
    </>
  );
}
