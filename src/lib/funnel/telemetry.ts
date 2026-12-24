import { trackEvent } from "@/lib/analytics";
import { capturePostHogEvent } from "@/lib/analytics/posthog";

export type FunnelAnalyticsEventName =
  | "funil_visita"
  | "funil_previa_local"
  | "funil_oferta_clique"
  | "funil_checkout_inicio"
  | "funil_email"
  | "funil_curriculo"
  | "funil_analise"
  | "funil_pix_gerado"
  | "funil_pago"
  | "funil_entregue"
  | "funil_optin_pos_venda";

export interface FunnelUtmSnapshot {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
}

/**
 * Allowlist estrita de propriedades permitidas nos eventos do funil ([Funil 17]).
 * Bloqueia estruturalmente qualquer PII (e-mail, nome, telefone, CPF) e texto do currículo.
 */
const ALLOWED_EVENT_KEYS = new Set<string>([
  "funnel_step",
  "area_cluster",
  "file_extension",
  "input_source",
  "target_job_mode",
  "has_target_job",
  "ats_score_bucket",
  "amount_brl",
  "payment_method",
  "seconds_to_payment",
  "is_resumed_session",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
]);

const UTM_STORAGE_KEY = "applin:funnel:utms";

export function captureAndPersistFunnelUtms(): FunnelUtmSnapshot {
  if (typeof window === "undefined") return {};

  const params = new URLSearchParams(window.location.search);
  const fromUrl: FunnelUtmSnapshot = {};
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_content",
    "utm_term",
  ] as const) {
    const val = params.get(key)?.trim();
    if (val) fromUrl[key] = val.slice(0, 120);
  }

  if (Object.keys(fromUrl).length > 0) {
    try {
      sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(fromUrl));
    } catch {
      // ignora erro de storage
    }
    return fromUrl;
  }

  try {
    const raw = sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as FunnelUtmSnapshot;
  } catch {
    return {};
  }
}

export function sanitizeFunnelEventProperties(
  raw: Record<string, unknown> = {}
): Record<string, string | number | boolean> {
  const safe: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(raw)) {
    if (!ALLOWED_EVENT_KEYS.has(key)) continue;
    if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      safe[key] = typeof value === "string" ? value.slice(0, 120) : value;
    }
  }
  return safe;
}

export function bucketizeAtsScore(score: number): string {
  if (score < 40) return "0-39";
  if (score < 60) return "40-59";
  if (score < 80) return "60-79";
  return "80-100";
}

/**
 * Dispara evento do funil simultaneamente no PostHog e no GA4,
 * propagando UTMs até a venda e descartando qualquer dado pessoal ou texto do currículo.
 */
export function trackFunnelEvent(
  eventName: FunnelAnalyticsEventName,
  properties: Record<string, unknown> = {}
): Record<string, string | number | boolean> {
  const utms = captureAndPersistFunnelUtms();
  const safePayload = sanitizeFunnelEventProperties({
    ...utms,
    ...properties,
  });

  capturePostHogEvent(eventName, safePayload);
  trackEvent(eventName, safePayload);

  return safePayload;
}
