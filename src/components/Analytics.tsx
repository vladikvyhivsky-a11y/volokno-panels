"use client";

import Script from "next/script";
import { useEffect } from "react";
import { analyticsConfig as cfg } from "@/lib/analytics";
import { captureAttribution } from "@/lib/attribution";

/**
 * Підключає GTM / GA4 / Google Ads / Meta Pixel — лише ті, для яких задано ID у змінних середовища.
 * Також зберігає UTM-мітки та джерело переходу при першому відкритті сайту.
 */
export function Analytics() {
  useEffect(() => {
    captureAttribution();
  }, []);

  const gtagId = cfg.ga4Id || cfg.adsId;
  const gtagConfigs = [
    cfg.ga4Id && !cfg.gtmId ? `gtag('config', ${JSON.stringify(cfg.ga4Id)});` : "",
    cfg.adsId ? `gtag('config', ${JSON.stringify(cfg.adsId)});` : "",
  ].join("\n");

  return (
    <>
      {cfg.gtmId && (
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(cfg.gtmId)});`}
        </Script>
      )}

      {gtagId && (gtagConfigs.trim() || cfg.adsId) && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gtagId)}`} strategy="afterInteractive" />
          <Script id="gtag-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());\n${gtagConfigs}`}
          </Script>
        </>
      )}

      {cfg.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(cfg.metaPixelId)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}
