"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  MoreHorizontal,
  RefreshCw,
  RotateCcw,
  X,
} from "lucide-react";
import FunnelResultPixStep from "./FunnelResultPixStep";
import FunnelChatControls, { type StagedResumeFile } from "./FunnelChatControls";
import { extractTextFromUpload } from "@/lib/editorial/curriculo-ats/parser";
import {
  captureFunnelEmail,
  createFunnelPixCheckout,
  FUNNEL_PRIVACY_POLICY_VERSION,
  FunnelApiError,
  getFunnelSession,
  markFunnelNotificationsRead,
  recordScannedPdfEvent,
  requestResumeUploadUrl,
  startFunnelSession,
  submitResumeForAnalysis,
  uploadResumeToPresignedUrl,
  type AnalysisStage,
  type FunnelSessionDto,
  type TargetJobInput,
} from "@/lib/funnel/apiClient";
import {
  bucketizeAtsScore,
  trackFunnelEvent,
} from "@/lib/funnel/telemetry";

const STORAGE_KEY = "applin:funnel:onboarding-draft";
const SOUND_STORAGE_KEY = "applin:funnel:sound-enabled";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

type OnboardingStep =
  | "nome"
  | "area"
  | "cidade"
  | "email"
  | "upload"
  | "vaga"
  | "processing"
  | "result";

const STEP_INDEX: Record<OnboardingStep, number> = {
  nome: 1,
  area: 2,
  cidade: 3,
  email: 4,
  upload: 5,
  vaga: 6,
  processing: 7,
  result: 8,
};

const STAGE_LABELS: Record<AnalysisStage, string> = {
  idle: "Preparando sua análise...",
  queued: "Lendo seu currículo...",
  reading_cv: "Lendo seu currículo...",
  comparing_job: "Comparando com a vaga...",
  writing_analysis: "Escrevendo sua análise...",
  completed: "Análise concluída!",
  failed: "Não conseguimos concluir sua análise agora.",
};

interface DraftState {
  nome: string;
  area: string;
  cidade: string;
  email: string;
}

export interface FunnelChatProps {
  /** Modo compacto/drawer usado pelo widget flutuante RD-style. */
  compact?: boolean;
  /** Callback para minimizar o drawer quando usado no widget flutuante. */
  onMinimize?: () => void;
  /** Área sugerida opcional (ex.: vinda de um card editorial inline). */
  suggestedArea?: string;
}

