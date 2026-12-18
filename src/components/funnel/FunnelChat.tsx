"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileText,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { extractTextFromUpload } from "@/lib/editorial/curriculo-ats/parser";
import {
  FunnelDiagnosticResultCard,
  FunnelPixCheckoutCard,
} from "./FunnelCheckoutAndResult";
import {
  captureFunnelEmail,
  createFunnelPixCheckout,
  FUNNEL_PRIVACY_POLICY_VERSION,
  FunnelApiError,
  getFunnelSession,
  recordScannedPdfEvent,
  requestResumeUploadUrl,
  startFunnelSession,
  submitResumeForAnalysis,
  uploadResumeToPresignedUrl,
  type AnalysisStage,
  type FunnelSessionDto,
  type TargetJobInput,
} from "@/lib/funnel/apiClient";
import { bucketizeAtsScore, trackFunnelEvent } from "@/lib/funnel/telemetry";

const STORAGE_KEY = "applin:funnel:onboarding-draft";
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const QUICK_AREAS = [
  "Administrativo",
  "Logística e Estoque",
  "Vendas e Atendimento",
  "Produção e Indústria",
  "Portaria e Segurança",
  "Saúde e Cuidados",
  "Motorista e Entregas",
  "Outra área",
] as const;

type OnboardingStep =
  | "nome"
  | "area"
  | "cidade"
  | "email"
  | "upload"
  | "vaga"
  | "checkout"
  | "processing"
  | "result";

const STAGE_LABELS: Record<AnalysisStage, string> = {
  idle: "Preparando seu Raio-X ATS...",
  queued: "Pagamento confirmado! Iniciando a leitura do seu currículo...",
  reading_cv: "Lendo seu currículo e identificando experiências...",
  comparing_job: "Comparando seu perfil com os requisitos da vaga...",
  writing_analysis: "Escrevendo sua nota ATS, pontos fortes e 3 ajustes prioritários...",
  completed: "Raio-X concluído!",
  failed: "Não conseguimos concluir seu diagnóstico agora.",
};

interface DraftState {
  nome: string;
  area: string;
  cidade: string;
  email: string;
}

export interface FunnelChatProps {
  /** Modo compacto para reutilização futura. */
  compact?: boolean;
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
  if (session.status === "cv_recebido" || session.status === "aguardando_pix") {
    return "checkout";
  }
  if (
    session.analysisPreview &&
    (session.status === "entregue" || session.status === "analisado" || session.isCustomer)
  ) {
    return "result";
  }
  if (session.status === "pago") {
    return "processing";
  }
  return session.analysisPreview ? "result" : "processing";
}

function isPixExpired(expiresAt?: string | null): boolean {
  if (!expiresAt) return false;
  const parsed = Date.parse(expiresAt);
  if (Number.isNaN(parsed)) return false;
  return parsed <= Date.now();
}

