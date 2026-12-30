/**
 * Client service para captura, enriquecimento progressivo e telemetria de leads no Applin.
 * Integrado à API pública (/api/leads) com resiliência offline para redes móveis 3G/4G.
 */

export const APPLIN_LEAD_ASSETS = {
  harvardModelDocx:
    "https://cdn.applin.com.br/downloads/modelos/modelo-curriculo-padrao-harvard.docx",
  harvardModelPdf:
    "https://cdn.applin.com.br/downloads/modelos/modelo-curriculo-padrao-harvard.pdf",
} as const;

export type LeadIntent =
  | "resume_kit"
  | "clt_direitos"
  | "tools_updates"
  | "news_alerts"
  | "newsletter_alerts"
  | "job_alerts";

export type CaptureVariant = "progressive" | "updates";

export type CareerMoment =
  | "unemployed_seeking"
  | "employed_seeking_better"
  | "first_job"
  | "autonomous_to_clt"
  | "experienced_50_plus"
  | "other";

export type HasCurrentResume =
  | "no_resume"
  | "has_resume_not_called"
  | "needs_update";

export type SourcePageType =
  | "blog_article"
  | "blog_hub"
  | "blog_home"
  | "footer"
  | "tool"
  | "resource_modal";

export interface LeadPayload {
  email: string;
  phone?: string;
  name?: string;
  leadIntent?: LeadIntent;
  captureVariant?: CaptureVariant;
  consentAccepted?: boolean;
  consentTextVersion?: string;
  newsletterOptIn?: boolean;
  careerMoment?: CareerMoment;
  sourceSlug?: string;
  sourcePageType?: SourcePageType;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrerUrl?: string;
  whatsappOptIn?: boolean;
  metadata?: Record<string, unknown>;
}

export interface LeadEnrichPayload {
  targetRole?: string;
  hasCurrentResume?: HasCurrentResume;
  careerMoment?: CareerMoment;
  notes?: string;
}

export interface LeadSubmissionResult {
  success: boolean;
  leadId: string;
  leadIntent: LeadIntent;
  status: string;
  isExisting: boolean;
  whatsappDirectLink?: string;
  downloadUrlDocx?: string;
  downloadUrlPdf?: string;
  offlineSaved?: boolean;
}

export interface LeadEnrichResult {
  success: boolean;
  leadId: string;
  status: string;
  enriched: boolean;
  offlineSaved?: boolean;
}

export class LeadApiRejectionError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = "LeadApiRejectionError";
  }
}

export interface LeadWhatsAppClickResult {
  success: boolean;
  leadId: string;
  windowStarted: boolean;
  recordedAt: string;
}

const OFFLINE_STORAGE_KEY = "applin_offline_leads_v1";

interface OfflineQueueItem {
  id: string;
  type: "capture" | "enrich" | "whatsapp_click";
  leadId?: string;
  data: LeadPayload | LeadEnrichPayload;
  queuedAt: number;
}

export function getApiUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://applin.com.br")
    .trim()
    .replace(/\/$/, "");
}

export function getLeadsApiEndpoint(subPath: string = ""): string {
  const normalized = subPath ? (subPath.startsWith("/") ? subPath : `/${subPath}`) : "";

  // No navegador, utiliza sempre o Route Handler proxy local para eliminar CORS
  if (typeof window !== "undefined") {
    return `/api/leads${normalized}`;
  }

  // Em SSR, usa a URL base do site
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "")
    .trim()
    .replace(/\/$/, "");

  if (baseUrl) {
    return `${baseUrl}/api/leads${normalized}`;
  }

  return `/api/leads${normalized}`;
}

function getHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
  };
}

/**
 * Constrói o link oficial do WhatsApp para início de conversa e abertura da janela gratuita de 24h.
 */
export function buildDefaultWhatsAppLink(lead: {
  name?: string;
  phone?: string;
}): string {
  const rawSupportPhone =
    process.env.NEXT_PUBLIC_APPLIN_WHATSAPP_SUPPORT_PHONE ?? "558796561296";
  const supportPhone = rawSupportPhone.replace(/\D/g, "");
  const greeting = lead.name?.trim() ? `Olá! Sou ${lead.name.trim()}.` : "Olá!";
  const text = `${greeting} Me cadastrei na Applin para receber o Modelo de Currículo de 1 Página para Celular e gostaria de tirar dúvidas sobre meu currículo.`;

  return `https://wa.me/${supportPhone}?text=${encodeURIComponent(text)}`;
}

/**
 * Captura parâmetros de UTM da URL ativa e document.referrer para atribuição de tráfego orgânico.
 */
