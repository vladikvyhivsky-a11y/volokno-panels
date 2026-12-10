"use client";

import { useEffect, useRef, useState } from "react";
import { estimatePrice, formatUah, getProduct, materials as allMaterials } from "@/config/catalog";
import { LeadForm, type LeadFormHandle } from "@/components/forms/LeadForm";
import { disclaimers } from "@/config/site";
import { track } from "@/lib/analytics";

/**
 * Вибір розміру й матеріалу, орієнтовна ціна та форма попереднього замовлення.
 * Отримує лише slug — усі дані беруться з catalog.ts.
 */
export function ProductConfigurator({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const mats = allMaterials.filter((m) => product.materialIds.includes(m.id));
  const [sizeId, setSizeId] = useState(product.sizes[0].id);
  const [materialId, setMaterialId] = useState(product.defaultMaterialId);
  const [showBar, setShowBar] = useState(false);
  const formRef = useRef<LeadFormHandle>(null);
  const formWrap = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);

  const size = product.sizes.find((s) => s.id === sizeId)!;
  const material = mats.find((m) => m.id === materialId) ?? mats[0];
  const price = estimatePrice(size, material);

  useEffect(() => {
    track("view_item", { item_id: product.slug, item_name: product.name, currency: "UAH", value: price });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.slug]);

  // Мобільна панель з'являється, коли основна кнопка пішла за екран, і ховається біля форми.
  useEffect(() => {
    const cta = ctaRef.current;
    const form = formWrap.current;
    if (!cta || !form || !("IntersectionObserver" in window)) return;
    let ctaVisible = true;
    let formVisible = false;
    const update = () => setShowBar(!ctaVisible && !formVisible);
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === cta) ctaVisible = e.isIntersecting || e.boundingClientRect.top > 0;
        if (e.target === form) formVisible = e.isIntersecting;
      }
      update();
    });
    io.observe(cta);
    io.observe(form);
    return () => io.disconnect();
  }, []);

  const goToForm = (source: string) => {
    track("preorder_click", { item_id: product.slug, size: size.id, material: material.id, value: price, currency: "UAH", source });
    formWrap.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => formRef.current?.focusFirst(), 450);
  };

  return (
    <div>
      <fieldset>
        <legend className="field-label">Розмір</legend>
        <div className="grid grid-cols-3 gap-2">
          {product.sizes.map((s) => (
            <label
              key={s.id}
              className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-xl border-[1.5px] border-clay bg-white/70 px-2 py-2 text-center transition has-[:checked]:border-ink has-[:checked]:bg-ink has-[:checked]:text-linen has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bark"
            >
              <input
                type="radio"
                name="size"
                value={s.id}
                className="sr-only"
                checked={sizeId === s.id}
                onChange={() => {
                  setSizeId(s.id);
                  track("select_size", { item_id: product.slug, size: s.id });
                }}
              />
              <span className="text-sm font-semibold">{s.label}</span>
              <span className="text-xs opacity-75">товщ. ~{s.depthMm} мм</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-6">
        <legend className="field-label">Матеріал</legend>
        <div className="grid gap-2 sm:grid-cols-3">
          {mats.map((m) => (
            <label
              key={m.id}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-[1.5px] border-clay bg-white/70 px-3 py-2 transition has-[:checked]:border-ink has-[:checked]:ring-2 has-[:checked]:ring-ink has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-bark"
            >
              <input
                type="radio"
                name="material"
                value={m.id}
                className="sr-only"
                checked={materialId === m.id}
                onChange={() => {
                  setMaterialId(m.id);
                  track("select_material", { item_id: product.slug, material: m.id });
                }}
              />
              <span
                aria-hidden="true"
                className="h-8 w-8 shrink-0 rounded-full ring-1 ring-black/10"
                style={{ background: `linear-gradient(135deg, ${m.tone.light}, ${m.tone.base} 55%, ${m.tone.dark})` }}
              />
              <span className="text-sm font-semibold">{m.name}</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-soft">{material.description}</p>
      </fieldset>

      <div className="mt-6 rounded-2xl bg-white/70 p-5 ring-1 ring-clay">
        <p className="text-sm text-soft">Орієнтовна вартість</p>
        <p className="mt-1 font-display text-4xl font-semibold" aria-live="polite">
          від {formatUah(price)}
        </p>
        <p className="mt-2 text-xs text-soft">{disclaimers.price}</p>
        <button ref={ctaRef} type="button" className="btn btn-primary mt-4 w-full" onClick={() => goToForm("configurator")}>
          Залишити заявку на попереднє замовлення
        </button>
        <p className="mt-2 text-center text-xs text-soft">{disclaimers.payment}</p>
      </div>

      <div ref={formWrap} id="zaiavka" className="mt-12 scroll-mt-24">
        <h2 className="text-3xl sm:text-4xl">Попереднє замовлення</h2>
        <p className="mb-6 mt-2 text-soft">
          Залиште контакти — ми уточнимо деталі, підтвердимо остаточну вартість, терміни та можливість виготовлення.
        </p>
        <LeadForm
          ref={formRef}
          type="preorder"
          submitLabel="Надіслати заявку"
          preorder={{
            productSlug: product.slug,
            sizeId: size.id,
            materialId: material.id,
            summary: (
              <p>
                <span className="text-soft">Ваш вибір: </span>
                <strong>
                  «{product.name}», {size.label}, {material.name.toLowerCase()}
                </strong>
                <span className="text-soft"> · орієнтовно від {formatUah(price)}</span>
              </p>
            ),
          }}
        />
      </div>

      {/* мобільна панель дії */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-clay bg-linen/95 px-4 pt-3 backdrop-blur-md transition-transform duration-300 lg:hidden ${showBar ? "translate-y-0" : "translate-y-full"}`}
        style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}
        aria-hidden={!showBar}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-soft">
              «{product.name}» · {size.label} · {material.name}
            </p>
            <p className="font-semibold">від {formatUah(price)}</p>
          </div>
          <button type="button" className="btn btn-primary shrink-0 px-5" tabIndex={showBar ? 0 : -1} onClick={() => goToForm("mobile_bar")}>
            Заявка
          </button>
        </div>
      </div>
    </div>
  );
}
