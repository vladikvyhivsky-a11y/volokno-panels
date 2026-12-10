/**
 * КАТАЛОГ: товари, розміри, матеріали та ціни.
 *
 * Це єдине місце, яке потрібно редагувати, щоб змінити асортимент.
 * Компоненти нічого не знають про конкретні моделі — вони читають цей файл.
 *
 * ⚠️ Назви моделей, описи та ціни нижче — ДЕМОНСТРАЦІЙНІ (шаблон).
 *    Замініть їх реальними даними перед запуском.
 *
 * Як додати новий товар — див. README.md, розділ «Редагування товарів».
 */

// ---------------------------------------------------------------------------
// Типи
// ---------------------------------------------------------------------------

/** Малюнок рельєфу для плейсхолдера (поки немає реальних фото). */
export type PanelDesign = "waves" | "contours" | "hex" | "rays";

export type ImageKind = "neutral" | "interior" | "detail";

export interface Material {
  id: string;
  name: string;
  description: string;
  /** Множник до базової ціни розміру. 1 = базова ціна. */
  priceFactor: number;
  /** Кольори для намальованого плейсхолдера (не впливають на реальні фото). */
  tone: { light: string; base: string; dark: string };
}

export interface SizeOption {
  id: string;
  label: string;
  widthCm: number;
  heightCm: number;
  /** Орієнтовна товщина панно, мм. */
  depthMm: number;
  /** Орієнтовна ціна в гривнях для матеріалу з priceFactor = 1. */
  basePriceUah: number;
}

export interface ProductImage {
  kind: ImageKind;
  /**
   * Шлях до файлу в /public, напр. "/images/products/khvylia/neutral.webp".
   * Поки не задано — показується намальований плейсхолдер.
   */
  src?: string;
  alt: string;
  /** Ідентифікатор промту в IMAGE_PROMPTS.md. */
  promptId: string;
}

export interface Product {
  slug: string;
  name: string;
  subtitle: string;
  shortDescription: string;
  description: string[];
  seo: { title: string; description: string };
  design: PanelDesign;
  orientation: "portrait" | "landscape" | "square";
  sizes: SizeOption[];
  materialIds: string[];
  defaultMaterialId: string;
  features: string[];
  images: ProductImage[];
}

// ---------------------------------------------------------------------------
// Матеріали
// ---------------------------------------------------------------------------

export const materials: Material[] = [
  {
    id: "oak",
    name: "Дуб",
    description: "Щільна деревина з виразними волокнами, теплий медовий відтінок.",
    priceFactor: 1,
    tone: { light: "#dcb88a", base: "#c39a68", dark: "#8c6a43" },
  },
  {
    id: "ash",
    name: "Ясен",
    description: "Світла деревина з контрастним малюнком, легко сприймається в сучасних інтер'єрах.",
    priceFactor: 0.95,
    tone: { light: "#ece0c8", base: "#d6c3a0", dark: "#a8916a" },
  },
  {
    id: "walnut",
    name: "Горіх",
    description: "Глибокий шоколадний тон і дрібна текстура для темних, камерних просторів.",
    priceFactor: 1.35,
    tone: { light: "#9a7458", base: "#73523b", dark: "#4a3425" },
  },
];

// ---------------------------------------------------------------------------
// Типові розміри (можна задати свої для кожного товару)
// ---------------------------------------------------------------------------

const portraitSizes: SizeOption[] = [
  { id: "60x90", label: "60 × 90 см", widthCm: 60, heightCm: 90, depthMm: 30, basePriceUah: 9800 },
  { id: "80x120", label: "80 × 120 см", widthCm: 80, heightCm: 120, depthMm: 35, basePriceUah: 15900 },
  { id: "100x150", label: "100 × 150 см", widthCm: 100, heightCm: 150, depthMm: 40, basePriceUah: 23500 },
];

const landscapeSizes: SizeOption[] = [
  { id: "90x60", label: "90 × 60 см", widthCm: 90, heightCm: 60, depthMm: 30, basePriceUah: 9800 },
  { id: "150x80", label: "150 × 80 см", widthCm: 150, heightCm: 80, depthMm: 35, basePriceUah: 18200 },
  { id: "200x100", label: "200 × 100 см", widthCm: 200, heightCm: 100, depthMm: 40, basePriceUah: 29900 },
];

const squareSizes: SizeOption[] = [
  { id: "60x60", label: "60 × 60 см", widthCm: 60, heightCm: 60, depthMm: 30, basePriceUah: 7400 },
  { id: "90x90", label: "90 × 90 см", widthCm: 90, heightCm: 90, depthMm: 35, basePriceUah: 13600 },
  { id: "120x120", label: "120 × 120 см", widthCm: 120, heightCm: 120, depthMm: 40, basePriceUah: 21800 },
];

/** Допоміжна функція: три обов'язкові зображення моделі. */
function images(slug: string, name: string): ProductImage[] {
  return [
    {
      kind: "neutral",
      alt: `Панно «${name}» на нейтральному світлому фоні — концептуальна візуалізація`,
      promptId: `${slug}-neutral`,
    },
    {
      kind: "interior",
      alt: `Панно «${name}» на стіні у вітальні — концептуальна візуалізація інтер'єру`,
      promptId: `${slug}-interior`,
    },
    {
      kind: "detail",
      alt: `Крупний план рельєфу та текстури деревини панно «${name}» — концептуальна візуалізація`,
      promptId: `${slug}-detail`,
    },
  ];
}

// ---------------------------------------------------------------------------
// Товари (ДЕМО)
// ---------------------------------------------------------------------------

