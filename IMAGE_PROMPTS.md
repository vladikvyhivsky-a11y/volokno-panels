# IMAGE_PROMPTS — промти для генерації зображень

Поки реальних зображень немає, сайт показує намальовані SVG-плейсхолдери (`src/components/PanelArt.tsx`).
Нижче — англомовні промти для генерації фотореалістичних **концептуальних візуалізацій** (Midjourney, DALL·E, Imagen, Flux, Stable Diffusion тощо).

## Як користуватися

1. Для кожної моделі згенеруйте **3 зображення**: `neutral`, `interior`, `detail`.
2. **Однаковий дизайн у всіх трьох.** Спершу згенеруйте `neutral`, оберіть найкращий варіант і використовуйте його як референс (image prompt / style reference / `--cref` / image-to-image) для `interior` і `detail`. Блок **DESIGN LOCK** вставляйте в кожен промт моделі без змін.
3. Формат: **вертикальний 4:5**, мінімум 2000 × 2500 px. Збережіть як WebP/JPEG (якість 80–85).
4. Покладіть файли в `public/images/products/<slug>/<kind>.webp` і пропишіть `src` у `src/config/catalog.ts` (див. README).
5. Сайт автоматично позначає всі зображення як «Концептуальна візуалізація» — не видаляйте цю позначку, доки не з'являться фото реальних виробів.

**Спільний негативний промт (для всіх):**
`text, letters, logo, watermark, signature, brand names, people, hands, plastic look, CGI look, oversaturated, warped geometry, asymmetrical frame, cracked wood, extra objects on the panel, blurry, low resolution`

**Спільний стиль:** `photorealistic product photography, natural soft daylight from the left, raking light emphasising carved relief depth, true-to-life wood colour, subtle film grain, 50mm lens, high dynamic range, editorial interior magazine quality`

---

## 1. «Хвиля» — `khvylia`

**DESIGN LOCK:** `a horizontal rectangular wall panel (proportion 3:2, landscape) CNC-milled from solid oak, natural honey tone with matte oil finish; the whole surface is carved into about twenty parallel horizontal wavy ridges running edge to edge, smooth sine-like undulations with gently varying amplitude, ridge depth up to 15 mm, rounded crests, crisp straight outer edges, no frame, hidden wall mount`

### khvylia-neutral
```
[DESIGN LOCK], displayed straight-on and centred on a seamless warm light-greige studio background (#ece6dc), soft shadow beneath and behind the panel, nothing else in the frame, [shared style], vertical 4:5 composition with generous empty space around the panel
```

### khvylia-interior
```
the exact same panel — [DESIGN LOCK] — hung centred on a warm off-white plaster wall above a low walnut sideboard in a calm premium living room, linen sofa edge visible at the side, a ceramic vase with one dry branch, oak herringbone floor, late-afternoon window light from the left casting long soft shadows across the wavy relief, quiet Japandi / contemporary European interior, [shared style], vertical 4:5, panel occupies about 40% of the frame width
```

### khvylia-detail
```
extreme close-up macro of a corner section of the same panel — [DESIGN LOCK] — showing three or four wavy ridges, visible oak grain and open pores flowing across the carved curves, CNC tool marks finely sanded, matte oil sheen, strong raking side light revealing depth and shadow in the troughs, shallow depth of field, [shared style], vertical 4:5
```

---

## 2. «Карпати» — `karpaty`

**DESIGN LOCK:** `a vertical rectangular wall panel (proportion 2:3, portrait) made from solid American walnut with deep chocolate tone and matte oil finish; the surface is carved as a topographic contour map — about twenty stacked, irregular concentric contour levels forming a single mountain-like summit slightly left of centre and below the middle, each level a flat terrace 3–5 mm higher than the one around it, smooth organic outlines, crisp straight outer edges, no frame`

### karpaty-neutral
```
[DESIGN LOCK], displayed straight-on and centred on a seamless warm light-greige studio background (#ece6dc), soft shadow beneath and behind the panel, nothing else in the frame, [shared style], vertical 4:5 composition
```

