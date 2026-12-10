import type { ReactElement } from "react";
import type { ImageKind, Material, PanelDesign, Product } from "@/config/catalog";

/**
 * Намальований SVG-плейсхолдер панно.
 * Використовується, поки для зображення не задано реальний файл (src у catalog.ts).
 * Для однієї моделі всі три ракурси малюють ОДИН і той самий рельєф.
 */

type Variant = ImageKind | "card";

const DIM: Record<Product["orientation"], [number, number]> = {
  portrait: [600, 900],
  landscape: [900, 600],
  square: [760, 760],
};

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

const f = (n: number) => n.toFixed(1);

/** Тиснення: тінь знизу, світло зверху, основний тон посередині. */
function Ridge({ d, tone, w }: { d: string; tone: Material["tone"]; w: number }) {
  const common = { d, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g>
      <path {...common} stroke={tone.dark} strokeOpacity={0.75} strokeWidth={w} transform="translate(1.6 2.4)" />
      <path {...common} stroke={tone.light} strokeOpacity={0.95} strokeWidth={w * 0.9} transform="translate(-1 -1.4)" />
      <path {...common} stroke={tone.base} strokeWidth={w * 0.62} />
    </g>
  );
}

function Pattern({ design, w, h, tone, seed, id }: { design: PanelDesign; w: number; h: number; tone: Material["tone"]; seed: number; id: string }) {
  const r = rng(seed);

  if (design === "waves") {
    const n = 20;
    const paths: string[] = [];
    for (let i = 0; i < n; i++) {
      const y0 = ((i + 0.5) * h) / n;
      const amp = (h / n) * (0.55 + 0.35 * Math.sin(i * 0.55));
      let d = "";
      for (let x = -20; x <= w + 20; x += 15) {
        const y = y0 + amp * Math.sin((x / w) * Math.PI * 2.4 + i * 0.32) + amp * 0.35 * Math.sin((x / w) * Math.PI * 6 + i);
        d += `${d ? "L" : "M"}${f(x)} ${f(y)}`;
      }
      paths.push(d);
    }
    return (
      <g>
        {paths.map((d, i) => (
          <Ridge key={i} d={d} tone={tone} w={h / n / 2.2} />
        ))}
      </g>
    );
  }

  if (design === "contours") {
    const cx = w * 0.46;
    const cy = h * 0.56;
    const R = Math.hypot(w, h) * 0.62;
    const n = 22;
    const paths: string[] = [];
    for (let k = n; k >= 1; k--) {
      const rad = (k / n) * R;
      let d = "";
      for (let a = 0; a <= 72; a++) {
        const t = (a / 72) * Math.PI * 2;
        const rr = rad * (1 + 0.13 * Math.sin(3 * t + k * 0.28) + 0.07 * Math.sin(5 * t - k * 0.45) + 0.04 * Math.cos(2 * t + k));
        d += `${d ? "L" : "M"}${f(cx + rr * Math.cos(t) * 0.82)} ${f(cy + rr * Math.sin(t))}`;
      }
      paths.push(d + "Z");
    }
    return (
      <g>
        {paths.map((d, i) => (
          <g key={i}>
            <path d={d} fill={i % 2 ? tone.base : tone.light} fillOpacity={0.18} />
            <Ridge d={d} tone={tone} w={7} />
          </g>
        ))}
      </g>
    );
  }

  if (design === "hex") {
    const s = w / 9.5;
    const hw = Math.sqrt(3) * s;
    const cells: ReactElement[] = [];
    let idx = 0;
    for (let row = -1; row * s * 1.5 < h + s; row++) {
      for (let col = -1; col * hw < w + hw; col++) {
        const cx = col * hw + (row % 2 ? hw / 2 : 0);
        const cy = row * s * 1.5;
        const depth = 0.55 + r() * 0.35;
        const pts = (scale: number, dy = 0) =>
          Array.from({ length: 6 }, (_, i) => {
            const a = (Math.PI / 180) * (60 * i - 30);
            return `${f(cx + s * scale * Math.cos(a))},${f(cy + dy + s * scale * Math.sin(a))}`;
          }).join(" ");
        const inverted = r() > 0.72;
        cells.push(
          <g key={idx++}>
            <polygon points={pts(0.96)} fill={tone.dark} fillOpacity={0.55} />
            <polygon points={pts(0.92, -1.5)} fill={`url(#${id}-hb${inverted ? "i" : ""})`} />
            <polygon points={pts(depth * 0.92)} fill={tone.base} fillOpacity={0.85} />
          </g>,
        );
      }
    }
    return <g>{cells}</g>;
  }

  // rays
  const ox = w * 0.5;
  const oy = h * 1.04;
  const n = 26;
  const R = Math.hypot(w, h) * 1.2;
  const wedges: ReactElement[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = Math.PI + (i / n) * Math.PI;
    const a1 = Math.PI + ((i + 1) / n) * Math.PI;
    const am = (a0 + a1) / 2;
    const p = (a: number, rr: number) => `${f(ox + rr * Math.cos(a))} ${f(oy + rr * Math.sin(a))}`;
    // кожен сектор — дві площини з протилежним нахилом
    wedges.push(
      <g key={i}>
        <path d={`M${p(a0, 0)} L${p(a0, R)} L${p(am, R)} Z`} fill={i % 2 ? tone.light : tone.dark} fillOpacity={i % 2 ? 0.9 : 0.55} />
        <path d={`M${p(am, 0)} L${p(am, R)} L${p(a1, R)} Z`} fill={i % 2 ? tone.dark : tone.light} fillOpacity={i % 2 ? 0.45 : 0.85} />
      </g>,
    );
  }
  return (
    <g>
      {wedges}
      <circle cx={ox} cy={oy} r={h * 0.16} fill={tone.base} stroke={tone.dark} strokeOpacity={0.5} strokeWidth={4} />
      <circle cx={ox} cy={oy} r={h * 0.12} fill={tone.light} fillOpacity={0.6} />
    </g>
  );
}

