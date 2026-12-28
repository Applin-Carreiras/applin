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
