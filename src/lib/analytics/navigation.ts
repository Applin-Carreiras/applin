/**
 * @fileoverview Telemetria padronizada para navegação do cabeçalho Applin 3.0.
 * Dispara eventos controlados (sem PII, sem e-mail, sem texto de busca) para PostHog + GA4.
 */

import { trackEvent } from "@/lib/analytics";
import { capturePostHogEvent } from "@/lib/analytics/posthog";
import { isEditorialSection } from "@/lib/editorial/taxonomy";

export type NavSurface =
  | "desktop_bar"
  | "desktop_dropdown"
  | "mobile_bar"
  | "mobile_drawer";

export type NavPageType =
  | "home"
  | "article"
  | "news"
  | "section"
  | "tools"
  | "professions"
  | "indicators"
  | "saved"
  | "institutional"
  | "other";

export interface NavViewPayload {
  surface: "desktop_bar" | "mobile_bar";
  pageType: NavPageType;
  servicesVisible: boolean;
}

export interface NavOpenPayload {
  surface: NavSurface;
  groupId: string;
  pageType: NavPageType;
}

export interface NavSelectPayload {
  surface: NavSurface;
  groupId: string;
  destinationId: string;
  destinationPath: string;
  pageType: NavPageType;
}

const INSTITUTIONAL_SLUGS = new Set([
  "ajuda",
  "contato-redacao",
  "politica-de-correcoes",
  "politica-editorial",
  "privacidade",
  "quem-somos",
  "termos",
]);

function sanitizeToken(value: string, maxLen = 80): string {
  return value.trim().slice(0, maxLen);
}

/**
 * Remove query string e hash para nunca vazar parâmetros pessoais ou termos de busca.
 */
export function sanitizeDestinationPath(href: string): string {
  const clean = href.split(/[?#]/)[0]?.trim() || "/";
  return clean.slice(0, 120);
}

export function classifyNavPageType(pathname: string): NavPageType {
  const clean = (pathname.split(/[?#]/)[0] || "/").replace(/\/+$/, "") || "/";

  if (clean === "/") return "home";
  if (clean.startsWith("/blog")) return "article";
  if (clean.startsWith("/noticias")) return "news";
  if (clean.startsWith("/ferramentas")) return "tools";
  if (clean.startsWith("/profissoes")) return "professions";
  if (clean.startsWith("/indicadores")) return "indicators";
  if (clean === "/salvos") return "saved";

  const firstSegment = clean.slice(1).split("/")[0] || "";
  if (isEditorialSection(firstSegment)) return "section";
  if (INSTITUTIONAL_SLUGS.has(firstSegment)) return "institutional";

  return "other";
}

function emitNavEvent(
  eventName: "nav_view" | "nav_open" | "nav_select",
  payload: Record<string, string | boolean>,
): void {
  capturePostHogEvent(eventName, payload);
  trackEvent(eventName, payload);
}

export function trackNavView({
  surface,
  pageType,
  servicesVisible,
}: NavViewPayload): void {
  emitNavEvent("nav_view", {
    surface,
    page_type: pageType,
    services_visible: servicesVisible,
  });
}

export function trackNavOpen({
  surface,
  groupId,
  pageType,
}: NavOpenPayload): void {
  emitNavEvent("nav_open", {
    surface,
    group_id: sanitizeToken(groupId),
    page_type: pageType,
  });
}

export function trackNavSelect({
  surface,
  groupId,
  destinationId,
  destinationPath,
  pageType,
}: NavSelectPayload): void {
  emitNavEvent("nav_select", {
    surface,
    group_id: sanitizeToken(groupId),
    destination_id: sanitizeToken(destinationId),
    destination_path: sanitizeDestinationPath(destinationPath),
    page_type: pageType,
  });
}
