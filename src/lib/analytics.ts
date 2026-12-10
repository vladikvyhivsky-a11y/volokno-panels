/**
 * Єдина точка відправки подій аналітики.
 *
 * Події йдуть у:
 *  • dataLayer (Google Tag Manager) — завжди, якщо GTM підключено;
 *  • gtag (GA4 / Google Ads) — якщо задано NEXT_PUBLIC_GA4_ID або NEXT_PUBLIC_GOOGLE_ADS_ID;
 *  • fbq (Meta Pixel) — якщо задано NEXT_PUBLIC_META_PIXEL_ID.
 * Якщо жоден сервіс не підключено — виклики безпечно нічого не роблять.
 */

export type AnalyticsEvent =
  | "view_item" // перегляд товару
  | "select_size" // вибір розміру
  | "select_material" // вибір матеріалу
  | "preorder_click" // натискання кнопки попереднього замовлення
  | "generate_lead" // успішне відправлення будь-якої заявки (сервер її прийняв)
  | "custom_order_request" // успішна заявка на індивідуальне замовлення
  | "cooperation_request"; // успішна заявка на співпрацю

type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export const analyticsConfig = {
  gtmId: process.env.NEXT_PUBLIC_GTM_ID || "",
  ga4Id: process.env.NEXT_PUBLIC_GA4_ID || "",
  metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  adsId: process.env.NEXT_PUBLIC_GOOGLE_ADS_ID || "",
  adsLeadLabel: process.env.NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL || "",
};

/** Відповідність наших подій стандартним подіям Meta Pixel. */
const META_STANDARD: Partial<Record<AnalyticsEvent, string>> = {
  view_item: "ViewContent",
  preorder_click: "InitiateCheckout",
  generate_lead: "Lead",
};

export function track(event: AnalyticsEvent, params: Params = {}) {
  if (typeof window === "undefined") return;
  const payload = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined));

  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...payload });

    // Прямий gtag лише якщо GA4 підключено без GTM (щоб не дублювати події).
    if (window.gtag && analyticsConfig.ga4Id && !analyticsConfig.gtmId) {
      window.gtag("event", event, payload);
    }

    if (window.fbq && analyticsConfig.metaPixelId) {
      const std = META_STANDARD[event];
      if (std) window.fbq("track", std, payload);
      else window.fbq("trackCustom", event, payload);
    }

    if (event === "generate_lead" && window.gtag && analyticsConfig.adsId && analyticsConfig.adsLeadLabel) {
      window.gtag("event", "conversion", {
        send_to: `${analyticsConfig.adsId}/${analyticsConfig.adsLeadLabel}`,
      });
    }

    if (process.env.NODE_ENV !== "production") {
      console.debug("[analytics]", event, payload);
    }
  } catch {
    /* аналітика ніколи не повинна ламати сайт */
  }
}