export default function FunnelChat({ compact = false }: FunnelChatProps) {
  const [session, setSession] = useState<FunnelSessionDto | null>(null);
  const [draft, setDraft] = useState<DraftState>({
    nome: "",
    area: "",
    cidade: "",
    email: "",
  });
  const [step, setStep] = useState<OnboardingStep>("nome");
  const [inputValue, setInputValue] = useState("");
  const [analysisConsent, setAnalysisConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [turnstileToken] = useState<string | undefined>(undefined);

  // Arquivo extraído localmente aguardando definição da vaga alvo
  const [stagedFile, setStagedFile] = useState<{
    file: File;
    extension: "pdf" | "docx";
    extractedText: string;
  } | null>(null);
  const [jobMode, setJobMode] = useState<TargetJobInput["mode"] | null>(null);
  const [jobInput, setJobInput] = useState("");

  const [isBusy, setIsBusy] = useState(false);
  const [isGeneratingPix, setIsGeneratingPix] = useState(false);
  const [copiedPix, setCopiedPix] = useState(false);
  const [isHydrating, setIsHydrating] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const trackedPaidRef = useRef(false);
  const trackedDeliveredRef = useRef(false);

  // Hidrata rascunho local + sessão do servidor ao montar (persiste ao recarregar)
  useEffect(() => {
    let active = true;
    const isResumed =
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("retomada") === "1";

    trackFunnelEvent("funil_visita", {
      funnel_step: "inicio",
      is_resumed_session: isResumed,
    });

    let localDraft: DraftState = { nome: "", area: "", cidade: "", email: "" };
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<DraftState>;
        localDraft = {
          nome: parsed.nome || "",
          area: parsed.area || "",
          cidade: parsed.cidade || "",
          email: parsed.email || "",
        };
      }
    } catch {
      // ignora erro de storage
    }

    getFunnelSession()
      .then((serverSession) => {
        if (!active) return;
        setDraft(localDraft);
        setSession(serverSession);
        setStep(deriveStepFromSession(serverSession, localDraft));
      })
      .catch(() => {
        if (!active) return;
        setDraft(localDraft);
        setStep(deriveStepFromSession(null, localDraft));
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Salva rascunho de onboarding no sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // ignora
    }
  }, [draft]);

  const handleGeneratePix = useCallback(async () => {
    setErrorMsg(null);
    setIsGeneratingPix(true);
    try {
      const res = await createFunnelPixCheckout();
      setSession(res.session);
      trackFunnelEvent("funil_pix_gerado", {
        funnel_step: "checkout",
        amount_brl: res.pix?.amountBrl ?? 9.9,
        payment_method: "pix",
      });
      if (
        res.session.isCustomer ||
        res.session.status === "pago" ||
        res.session.status === "entregue"
      ) {
        setStep(res.session.analysisPreview ? "result" : "processing");
      }
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos gerar o código Pix agora. Tente novamente."
      );
    } finally {
      setIsGeneratingPix(false);
    }
  }, []);

  // Polling automático na etapa de checkout Pix aguardando confirmação do Mercado Pago (a cada 3s)
  useEffect(() => {
    if (step !== "checkout") return;
    if (!session?.pixPayment) return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);

        const isPaid = Boolean(
          updated.isCustomer ||
            updated.status === "pago" ||
            updated.status === "analisado" ||
            updated.status === "entregue"
        );
        if (isPaid) {
          if (!trackedPaidRef.current) {
            trackedPaidRef.current = true;
            trackFunnelEvent("funil_pago", {
              funnel_step: "pago",
              amount_brl: 9.9,
              payment_method: "pix",
            });
          }
          if (updated.analysisPreview) {
            if (!trackedDeliveredRef.current) {
              trackedDeliveredRef.current = true;
              trackFunnelEvent("funil_entregue", {
                funnel_step: "entregue",
                ats_score_bucket: bucketizeAtsScore(updated.analysisPreview.score),
              });
            }
            setStep("result");
          } else {
            setStep("processing");
          }
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [step, session?.pixPayment]);

  // Polling enquanto o Worker processa o Diagnóstico DeepSeek após pagamento (a cada 2.5s)
  useEffect(() => {
    if (step !== "processing") return;
    if (session?.analysisStage === "failed") return;

    const timer = window.setInterval(async () => {
      try {
        const updated = await getFunnelSession();
        if (!updated) return;
        setSession(updated);
        if (
          updated.status === "entregue" ||
          updated.status === "analisado" ||
          updated.analysisPreview
        ) {
          if (updated.analysisPreview && !trackedDeliveredRef.current) {
            trackedDeliveredRef.current = true;
            trackFunnelEvent("funil_entregue", {
              funnel_step: "entregue",
              ats_score_bucket: bucketizeAtsScore(updated.analysisPreview.score),
            });
          }
          setStep("result");
        }
      } catch {
        // tenta novamente no próximo ciclo
      }
    }, 2500);

    return () => window.clearInterval(timer);
  }, [step, session?.analysisStage]);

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
    }
  }, [step, draft.nome, draft.area]);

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
    setStep("area");
  };

  const handleAreaSelect = (areaLabel: string) => {
    setErrorMsg(null);
    setDraft((prev) => ({ ...prev, area: areaLabel }));
    setInputValue("");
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
      setErrorMsg("Informe sua cidade (ex.: São Paulo, SP).");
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
        turnstileToken,
        utms: readUtmsFromWindow(),
      });
      setSession(created);
      setInputValue(nextDraft.email);
      setStep("email");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Não foi possível iniciar seu diagnóstico agora. Tente novamente."
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = inputValue.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setErrorMsg("Informe um e-mail válido para receber seu Raio-X.");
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
      trackFunnelEvent("funil_email", {
        funnel_step: "email",
        area_cluster: draft.area || undefined,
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
      setStagedFile({ file, extension, extractedText });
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

  const handleDispatchCv = async (targetJob: TargetJobInput) => {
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
      trackFunnelEvent("funil_curriculo", {
        funnel_step: "cv",
        file_extension: stagedFile.extension,
        target_job_mode: targetJob.mode,
      });
      setStep("checkout");
    } catch (err) {
      setErrorMsg(
        err instanceof FunnelApiError
          ? err.message
          : "Erro ao salvar seu currículo. Tente novamente."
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
      void handleDispatchCv({ mode: "role", role: jobInput.trim() });
    } else if (jobMode === "description") {
      if (jobInput.trim().length < 20) {
        setErrorMsg("Cole os requisitos principais da vaga ou escolha outra opção.");
        return;
      }
      void handleDispatchCv({
        mode: "description",
        description: jobInput.trim(),
      });
    }
  };

  const handleCopyPixCode = async () => {
    const code = session?.pixPayment?.qrCode;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
      setCopiedPix(true);
      window.setTimeout(() => setCopiedPix(false), 3000);
    } catch {
      setErrorMsg("Não foi possível copiar automaticamente. Selecione o código manualmente.");
    }
  };

  const stageLabel =
    STAGE_LABELS[session?.analysisStage ?? "queued"] || STAGE_LABELS.queued;
  const pixExpired = isPixExpired(session?.pixPayment?.expiresAt);

  return (
    <div
      className={`mx-auto w-full rounded-2xl border border-slate-200 bg-white shadow-sm ${
        compact ? "max-w-md p-4" : "max-w-2xl p-5 sm:p-7"
      }`}
    >
      {/* Cabeçalho do chat */}
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0A2540] text-white">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-base font-bold text-[#0A2540]">
              Raio-X de Currículo Applin
            </p>
            <p className="text-xs text-slate-600">
              Diagnóstico ATS completo · R$ 9,90 pagamento único no Pix
            </p>
          </div>
        </div>
        {(step === "area" || step === "cidade" || step === "vaga") && (
          <button
            type="button"
            onClick={handleBackStep}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-[#0A2540]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Voltar
          </button>
        )}
      </div>

      {/* Etapas do funil */}
      <div className="space-y-3">
        {isHydrating ? (
          <div
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-sm text-slate-700"
          >
            <span>Carregando sua conversa</span>
            <span className="inline-flex gap-1" aria-hidden="true">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:150ms] motion-reduce:animate-none" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0A2540] [animation-delay:300ms] motion-reduce:animate-none" />
            </span>
          </div>
        ) : null}

        {!isHydrating && step === "nome" && (
          <form onSubmit={handleNomeSubmit} className="space-y-4">
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Olá! Vamos preparar o Raio-X Profissional do seu currículo para
              sistemas de seleção ATS (R$ 9,90 no Pix). Como você prefere ser
              chamado(a)?
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Digite seu nome..."
                autoComplete="given-name"
                className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white hover:bg-[#13385e]"
              >
                <span>Avançar</span>
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        )}

        {!isHydrating && step === "area" && (
          <div className="space-y-4">
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Prazer, <strong>{draft.nome}</strong>! Em qual área você atua ou
              está buscando recolocação?
            </div>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Áreas de atuação"
            >
              {QUICK_AREAS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => handleAreaSelect(area)}
                  className="min-h-[44px] rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0A2540] transition-colors hover:border-[#0A2540] hover:bg-slate-50"
                >
                  {area}
                </button>
              ))}
            </div>
            <form onSubmit={handleAreaSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ou digite sua área..."
                className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
              />
              <button
                type="submit"
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white hover:bg-[#13385e]"
              >
                Continuar
              </button>
            </form>
          </div>
        )}

        {!isHydrating && step === "cidade" && (
          <form onSubmit={handleCidadeSubmit} className="space-y-4">
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Ótimo! Em qual cidade e estado você está buscando oportunidades na
              área de <strong>{draft.area}</strong>?
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ex.: Campinas, SP"
                autoComplete="address-level2"
                className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
              />
              <button
                type="submit"
                disabled={isBusy}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white hover:bg-[#13385e] disabled:opacity-60"
              >
                {isBusy ? "Salvando..." : "Avançar"}
              </button>
            </div>
          </form>
        )}

        {!isHydrating && step === "email" && (
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Qual é o seu melhor e-mail? Vamos enviar uma cópia do seu Raio-X
              ATS e um link permanente para você consultar o resultado sempre que
              quiser.
            </div>
            <input
              type="email"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="seuemail@exemplo.com"
              autoComplete="email"
              required
              className="min-h-[48px] w-full rounded-xl border border-slate-300 px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            />

            {/* Consentimentos LGPD separados */}
            <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={analysisConsent}
                  onChange={(e) => setAnalysisConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0A2540]"
                />
                <span>
                  <strong>Obrigatório:</strong> Autorizo o Applin a armazenar meu
                  currículo em servidor privado e processá-lo com IA (DeepSeek)
                  após o pagamento Pix para gerar meu diagnóstico, conforme a{" "}
                  <Link
                    href="/privacidade#analise-curriculo"
                    target="_blank"
                    className="font-semibold text-[#0A2540] underline"
                  >
                    Política de Privacidade
                  </Link>
                  .
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#0A2540]"
                />
                <span>
                  <strong>Opcional:</strong> Quero receber lembretes do meu
                  diagnóstico e dicas práticas de carreira do Applin (descadastro
                  em 1 clique).
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#0A2540] px-5 text-base font-bold text-white hover:bg-[#13385e] disabled:opacity-60"
            >
              {isBusy ? "Salvando..." : "Continuar para envio do currículo"}
            </button>
          </form>
        )}

        {!isHydrating && step === "upload" && (
          <div className="space-y-4">
            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Perfeito! Agora envie o seu currículo em <strong>PDF</strong> ou{" "}
              <strong>Word (.docx)</strong> de até 5 MB.
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileSelected}
              className="sr-only"
              aria-label="Selecionar arquivo de currículo em PDF ou DOCX"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-[#0A2540]/30 bg-slate-50 p-6 text-center transition-colors hover:border-[#0A2540] hover:bg-slate-100 disabled:opacity-60"
            >
              <Upload className="h-7 w-7 text-[#0A2540]" aria-hidden="true" />
              <span className="text-base font-bold text-[#0A2540]">
                {isBusy ? "Lendo arquivo..." : "Toque para anexar seu currículo"}
              </span>
              <span className="text-xs text-slate-600">
                PDF com texto selecionável ou Word (.docx) · Máximo 5 MB
              </span>
            </button>
            <p className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
              Seu arquivo vai para armazenamento privado criptografado e expira
              automaticamente em 30 dias.
            </p>
          </div>
        )}

        {!isHydrating && step === "vaga" && stagedFile && (
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
              <span className="flex items-center gap-2 font-semibold">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                {stagedFile.file.name}
              </span>
              <button
                type="button"
                onClick={() => setStep("upload")}
                className="text-xs font-bold underline"
              >
                Trocar arquivo
              </button>
            </div>

            <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-base text-[#0A2540]">
              Você está mirando em alguma vaga específica agora? Se sim, o
              Raio-X compara seu currículo direto com os requisitos dela.
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setJobMode("description");
                  setJobInput("");
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors ${
                  jobMode === "description"
                    ? "border-[#0A2540] bg-[#0A2540] text-white"
                    : "border-slate-300 bg-white text-[#0A2540] hover:bg-slate-50"
                }`}
              >
                Colar descrição da vaga
              </button>
              <button
                type="button"
                onClick={() => {
                  setJobMode("role");
                  setJobInput("");
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-full border px-4 text-sm font-semibold transition-colors ${
                  jobMode === "role"
                    ? "border-[#0A2540] bg-[#0A2540] text-white"
                    : "border-slate-300 bg-white text-[#0A2540] hover:bg-slate-50"
                }`}
              >
                Informar só o cargo
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void handleDispatchCv({ mode: "skip" })}
                className="min-h-[44px] rounded-full border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Pular (diagnóstico geral)
              </button>
            </div>

            {jobMode === "role" && (
              <form onSubmit={handleTargetJobSubmit} className="space-y-3">
                <input
                  type="text"
                  value={jobInput}
                  onChange={(e) => setJobInput(e.target.value)}
                  placeholder="Ex.: Assistente Administrativo, Conferente..."
                  className="min-h-[48px] w-full rounded-xl border border-slate-300 px-4 text-base text-[#0A2540]"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#BA2221] px-5 text-base font-bold text-white hover:bg-[#9d1a19] disabled:opacity-60"
                >
                  {isBusy ? "Salvando currículo..." : "Avançar para o Pix (R$ 9,90)"}
                </button>
              </form>
            )}

            {jobMode === "description" && (
              <form onSubmit={handleTargetJobSubmit} className="space-y-3">
                <textarea
                  rows={5}
                  value={jobInput}
                  onChange={(e) => setJobInput(e.target.value)}
                  placeholder="Cole aqui o texto ou requisitos da vaga..."
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm text-[#0A2540]"
                />
                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#BA2221] px-5 text-base font-bold text-white hover:bg-[#9d1a19] disabled:opacity-60"
                >
                  {isBusy ? "Salvando currículo..." : "Avançar para o Pix (R$ 9,90)"}
                </button>
              </form>
            )}
          </div>
        )}

        {!isHydrating && step === "checkout" && (
          <FunnelPixCheckoutCard
            session={session}
            fallbackEmail={draft.email}
            pixExpired={pixExpired}
            isGeneratingPix={isGeneratingPix}
            copiedPix={copiedPix}
            onGeneratePix={() => void handleGeneratePix()}
            onCopyPixCode={() => void handleCopyPixCode()}
          />
        )}

        {!isHydrating && step === "processing" && (
          <div className="space-y-4">
            <div
              role="status"
              aria-live="polite"
              className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-4 text-base text-[#0A2540]"
            >
              {session?.analysisStage === "failed" ? (
                <div className="space-y-3">
                  <p className="font-semibold text-[#BA2221]">
                    {session.analysisError ||
                      "Não conseguimos concluir seu diagnóstico agora."}
                  </p>
                  <p className="text-sm text-slate-700">
                    Seu pagamento já foi confirmado. Escreva para{" "}
                    <a
                      href="mailto:contato@applin.com.br"
                      className="font-semibold underline"
                    >
                      contato@applin.com.br
                    </a>{" "}
                    informando seu e-mail para reprocessamento imediato.
                  </p>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0A2540] motion-reduce:animate-none" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0A2540] [animation-delay:150ms] motion-reduce:animate-none" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#0A2540] [animation-delay:300ms] motion-reduce:animate-none" />
                  </span>
                  <span className="font-medium">{stageLabel}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {!isHydrating && step === "result" && session?.analysisPreview && (
          <FunnelDiagnosticResultCard
            session={session}
            fallbackEmail={draft.email}
          />
        )}

        {errorMsg && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900"
          >
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
