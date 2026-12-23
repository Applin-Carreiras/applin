import type { Metadata } from "next";
import { Source_Serif_4, Source_Sans_3, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { GoogleAnalyticsTracker } from "@/components/providers/GoogleAnalyticsTracker";
import { PostHogTracker } from "@/components/providers/PostHogTracker";
import { ClarityTracker } from "@/components/providers/ClarityTracker";
import { isTelemetryAllowedServer } from "@/lib/analytics/telemetryGuard";
import type { RouteHtmlLang } from "@/lib/seo/route-locale";

const sourceSerif4 = Source_Serif_4({ variable: "--font-heading", subsets: ["latin"], display: "swap" });
const sourceSans3 = Source_Sans_3({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
const defaultOgImage = { url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Applin Carreiras — Guias Práticos de Currículo e Emprego" };

export const defaultMetadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Applin Carreiras — Guias Práticos de Currículo e Emprego",
  description: "Portal editorial com guias práticos de carreira, modelos de currículo para sistemas ATS, orientações para profissionais maduros, autônomos e mercado de trabalho.",
  alternates: {
    types: {
      "application/rss+xml": "https://applin.com.br/feed.xml",
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  openGraph: { title: "Applin Carreiras — Guias Práticos de Currículo e Emprego", description: "Portal editorial com guias práticos de carreira, modelos de currículo para sistemas ATS e orientações profissionais.", url: "https://applin.com.br/", type: "website", siteName: "Applin Carreiras", locale: "pt_BR", images: [defaultOgImage] },
  twitter: { card: "summary_large_image", title: "Applin Carreiras — Guias Práticos de Currículo e Emprego", description: "Portal editorial com guias práticos de carreira, modelos de currículo para sistemas ATS e orientações profissionais.", images: [defaultOgImage] },
  verification: {
    other: {
      "msvalidate.01": "4BDACA152F36BE52B03A2483FF157688",
    },
  },
};

export default function AppRootLayout({ children, htmlLang }: { children: React.ReactNode; htmlLang: RouteHtmlLang }) {
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const posthogKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const posthogHost = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com";
  const clarityProjectId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || "zbmzcblxka";
  const telemetryAllowed = isTelemetryAllowedServer();
  const shouldEnableGa = Boolean(gaId) && telemetryAllowed;
  const shouldEnablePostHog = Boolean(posthogKey) && telemetryAllowed;
  const shouldEnableClarity = Boolean(clarityProjectId) && telemetryAllowed;

  return <html lang={htmlLang} data-scroll-behavior="smooth" className={`${sourceSans3.variable} ${sourceSerif4.variable} ${geistMono.variable} h-full antialiased`}>
    <head />
    <body className="relative flex min-h-full flex-col selection:bg-primary/35 selection:text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:p-4 focus:bg-primary focus:text-primary-foreground focus:shadow-md"
      >
        Pular para o conteúdo principal
      </a>
      {shouldEnableGa && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="lazyOnload" />
          <Script id="google-analytics" strategy="lazyOnload">
            {`if(window.location.hostname!=='localhost'&&window.location.hostname!=='127.0.0.1'&&!window.location.hostname.startsWith('dev.')&&!window.location.hostname.endsWith('.workers.dev')&&!window.location.hostname.endsWith('.vercel.app')){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${gaId}');}`}
          </Script>
        </>
      )}
      {shouldEnablePostHog && (
        <Script id="posthog-init" strategy="lazyOnload">
          {`function _initPostHog(){if(window.__applinPostHogLoaded)return;window.__applinPostHogLoaded=true;if(window.location.hostname==='localhost'||window.location.hostname==='127.0.0.1'||window.location.hostname.includes('dev.applin.com.br')){}else{!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once unregister identify setPersonProperties reset get_distinct_id alias set_config captureException".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);posthog.init('${posthogKey}',{api_host:'${posthogHost}',autocapture:false,capture_pageview:false,disable_session_recording:true,disable_surveys:true,disable_web_experiments:true});window.dispatchEvent(new Event('applin:posthog-ready'));}}['pointerdown','keydown','scroll','touchstart'].forEach(function(e){window.addEventListener(e,_initPostHog,{once:true,passive:true})});setTimeout(_initPostHog,8000);`}
        </Script>
      )}
      {shouldEnableClarity && (
        <Script id="microsoft-clarity" strategy="lazyOnload">
          {`function _initClarity(){if(window.__applinClarityLoaded)return;window.__applinClarityLoaded=true;if(window.location.hostname==='localhost'||window.location.hostname==='127.0.0.1'||window.location.hostname.includes('dev.applin.com.br')){}else{(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i+"?ref=bwt";y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${clarityProjectId}");}}['pointerdown','keydown','scroll','touchstart'].forEach(function(e){window.addEventListener(e,_initClarity,{once:true,passive:true})});setTimeout(_initClarity,8000);`}
        </Script>
      )}
      {shouldEnableGa && <GoogleAnalyticsTracker />}
      {shouldEnablePostHog && <PostHogTracker />}
      {shouldEnableClarity && <ClarityTracker />}
      {children}
    </body>
  </html>;
}
