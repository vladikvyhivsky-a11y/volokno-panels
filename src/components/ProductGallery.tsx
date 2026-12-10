"use client";

import { useState, type ReactNode } from "react";

/** Галерея: велике зображення + мініатюри-кнопки. Слайди рендеряться на сервері. */
export function ProductGallery({ slides, thumbs, labels }: { slides: ReactNode[]; thumbs: ReactNode[]; labels: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl">
        {slides.map((s, i) => (
          <div key={i} hidden={i !== active}>
            {s}
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3" role="group" aria-label="Ракурси зображення">
        {thumbs.map((t, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setActive(i)}
            aria-pressed={i === active}
            aria-label={`Показати: ${labels[i]}`}
            className={`overflow-hidden rounded-xl text-left ring-offset-2 ring-offset-linen transition ${i === active ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100"}`}
          >
            {t}
            <span className="block truncate bg-white/70 px-2 py-1.5 text-xs font-medium">{labels[i]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