/** Панно в координатах (0,0)-(w,h): деревина + волокна + рельєф. */
function Panel({ product, tone, id, w, h }: { product: Product; tone: Material["tone"]; id: string; w: number; h: number }) {
  const r = rng(hash(product.slug) + 7);
  const grain: string[] = [];
  for (let i = 0; i < 34; i++) {
    const x0 = r() * w;
    let d = "";
    for (let y = -10; y <= h + 10; y += 30) {
      const x = x0 + 6 * Math.sin(y / 70 + i) + 3 * Math.sin(y / 23 + i * 2);
      d += `${d ? "L" : "M"}${f(x)} ${f(y)}`;
    }
    grain.push(d);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${id}-clip`}>
          <rect width={w} height={h} rx={6} />
        </clipPath>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tone.light} />
          <stop offset="0.55" stopColor={tone.base} />
          <stop offset="1" stopColor={tone.dark} />
        </linearGradient>
        <linearGradient id={`${id}-hb`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone.light} />
          <stop offset="1" stopColor={tone.dark} />
        </linearGradient>
        <linearGradient id={`${id}-hbi`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone.dark} />
          <stop offset="1" stopColor={tone.light} />
        </linearGradient>
        <linearGradient id={`${id}-light`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width={w} height={h} fill={`url(#${id}-wood)`} />
        <Pattern design={product.design} w={w} h={h} tone={tone} seed={hash(product.slug)} id={id} />
        {grain.map((d, i) => (
          <path key={i} d={d} fill="none" stroke={tone.dark} strokeOpacity={0.09} strokeWidth={1.2} />
        ))}
        <rect width={w} height={h} fill={`url(#${id}-light)`} />
      </g>
      <rect width={w} height={h} rx={6} fill="none" stroke={tone.dark} strokeOpacity={0.5} strokeWidth={3} />
    </g>
  );
}

export function PanelArt({
  product,
  material,
  variant,
  className,
  instance = "",
}: {
  product: Product;
  material: Material;
  variant: Variant;
  className?: string;
  /** Унікальний суфікс, якщо однакове зображення є на сторінці кілька разів. */
  instance?: string;
}) {
  const [pw, ph] = DIM[product.orientation];
  const id = `pa-${product.slug}-${material.id}-${variant}${instance ? `-${instance}` : ""}`;
  const tone = material.tone;
  const VW = 1000;
  const VH = 1250;

  if (variant === "detail") {
    // крупний план: фрагмент того самого панно
    const cw = pw * 0.34;
    const ch = cw * (VH / VW);
    const cx = pw * 0.38;
    const cy = ph * 0.3;
    return (
      <svg viewBox={`0 0 ${VW} ${VH}`} className={className} role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <svg x={0} y={0} width={VW} height={VH} viewBox={`${f(cx)} ${f(cy)} ${f(cw)} ${f(ch)}`} preserveAspectRatio="xMidYMid slice">
          <Panel product={product} tone={tone} id={id} w={pw} h={ph} />
        </svg>
        <defs>
          <radialGradient id={`${id}-vig`} cx="0.35" cy="0.3" r="0.9">
            <stop offset="0.5" stopColor="#000" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.35" />
          </radialGradient>
        </defs>
        <rect width={VW} height={VH} fill={`url(#${id}-vig)`} />
      </svg>
    );
  }

  if (variant === "interior") {
    const scale = Math.min(560 / pw, 520 / ph);
    const w = pw * scale;
    const h = ph * scale;
    const x = (VW - w) / 2;
    const y = 120 + (520 - h) / 2;
    return (
      <svg viewBox={`0 0 ${VW} ${VH}`} className={className} role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${id}-wall`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#d9d0c3" />
            <stop offset="0.5" stopColor="#e7e0d5" />
            <stop offset="1" stopColor="#cfc5b6" />
          </linearGradient>
          <linearGradient id={`${id}-floor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a58f74" />
            <stop offset="1" stopColor="#7d6851" />
          </linearGradient>
          <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="10" dy="18" stdDeviation="14" floodOpacity="0.28" />
          </filter>
        </defs>
        <rect width={VW} height={VH} fill={`url(#${id}-wall)`} />
        <rect y={980} width={VW} height={270} fill={`url(#${id}-floor)`} />
        <rect y={972} width={VW} height={12} fill="#efe9e0" />
        <g filter={`url(#${id}-sh)`} transform={`translate(${f(x)} ${f(y)}) scale(${scale.toFixed(4)})`}>
          <Panel product={product} tone={tone} id={id} w={pw} h={ph} />
        </g>
        {/* низька консоль */}
        <rect x={190} y={790} width={620} height={30} rx={4} fill="#5d4a3a" />
        <rect x={210} y={820} width={580} height={130} rx={4} fill="#6d5745" />
        <rect x={230} y={950} width={16} height={30} fill="#3f3228" />
        <rect x={754} y={950} width={16} height={30} fill="#3f3228" />
        {/* ваза з гілкою */}
        <path d="M300 790 C 285 740, 290 715, 315 705 L 335 705 C 360 715, 365 740, 350 790 Z" fill="#cbbfae" />
        <path d="M325 706 C 320 640, 300 600, 270 560 M325 690 C 345 640, 370 610, 395 590" stroke="#4c4234" strokeWidth={4} fill="none" />
        {/* стос книг */}
        <rect x={600} y={770} width={140} height={20} rx={2} fill="#8a7a66" />
        <rect x={612} y={752} width={118} height={18} rx={2} fill="#b8a993" />
        {/* світло від вікна */}
        <path d="M0 0 L 380 0 L 140 1250 L 0 1250 Z" fill="#fff" opacity={0.07} />
      </svg>
    );
  }

  // neutral / card
  const scale = Math.min(680 / pw, 860 / ph);
  const w = pw * scale;
  const h = ph * scale;
  const x = (VW - w) / 2;
  const y = (VH - h) / 2 - 20;
  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} className={className} role="presentation" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={`${id}-bg`} cx="0.5" cy="0.4" r="0.8">
          <stop offset="0" stopColor="#f1ece4" />
          <stop offset="1" stopColor="#dcd4c8" />
        </radialGradient>
        <filter id={`${id}-sh`} x="-20%" y="-20%" width="140%" height="150%">
          <feDropShadow dx="0" dy="22" stdDeviation="20" floodOpacity="0.25" />
        </filter>
      </defs>
      <rect width={VW} height={VH} fill={`url(#${id}-bg)`} />
      <g filter={`url(#${id}-sh)`} transform={`translate(${f(x)} ${f(y)}) scale(${scale.toFixed(4)})`}>
        <Panel product={product} tone={tone} id={id} w={pw} h={ph} />
      </g>
    </svg>
  );
}
