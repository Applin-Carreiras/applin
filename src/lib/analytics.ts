import { capturePostHogEvent } from "@/lib/analytics/posthog";

type AnalyticsPayload = Record<string, unknown>;

export interface ToolCtaClickPayload {
  pageUrl: string;
  ctaText: string;
  toolName: string;
  cluster: string;
}

export function trackEvent(event: string, payload: AnalyticsPayload = {}): void {
  if (typeof window === "undefined") return;
  const ga = (window as Window & { gtag?: (...args: unknown[]) => void }).gtag;
  ga?.("event", event, payload);
}

/**
 * Rastreia cliques em CTAs de ferramentas dentro de guias e páginas editoriais (GA4).
 */
export function trackToolCtaClick({
  pageUrl,
  ctaText,
  toolName,
  cluster,
}: ToolCtaClickPayload): void {
  const payload = {
    page_url: pageUrl,
    cta_text: ctaText,
    tool_name: toolName,
    cluster,
  };
  trackEvent("cta_ferramenta_click", payload);
  capturePostHogEvent("cta_ferramenta_click", payload);
}

export {
  classifyNavPageType,
  sanitizeDestinationPath,
  trackNavOpen,
  trackNavSelect,
  trackNavView,
  type NavOpenPayload,
  type NavPageType,
  type NavSelectPayload,
  type NavSurface,
  type NavViewPayload,
} from "@/lib/analytics/navigation";
