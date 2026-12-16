import { getFunnelApiBaseUrl, isFunnelEnabled } from "./featureFlag";

export interface FunnelHealthResponse {
  status: "ok";
  service: "applin-api";
  env: string;
  version: string;
  timestamp: string;
}

export interface FunnelApiErrorPayload {
  error: string;
  message: string;
}

export class FunnelApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "FunnelApiError";
    this.status = status;
    this.code = code;
  }
}

export interface FunnelRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  /** Ignora a feature flag (usado apenas em healthchecks administrativos). */
  bypassFeatureFlag?: boolean;
}

/**
 * Cliente tipado único do portal para o Worker `applin-api` (`/api/funil/*`).
 * - Opera na mesma origem com `credentials: "include"` (sessão em cookie HttpOnly).
 * - Não carrega nem envia nenhum secret do funil.
 * - Respeita a feature flag `NEXT_PUBLIC_FUNNEL_ENABLED`.
 */
export async function funnelRequest<T>(
  path: string,
  options: FunnelRequestOptions = {}
): Promise<T> {
  if (!options.bypassFeatureFlag && !isFunnelEnabled()) {
    throw new FunnelApiError(
      503,
      "FUNNEL_DISABLED",
      "O funil de análise de currículo está temporariamente desativado."
    );
  }

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const fullPath = normalizedPath.startsWith("/api/funil")
    ? normalizedPath
    : `/api/funil${normalizedPath}`;
  const url = `${getFunnelApiBaseUrl()}${fullPath}`;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  let body: string | undefined;
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const response = await fetch(url, {
    method: options.method ?? "GET",
    headers,
    body,
    credentials: "include",
    cache: "no-store",
    signal: options.signal,
  });

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const errPayload = payload as Partial<FunnelApiErrorPayload> | null;
    throw new FunnelApiError(
      response.status,
      errPayload?.error || "API_ERROR",
      errPayload?.message || `Falha na API do funil (HTTP ${response.status}).`
    );
  }

  return payload as T;
}

export function getFunnelHealth(
  signal?: AbortSignal
): Promise<FunnelHealthResponse> {
  return funnelRequest<FunnelHealthResponse>("/health", {
    method: "GET",
    signal,
    bypassFeatureFlag: true,
  });
}