### karpaty-interior
```
the exact same panel — [DESIGN LOCK] — hung on a warm sand-coloured microcement wall above a slim oak console in an elegant entrance hall or home office, a brass table lamp and a stack of two art books on the console, stone floor, soft daylight from the left raking across the contour terraces, premium contemporary interior, [shared style], vertical 4:5, panel occupies about 40% of the frame width
```

### karpaty-detail
```
macro close-up of the same walnut panel — [DESIGN LOCK] — focusing on 5–6 stepped contour terraces, the layered edges catching light, fine walnut grain continuing across the steps, sanded smooth, matte oil finish, strong raking light from the upper left, shallow depth of field, [shared style], vertical 4:5
```

---

## 3. «Сота» — `sota`

**DESIGN LOCK:** `a square wall panel (1:1) CNC-milled from solid European ash, pale creamy tone with visible contrasting grain and matte oil finish; the surface is a honeycomb grid of identical pointy-top hexagonal cells (about nine cells across), each hexagon slightly recessed with bevelled facets, facets have varied angles so some cells look raised and some sunken, thin crisp grooves between the cells, clean straight outer edges, no frame`

### sota-neutral
```
[DESIGN LOCK], displayed straight-on and centred on a seamless warm light-greige studio background (#ece6dc), soft shadow beneath and behind the panel, nothing else in the frame, [shared style], vertical 4:5 composition
```

### sota-interior
```
the exact same panel — [DESIGN LOCK] — hung on a soft white wall above a low oak bench in a bright minimalist dining room or bedroom, a linen cushion and a small ceramic bowl nearby, pale oak floor, morning daylight from the left creating a play of light and shadow across the hexagonal facets, Scandinavian premium interior, [shared style], vertical 4:5, panel occupies about 40% of the frame width
```

### sota-detail
```
macro close-up of the same ash panel — [DESIGN LOCK] — showing four or five hexagonal cells, bevelled facets at different angles, ash grain lines running across several cells, crisp grooves, matte oil finish, raking light emphasising facet angles, shallow depth of field, [shared style], vertical 4:5
```

---

## 4. «Промінь» — `promin`

**DESIGN LOCK:** `a vertical rectangular wall panel (proportion 2:3, portrait) CNC-milled from solid oak with warm honey tone and matte oil finish; the relief is a radial sunburst — about twenty-six narrow wedge-shaped rays fanning upward from a small half-disc centred on the bottom edge, each ray split into two planes tilted in opposite directions so alternate halves catch light and fall into shadow, crisp ridge lines, clean straight outer edges, no frame`

### promin-neutral
```
[DESIGN LOCK], displayed straight-on and centred on a seamless warm light-greige studio background (#ece6dc), soft shadow beneath and behind the panel, nothing else in the frame, [shared style], vertical 4:5 composition
```

### promin-interior
```
the exact same panel — [DESIGN LOCK] — hung on a warm greige limewash wall above a walnut chest of drawers in a serene premium bedroom, a small sculptural lamp and a ceramic vase on the chest, wool rug, soft side light from a window on the left making the alternating ray planes glow and shade, contemporary warm-minimalist interior, [shared style], vertical 4:5, panel occupies about 40% of the frame width
```

### promin-detail
```
macro close-up of the same oak panel — [DESIGN LOCK] — focusing on the converging rays near the half-disc at the bottom, sharp ridge lines between tilted planes, oak grain and pores visible on every facet, matte oil finish, strong raking light, shallow depth of field, [shared style], vertical 4:5
```

---

## Додаткові зображення (за бажанням)

- **Hero головної сторінки** зараз використовує `khvylia-interior`.
- **Open Graph** генерується автоматично (`src/lib/og.tsx`); за бажанням можна замінити на фото 1200 × 630.

## Новий товар

Скопіюйте розділ будь-якої моделі, опишіть новий **DESIGN LOCK** (форма, порода, малюнок рельєфу) і створіть три промти з ідентифікаторами `<slug>-neutral`, `<slug>-interior`, `<slug>-detail` — так само, як `promptId` у `catalog.ts`.
