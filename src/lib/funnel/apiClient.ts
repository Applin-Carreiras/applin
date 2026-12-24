import { getFunnelApiBaseUrl, isFunnelEnabled } from "./featureFlag";

export const FUNNEL_PRIVACY_POLICY_VERSION = "2026-12-16";

export type FunnelStatus =
  | "iniciado"
  | "email_capturado"
  | "cv_recebido"
  | "analisado"
  | "aguardando_pix"
  | "pago"
  | "em_revisao"
  | "entregue";

export type AnalysisStage =
  | "idle"
  | "queued"
  | "reading_cv"
  | "comparing_job"
  | "writing_analysis"
  | "completed"
  | "failed";

export interface TargetJobInput {
  mode: "description" | "role" | "skip";
  role?: string;
  description?: string;
}

export type ActionItemType = "rewrite" | "guidance" | "missing_info";

export interface AnalysisActionItemDto {
  type: ActionItemType;
  title: string;
  section: string;
  evidence?: string;
  explanation: string;
  suggestedText: string;
}

export interface FunnelCommercialTermsDto {
  productId: string;
  productVersion: string;
  priceCents: number;
  currency: string;
  deliveryType: string;
}

export type EmailDeliveryStatus = "pending" | "sent" | "failed" | "suppressed";

export interface PublicAnalysisPreview {
  reportVersion?: string;
  score: number;
  summaryFeedback: string;
  strengths: string[];
  painPoints: string[];
  actionItems?: AnalysisActionItemDto[];
  jobMatch?: {
    adherenceScore: number;
    matchedRequirements: string[];
    gaps: string[];
  } | null;
}

export interface FunnelPixPaymentDto {
  paymentId: string;
  amountBrl: number;
  qrCode: string;
  qrCodeBase64: string;
  expiresAt: string;
}

export interface FunnelNotificationDto {
  eventKey: "analysis_ready" | "payment_confirmed" | "resume_delivered";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface FunnelSessionDto {
  funnelId: string;
  status: FunnelStatus;
  nome: string | null;
  area: string | null;
  cidade: string | null;
  email: string | null;
  consentimento: {
    analysisAccepted: boolean;
    analysisAcceptedAt?: string;
    analysisPolicyVersion?: string;
    marketingOptIn: boolean;
    marketingOptInAt?: string;
  };
  resumeFilename: string | null;
  targetJob: TargetJobInput | null;
  analysisStage: AnalysisStage;
  analysisError: string | null;
  analysisPreview: PublicAnalysisPreview | null;
  commercialTerms?: FunnelCommercialTermsDto | null;
  emailDeliveryStatus?: EmailDeliveryStatus | null;
  emailDeliveredAt?: string | null;
  pixPayment?: FunnelPixPaymentDto | null;
  isCustomer?: boolean;
  paidAt?: string | null;
  deliveredAt?: string | null;
  notifications?: FunnelNotificationDto[];
  unreadNotificationsCount?: number;
  updatedAt: string;
}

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

export async function getFunnelSession(
  signal?: AbortSignal
): Promise<FunnelSessionDto | null> {
  const res = await funnelRequest<{ session: FunnelSessionDto | null }>(
    "/session",
    { method: "GET", signal }
  );
  return res.session;
}

export async function startFunnelSession(input: {
  nome?: string;
  area?: string;
  cidade?: string;
  turnstileToken?: string;
  utms?: {
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
  };
} = {}): Promise<FunnelSessionDto> {
  const res = await funnelRequest<{ session: FunnelSessionDto }>("/session", {
    method: "POST",
    body: input,
  });
  return res.session;
}

export async function captureFunnelEmail(input: {
  email: string;
  analysisAccepted: true;
  analysisPolicyVersion?: string;
  marketingOptIn: boolean;
}): Promise<FunnelSessionDto> {
  const res = await funnelRequest<{ session: FunnelSessionDto }>(
    "/session/email",
    {
      method: "PATCH",
      body: {
        ...input,
        analysisPolicyVersion:
          input.analysisPolicyVersion ?? FUNNEL_PRIVACY_POLICY_VERSION,
      },
    }
  );
  return res.session;
}

export interface PresignedUploadResponse {
  url: string;
  key: string;
  contentType: string;
  expiresInSeconds: number;
}

export function requestResumeUploadUrl(input: {
  extension: "pdf" | "docx";
  contentLength: number;
}): Promise<PresignedUploadResponse> {
  return funnelRequest<PresignedUploadResponse>("/upload-url", {
    method: "POST",
    body: input,
  });
}

export async function uploadResumeToPresignedUrl(
  presigned: PresignedUploadResponse,
  file: File
): Promise<void> {
  const res = await fetch(presigned.url, {
    method: "PUT",
    headers: {
      "Content-Type": presigned.contentType,
    },
    body: file,
  });
  if (!res.ok) {
    throw new FunnelApiError(
      res.status,
      "S3_UPLOAD_FAILED",
      "Não foi possível enviar o arquivo do currículo. Tente novamente."
    );
  }
}

export async function submitResumeForAnalysis(input: {
  resumeFileKey: string;
  resumeFilename: string;
  resumeText: string;
  targetJob?: TargetJobInput;
}): Promise<FunnelSessionDto> {
  const res = await funnelRequest<{ session: FunnelSessionDto }>("/submit-cv", {
    method: "POST",
    body: input,
  });
  return res.session;
}

export async function recordScannedPdfEvent(): Promise<void> {
  await funnelRequest<{ recorded: boolean }>("/events/scanned-pdf", {
    method: "POST",
  }).catch(() => {});
}

export interface FunnelPixCheckoutResponse {
  pix?: FunnelPixPaymentDto | null;
  session: FunnelSessionDto;
}

export function createFunnelPixCheckout(): Promise<FunnelPixCheckoutResponse> {
  return funnelRequest<FunnelPixCheckoutResponse>("/checkout/pix", {
    method: "POST",
  });
}

export async function markFunnelNotificationsRead(): Promise<void> {
  await funnelRequest<{ ok: boolean }>("/notifications/read", {
    method: "POST",
  }).catch(() => {});
}

export async function requestFunnelRecovery(email: string): Promise<{ ok: boolean; message: string }> {
  return funnelRequest<{ ok: boolean; message: string }>("/recover", {
    method: "POST",
    body: { email },
  });
}

export async function updateFunnelMarketingOptIn(input: {
  marketingOptIn: true;
  source?: string;
  version?: string;
}): Promise<FunnelSessionDto> {
  const res = await funnelRequest<{ session: FunnelSessionDto }>(
    "/session/marketing",
    {
      method: "PATCH",
      body: {
        marketingOptIn: input.marketingOptIn,
        source: input.source ?? "post_purchase_report",
        version: input.version ?? "v1-2026-12",
      },
    }
  );
  return res.session;
}

export async function resendFunnelReportEmail(): Promise<{
  ok: boolean;
  emailDeliveryStatus: EmailDeliveryStatus;
  session: FunnelSessionDto;
}> {
  return funnelRequest<{
    ok: boolean;
    emailDeliveryStatus: EmailDeliveryStatus;
    session: FunnelSessionDto;
  }>("/session/resend-email", {
    method: "POST",
  });
}

export async function resetFunnelSession(): Promise<void> {
  await funnelRequest<{ ok: boolean }>("/session", {
    method: "DELETE",
  }).catch(() => {});
}
