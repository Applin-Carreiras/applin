"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import {
  submitLead,
  enrichLead,
  type CaptureVariant,
  type CareerMoment,
  type LeadIntent,
  type LeadSubmissionResult,
  type SourcePageType,
} from "@/lib/funnel/leadService";

export interface LeadCaptureCardProps {
  variant?: "resume_kit" | "quick_alert";
  mode?: CaptureVariant;
  leadIntent?: LeadIntent;
  layout?: "card" | "inline" | "compact";
  sourceSlug?: string;
  sourceCategory?: string;
  sourcePageType?: SourcePageType;
  title?: string;
  description?: string;
  className?: string;
}

const CAREER_MOMENT_OPTIONS: Array<{
  value: CareerMoment;
  label: string;
}> = [
  {
    value: "unemployed_seeking",
    label: "Buscando recolocação rápida no mercado",
  },
  {
    value: "employed_seeking_better",
    label: "Empregado(a), mas avaliando oportunidades melhores",
  },
  {
    value: "first_job",
    label: "Em busca do primeiro emprego ou estágio",
  },
  {
    value: "autonomous_to_clt",
    label: "Trabalho autônomo e busco vaga com carteira (CLT)",
  },
  {
    value: "experienced_50_plus",
    label: "Profissional experiente (50+) valorizando trajetória",
  },
  {
    value: "other",
    label: "Outro momento profissional",
  },
];

const LEADING_ROLES = [
  "Administrativo e Recepção",
  "Atendimento e Vendas",
  "Logística e Estoque",
  "Portaria e Controle de Acesso",
  "Serviços Gerais e Limpeza",
  "Motorista e Entregas",
  "Tecnologia e Operações",
  "Outro cargo",
] as const;

const TOPIC_OPTIONS = [
  { id: "ats", label: "Currículo Formatado para ATS" },
  { id: "gupy", label: "Dicas para Gupy e Entrevistas" },
  { id: "transicao", label: "Transição de Carreira" },
  { id: "primeiro_emprego", label: "Primeiro Emprego e Estágio" },
] as const;

function getSuggestedRole(sourceCategory?: string, sourceSlug?: string): string {
  const combined = `${sourceCategory ?? ""} ${sourceSlug ?? ""}`.toLowerCase();
  if (
    combined.includes("porteir") ||
    combined.includes("portaria") ||
    combined.includes("vigia") ||
    combined.includes("controlador")
  ) {
    return "Portaria e Controle de Acesso";
  }
  if (
    combined.includes("servicos-gerais") ||
    combined.includes("serviços gerais") ||
    combined.includes("limpeza") ||
    combined.includes("zelador") ||
    combined.includes("faxin")
  ) {
    return "Serviços Gerais e Limpeza";
  }
  if (
    combined.includes("motorista") ||
    combined.includes("entreg") ||
    combined.includes("transporte") ||
    combined.includes("motoboy")
  ) {
    return "Motorista e Entregas";
  }
  if (
    combined.includes("logistica") ||
    combined.includes("estoqu") ||
    combined.includes("almoxarif")
  ) {
    return "Logística e Estoque";
  }
  if (
    combined.includes("atend") ||
    combined.includes("venda") ||
    combined.includes("balcao") ||
    combined.includes("caixa")
  ) {
    return "Atendimento e Vendas";
  }
  if (
    combined.includes("admin") ||
    combined.includes("recepc") ||
    combined.includes("escritor") ||
    combined.includes("auxiliar")
  ) {
    return "Administrativo e Recepção";
  }
  return "";
}

function getEmailProviderUrl(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return "https://mail.google.com/mail/u/0/#search/applin";
  }
  if (
    domain === "outlook.com" ||
    domain === "hotmail.com" ||
    domain === "live.com" ||
    domain === "msn.com"
  ) {
    return "https://outlook.live.com/mail/0/";
  }
  if (domain === "yahoo.com" || domain === "yahoo.com.br") {
    return "https://mail.yahoo.com/";
  }
  return "mailto:";
}

