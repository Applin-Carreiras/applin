import type { AnalysisStage, FunnelSessionDto } from "@/lib/funnel/apiClient";

export type OnboardingStep =
  | "nome"
  | "area"
  | "cidade"
  | "email"
  | "upload"
  | "vaga"
  | "checkout"
  | "processing"
  | "result";

export const STEP_INDEX: Record<OnboardingStep, number> = {
  nome: 1,
  area: 2,
  cidade: 3,
  email: 4,
  upload: 5,
  vaga: 6,
  checkout: 7,
  processing: 8,
  result: 9,
};

export const STAGE_LABELS: Record<AnalysisStage, string> = {
  idle: "Preparando seu Raio-X ATS...",
  queued: "Pagamento confirmado! Colocando seu currículo na fila prioritária...",
  reading_cv: "Lendo cada seção da sua experiência e formação...",
  comparing_job: "Cruzando seu perfil com os critérios de triagem da sua área...",
  writing_analysis:
    "Preparando sua nota e os 3 ajustes práticos para você aplicar hoje...",
  completed: "Raio-X concluído!",
  failed:
    "Tivemos uma instabilidade rápida ao ler seu arquivo agora — mas seu pagamento já está garantido.",
};

export interface DraftState {
  nome: string;
  area: string;
  cidade: string;
  email: string;
}

export function formatFirstName(raw: string): string {
  const first = raw.trim().split(/\s+/)[0] || "";
  if (!first) return "";
  return first.charAt(0).toUpperCase() + first.slice(1);
}

export function readUtmsFromWindow() {
  if (typeof window === "undefined") return undefined;
  const params = new URLSearchParams(window.location.search);
  const utms = {
    utmSource: params.get("utm_source") || undefined,
    utmMedium: params.get("utm_medium") || undefined,
    utmCampaign: params.get("utm_campaign") || undefined,
    utmContent: params.get("utm_content") || undefined,
    utmTerm: params.get("utm_term") || undefined,
  };
  return Object.values(utms).some(Boolean) ? utms : undefined;
}

export function deriveStepFromSession(
  session: FunnelSessionDto | null,
  draft?: DraftState
): OnboardingStep {
  if (!session) {
    if (!draft?.nome.trim()) return "nome";
    if (!draft?.area.trim()) return "area";
    return "cidade";
  }
  if (session.status === "iniciado") return "email";
  if (session.status === "email_capturado") return "upload";
  if (session.status === "cv_recebido" || session.status === "aguardando_pix") {
    return "checkout";
  }
  if (
    session.analysisPreview &&
    (session.status === "entregue" ||
      session.status === "analisado" ||
      session.isCustomer)
  ) {
    return "result";
  }
  if (session.status === "pago") {
    return "processing";
  }
  return session.analysisPreview ? "result" : "processing";
}

export function isPixExpired(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) return false;
  return parsed <= Date.now();
}

export function playSoftTone(enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
  } catch {
    // ignora restrição de autoplay
  }
}