export function extractNavigationContext(): {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  referrerUrl?: string;
} {
  if (typeof window === "undefined") {
    return {};
  }

  const result: {
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    utmContent?: string;
    utmTerm?: string;
    referrerUrl?: string;
  } = {};

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    const utmMedium = params.get("utm_medium");
    const utmCampaign = params.get("utm_campaign");
    const utmContent = params.get("utm_content");
    const utmTerm = params.get("utm_term");

    if (utmSource) result.utmSource = utmSource.slice(0, 100);
    if (utmMedium) result.utmMedium = utmMedium.slice(0, 100);
    if (utmCampaign) result.utmCampaign = utmCampaign.slice(0, 100);
    if (utmContent) result.utmContent = utmContent.slice(0, 100);
    if (utmTerm) result.utmTerm = utmTerm.slice(0, 100);
  } catch {
    // Ignora erro se URLSearchParams não estiver disponível
  }

  try {
    if (typeof document !== "undefined" && document.referrer) {
      result.referrerUrl = document.referrer.slice(0, 500);
    }
  } catch {
    // Ignora erro de acesso a referrer
  }

  return result;
}

/**
 * Persiste um item pendente em localStorage para sincronização assim que houver rede.
 */
function saveOfflineItem(item: OfflineQueueItem): void {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }
  try {
    const raw = window.localStorage.getItem(OFFLINE_STORAGE_KEY);
    const list: OfflineQueueItem[] = raw ? JSON.parse(raw) : [];
    list.push(item);
    window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // localStorage cheio ou modo anônimo estrito
  }
}

/**
 * Dispara envio de itens offline armazenados quando o navegador volta a ficar online.
 */
export async function syncOfflineLeads(): Promise<void> {
  if (typeof window === "undefined" || !window.localStorage) {
    return;
  }

  try {
    const raw = window.localStorage.getItem(OFFLINE_STORAGE_KEY);
    if (!raw) return;

    const list: OfflineQueueItem[] = JSON.parse(raw);
    if (!list.length) return;

    const remaining: OfflineQueueItem[] = [];
    const idMap: Record<string, string> = {};

    for (const item of list) {
      try {
        if (item.type === "capture") {
          const payload = item.data as LeadPayload;
          const res = await fetch(getLeadsApiEndpoint(), {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify(payload),
          });
          if (res.ok) {
            const data = (await res.json()) as LeadSubmissionResult;
            idMap[item.id] = data.leadId;
          } else if (res.status >= 500) {
            remaining.push(item);
          }
        } else if (item.type === "enrich" && item.leadId) {
          const effectiveId = idMap[item.leadId] ?? item.leadId;
          if (effectiveId.startsWith("offline_")) {
            remaining.push(item);
            continue;
          }
          const res = await fetch(
            getLeadsApiEndpoint(`/${encodeURIComponent(effectiveId)}/enrich`),
            {
              method: "PATCH",
              headers: getHeaders(),
              body: JSON.stringify(item.data),
            }
          );
          if (!res.ok && res.status >= 500) {
            remaining.push(item);
          }
        }
      } catch {
        remaining.push(item);
      }
    }

    if (remaining.length) {
      window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(remaining));
    } else {
      window.localStorage.removeItem(OFFLINE_STORAGE_KEY);
    }
  } catch {
    // Falha silenciosa de parsing
  }
}

// Configura listener de reconexão apenas no navegador
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    syncOfflineLeads().catch(() => {});
  });
}

/**
 * Step 1: Submissão de lead com captura de UTMs e fallback offline resiliente.
 */