function getEmailProviderLabel(email: string): string {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  if (domain === "gmail.com" || domain === "googlemail.com") {
    return "Abrir Gmail →";
  }
  if (
    domain === "outlook.com" ||
    domain === "hotmail.com" ||
    domain === "live.com" ||
    domain === "msn.com"
  ) {
    return "Abrir Outlook →";
  }
  if (domain === "yahoo.com" || domain === "yahoo.com.br") {
    return "Abrir Yahoo Mail →";
  }
  return "Abrir Caixa de Entrada →";
}

export default function LeadCaptureCard({
  variant = "resume_kit",
  mode,
  leadIntent,
  layout = "card",
  sourceSlug,
  sourceCategory,
  sourcePageType = "blog_article",
  title,
  description,
  className = "",
}: LeadCaptureCardProps) {
  const componentId = useId();
  const effectiveMode: CaptureVariant =
    mode ?? (variant === "quick_alert" ? "updates" : "progressive");

  // Máquina de estados: 1 = Formulário progressivo, 2 = Perfilamento, 3 = Sucesso orientado a e-mail
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dados Step 1
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [newsletterOptIn, setNewsletterOptIn] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([
    "ats",
    "gupy",
  ]);

  // Dados Step 2 (Perfilamento)
  const suggestedRole = getSuggestedRole(sourceCategory, sourceSlug);
  const [selectedRole, setSelectedRole] = useState<string>(
    suggestedRole || LEADING_ROLES[0]
  );
  const [customRole, setCustomRole] = useState("");
  const [careerMoment, setCareerMoment] = useState<CareerMoment>(
    "unemployed_seeking"
  );

  // Dados do lead gravado
  const [submissionResult, setSubmissionResult] =
    useState<LeadSubmissionResult | null>(null);

  const toggleTopic = (id: string) => {
    setSelectedTopics((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Submissão do Step 1 (Entrada de baixo atrito)
  const handleStep1Submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMessage("Por favor, informe um endereço de e-mail válido.");
      return;
    }
    if (!consentAccepted) {
      setErrorMessage(
        "Marque a caixa de autorização para receber os envios no seu e-mail."
      );
      return;
    }

    setIsLoading(true);
    try {
      const resolvedIntent: LeadIntent =
        leadIntent ??
        (variant === "quick_alert" ? "newsletter_alerts" : "resume_kit");
      const result = await submitLead({
        email: cleanEmail,
        name: name.trim() || undefined,
        leadIntent: resolvedIntent,
        captureVariant: effectiveMode,
        consentAccepted: true,
        consentTextVersion: "2026-12-23",
        newsletterOptIn:
          effectiveMode === "updates" ? true : newsletterOptIn,
        careerMoment,
        sourceSlug,
        sourcePageType,
        metadata:
          effectiveMode === "progressive"
            ? { topics: selectedTopics }
            : undefined,
      });

      setSubmissionResult(result);
      // Avança para o Step 2 (perfilamento progressivo)
      setStep(2);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar seus dados. Tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Submissão do Step 2 (Perfilamento progressivo)
  const handleStep2Submit = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);

    const targetRole =
      selectedRole === "Outro cargo" && customRole.trim()
        ? customRole.trim()
        : selectedRole;

    setIsLoading(true);
    try {
      if (submissionResult?.leadId) {
        await enrichLead(submissionResult.leadId, {
          targetRole: targetRole || undefined,
          careerMoment,
        });
      }
      setStep(3);
    } catch {
      // Avança para o Step 3 para nunca travar a experiência do usuário
      setStep(3);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipStep2 = () => {
    setStep(3);
  };

  const isCompact = layout === "compact";

  const containerBaseClasses =
    layout === "inline"
      ? "w-full my-8 border-y border-emerald-900/10 dark:border-emerald-500/20 bg-emerald-50/50 dark:bg-emerald-950/20 py-8 px-4 sm:px-8"
      : isCompact
      ? "w-full my-4 rounded-2xl border border-emerald-900/10 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-950/25 p-4 sm:p-5 shadow-xs"
      : "w-full my-10 rounded-2xl border border-emerald-900/10 dark:border-emerald-500/20 bg-emerald-50/60 dark:bg-emerald-950/25 p-6 sm:p-8 md:p-10 shadow-xs";

  const inputClasses = isCompact
    ? "w-full rounded-md border border-border/80 bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-foreground focus:outline-none focus:ring-1 focus:ring-foreground transition"
    : "w-full rounded-md border border-border/80 bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground focus:outline-none focus:ring-1 focus:ring-foreground transition";

  const defaultTitle =
    variant === "quick_alert"
      ? "Receba novas notícias e guias práticos no seu E-mail"
      : "Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)";

  const defaultDescription =
    variant === "quick_alert"
      ? "Resumos diretos sobre direitos trabalhistas, salários, INSS e carreira direto na sua caixa de entrada. Sem propagandas."
      : "Modelo simples e direto, pronto para preencher no celular e aprovado para vagas operacionais e sistemas ATS no Brasil. Enviamos para seu e-mail.";

  return (
    <section
      aria-label={
        variant === "quick_alert"
          ? "Acompanhe notícias e guias do Applin"
          : "Modelo de Currículo de 1 Página para Celular"
      }
      className={`${containerBaseClasses} ${className}`}
    >
      {/* ─────────────────────────────────────────────────────────────
          ETAPA 1: ENTRADA DE BAIXO ATRITO (ESTILO SEJ)
          ───────────────────────────────────────────────────────────── */}
      {step === 1 && (
        <div className="max-w-xl">
          {/* Ícone de Envelope com linhas de velocidade estilo SEJ */}
          <div
            className={`${isCompact ? "mb-2.5" : "mb-4"} inline-flex items-center text-foreground`}
            aria-hidden="true"
          >
            <svg
              className={isCompact ? "size-6" : "size-8"}
              viewBox="0 0 38 28"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M2 7H7M4 14H8M2 21H7"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <rect
                x="10"
                y="3"
                width="26"
                height="22"
                rx="2.5"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M11 4.5L23 15L35 4.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon
                points="12,5 23,14 34,5"
                className="fill-emerald-500/30 dark:fill-emerald-400/40"
              />
            </svg>
          </div>

          <div className={isCompact ? "mb-4 space-y-1.5" : "mb-6 space-y-2"}>
            <h2
              className={
                isCompact
                  ? "text-xl font-serif font-bold tracking-tight text-foreground leading-snug"
                  : "text-2xl font-serif font-bold tracking-tight text-foreground sm:text-3xl leading-snug"
              }
            >
              {title ?? defaultTitle}
            </h2>
            <p
              className={
                isCompact
                  ? "text-xs sm:text-sm text-muted-foreground leading-relaxed"
                  : "text-sm sm:text-base text-muted-foreground leading-relaxed"
              }
            >
              {description ?? defaultDescription}
            </p>
          </div>

          <form
            onSubmit={handleStep1Submit}
            className={isCompact ? "space-y-3" : "space-y-4"}
          >
            {/* Campo Único Inicial: E-mail */}
            <div>
              <label htmlFor={`${componentId}-email`} className="sr-only">
                Seu melhor e-mail
              </label>
              <input
                id={`${componentId}-email`}
                type="email"
                required
                autoComplete="email"
                value={email}
                onFocus={() => {
                  if (effectiveMode === "progressive") setIsExpanded(true);
                }}
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  setEmail(e.target.value);
                  if (effectiveMode === "progressive" && !isExpanded) {
                    setIsExpanded(true);
                  }
                }}
                placeholder="Seu melhor e-mail*"
                className={inputClasses}
              />
            </div>

            {/* Micro-expansão fluida de dados complementares (Modo A progressive) */}
            {effectiveMode === "progressive" && isExpanded && (
              <div className={isCompact ? "space-y-3 pt-0.5 transition-all" : "space-y-4 pt-1 transition-all"}>
                <div>
                  <label htmlFor={`${componentId}-name`} className="sr-only">
                    Seu nome completo (opcional)
                  </label>
                  <input
                    id={`${componentId}-name`}
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setName(e.target.value)
                    }
                    placeholder="Seu nome completo (opcional)"
                    className={inputClasses}
                  />
                </div>

                {/* Tópicos de Interesse como pílulas selecionáveis (sem conflitar com checkboxes legais) */}
                <div className="space-y-1.5 pt-0.5">
                  <span className="block text-[11px] font-semibold text-foreground uppercase tracking-wider">
                    Tópicos de Interesse (opcional)
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {TOPIC_OPTIONS.map((topic) => {
                      const isChecked = selectedTopics.includes(topic.id);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          aria-pressed={isChecked}
                          onClick={() => toggleTopic(topic.id)}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition select-none ${
                            isChecked
                              ? "border-[#0A2540] bg-[#0A2540] text-white dark:border-emerald-400 dark:bg-emerald-500 dark:text-[#071A2F]"
                              : "border-border/80 bg-background text-foreground hover:border-foreground/50"
                          }`}
                        >
                          <span aria-hidden="true">{isChecked ? "✓" : "+"}</span>
                          <span>{topic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {errorMessage && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {errorMessage}
              </p>
            )}

            <div className={isCompact ? "pt-1" : "pt-2"}>
              <button
                type="submit"
                disabled={isLoading}
                className={
                  isCompact
                    ? "w-full inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] text-white px-4 py-2.5 text-[13px] font-bold leading-tight whitespace-nowrap shadow-xs transition hover:bg-[#0f3459] dark:bg-white dark:text-[#0A2540] dark:hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                    : "w-full sm:w-auto inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] text-white px-8 py-3.5 text-base font-bold whitespace-nowrap shadow-xs transition hover:bg-[#0f3459] dark:bg-white dark:text-[#0A2540] dark:hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                }
              >
                {isLoading
                  ? "Enviando..."
                  : variant === "quick_alert"
                  ? "Quero Acompanhar →"
                  : "Receber Modelo no meu E-mail →"}
              </button>
            </div>

            {/* Bloco dedicado de autorização e boletim semanal abaixo do botão */}
            <div className="space-y-2.5 border-t border-emerald-900/10 dark:border-emerald-500/20 pt-3">
              {effectiveMode === "progressive" && isExpanded && (
                <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer select-none leading-relaxed">
                  <input
                    type="checkbox"
                    checked={newsletterOptIn}
                    onChange={(e) => setNewsletterOptIn(e.target.checked)}
                    className="mt-0.5 size-4 shrink-0 rounded border-border accent-[#0A2540] cursor-pointer"
                  />
                  <span>
                    Quero receber também o Boletim Semanal do Applin (opcional).
                  </span>
                </label>
              )}

              <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer select-none leading-relaxed">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => {
                    setConsentAccepted(e.target.checked);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="mt-0.5 size-4 shrink-0 rounded border-border accent-[#0A2540] cursor-pointer"
                />
                <span>
                  {effectiveMode === "updates"
                    ? "Concordo em receber novidades do Applin (no máximo 1 por semana, saída em 1 clique)."
                    : "Concordo em receber este material e dicas de emprego do Applin (saída em 1 clique)."}{" "}
                  <Link
                    href="/privacidade"
                    className="underline underline-offset-2 hover:text-foreground"
                  >
                    Política de Privacidade
                  </Link>
                  .
                </span>
              </label>

              <p className="text-[11px] text-muted-foreground leading-relaxed">
                Ao se cadastrar, você concorda com nossos{" "}
                <Link
                  href="/termos"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Termos de Uso
                </Link>{" "}
                e{" "}
                <Link
                  href="/privacidade"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Política de Privacidade
                </Link>
                . Zero spam: cancele quando quiser com um clique.
              </p>
            </div>
          </form>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ETAPA 2: PERFILAMENTO PROGRESSIVO (ESTILO SEJ)
          ───────────────────────────────────────────────────────────── */}
      {step === 2 && (
        <div className={isCompact ? "max-w-xl space-y-4" : "max-w-xl space-y-6"}>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
              Inscrição confirmada
            </span>
            <h2
              className={
                isCompact
                  ? "mt-1 text-xl font-serif font-bold tracking-tight text-foreground leading-snug"
                  : "mt-1 text-2xl font-serif font-bold tracking-tight text-foreground sm:text-3xl"
              }
            >
              Você já está cadastrado e seja bem-vindo!
            </h2>
            <p
              className={
                isCompact
                  ? "mt-1.5 text-xs sm:text-sm text-muted-foreground leading-relaxed"
                  : "mt-2 text-sm sm:text-base text-muted-foreground leading-relaxed"
              }
            >
              {variant === "quick_alert"
                ? "Para enviarmos os resumos e guias mais úteis para o seu momento, responda rapidinho em 10 segundos:"
                : "Para enviarmos os modelos e dicas mais adequados ao seu objetivo, responda rapidinho em 10 segundos:"}
            </p>
          </div>

          <form onSubmit={handleStep2Submit} className={isCompact ? "space-y-3.5" : "space-y-5"}>
            {/* 1. Cargo ou Área pretendida (Select único) */}
            <div>
              <label
                htmlFor={`${componentId}-target-role`}
                className="mb-1.5 block text-xs sm:text-sm font-semibold text-foreground"
              >
                1. Qual é a sua área ou cargo pretendido?
              </label>
              <select
                id={`${componentId}-target-role`}
                value={selectedRole}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setSelectedRole(e.target.value)
                }
                className={inputClasses}
              >
                {LEADING_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>

              {selectedRole === "Outro cargo" && (
                <div className="mt-2.5">
                  <label
                    htmlFor={`${componentId}-custom-role`}
                    className="sr-only"
                  >
                    Digite o nome do seu cargo pretendido
                  </label>
                  <input
                    id={`${componentId}-custom-role`}
                    type="text"
                    value={customRole}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setCustomRole(e.target.value)
                    }
                    placeholder="Ex: Eletricista, Garçom, Vendedora..."
                    className={inputClasses}
                  />
                </div>
              )}
            </div>

            {/* 2. Momento profissional (Botões de seleção direta — sem segundo dropdown colado) */}
            <div className="border-t border-emerald-900/10 dark:border-emerald-500/20 pt-3">
              <span
                id={`${componentId}-step2-career-moment-label`}
                className="mb-2 block text-xs sm:text-sm font-semibold text-foreground"
              >
                2. Qual é o seu momento profissional atual?
              </span>
              <div
                role="radiogroup"
                aria-labelledby={`${componentId}-step2-career-moment-label`}
                className="grid grid-cols-1 gap-1.5"
              >
                {CAREER_MOMENT_OPTIONS.map((opt) => {
                  const isSelected = careerMoment === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setCareerMoment(opt.value)}
                      className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-left text-xs leading-snug transition ${
                        isSelected
                          ? "border-[#0A2540] bg-[#0A2540]/5 font-semibold text-[#0A2540] dark:border-emerald-400 dark:bg-emerald-950/50 dark:text-emerald-200"
                          : "border-border/70 bg-background/80 text-foreground hover:border-foreground/40"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-[#0A2540] bg-[#0A2540] dark:border-emerald-400 dark:bg-emerald-400"
                            : "border-muted-foreground/50 bg-background"
                        }`}
                      >
                        {isSelected && (
                          <span className="size-1.5 rounded-full bg-white dark:bg-[#0A2540]" />
                        )}
                      </span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={
                isCompact
                  ? "pt-1 flex flex-col items-stretch gap-2.5 text-center"
                  : "pt-2 flex flex-col sm:flex-row sm:items-center gap-3"
              }
            >
              <button
                type="submit"
                disabled={isLoading}
                className={
                  isCompact
                    ? "w-full inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] text-white px-5 py-2.5 text-sm font-bold whitespace-nowrap shadow-xs transition hover:bg-[#0f3459] dark:bg-white dark:text-[#0A2540] dark:hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                    : "w-full sm:w-auto inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] text-white px-8 py-3.5 text-base font-bold whitespace-nowrap shadow-xs transition hover:bg-[#0f3459] dark:bg-white dark:text-[#0A2540] dark:hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                }
              >
                {isLoading ? "Salvando..." : "Salvar Preferências"}
              </button>

              <button
                type="button"
                onClick={handleSkipStep2}
                className="cursor-pointer text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 whitespace-nowrap"
              >
                Pular e conferir meu e-mail →
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ETAPA 3: CONFIRMAÇÃO ORIENTADA A E-MAIL (ZERO DOWNLOADS NA TELA)
          ───────────────────────────────────────────────────────────── */}
      {step === 3 && (
        <div
          className={isCompact ? "max-w-xl space-y-3.5" : "max-w-xl space-y-5"}
          role="status"
          aria-live="polite"
        >
          <div className="inline-flex size-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <svg
              className="size-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div className="space-y-1.5">
            <h2
              className={
                isCompact
                  ? "text-xl font-serif font-bold tracking-tight text-foreground leading-snug"
                  : "text-2xl font-serif font-bold tracking-tight text-foreground sm:text-3xl leading-snug"
              }
            >
              Tudo pronto! Verifique seu e-mail
            </h2>
            <p className={isCompact ? "text-sm text-muted-foreground leading-relaxed" : "text-base text-muted-foreground leading-relaxed"}>
              Enviamos os materiais e instruções diretamente para:
            </p>
            <p className={isCompact ? "text-base font-semibold text-foreground break-all" : "text-lg font-semibold text-foreground break-all"}>
              {email || "seu endereço de e-mail"}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-900/10 dark:border-emerald-500/20 bg-background/80 p-3.5 text-xs sm:text-sm text-muted-foreground leading-relaxed space-y-2">
            <p>
              <strong>Dica prática:</strong> caso não encontre nossa mensagem na
              caixa de entrada em até 2 minutos, dê uma olhada na pasta de{" "}
              <strong>Spam</strong> ou <strong>Promoções</strong>.
            </p>
            <p>
              Adicione nosso e-mail aos seus contatos confiáveis para receber os
              próximos alertas e guias sem bloqueios.
            </p>
          </div>

          <div
            className={
              isCompact
                ? "pt-1 flex flex-col items-stretch gap-2.5 text-center"
                : "pt-2 flex flex-col sm:flex-row sm:items-center gap-3"
            }
          >
            <a
              href={getEmailProviderUrl(email)}
              target="_blank"
              rel="noopener noreferrer"
              className={
                isCompact
                  ? "w-full inline-flex min-h-[44px] items-center justify-center rounded-full bg-foreground text-background px-5 py-2.5 text-sm font-bold whitespace-nowrap shadow-xs transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  : "w-full sm:w-auto inline-flex min-h-[48px] items-center justify-center rounded-full bg-foreground text-background px-8 py-3.5 text-base font-bold whitespace-nowrap shadow-xs transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              }
            >
              {getEmailProviderLabel(email)}
            </a>

            <button
              type="button"
              onClick={() => {
                setStep(1);
                setIsExpanded(false);
              }}
              className="cursor-pointer text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground underline underline-offset-4 whitespace-nowrap"
            >
              Cadastrar outro e-mail
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