export const products: Product[] = [
  {
    slug: "khvylia",
    name: "Хвиля",
    subtitle: "Горизонтальний ритм плавних ліній",
    shortDescription: "Хвилясті рельєфні лінії, що м'яко ловлять бічне світло протягом дня.",
    description: [
      "«Хвиля» — панно з паралельних хвилястих ліній різної глибини. Рельєф змінюється разом зі світлом: зранку він ледь помітний, увечері під бічним освітленням стає виразним.",
      "Модель підходить для вітальні над диваном, узголів'я ліжка або довгої стіни в коридорі.",
    ],
    seo: {
      title: "Панно «Хвиля» з масиву деревини — попереднє замовлення",
      description:
        "Рельєфне дерев'яне панно «Хвиля» з хвилястими лініями. Дуб, ясен або горіх, кілька розмірів. Орієнтовна ціна в гривнях, вартість підтверджується індивідуально.",
    },
    design: "waves",
    orientation: "landscape",
    sizes: landscapeSizes,
    materialIds: ["oak", "ash", "walnut"],
    defaultMaterialId: "oak",
    features: ["Фрезерований рельєф глибиною до 15 мм", "Приховане кріплення до стіни", "Покриття матовою олією"],
    images: images("khvylia", "Хвиля"),
  },
  {
    slug: "karpaty",
    name: "Карпати",
    subtitle: "Топографічні горизонталі",
    shortDescription: "Концентричні контури, що нагадують мапу висот гірського масиву.",
    description: [
      "«Карпати» — рельєф у вигляді горизонталей топографічної мапи. Кожен рівень вирізаний окремою площиною, тож панно має відчутну глибину й об'єм.",
      "Добре виглядає як акцент у кабінеті, переговорній чи над консоллю в передпокої.",
    ],
    seo: {
      title: "Панно «Карпати» — топографічний рельєф з дерева",
      description:
        "Дерев'яне панно «Карпати» з рельєфом топографічних горизонталей. Вертикальний формат, дуб, ясен або горіх. Заявка на попереднє замовлення без оплати на сайті.",
    },
    design: "contours",
    orientation: "portrait",
    sizes: portraitSizes,
    materialIds: ["oak", "ash", "walnut"],
    defaultMaterialId: "walnut",
    features: ["Багаторівневий рельєф", "Приховане кріплення до стіни", "Покриття матовою олією"],
    images: images("karpaty", "Карпати"),
  },
  {
    slug: "sota",
    name: "Сота",
    subtitle: "Геометрія шестикутників",
    shortDescription: "Сітка шестикутних модулів з різною глибиною та нахилом граней.",
    description: [
      "«Сота» складається з шестикутних модулів, грані яких мають різний нахил. Через це світло лягає на кожен модуль по-своєму, і поверхня виглядає живою.",
      "Квадратний формат легко поєднувати: два-три панно можна розмістити поруч як одну композицію.",
    ],
    seo: {
      title: "Панно «Сота» — геометричний дерев'яний рельєф",
      description:
        "Квадратне рельєфне панно «Сота» з шестикутних модулів. Дуб, ясен або горіх, три розміри. Орієнтовні ціни в гривнях, остаточна вартість — після консультації.",
    },
    design: "hex",
    orientation: "square",
    sizes: squareSizes,
    materialIds: ["oak", "ash", "walnut"],
    defaultMaterialId: "ash",
    features: ["Модулі з різним нахилом граней", "Можна комбінувати кілька панно", "Покриття матовою олією"],
    images: images("sota", "Сота"),
  },
  {
    slug: "promin",
    name: "Промінь",
    subtitle: "Радіальні промені",
    shortDescription: "Промені, що розходяться від нижнього краю, — як світанок над обрієм.",
    description: [
      "«Промінь» — радіальна композиція з клиноподібних секторів, що розходяться від нижнього краю. Сусідні сектори мають протилежний нахил, створюючи ефект світла й тіні.",
      "Вертикальний формат підкреслює висоту стелі; панно доречне в спальні, холі або над комодом.",
    ],
    seo: {
      title: "Панно «Промінь» з деревини — радіальний рельєф",
      description:
        "Вертикальне дерев'яне панно «Промінь» з радіальними секторами. Дуб або горіх, кілька розмірів. Залиште заявку — вартість і терміни підтвердимо індивідуально.",
    },
    design: "rays",
    orientation: "portrait",
    sizes: portraitSizes,
    materialIds: ["oak", "walnut"],
    defaultMaterialId: "oak",
    features: ["Сектори з протилежним нахилом", "Приховане кріплення до стіни", "Покриття матовою олією"],
    images: images("promin", "Промінь"),
  },
];

// ---------------------------------------------------------------------------
// Допоміжні функції
// ---------------------------------------------------------------------------

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getMaterial(id: string): Material | undefined {
  return materials.find((m) => m.id === id);
}

export function productMaterials(product: Product): Material[] {
  return product.materialIds.map((id) => getMaterial(id)).filter((m): m is Material => Boolean(m));
}

/** Орієнтовна ціна, округлена до 100 грн. */
export function estimatePrice(size: SizeOption, material: Material): number {
  return Math.round((size.basePriceUah * material.priceFactor) / 100) * 100;
}

/** Мінімальна орієнтовна ціна товару серед усіх розмірів і матеріалів. */
export function minPrice(product: Product): number {
  const mats = productMaterials(product);
  return Math.min(...product.sizes.flatMap((s) => mats.map((m) => estimatePrice(s, m))));
}

const uah = new Intl.NumberFormat("uk-UA", { maximumFractionDigits: 0 });

export function formatUah(value: number): string {
  return `${uah.format(value)} грн`;
}
