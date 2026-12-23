/**
 * Guardiões de isolamento de telemetria para homologação (dev.applin.com.br)
 * e ambientes locais/preview. Impede contaminação de GA4, PostHog e Clarity de produção.
 */
export function isTelemetryAllowedServer(
  nodeEnv: string | undefined = process.env.NODE_ENV,
  appEnv: string | undefined = process.env.NEXT_PUBLIC_APP_ENV
): boolean {
  if (nodeEnv === "development") return false;
  if (appEnv === "staging" || appEnv === "development") return false;
  return true;
}

export function isNonProductionHostname(hostname: string): boolean {
  const clean = hostname.trim().toLowerCase();
  if (!clean) return true;
  return (
    clean === "localhost" ||
    clean === "127.0.0.1" ||
    clean.startsWith("dev.") ||
    clean.endsWith(".workers.dev") ||
    clean.endsWith(".vercel.app")
  );
}
