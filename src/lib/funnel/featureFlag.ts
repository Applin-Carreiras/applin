/**
 * Feature flag central do funil de análise de currículo (/servicos/analisar-curriculo ↔ applin-api).
 * Permite desligar o funil imediatamente no portal caso a API esteja indisponível.
 */
export function isFunnelEnabled(): boolean {
  return process.env.NEXT_PUBLIC_FUNNEL_ENABLED === "true";
}

/**
 * Controla a divulgação pública de Serviços no cabeçalho (desktop e mobile) e chamadas editoriais.
 * Depende estruturalmente de `isFunnelEnabled()` para impedir divulgação com o funil desligado.
 */
export function isServicesPromotionEnabled(): boolean {
  return (
    isFunnelEnabled() &&
    process.env.NEXT_PUBLIC_SERVICES_PROMOTION_ENABLED === "true"
  );
}

/**
 * Base URL opcional para testes locais/staging.
 * Em produção, sempre usa mesma origem ("") para trafegar em applin.com.br/api/funil/*
 * com cookies HttpOnly sem CORS.
 */
export function getFunnelApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_FUNNEL_API_BASE_URL?.trim();
  if (!configured) return "";
  return configured.replace(/\/+$/, "");
}
