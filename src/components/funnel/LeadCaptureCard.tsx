"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import {
  submitLead,
  enrichLead,
  trackWhatsAppClick,
  APPLIN_LEAD_ASSETS,
  type CareerMoment,
  type HasCurrentResume,
  type LeadIntent,
  type LeadSubmissionResult,
  type SourcePageType,
} from "@/lib/funnel/leadService";

export interface LeadCaptureCardProps {
  variant?: "resume_kit" | "quick_alert";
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
    label: "Estou desempregado(a) e buscando recolocação rápida",
  },
  {
    value: "employed_seeking_better",
    label: "Estou trabalhando, mas buscando uma vaga melhor",
  },
  {
    value: "first_job",
    label: "Buscando meu primeiro emprego ou estágio",
  },
  {
    value: "autonomous_to_clt",
    label: "Faço bicos/trabalho autônomo e quero vaga com carteira assinada (CLT)",
  },
  {
    value: "experienced_50_plus",
    label: "Profissional com mais de 50 anos valorizando experiência",
  },
  {
    value: "other",
    label: "Outro momento profissional",
  },
];

const LEADING_ROLES = [
  "Portaria e Controle de Acesso",
  "Serviços Gerais e Limpeza",
  "Administrativo e Recepção",
  "Atendimento e Vendas",
  "Logística e Estoque",
  "Motorista e Entregas",
  "Outro cargo",
] as const;

const RESUME_STATUS_OPTIONS: Array<{
  value: HasCurrentResume;
  label: string;
}> = [
  {
    value: "no_resume",
    label: "Ainda não tenho currículo pronto",
  },
  {
    value: "has_resume_not_called",
    label: "Tenho currículo, mas não sou chamado para entrevistas",
  },
  {
    value: "needs_update",
    label: "Já tenho currículo, só preciso atualizar",
  },
];

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (!digits) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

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

