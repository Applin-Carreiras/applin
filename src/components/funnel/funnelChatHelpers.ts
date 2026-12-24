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

export type ChatSoundKind = "open" | "send" | "receive" | "success" | "error";

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx || sharedAudioCtx.state === "closed") {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === "suspended") {
    void sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function scheduleTone(
  ctx: AudioContext,
  freqStart: number,
  freqEnd: number,
  startOffsetSec: number,
  durationSec: number,
  peakGain = 0.08,
  type: OscillatorType = "sine"
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec * 0.7);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durationSec + 0.01);
}

/**
 * Reproduz sinais sonoros distintos e claros para acessibilidade no chat.
 */
export function playChatSound(kind: ChatSoundKind, enabled: boolean): void {
  if (!enabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    switch (kind) {
      case "open":
        scheduleTone(ctx, 440, 554.37, 0, 0.16, 0.07, "sine");
        break;
      case "send":
        scheduleTone(ctx, 680, 820, 0, 0.09, 0.07, "triangle");
        break;
      case "receive":
        scheduleTone(ctx, 523.25, 523.25, 0, 0.1, 0.08, "sine");
        scheduleTone(ctx, 659.25, 659.25, 0.09, 0.14, 0.08, "sine");
        break;
      case "success":
        scheduleTone(ctx, 523.25, 523.25, 0, 0.1, 0.08, "sine");
        scheduleTone(ctx, 659.25, 659.25, 0.09, 0.1, 0.08, "sine");
        scheduleTone(ctx, 783.99, 783.99, 0.18, 0.2, 0.09, "sine");
        break;
      case "error":
        scheduleTone(ctx, 392, 349.23, 0, 0.12, 0.09, "triangle");
        scheduleTone(ctx, 311.13, 277.18, 0.11, 0.18, 0.09, "triangle");
        break;
    }
  } catch {
    // ignora restrição de autoplay
  }
}

export function playSoftTone(enabled: boolean): void {
  playChatSound("receive", enabled);
}