function readUtmsFromWindow() {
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

function deriveStepFromSession(
  session: FunnelSessionDto | null,
  draft: DraftState
): OnboardingStep {
  if (!session) {
    if (!draft.nome.trim()) return "nome";
    if (!draft.area.trim()) return "area";
    return "cidade";
  }
  if (session.status === "iniciado") return "email";
  if (session.status === "email_capturado") return "upload";
  if (session.status === "cv_recebido") return "processing";
  return "result";
}

function playSoftTone(enabled: boolean): void {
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

export default function FunnelChat({
  compact = false,
  onMinimize,
  suggestedArea,
}: FunnelChatProps) {
  const [session, setSession] = useState<FunnelSessionDto | null>(null);
  const [draft, setDraft] = useState<DraftState>({
    nome: "",
    area: suggestedArea || "",
    cidade: "",
    email: "",
  });
  const [step, setStep] = useState<OnboardingStep>("nome");
  const [inputValue, setInputValue] = useState("");
  const [showCustomArea, setShowCustomArea] = useState(false);
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Arquivo extraído localmente aguardando definição da vaga alvo
  const [stagedFile, setStagedFile] = useState<StagedResumeFile | null>(null);
  const [jobMode, setJobMode] = useState<TargetJobInput["mode"] | null>(null);
  const [jobInput, setJobInput] = useState("");

  // Checkout Pix inline
  const [pixCopied, setPixCopied] = useState(false);
  const [pixSecondsLeft, setPixSecondsLeft] = useState<number>(0);

  const [isBusy, setIsBusy] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const trackedAnalysisRef = useRef(false);
  const trackedPaidRef = useRef(false);

  // Rola suavemente para a última mensagem a cada mudança de etapa
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [step, session?.analysisStage, session?.status, session?.pixPayment?.paymentId, errorMsg]);

  // Hidrata rascunho local + preferência de som + sessão do servidor ao montar
  useEffect(() => {
    let active = true;
    let localDraft: DraftState = {
      nome: "",
      area: suggestedArea || "",
      cidade: "",
      email: "",
    };
    let savedSound = true;

    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftState>;
        localDraft = {
          nome: parsed.nome || "",
          area: parsed.area || suggestedArea || "",
          cidade: parsed.cidade || "",
          email: parsed.email || "",
        };
      }
      const rawSound = localStorage.getItem(SOUND_STORAGE_KEY);
      if (rawSound === "false") savedSound = false;
    } catch {
      // ignora erro de storage
    }

    const isResumed =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("retomada") === "1";

    trackFunnelEvent("funil_visita", {
      funnel_step: "init",
      is_resumed_session: isResumed,
    });

    getFunnelSession()
      .then((serverSession) => {
        if (!active) return;
        setSoundEnabled(savedSound);
        setDraft(localDraft);
        setSession(serverSession);
        setStep(deriveStepFromSession(serverSession, localDraft));
        if (serverSession?.pixPayment?.expiresAt) {
          const secs = Math.max(
            0,
            Math.floor(
              (Date.parse(serverSession.pixPayment.expiresAt) - Date.now()) /
                1000
            )
          );
          setPixSecondsLeft(secs);
        }
        if (serverSession?.unreadNotificationsCount) {
          void markFunnelNotificationsRead();
        }
      })
      .catch(() => {
        if (!active) return;
        setSoundEnabled(savedSound);
        setDraft(localDraft);
        setStep(deriveStepFromSession(null, localDraft));
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    return () => {
      active = false;
    };
  }, [suggestedArea]);

  // Salva rascunho de onboarding no sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignora
    }
  }, [draft]);

  // Polling real durante processamento na Queue OU aguardando confirmação do Pix
  const shouldPollSession =
    (step === "processing" && session?.analysisStage !== "failed") ||
    (step === "result" && session?.status === "aguardando_pix");

  useEffect(() => {
    if (!shouldPollSession) return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);

        if (
          step === "processing" &&
          (updated.status === "analisado" || updated.analysisPreview)
        ) {
          setStep("result");
          playSoftTone(soundEnabled);
          if (!trackedAnalysisRef.current && updated.analysisPreview) {
            trackedAnalysisRef.current = true;
            trackFunnelEvent("funil_analise", {
              ats_score_bucket: bucketizeAtsScore(updated.analysisPreview.score),
            });
          }
        }

        if (
          (updated.status === "pago" ||
            updated.status === "em_revisao" ||
            updated.status === "entregue") &&
          !trackedPaidRef.current
        ) {
          trackedPaidRef.current = true;
          playSoftTone(soundEnabled);
          trackFunnelEvent("funil_pago", {
            amount_brl: 9.9,
            payment_method: "pix",
          });
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [shouldPollSession, step, soundEnabled]);

  // Contador regressivo de validade do Pix
  useEffect(() => {
    if (session?.status !== "aguardando_pix" || !session.pixPayment?.expiresAt) {
      return;
    }

    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor(
          (Date.parse(session.pixPayment!.expiresAt) - Date.now()) / 1000
        )
      );
      setPixSecondsLeft(remaining);
    };

    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [session?.status, session?.pixPayment]);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, String(next));
    } catch {
      // ignora
    }
    if (next) playSoftTone(true);
  };

  const handleResetConversation = () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignora
    }
    setSession(null);
    setDraft({ nome: "", area: "", cidade: "", email: "" });
    setStagedFile(null);
    setJobMode(null);
    setJobInput("");
    setInputValue("");
    setAnalysisConsent(false);
    setMarketingOptIn(false);
    setErrorMsg(null);
    setStep("nome");
    setMenuOpen(false);
  };

  const handleBackStep = useCallback(() => {
    setErrorMsg(null);
    if (step === "area") {
      setInputValue(draft.nome);
      setStep("nome");
    } else if (step === "cidade") {
      setInputValue(draft.area);
      setStep("area");
    } else if (step === "vaga") {
      setJobMode(null);
      setJobInput("");
      setStep("upload");
    } else if (step === "processing" && session?.analysisStage === "failed") {
      setStep("upload");
    }
  }, [step, draft.nome, draft.area, session?.analysisStage]);

  const canGoBack =
    step === "area" ||
    step === "cidade" ||
    step === "vaga" ||
    (step === "processing" && session?.analysisStage === "failed");

  const handleNomeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (cleaned.length < 2) {
      setErrorMsg("Digite seu primeiro nome para continuarmos.");
      return;
    }
    setErrorMsg(null);
    setDraft((prev) => ({ ...prev, nome: cleaned }));
    setInputValue("");
    playSoftTone(soundEnabled);
    setStep(draft.area ? "cidade" : "area");
  };

  const handleAreaSelect = (areaLabel: string) => {
    if (areaLabel === "Outra área") {
      setShowCustomArea(true);
      setErrorMsg(null);
      return;
    }
    setErrorMsg(null);
    setShowCustomArea(false);
    setDraft((prev) => ({ ...prev, area: areaLabel }));
    setInputValue("");
    playSoftTone(soundEnabled);
    setStep("cidade");
  };

  const handleAreaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = inputValue.trim();
    if (cleaned.length < 2) {
      setErrorMsg("Escolha uma área ou digite a sua área de atuação.");
      return;
    }
    handleAreaSelect(cleaned);
  };

  const handleCidadeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cidade = inputValue.trim();
    if (cidade.length < 2) {
      setErrorMsg("Informe sua cidade (ex.: Campinas, SP).");
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const nextDraft = { ...draft, cidade };
      setDraft(nextDraft);
      const created = await startFunnelSession({
        nome: nextDraft.nome,
        area: nextDraft.area,
        cidade,
        utms: readUtmsFromWindow(),
      });
      setSession(created);
      setInputValue(nextDraft.email);
      playSoftTone(soundEnabled);
      setStep("email");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não foi possível iniciar sua análise agora. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = inputValue.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErrorMsg("Informe um e-mail válido para receber sua análise.");
      return;
    }
    if (!analysisConsent) {
      setErrorMsg(
        "Para analisar seu currículo, confirme o consentimento de análise acima."
      );
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const updated = await captureFunnelEmail({
        email,
        analysisAccepted: true,
        analysisPolicyVersion: FUNNEL_PRIVACY_POLICY_VERSION,
        marketingOptIn,
      });
      setSession(updated);
      setDraft((prev) => ({ ...prev, email }));
      setInputValue("");
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_email", {
        funnel_step: "email_capturado",
      });
      setStep("upload");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos salvar seu e-mail. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);

    const lower = file.name.toLowerCase();
    const extension: "pdf" | "docx" | null = lower.endsWith(".pdf")
      ? "pdf"
      : lower.endsWith(".docx")
        ? "docx"
        : null;

    if (!extension) {
      setErrorMsg("Envie apenas arquivos em PDF (.pdf) ou Word (.docx).");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setErrorMsg("O arquivo excede o limite de 5 MB.");
      return;
    }

    setIsBusy(true);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const extractedText = await extractTextFromUpload(file.name, bytes);
      const kb = Math.max(15, Math.round(file.size / 1024));
      const sizeLabel =
        kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
      setStagedFile({ file, extension, extractedText, sizeLabel });
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_curriculo", {
        file_extension: extension,
      });
      setStep("vaga");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Não conseguimos ler esse arquivo. Tente outro PDF ou DOCX.";
      if (message.toLowerCase().includes("escaneada")) {
        void recordScannedPdfEvent();
      }
      setErrorMsg(message);
    } finally {
      setIsBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDispatchAnalysis = async (targetJob: TargetJobInput) => {
    if (!stagedFile) {
      setStep("upload");
      return;
    }
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const presigned = await requestResumeUploadUrl({
        extension: stagedFile.extension,
        contentLength: stagedFile.file.size,
      });
      await uploadResumeToPresignedUrl(presigned, stagedFile.file);
      const updated = await submitResumeForAnalysis({
        resumeFileKey: presigned.key,
        resumeFilename: stagedFile.file.name,
        resumeText: stagedFile.extractedText,
        targetJob,
      });
      setSession(updated);
      setStep("processing");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Erro ao enviar seu currículo para análise. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleTargetJobSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jobMode === "role") {
      if (jobInput.trim().length < 2) {
        setErrorMsg("Digite o nome do cargo que você está buscando.");
        return;
      }
      void handleDispatchAnalysis({ mode: "role", role: jobInput.trim() });
    } else if (jobMode === "description") {
      if (jobInput.trim().length < 20) {
        setErrorMsg(
          "Cole os requisitos principais da vaga ou escolha outra opção."
        );
        return;
      }
      void handleDispatchAnalysis({
        mode: "description",
        description: jobInput.trim(),
      });
    }
  };

  const handleGeneratePix = async () => {
    setErrorMsg(null);
    setIsBusy(true);
    try {
      const res = await createFunnelPixCheckout();
      setSession(res.session);
      const expiresAt = res.pix?.expiresAt ?? res.session.pixPayment?.expiresAt;
      if (expiresAt) {
        setPixSecondsLeft(
          Math.max(0, Math.floor((Date.parse(expiresAt) - Date.now()) / 1000))
        );
      }
      playSoftTone(soundEnabled);
      trackFunnelEvent("funil_pix_gerado", {
        amount_brl: 9.9,
        payment_method: "pix",
      });
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos gerar seu Pix agora. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCopyPix = async () => {
    const code = session?.pixPayment?.qrCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setPixCopied(true);
    window.setTimeout(() => setPixCopied(false), 3000);
  };

  const activeName = session?.nome || draft.nome;
  const activeArea = session?.area || draft.area;
  const activeCidade = session?.cidade || draft.cidade;
  const activeEmail = session?.email || draft.email;
  const activeFilename = session?.resumeFilename || stagedFile?.file.name;
  const stepNum = STEP_INDEX[step];
  const stageLabel =
    STAGE_LABELS[session?.analysisStage ?? "queued"] || STAGE_LABELS.queued;

  return (
    <section
      aria-label="Assistente de Análise Gratuita de Currículo Applin"
      className={`relative flex flex-col overflow-hidden rounded-2xl border border-slate-300 bg-white text-[#0A2540] shadow-md ${
        compact ? "h-full w-full" : "mx-auto w-full max-w-2xl"
      }`}
    >
      {/* A. MENU INTERATIVO OVERLAY ESTILO RD STATION (•••) */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Opções da conversa"
          className="absolute inset-0 z-30 flex flex-col bg-white text-[#0A2540]"
        >
          <div className="flex min-h-[60px] shrink-0 items-center justify-between border-b border-slate-200 px-3">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Voltar para a conversa"
              className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] hover:bg-slate-100"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="font-serif text-lg font-bold text-[#0A2540]">
              Applin Carreiras
            </span>
            {compact && onMinimize ? (
              <button
                type="button"
                onClick={onMinimize}
                aria-label="Minimizar chat"
                className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] hover:bg-slate-100"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            ) : (
              <div className="w-12" aria-hidden="true" />
            )}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <button
              type="button"
              onClick={handleResetConversation}
              className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-base font-bold text-[#0A2540] hover:bg-slate-100"
            >
              <RotateCcw className="h-5 w-5 text-[#BA2221]" aria-hidden="true" />
              <span>Iniciar nova conversa</span>
            </button>

            <button
              type="button"
              disabled={!canGoBack}
              onClick={() => {
                setMenuOpen(false);
                handleBackStep();
              }}
              className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-base font-bold text-[#0A2540] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              <span>Voltar uma etapa</span>
            </button>

            <div className="flex min-h-[54px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <span className="text-base font-bold text-[#0A2540]">
                Notificações sonoras de conversas
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={soundEnabled}
                aria-label="Notificações sonoras de conversas"
                onClick={handleToggleSound}
                className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  soundEnabled ? "bg-emerald-600" : "bg-slate-300"
                }`}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                    soundEnabled ? "translate-x-7" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {compact && (
              <Link
                href="/analise"
                onClick={() => setMenuOpen(false)}
                className="flex min-h-[52px] w-full items-center justify-between rounded-xl border-2 border-[#0A2540]/20 bg-white px-4 py-3 text-base font-bold text-[#0A2540] hover:bg-slate-50"
              >
                <span>Abrir análise em tela cheia (/analise)</span>
                <span aria-hidden="true">↗</span>
              </Link>
            )}
          </div>
        </div>
      )}

      {/* B. CABEÇALHO DO CHAT ESTILO RD STATION (••• | Título | X) */}
      <header className="flex min-h-[62px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-3">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Abrir menu da conversa"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] transition hover:bg-slate-100"
        >
          <MoreHorizontal className="h-6 w-6" aria-hidden="true" />
        </button>

        <div className="flex flex-col items-center px-1 text-center">
          <span className="font-serif text-[17px] font-bold leading-tight text-[#0A2540] sm:text-[18px]">
            Applin · Análise de Currículo
          </span>
          <span className="text-[13px] font-semibold text-emerald-700">
            ● Gratuito · Sem cadastro prévio
          </span>
        </div>

        {compact && onMinimize ? (
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimizar janela de análise"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="w-12" aria-hidden="true" />
        )}
      </header>

      {/* Barra secundária: Voltar uma etapa + progresso */}
      {stepNum > 1 && stepNum < 7 && (
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2">
          {canGoBack ? (
            <button
              type="button"
              onClick={handleBackStep}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm font-bold text-[#0A2540] hover:bg-slate-200/70"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar uma etapa
            </button>
          ) : (
            <span />
          )}
          <span className="text-xs font-semibold text-slate-600">
            Etapa {stepNum} de 8
          </span>
        </div>
      )}

      {/* C. CORPO CONVERSACIONAL (HISTÓRICO EM BOLHAS) */}
      <div
        ref={scrollContainerRef}
        role="log"
        aria-live="polite"
        className={`flex-1 space-y-4 overflow-y-auto bg-white p-4 sm:p-6 ${
          compact ? "min-h-0" : "min-h-[340px] max-h-[620px]"
        }`}
      >
        {isHydrating ? (
          <div
            role="status"
            className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
          >
            <span>Carregando sua conversa</span>
            <span className="inline-flex gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:150ms] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:300ms] motion-reduce:animate-none" />
            </span>
          </div>
        ) : (
          <>
            {/* Etapa 1: Boas-vindas + Nome */}
            <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
              <p className="font-serif text-[18px] font-bold text-[#0A2540]">
                Olá! Vamos avaliar o seu currículo gratuitamente.
              </p>
              <p className="mt-1.5 text-slate-800">
                Em menos de 1 minuto você descobre sua nota de 0 a 100 nos
                filtros automáticos das empresas e o que corrigir agora.
              </p>
              <p className="mt-2 font-bold text-[#0A2540]">
                Como você prefere ser chamado(a)?
              </p>
            </div>

            {activeName && stepNum > 1 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0A2540] px-4 py-3 text-base font-semibold text-white">
                {activeName}
              </div>
            )}

            {/* Etapa 2: Área */}
            {stepNum >= 2 && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                Prazer, <strong>{activeName}</strong>! Qual é a sua área
                principal de atuação ou o tipo de vaga que você busca?
              </div>
            )}
            {activeArea && stepNum > 2 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0A2540] px-4 py-3 text-base font-semibold text-white">
                {activeArea}
              </div>
            )}

            {/* Etapa 3: Cidade */}
            {stepNum >= 3 && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                Em qual <strong>cidade e estado</strong> você mora ou procura
                emprego?
              </div>
            )}
            {activeCidade && stepNum > 3 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0A2540] px-4 py-3 text-base font-semibold text-white">
                {activeCidade}
              </div>
            )}

            {/* Etapa 4: E-mail + LGPD */}
            {stepNum >= 4 && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                Para qual <strong>e-mail</strong> podemos enviar o resumo da sua
                avaliação? Confirme também sua autorização de privacidade
                abaixo.
              </div>
            )}
            {activeEmail && stepNum > 4 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0A2540] px-4 py-3 text-base font-semibold text-white">
                {activeEmail} (LGPD confirmada)
              </div>
            )}

            {/* Etapa 5: Upload */}
            {stepNum >= 5 && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                Agora anexe o seu currículo atual em <strong>PDF</strong> ou{" "}
                <strong>Word (.docx)</strong> (até 5 MB).
              </div>
            )}
            {activeFilename && stepNum > 5 && (
              <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0A2540] px-4 py-3 text-base font-semibold text-white">
                Currículo anexado: {activeFilename}
              </div>
            )}

            {/* Etapa 6: Vaga alvo */}
            {step === "vaga" && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                <p>
                  Você já tem uma <strong>vaga específica</strong> em mente para
                  compararmos com o seu currículo?
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Opcional: se informar a vaga ou cargo, mostramos exatamente
                  quais requisitos você já atende.
                </p>
              </div>
            )}

            {/* Etapa 7: Processamento assíncrono */}
            {step === "processing" && (
              <div className="max-w-[92%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-4 text-base leading-relaxed text-[#0A2540]">
                {session?.analysisStage === "failed" ? (
                  <div className="space-y-3">
                    <p className="font-bold text-[#BA2221]">
                      {session.analysisError ||
                        "Não conseguimos concluir sua análise agora."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setStep("upload")}
                      className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BA2221] px-4 text-base font-bold text-white hover:bg-[#991B1B]"
                    >
                      <RefreshCw className="h-4 w-4" aria-hidden="true" />
                      Tentar de novo
                    </button>
                  </div>
                ) : (
                  <div role="status" className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex gap-1.5" aria-hidden="true">
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0A2540] motion-reduce:animate-none" />
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:150ms] motion-reduce:animate-none" />
                        <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:300ms] motion-reduce:animate-none" />
                      </span>
                      <span className="font-bold text-[#0A2540]">
                        {stageLabel}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">
                      Aguarde alguns instantes, estamos preparando seu
                      diagnóstico gratuito.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Etapa 8: Resultado + Prévia Bloqueada + Checkout Pix Inline */}
            {step === "result" && session?.analysisPreview && (
              <FunnelResultPixStep
                session={session}
                activeName={activeName}
                activeEmail={activeEmail}
                isBusy={isBusy}
                pixCopied={pixCopied}
                pixSecondsLeft={pixSecondsLeft}
                onGeneratePix={() => void handleGeneratePix()}
                onCopyPix={() => void handleCopyPix()}
              />
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border-2 border-amber-500 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-950"
              >
                {errorMsg}
              </div>
            )}
          </>
        )}
      </div>

      {/* D. ÁREA DE INTERAÇÃO FIXA NA BASE (ETAPAS 1 A 6) */}
      {!isHydrating && step !== "processing" && step !== "result" && (
        <FunnelChatControls
          step={step}
          inputValue={inputValue}
          onInputChange={setInputValue}
          showCustomArea={showCustomArea}
          analysisConsent={analysisConsent}
          onAnalysisConsentChange={setAnalysisConsent}
          marketingOptIn={marketingOptIn}
          onMarketingOptInChange={setMarketingOptIn}
          stagedFile={stagedFile}
          jobMode={jobMode}
          onSelectJobMode={(mode) => {
            setJobMode(mode);
            setJobInput("");
            setErrorMsg(null);
          }}
          jobInput={jobInput}
          onJobInputChange={setJobInput}
          isBusy={isBusy}
          fileInputRef={fileInputRef}
          onNomeSubmit={handleNomeSubmit}
          onAreaSelect={handleAreaSelect}
          onAreaSubmit={handleAreaSubmit}
          onCidadeSubmit={handleCidadeSubmit}
          onEmailSubmit={handleEmailSubmit}
          onFileSelected={handleFileSelected}
          onChangeFile={() => setStep("upload")}
          onSkipJob={() => void handleDispatchAnalysis({ mode: "skip" })}
          onTargetJobSubmit={handleTargetJobSubmit}
        />
      )}

      {/* E. AVISO DISCRETO LGPD NA BASE DO CHAT */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-2 text-center text-xs text-slate-600">
        Dados protegidos pela LGPD.{" "}
        <Link
          href="/privacidade#analise-curriculo"
          target="_blank"
          className="font-semibold text-[#0A2540] underline hover:text-[#BA2221]"
        >
          Política de Privacidade
        </Link>
      </div>
    </section>
  );
}