export default function LeadCaptureCard({
  variant = "resume_kit",
  layout = "card",
  sourceSlug,
  sourceCategory,
  sourcePageType = "blog_article",
  title,
  description,
  className = "",
}: LeadCaptureCardProps) {
  const componentId = useId();

  // Estado do fluxo: 1 = formulário principal, 2 = qualificação progressiva, 3 = sucesso
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Dados Step 1
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [careerMoment, setCareerMoment] = useState<CareerMoment>("unemployed_seeking");

  // Dados Quick Alert
  const [quickContact, setQuickContact] = useState("");
  const [quickAlertSuccess, setQuickAlertSuccess] = useState(false);
  const [wantsHarvardFromAlert, setWantsHarvardFromAlert] = useState(false);

  // Dados Step 2
  const suggestedRole = getSuggestedRole(sourceCategory, sourceSlug);
  const [selectedRole, setSelectedRole] = useState<string>(suggestedRole);
  const [customRole, setCustomRole] = useState("");
  const [hasCurrentResume, setHasCurrentResume] = useState<HasCurrentResume>("no_resume");

  // Dados do lead gerado
  const [submissionResult, setSubmissionResult] = useState<LeadSubmissionResult | null>(null);

  // Submissão do Modo Quick Alert
  const handleQuickAlertSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const contact = quickContact.trim();
    if (!contact) {
      setErrorMessage("Por favor, informe seu e-mail ou número de WhatsApp.");
      return;
    }

    const isEmail = contact.includes("@");
    const digitsOnly = contact.replace(/\D/g, "");

    if (!isEmail && digitsOnly.length < 10) {
      setErrorMessage("Informe um número de WhatsApp válido com DDD ou um e-mail.");
      return;
    }

    setIsLoading(true);
    try {
      const payloadEmail = isEmail
        ? contact
        : `wa_${digitsOnly}@applin.com.br`;
      const payloadPhone = isEmail ? undefined : contact;

      const result = await submitLead({
        email: payloadEmail,
        phone: payloadPhone,
        leadIntent: "newsletter_alerts",
        sourceSlug,
        sourcePageType,
      });

      setSubmissionResult(result);
      setQuickAlertSuccess(true);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Não foi possível concluir seu cadastro. Tente novamente."
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Submissão da Etapa 1 do Modo resume_kit
  const handleStep1Submit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = whatsapp.trim();
    const cleanName = name.trim();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      setErrorMessage("Por favor, informe um endereço de e-mail válido.");
      return;
    }

    const digitsOnly = cleanPhone.replace(/\D/g, "");
    if (!cleanPhone || digitsOnly.length < 10) {
      setErrorMessage("Informe seu número de WhatsApp com DDD para envio do modelo.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await submitLead({
        name: cleanName || undefined,
        email: cleanEmail,
        phone: cleanPhone,
        leadIntent: "resume_kit" as LeadIntent,
        careerMoment,
        sourceSlug,
        sourcePageType,
        whatsappOptIn: true,
      });

      setSubmissionResult(result);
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

  // Submissão da Etapa 2 (Enriquecimento progressivo)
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
          hasCurrentResume,
          careerMoment,
        });
      }
      setStep(3);
    } catch {
      // Avança mesmo se enriquecimento falhar para não bloquear o leitor
      setStep(3);
    } finally {
      setIsLoading(false);
    }
  };

  // Pular Etapa 2
  const handleSkipStep2 = () => {
    setStep(3);
  };

  // Telemetria do botão WhatsApp na Etapa 3
  const handleWhatsAppButtonClick = () => {
    if (submissionResult?.leadId) {
      trackWhatsAppClick(submissionResult.leadId).catch(() => {});
    }
  };

  const containerBaseClasses =
    layout === "inline"
      ? "w-full my-8 border-y border-border/80 bg-surface/50 py-6 px-4 sm:px-6"
      : layout === "compact"
      ? "w-full my-6 rounded-xl border border-border/90 bg-card p-5 shadow-xs"
      : "w-full my-10 rounded-2xl border-2 border-border/90 bg-card p-6 sm:p-8 shadow-sm";

  // ─────────────────────────────────────────────────────────────
  // RENDERIZAÇÃO: MODO QUICK ALERT
  // ─────────────────────────────────────────────────────────────
  if (variant === "quick_alert") {
    return (
      <section
        aria-label="Acompanhe novidades e vagas"
        className={`${containerBaseClasses} ${className}`}
      >
        {!quickAlertSuccess ? (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {title ?? "Receba os novos artigos e avisos de vagas no seu WhatsApp ou E-mail"}
              </h2>
              <p className="mt-1.5 text-sm sm:text-base text-muted-foreground leading-relaxed">
                {description ?? "Resumos práticos direto no seu celular. Sem propagandas chatas."}
              </p>
            </div>

            <form onSubmit={handleQuickAlertSubmit} className="space-y-3">
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <label htmlFor={`${componentId}-quick-contact`} className="sr-only">
                    Seu e-mail ou WhatsApp com DDD
                  </label>
                  <input
                    id={`${componentId}-quick-contact`}
                    type="text"
                    required
                    value={quickContact}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setQuickContact(e.target.value)
                    }
                    placeholder="Seu e-mail ou WhatsApp com DDD"
                    className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-bold text-primary-foreground transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                >
                  {isLoading ? "Enviando..." : "Quero Acompanhar →"}
                </button>
              </div>

              {errorMessage && (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {errorMessage}
                </p>
              )}

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <svg
                  className="size-3.5 shrink-0 text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                Não compartilhamos seus dados nem enviamos mensagens em excesso.
              </p>
            </form>
          </div>
        ) : !wantsHarvardFromAlert ? (
          <div className="space-y-4" role="status" aria-live="polite">
            <div className="flex items-start gap-3">
              <div className="rounded-full bg-emerald-100 p-2 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                <svg
                  className="size-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  Inscrição confirmada com sucesso!
                </h3>
                <p className="mt-1 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  Você já está cadastrado para receber nossos avisos. Quer também receber o{" "}
                  <strong>Modelo de Currículo Profissional Padrão Harvard</strong> gratuito?
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setWantsHarvardFromAlert(true)}
                    className="rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
                  >
                    Sim, quero receber o Modelo Harvard →
                  </button>
                  <span className="text-xs text-muted-foreground">ou continue sua leitura</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-semibold text-primary uppercase tracking-wider">
              Acesso Liberado ao Modelo Harvard
            </p>
            <h3 className="text-xl font-bold text-foreground">
              Baixe seu modelo gratuito agora mesmo
            </h3>
            <p className="text-sm text-muted-foreground">
              Selecione o formato de sua preferência para preencher no celular ou computador:
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={APPLIN_LEAD_ASSETS.harvardModelDocx}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary/90"
              >
                Baixar Modelo Word (.docx)
              </a>
              <a
                href={APPLIN_LEAD_ASSETS.harvardModelPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                Visualizar Modelo em PDF (.pdf)
              </a>
            </div>
          </div>
        )}
      </section>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // RENDERIZAÇÃO: MODO RESUME_KIT (ETAPAS 1, 2 E 3)
  // ─────────────────────────────────────────────────────────────
  return (
    <section
      aria-label="Modelo de Currículo Profissional Padrão Harvard"
      className={`${containerBaseClasses} ${className}`}
    >
      {/* ─── ETAPA 1: CAPTURA PRINCIPAL ─── */}
      {step === 1 && (
        <div>
          <div className="mb-6 space-y-2">
            <span className="inline-block rounded-md bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              Material Gratuito para Trabalhadores
            </span>
            <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl leading-snug">
              {title ?? "Receba o Modelo de Currículo Profissional Padrão Harvard no seu WhatsApp"}
            </h2>
            <p className="text-base text-muted-foreground leading-relaxed sm:text-lg">
              {description ??
                "O formato mais aceito e elogiado por recrutadores no Brasil. Fácil de preencher no Word ou celular e 100% gratuito."}
            </p>
          </div>

          <form onSubmit={handleStep1Submit} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Nome */}
              <div>
                <label
                  htmlFor={`${componentId}-name`}
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Seu nome completo
                </label>
                <input
                  id={`${componentId}-name`}
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  placeholder="Ex: Carlos Alberto da Silva"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* WhatsApp */}
              <div>
                <label
                  htmlFor={`${componentId}-whatsapp`}
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  WhatsApp com DDD <span className="text-destructive">*</span>
                </label>
                <input
                  id={`${componentId}-whatsapp`}
                  type="tel"
                  required
                  autoComplete="tel"
                  value={whatsapp}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setWhatsapp(maskPhone(e.target.value))
                  }
                  placeholder="(11) 99999-9999"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* E-mail */}
              <div>
                <label
                  htmlFor={`${componentId}-email`}
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Seu melhor e-mail <span className="text-destructive">*</span>
                </label>
                <input
                  id={`${componentId}-email`}
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  placeholder="seu.email@exemplo.com"
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>

              {/* Momento Profissional */}
              <div>
                <label
                  htmlFor={`${componentId}-career-moment`}
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Seu momento profissional atual <span className="text-destructive">*</span>
                </label>
                <select
                  id={`${componentId}-career-moment`}
                  value={careerMoment}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setCareerMoment(e.target.value as CareerMoment)
                  }
                  className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
                >
                  {CAREER_MOMENT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMessage && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {errorMessage}
              </p>
            )}

            <div className="pt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-primary px-8 py-3.5 text-base font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {isLoading ? "Processando envio..." : "Quero Receber o Modelo Grátis →"}
              </button>

              <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <svg
                  className="size-4 shrink-0 text-emerald-800 dark:text-emerald-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                Seus dados estão protegidos. Não enviamos propagandas chatas.
              </p>
            </div>
          </form>
        </div>
      )}

      {/* ─── ETAPA 2: QUALIFICAÇÃO PROGRESSIVA DE OFÍCIO ─── */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              Etapa 2 de 2 · Personalização
            </span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Personalize seu modelo em poucos segundos
            </h2>
            <p className="mt-2 text-base text-muted-foreground leading-relaxed">
              Qual é a sua área ou função pretendida? Vamos te orientar com os termos ideais
              para o seu ofício.
            </p>
          </div>

          <form onSubmit={handleStep2Submit} className="space-y-6">
            {/* Chips de ofícios líderes */}
            <div>
              <label className="mb-2.5 block text-sm font-semibold text-foreground">
                Selecione sua profissão ou área de interesse:
              </label>
              <div className="flex flex-wrap gap-2.5">
                {LEADING_ROLES.map((role) => {
                  const isSelected = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setSelectedRole(role)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
                        isSelected
                          ? "bg-primary text-primary-foreground font-bold shadow-xs ring-2 ring-primary ring-offset-2"
                          : "border border-border bg-background text-foreground hover:bg-muted"
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>

              {selectedRole === "Outro cargo" && (
                <div className="mt-3">
                  <label
                    htmlFor={`${componentId}-custom-role`}
                    className="mb-1 block text-xs font-medium text-muted-foreground"
                  >
                    Digite o nome do seu cargo ou profissão:
                  </label>
                  <input
                    id={`${componentId}-custom-role`}
                    type="text"
                    value={customRole}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      setCustomRole(e.target.value)
                    }
                    placeholder="Ex: Eletricista, Garçom, Vendedora..."
                    className="w-full max-w-md rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
              )}
            </div>

            {/* Situação do currículo */}
            <div>
              <label className="mb-2.5 block text-sm font-semibold text-foreground">
                Como está seu currículo atualmente?
              </label>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {RESUME_STATUS_OPTIONS.map((opt) => {
                  const isSelected = hasCurrentResume === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setHasCurrentResume(opt.value)}
                      className={`flex flex-col text-left p-3.5 rounded-lg border transition-all ${
                        isSelected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border bg-background hover:bg-muted/50"
                      }`}
                    >
                      <span className="text-sm font-semibold text-foreground">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-primary px-8 py-3 text-base font-bold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {isLoading ? "Salvando..." : "Concluir e Enviar Meu Modelo →"}
              </button>

              <button
                type="button"
                onClick={handleSkipStep2}
                className="text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                Pular esta etapa e baixar agora
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ─── ETAPA 3: CONFIRMAÇÃO & ATIVAÇÃO WHATSAPP 24H ─── */}
      {step === 3 && (
        <div className="space-y-6" role="status" aria-live="polite">
          <div className="flex items-start gap-4">
            <div className="rounded-full bg-emerald-100 p-2.5 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
              <svg
                className="size-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2.5}
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Cadastro concluído com sucesso
              </span>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Tudo pronto! Seu Modelo Harvard está liberado
              </h2>
              <p className="mt-2 text-base text-muted-foreground leading-relaxed">
                Enviamos também uma confirmação para seu e-mail. Você pode iniciar a conversa
                no WhatsApp para receber o arquivo direto no celular e tirar dúvidas de preenchimento.
              </p>
            </div>
          </div>

          {/* Card WhatsApp Oficial */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-950/20 p-5 sm:p-6 space-y-4">
            <div>
              <h3 className="text-lg font-bold text-foreground">
                Receba o arquivo direto no seu WhatsApp
              </h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Clique abaixo para abrir a conversa no WhatsApp oficial do Applin. Nossa equipe
                te envia o modelo e orienta sobre o que colocar nas suas experiências.
              </p>
            </div>

            <div className="pt-1">
              <a
                href={submissionResult?.whatsappDirectLink ?? APPLIN_LEAD_ASSETS.harvardModelDocx}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleWhatsAppButtonClick}
                className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-lg bg-[#168c4a] px-6 py-3.5 text-base font-bold text-white shadow-sm transition hover:bg-[#11743d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <svg
                  className="size-5 shrink-0"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
                </svg>
                Conversar no WhatsApp e Receber Modelo
              </a>
            </div>
          </div>

          {/* Links para download imediato em disco */}
          <div className="border-t border-border pt-4">
            <p className="text-sm font-semibold text-foreground mb-3">
              Ou faça o download direto no seu dispositivo:
            </p>
            <div className="flex flex-wrap gap-3">
              <a
                href={submissionResult?.downloadUrlDocx ?? APPLIN_LEAD_ASSETS.harvardModelDocx}
                download
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <svg
                  className="size-4 text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                  />
                </svg>
                Baixar no Word (.docx)
              </a>

              <a
                href={submissionResult?.downloadUrlPdf ?? APPLIN_LEAD_ASSETS.harvardModelPdf}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
              >
                <svg
                  className="size-4 text-primary"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                Visualizar em PDF (.pdf)
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
