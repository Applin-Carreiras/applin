"use client";

/**
 * Unidades de Google AdSense desativadas no Marco 2 (Applin 3.0).
 * Mantidas apenas como stubs de compatibilidade retornando null para zero impacto em CWV/CLS
 * enquanto os espaços de artigos são ocupados por componentes próprios de topo de funil.
 */

export const ADSENSE_IDLE_FALLBACK_MS = 8000;
export const ADSENSE_ROOT_MARGINS = {
  display: "400px 0px",
  inArticle: "400px 0px",
  multiplex: "450px 0px",
  sidebar: "350px 0px",
} as const;

export function isAllowedAdSenseHost(_hostname: string): boolean {
  return false;
}

export interface AdSenseUnitProps {
  slot: string;
  format?: string;
  layout?: string;
  className?: string;
  label?: string;
  minHeight?: number;
  collapseWhenUnfilled?: boolean;
  hideEmptyFrame?: boolean;
  rootMargin?: string;
  threshold?: number;
}

export default function AdSenseUnit(_props: AdSenseUnitProps) {
  return null;
}

export function AdSenseDisplay(_props: { className?: string }) {
  return null;
}

export function AdSenseInArticle(_props: { className?: string }) {
  return null;
}

export function AdSenseMultiplex(_props: { className?: string }) {
  return null;
}

export function AdSenseSidebar(_props: { slot?: string; className?: string }) {
  return null;
}