export async function submitLead(
  payload: LeadPayload
): Promise<LeadSubmissionResult> {
  // O cadastro voluntário em ferramentas não inclui a navegação nem entra na fila offline.
  if (payload.sourcePageType === "tool") {
    if (!payload.consentAccepted || !payload.newsletterOptIn) {
      throw new Error("Confirme se deseja receber as dicas por e-mail.");
    }
    const response = await fetch(getLeadsApiEndpoint(), {
      method: "POST",
      headers: getHeaders(),
      referrerPolicy: "no-referrer",
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({
        email: payload.email,
        leadIntent: payload.leadIntent,
        captureVariant: "updates",
        sourcePageType: "tool",
        sourceSlug: payload.sourceSlug,
        consentAccepted: true,
        consentTextVersion: payload.consentTextVersion,
        newsletterOptIn: true,
        whatsappOptIn: false,
      }),
    });
    if (!response.ok) throw new Error("Inscrição indisponível.");
    const result = (await response.json()) as LeadSubmissionResult;
    if (result.success !== true || !result.leadId || result.status !== "active") {
      throw new Error("Inscrição não confirmada.");
    }
    return result;
  }

  const navContext = extractNavigationContext();
  const mergedPayload: LeadPayload = {
    ...navContext,
    leadIntent: payload.leadIntent ?? "resume_kit",
    captureVariant: payload.captureVariant ?? "progressive",
    consentAccepted: payload.consentAccepted ?? true,
    consentTextVersion: payload.consentTextVersion ?? "2026-12-23",
    newsletterOptIn: payload.newsletterOptIn ?? false,
    sourcePageType: payload.sourcePageType ?? "blog_article",
    whatsappOptIn: payload.whatsappOptIn ?? true,
    ...payload,
  };

  const isOffline =
    typeof navigator !== "undefined" && navigator.onLine === false;

  if (isOffline) {
    const tempId = `offline_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    saveOfflineItem({
      id: tempId,
      type: "capture",
      data: mergedPayload,
      queuedAt: Date.now(),
    });

    return {
      success: true,
      leadId: tempId,
      leadIntent: mergedPayload.leadIntent ?? "resume_kit",
      status: "new",
      isExisting: false,
      whatsappDirectLink: buildDefaultWhatsAppLink({
        name: mergedPayload.name,
        phone: mergedPayload.phone,
      }),
      downloadUrlDocx: APPLIN_LEAD_ASSETS.harvardModelDocx,
      downloadUrlPdf: APPLIN_LEAD_ASSETS.harvardModelPdf,
      offlineSaved: true,
    };
  }

  try {
    const response = await fetch(getLeadsApiEndpoint(), {
      method: "POST",
      headers: getHeaders(),
      body: JSON.stringify(mergedPayload),
    });

    if (!response.ok) {
      let errorMessage = `Erro ao salvar dados (${response.status})`;
      try {
        const body = (await response.json()) as { message?: string | string[] };
        if (typeof body.message === "string") errorMessage = body.message;
        if (Array.isArray(body.message)) errorMessage = body.message.join(", ");
      } catch {
        // Ignora body não-JSON
      }
      if (response.status >= 400 && response.status < 500) {
        throw new LeadApiRejectionError(errorMessage, response.status);
      }
      throw new Error(errorMessage);
    }

    const data = (await response.json()) as LeadSubmissionResult;
    return {
      ...data,
      downloadUrlDocx: data.downloadUrlDocx ?? APPLIN_LEAD_ASSETS.harvardModelDocx,
      downloadUrlPdf: data.downloadUrlPdf ?? APPLIN_LEAD_ASSETS.harvardModelPdf,
      whatsappDirectLink:
        data.whatsappDirectLink ??
        buildDefaultWhatsAppLink({
          name: mergedPayload.name,
          phone: mergedPayload.phone,
        }),
    };
  } catch (err) {
    if (err instanceof LeadApiRejectionError) {
      throw err;
    }
    // Em falhas de rede (ex: perda súbita de 3G/4G) ou 5xx, guarda no localStorage e entrega o modelo
    const tempId = `offline_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
    saveOfflineItem({
      id: tempId,
      type: "capture",
      data: mergedPayload,
      queuedAt: Date.now(),
    });

    return {
      success: true,
      leadId: tempId,
      leadIntent: mergedPayload.leadIntent ?? "resume_kit",
      status: "new",
      isExisting: false,
      whatsappDirectLink: buildDefaultWhatsAppLink({
        name: mergedPayload.name,
        phone: mergedPayload.phone,
      }),
      downloadUrlDocx: APPLIN_LEAD_ASSETS.harvardModelDocx,
      downloadUrlPdf: APPLIN_LEAD_ASSETS.harvardModelPdf,
      offlineSaved: true,
    };
  }
}

/**
 * Step 2: Enriquecimento progressivo de cargo e situação do currículo.
 */
export async function enrichLead(
  leadId: string,
  payload: LeadEnrichPayload
): Promise<LeadEnrichResult> {
  const isOffline =
    typeof navigator !== "undefined" && navigator.onLine === false;

  if (isOffline || leadId.startsWith("offline_")) {
    saveOfflineItem({
      id: `enrich_${Date.now()}`,
      type: "enrich",
      leadId,
      data: payload,
      queuedAt: Date.now(),
    });

    return {
      success: true,
      leadId,
      status: "enriched",
      enriched: true,
      offlineSaved: true,
    };
  }

  try {
    const response = await fetch(
      getLeadsApiEndpoint(`/${encodeURIComponent(leadId)}/enrich`),
      {
        method: "PATCH",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      }
    );

    if (!response.ok) {
      const msg = `Não foi possível atualizar seus dados (${response.status})`;
      if (response.status >= 400 && response.status < 500) {
        throw new LeadApiRejectionError(msg, response.status);
      }
      throw new Error(msg);
    }

    return (await response.json()) as LeadEnrichResult;
  } catch (err) {
    if (err instanceof LeadApiRejectionError) {
      throw err;
    }
    // Salva para sincronização futura
    saveOfflineItem({
      id: `enrich_${Date.now()}`,
      type: "enrich",
      leadId,
      data: payload,
      queuedAt: Date.now(),
    });

    return {
      success: true,
      leadId,
      status: "enriched",
      enriched: true,
      offlineSaved: true,
    };
  }
}

/**
 * Telemetria: Registro de clique no WhatsApp para abertura da janela gratuita de 24h.
 */
export async function trackWhatsAppClick(
  leadId: string
): Promise<LeadWhatsAppClickResult> {
  if (leadId.startsWith("offline_")) {
    return {
      success: true,
      leadId,
      windowStarted: true,
      recordedAt: new Date().toISOString(),
    };
  }

  try {
    const response = await fetch(
      getLeadsApiEndpoint(`/${encodeURIComponent(leadId)}/whatsapp-click`),
      {
        method: "POST",
        headers: getHeaders(),
      }
    );

    if (!response.ok) {
      throw new Error(`Erro de telemetria (${response.status})`);
    }

    return (await response.json()) as LeadWhatsAppClickResult;
  } catch {
    return {
      success: true,
      leadId,
      windowStarted: true,
      recordedAt: new Date().toISOString(),
    };
  }
}
