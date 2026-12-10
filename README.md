# Сайт колекції рельєфних дерев'яних панно (шаблон)

Next.js 15 (App Router) · TypeScript · Tailwind CSS 4 · готово до Vercel.

> ⚠️ **Це робочий шаблон.** Назва бренду («ВОЛОКНО»), моделі, описи та ціни — демонстраційні. Замініть їх у
> `src/config/site.ts` і `src/config/catalog.ts`, а потім вимкніть смужку «Демонстраційний шаблон»
> (`demoMode: false` у `site.ts`).

Сайт **не приймає оплату**. Він чесно повідомляє, що колекція готується до запуску, зображення є концептуальними
візуалізаціями, а остаточна вартість і можливість виготовлення підтверджуються індивідуально.

---

## 1. Запуск локально

Потрібен Node.js 18.18+ (рекомендовано 20 або 22 LTS).

```bash
npm install
cp .env.example .env.local   # і заповніть потрібні змінні
npm run dev                  # http://localhost:3000
```

Інші команди:

| Команда | Що робить |
|---|---|
| `npm run build` | продакшн-збірка (перевіряє й типи TypeScript) |
| `npm start` | запуск зібраної версії |
| `npm run typecheck` | лише перевірка типів |

Щоб перевіряти форми локально без Telegram/Sheets, додайте в `.env.local` рядок `LEADS_DEV_CONSOLE=true` —
заявки виводитимуться в термінал. У продакшні ця змінна не діє.

## 2. Структура

```
src/
  config/
    site.ts        назва, контакти, тексти-застереження, demoMode
    catalog.ts     ТОВАРИ, розміри, матеріали, ціни, зображення
    faq.ts         питання та відповіді
  app/
    page.tsx                          головна
    kolektsiia/page.tsx               колекція
    kolektsiia/[slug]/page.tsx        сторінка товару (генерується для кожного товару)
    indyvidualne-zamovlennia/         форма індивідуального замовлення
    spivpratsia/                      форма співпраці
    polityka-konfidentsiinosti/       політика (шаблон — перевірте з юристом)
    api/lead/route.ts                 прийом заявок → Telegram / Google Sheets
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/      Header, Footer, ProductCard, ProductGallery, ProductConfigurator, forms/LeadForm, PanelArt…
  lib/
    validation.ts  спільна валідація (браузер + сервер), маска телефону
    analytics.ts   події аналітики
    attribution.ts збереження UTM-міток і джерела переходу
    leads.ts       доставка заявок
docs/google-apps-script.gs   скрипт для Google Таблиці
IMAGE_PROMPTS.md             промти для генерації зображень
```

## 3. Редагування товарів

Усе в **`src/config/catalog.ts`** — компоненти редагувати не потрібно.

- **Ціни:** `basePriceUah` у розмірах — орієнтовна ціна в гривнях для матеріалу з `priceFactor: 1`.
  Ціна = `basePriceUah × priceFactor` матеріалу, округлена до 100 грн.
- **Матеріали:** масив `materials` (назва, опис, множник ціни, кольори для плейсхолдера).
- **Розміри:** масиви `portraitSizes`, `landscapeSizes`, `squareSizes` або власний масив для конкретного товару.

### Додати новий товар

Додайте об'єкт у масив `products`:

```ts
{
  slug: "nova-model",               // адреса: /kolektsiia/nova-model (латиницею, через дефіс)
  name: "Нова модель",
  subtitle: "Короткий підзаголовок",
  shortDescription: "Одне речення для картки.",
  description: ["Абзац 1", "Абзац 2"],
  seo: { title: "Унікальний title до ~60 символів", description: "Унікальний опис до ~160 символів" },
  design: "waves",                  // малюнок плейсхолдера: waves | contours | hex | rays
  orientation: "portrait",          // portrait | landscape | square
  sizes: portraitSizes,
  materialIds: ["oak", "walnut"],
  defaultMaterialId: "oak",
  features: ["Особливість 1", "Особливість 2"],
  images: images("nova-model", "Нова модель"),
},
```

Сторінка товару, картка, sitemap, Open Graph-зображення та мікророзмітка з'являться автоматично.

## 4. Заміна зображень

