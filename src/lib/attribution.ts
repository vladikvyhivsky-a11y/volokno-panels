/**
 * Збереження UTM-міток і джерела переходу (first-touch і last-touch).
 * Дані зберігаються в localStorage відвідувача і додаються до заявки.
 */

export const ATTRIBUTION_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "gbraid",
  "wbraid",
] as const;

export interface Touch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  fbclid?: string;
  gbraid?: string;
  wbraid?: string;
  referrer?: string;
  landingPage?: string;
  at?: string;
}

export interface Attribution {
  first?: Touch;
  last?: Touch;
}

const STORAGE_KEY = "lead_attribution_v1";
const MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

function read(): Attribution {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw) as Attribution;
    if (data.first?.at && Date.now() - Date.parse(data.first.at) > MAX_AGE_MS) return {};
    return data;
  } catch {
    return {};
  }
}

function write(data: Attribution) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* приватний режим тощо — ігноруємо */
  }
}

/** Викликається один раз при відкритті сайту. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  const touch: Touch = {};
  for (const key of ATTRIBUTION_KEYS) {
    const v = params.get(key);
    if (v) touch[key] = v.slice(0, 200);
  }
  let externalReferrer = "";
  try {
    if (document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.host !== window.location.host) externalReferrer = ref.origin + ref.pathname;
    }
  } catch {
    /* ignore */
  }
  const hasCampaign = Object.keys(touch).length > 0;
  const stored = read();
  if (!hasCampaign && !externalReferrer && stored.first) return;

  const full: Touch = {
    ...touch,
    referrer: externalReferrer || undefined,
    landingPage: window.location.pathname + window.location.search,
    at: new Date().toISOString(),
  };
  write({ first: stored.first ?? full, last: full });
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  return read();
}

/** Серверна очистка: пропускаємо лише відомі ключі та обрізаємо довжину. */
export function sanitizeAttribution(input: unknown): Attribution {
  const clean = (t: unknown): Touch | undefined => {
    if (!t || typeof t !== "object") return undefined;
    const src = t as Record<string, unknown>;
    const out: Touch = {};
    for (const key of [...ATTRIBUTION_KEYS, "referrer", "landingPage", "at"] as const) {
      const v = src[key];
      if (typeof v === "string" && v) out[key] = v.slice(0, 300);
    }
    return Object.keys(out).length ? out : undefined;
  };
  const obj = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  return { first: clean(obj.first), last: clean(obj.last) };
}