1. Згенеруйте або сфотографуйте 3 зображення на модель (нейтральний фон, інтер'єр, крупний план рельєфу) —
   промти в **`IMAGE_PROMPTS.md`**. Формат 4:5, від 2000 × 2500 px.
2. Покладіть файли в `public/images/products/<slug>/`, напр. `public/images/products/khvylia/neutral.webp`.
3. У `catalog.ts` додайте `src` до відповідних зображень. Найпростіше — змінити функцію `images()`:

   ```ts
   { kind: "neutral", src: `/images/products/${slug}/neutral.webp`, alt: ..., promptId: ... },
   ```

   Або задати `images: [...]` вручну для окремого товару.
4. `next/image` автоматично стискає зображення в AVIF/WebP і віддає потрібний розмір під екран.

Поки `src` не задано, показується намальований SVG-плейсхолдер із тим самим рельєфом у всіх трьох ракурсах.
Позначка «Концептуальна візуалізація» показується на всіх зображеннях товарів.

## 5. Заявки: Telegram і Google Sheets

Заявки надсилаються на `/api/lead`. Сервер перевіряє дані й відправляє їх у налаштовані канали.
**Повідомлення про успіх показується лише тоді, коли хоча б один канал підтвердив прийом.** Якщо жоден канал
не налаштовано — відвідувач бачить помилку (а не фальшивий «успіх»).

Із заявкою зберігаються UTM-мітки (`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`),
`gclid`, `fbclid`, зовнішній реферер і сторінка входу — для першого й останнього візиту.

### Telegram

1. Створіть бота в [@BotFather](https://t.me/BotFather) → отримаєте токен.
2. Додайте бота в потрібний чат/групу і напишіть туди будь-яке повідомлення.
3. Відкрийте `https://api.telegram.org/bot<ТОКЕН>/getUpdates` і знайдіть `chat.id` (для груп — від'ємне число).
4. Задайте `TELEGRAM_BOT_TOKEN` і `TELEGRAM_CHAT_ID`.

### Google Sheets

1. Створіть Google Таблицю → **Розширення → Apps Script**.
2. Вставте код із `docs/google-apps-script.gs`, задайте `SECRET`.
3. **Розгорнути → Нове розгортання → Веб-застосунок** (виконувати як «Я», доступ «Усі»).
4. Задайте `GOOGLE_SHEETS_WEBHOOK_URL` (URL веб-застосунку) і `GOOGLE_SHEETS_WEBHOOK_SECRET`.

Колонки створюються автоматично за назвами полів.

### CRM / email

Додайте ще одну функцію-канал у `src/lib/leads.ts` (за зразком `sendTelegram`) і зареєструйте її в `deliverLead`.

## 6. Аналітика

Задайте ID у змінних середовища — скрипти підключаються лише для заповнених змінних:

| Змінна | Сервіс |
|---|---|
| `NEXT_PUBLIC_GTM_ID` | Google Tag Manager |
| `NEXT_PUBLIC_GA4_ID` | Google Analytics 4 (напряму, якщо не використовуєте GTM) |
| `NEXT_PUBLIC_META_PIXEL_ID` | Meta Pixel |
| `NEXT_PUBLIC_GOOGLE_ADS_ID`, `NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL` | Google Ads + конверсія «заявка» |

Якщо задано і GTM, і GA4, події в GA4 напряму **не дублюються** — налаштуйте GA4 всередині GTM.

### Події

Усі події потрапляють у `dataLayer` (для GTM), а також у GA4 / Meta Pixel, якщо їх підключено напряму.

| Подія | Коли | Meta Pixel |
|---|---|---|
| `view_item` | перегляд сторінки товару | ViewContent |
| `select_size` | вибір розміру | custom |
| `select_material` | вибір матеріалу | custom |
| `preorder_click` | кнопка «Залишити заявку на попереднє замовлення» | InitiateCheckout |
| `generate_lead` | сервер **прийняв** будь-яку заявку (+ конверсія Google Ads) | Lead |
| `custom_order_request` | прийнята заявка на індивідуальне замовлення | custom |
| `cooperation_request` | прийнята заявка на співпрацю | custom |

Параметри: `item_id`, `size`, `material`, `value`, `currency`, `lead_type`, `source`.
Код — `src/lib/analytics.ts`. Перед підключенням реклами перевірте вимоги щодо згоди на cookie для вашої аудиторії.

## 7. Розміщення на Vercel

1. Завантажте проєкт у GitHub/GitLab/Bitbucket.
2. На [vercel.com](https://vercel.com) → **Add New → Project** → оберіть репозиторій (Framework: Next.js визначиться автоматично).
3. У **Settings → Environment Variables** додайте змінні з `.env.example` (обов'язково `NEXT_PUBLIC_SITE_URL`
   і хоча б один канал заявок).
4. **Deploy**. Після підключення домену оновіть `NEXT_PUBLIC_SITE_URL` і перезапустіть деплой.
5. Перевірте `https://ваш-домен/sitemap.xml` і `https://ваш-домен/robots.txt`, додайте sitemap у Google Search Console.

## 8. Перед запуском — чекліст

- [ ] Назва бренду, контакти, `legalOwner` у `src/config/site.ts`
- [ ] Реальні моделі, описи, розміри та ціни в `src/config/catalog.ts`
- [ ] Реальні зображення (`IMAGE_PROMPTS.md`)
- [ ] Тексти FAQ (`src/config/faq.ts`) відповідають реальним умовам
- [ ] Політика конфіденційності перевірена юристом
- [ ] Налаштовано Telegram та/або Google Sheets і надіслано тестову заявку
- [ ] `demoMode: false`
- [ ] Не додавайте вигаданих відгуків, кількості клієнтів, років досвіду, сертифікатів чи «наявності на складі»
