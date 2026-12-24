"use client";

import Link from "next/link";
import { Upload } from "lucide-react";
import type { FunnelSessionDto } from "@/lib/funnel/apiClient";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";

export interface AnaliseLandingHeroProps {
  pendingResumeSession: FunnelSessionDto | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onResumePendingSession: (session: FunnelSessionDto) => void;
  onReset: () => void;
  showPasteMode: boolean;
  onTogglePasteMode: () => void;
  pastedText: string;
  onPastedTextChange: (value: string) => void;
  onPasteSubmit: (e: React.FormEvent) => void;
  recoveryOpen: boolean;
  onToggleRecovery: () => void;
  recoveryEmail: string;
  onRecoveryEmailChange: (value: string) => void;
  onRecoverySubmit: (e: React.FormEvent) => void;
  isRecovering: boolean;
  recoveryStatus: string | null;
  errorMsg: string | null;
}

export default function AnaliseLandingHero({
  pendingResumeSession,
  fileInputRef,
  onFileInputChange,
  onResumePendingSession,
  onReset,
  showPasteMode,
  onTogglePasteMode,
  pastedText,
  onPastedTextChange,
  onPasteSubmit,
  recoveryOpen,
  onToggleRecovery,
  recoveryEmail,
  onRecoveryEmailChange,
  onRecoverySubmit,
  isRecovering,
  recoveryStatus,
  errorMsg,
}: AnaliseLandingHeroProps) {
  return (
    <section className="py-10 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <nav
            aria-label="Breadcrumb"
            className="mb-3 flex items-center gap-1.5 text-xs font-medium text-slate-300"
          >
            <Link
              href="/"
              className="underline-offset-2 hover:text-white hover:underline"
            >
              Início
            </Link>
            <span aria-hidden="true">›</span>
            <span className="text-slate-100">Análise de currículo</span>
          </nav>

          <p className="mb-3 flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.16em] text-slate-300">
            <span className="inline-block h-0.5 w-5 bg-[#BA2221]" />
            VERIFICAÇÃO GRATUITA DE CURRÍCULO
          </p>

          <h1
            id="heading-landing"
            tabIndex={-1}
            className="mb-4 font-serif text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl"
          >
            Seu currículo está fácil de ler para quem contrata?
          </h1>

          <p className="mb-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
            Descubra se seus dados de contato, experiências e formação estão
            sendo identificados corretamente. Comece grátis, sem criar uma
            conta.
          </p>

          {/* Micro-orientação de 3 passos + checklist */}
          <div className="mb-6 max-w-xl rounded-xl border border-white/15 bg-[#16385C] p-4 sm:p-5">
            <div className="mb-3 grid grid-cols-1 gap-3 border-b border-white/15 pb-3.5 text-xs text-slate-100 sm:grid-cols-3 sm:text-sm">
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#BA2221] text-[11px] font-bold text-white">
                  1
                </span>
                <span className="leading-snug">
                  <strong className="text-white">Envie PDF ou Word</strong>
                  <br className="hidden sm:inline" /> de forma segura
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#BA2221] text-[11px] font-bold text-white">
                  2
                </span>
                <span className="leading-snug">
                  <strong className="text-white">Veja uma descoberta</strong>
                  <br className="hidden sm:inline" /> grátis na hora
                </span>
              </div>
              <div className="flex items-start gap-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#BA2221] text-[11px] font-bold text-white">
                  3
                </span>
                <span className="leading-snug">
                  <strong className="text-white">Decida se quer</strong>
                  <br className="hidden sm:inline" /> o relatório (
                  {RESUME_ANALYSIS_OFFER.priceFormatted})
                </span>
              </div>
            </div>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-relaxed text-slate-200">
              <span className="font-semibold text-white">
                O que conferimos:
              </span>
              <span>✓ Dados de contato</span>
              <span>✓ Experiências</span>
              <span>✓ Formação</span>
              <span>✓ Legibilidade</span>
            </p>
          </div>

          {pendingResumeSession && (
            <div
              role="status"
              className="mb-5 max-w-xl rounded-xl border border-[#FDE68A]/50 bg-[#16385C] p-4 text-left text-xs text-slate-100"
            >
              <p className="font-semibold text-white">
                Você tem uma análise pendente de pagamento
                {pendingResumeSession.resumeFilename
                  ? ` (${pendingResumeSession.resumeFilename})`
                  : ""}
                .
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onResumePendingSession(pendingResumeSession)}
                  className="min-h-[44px] cursor-pointer rounded-lg bg-white px-4 py-2 font-semibold text-[#0A2540] transition hover:bg-slate-100"
                >
                  Continuar pagamento Pix
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  className="min-h-[44px] cursor-pointer rounded-lg border border-white/25 bg-white/10 px-4 py-2 font-medium text-white transition hover:bg-white/20"
                >
                  Fazer nova análise
                </button>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="file-input"
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={onFileInputChange}
            className="sr-only"
            aria-label="Selecionar currículo em PDF ou Word"
          />

          <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2.5 rounded-lg bg-white px-6 py-3 font-semibold text-[#0A2540] transition-colors hover:bg-slate-100"
            >
              <Upload className="h-5 w-5" aria-hidden="true" />
              <span>Verificar meu currículo grátis</span>
            </button>
          </div>

          <p className="mb-4 max-w-lg text-xs text-slate-300 sm:text-sm">
            PDF ou Word (.docx) de até 5 MB. A primeira verificação acontece no
            seu navegador. Relatório completo opcional por{" "}
            <strong className="text-white">
              {RESUME_ANALYSIS_OFFER.priceFormatted} no Pix
            </strong>
            .
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <button
              type="button"
              onClick={onTogglePasteMode}
              className="min-h-[40px] cursor-pointer text-slate-200 underline underline-offset-4 transition-colors hover:text-white"
            >
              Colar o texto do currículo
            </button>
            <button
              type="button"
              onClick={onToggleRecovery}
              className="min-h-[40px] cursor-pointer text-slate-300 underline underline-offset-4 transition-colors hover:text-white"
            >
              Recuperar relatório
            </button>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mt-4 max-w-xl rounded-lg border border-[#FDE68A]/60 bg-[#FFFBEB] px-4 py-3 text-sm font-medium text-[#B45309]"
            >
              {errorMsg}
            </div>
          )}

          {showPasteMode && (
            <form
              onSubmit={onPasteSubmit}
              className="mt-5 max-w-xl rounded-lg border border-[#DCE3EC] bg-white p-4 text-[#1E293B] sm:p-5"
            >
              <label
                htmlFor="paste-resume-textarea"
                className="mb-2 block text-sm font-semibold text-[#0A2540]"
              >
                Cole o texto do seu currículo abaixo
              </label>
              <textarea
                id="paste-resume-textarea"
                rows={5}
                value={pastedText}
                onChange={(e) => onPastedTextChange(e.target.value)}
                placeholder="Cole aqui seu nome, contato, experiências, formação e habilidades..."
                className="w-full rounded-md border border-[#DCE3EC] p-3 text-sm text-[#1E293B] focus:border-[#0A2540] focus:outline-none sm:text-base"
              />
              <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <span className="text-xs text-[#526277]">
                  O texto é verificado primeiro no seu navegador.
                </span>
                <button
                  type="submit"
                  className="min-h-[48px] cursor-pointer rounded-lg bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16385C]"
                >
                  Analisar texto colado
                </button>
              </div>
            </form>
          )}

          {recoveryOpen && (
            <form
              onSubmit={onRecoverySubmit}
              className="mt-4 max-w-xl rounded-lg border border-white/15 bg-[#16385C] p-4 text-left"
            >
              <label
                htmlFor="recovery-email-input"
                className="block text-xs font-bold text-slate-100"
              >
                Informe o e-mail usado na compra para receber um novo link:
              </label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input
                  id="recovery-email-input"
                  type="email"
                  required
                  value={recoveryEmail}
                  onChange={(e) => onRecoveryEmailChange(e.target.value)}
                  placeholder="seuemail@exemplo.com.br"
                  className="min-h-[48px] flex-1 rounded-lg border border-white/20 bg-white px-3 text-sm text-[#0A2540] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isRecovering}
                  className="min-h-[48px] cursor-pointer rounded-lg bg-[#BA2221] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#9E1C1B] disabled:opacity-60"
                >
                  {isRecovering ? "Enviando..." : "Enviar link"}
                </button>
              </div>
              {recoveryStatus && (
                <p className="mt-2 text-xs font-medium text-emerald-200">
                  {recoveryStatus}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Ilustração Editorial SVG (desktop/tablet) */}
        <div className="hidden justify-center sm:flex lg:col-span-5">
          <svg
            viewBox="0 0 380 340"
            className="h-auto w-full max-w-[340px]"
            role="img"
            aria-label="Ilustração de uma lupa destacando a seção de experiência de um currículo"
          >
            <circle cx="200" cy="170" r="130" fill="#16385C" opacity="0.55" />
            <rect
              x="92"
              y="34"
              width="186"
              height="248"
              rx="6"
              fill="#CBD5E1"
              transform="rotate(-7 185 158)"
            />
            <rect x="78" y="42" width="194" height="258" rx="6" fill="#FFFFFF" />
            <path
              d="M236 30v36a10 10 0 01-20 0V36a6 6 0 0112 0v26"
              fill="none"
              stroke="#94A3B8"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect x="98" y="64" width="26" height="4" rx="2" fill="#BA2221" />
            <text
              x="98"
              y="96"
              fontFamily="Georgia, serif"
              fontSize="24"
              fontWeight="700"
              fill="#0A2540"
            >
              Currículo
            </text>
            <rect x="98" y="114" width="110" height="7" rx="3" fill="#0A2540" opacity="0.85" />
            <rect x="98" y="129" width="144" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="98" y="140" width="128" height="5" rx="2.5" fill="#CBD5E1" />
            <path
              d="M84 128l4 4 8-9"
              fill="none"
              stroke="#BA2221"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M84 176l4 4 8-9"
              fill="none"
              stroke="#BA2221"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <rect x="98" y="168" width="90" height="7" rx="3" fill="#0A2540" opacity="0.8" />
            <rect x="98" y="184" width="136" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="98" y="196" width="120" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="98" y="220" width="102" height="7" rx="3" fill="#0A2540" opacity="0.7" />
            <rect x="98" y="236" width="140" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="98" y="248" width="116" height="5" rx="2.5" fill="#CBD5E1" />
            <rect
              x="266"
              y="218"
              width="22"
              height="84"
              rx="8"
              fill="#BA2221"
              transform="rotate(-38 277 260)"
            />
            <rect
              x="260"
              y="212"
              width="14"
              height="22"
              rx="3"
              fill="#64748B"
              transform="rotate(-38 267 223)"
            />
            <circle
              cx="222"
              cy="176"
              r="64"
              fill="#F4F7FA"
              fillOpacity="0.92"
              stroke="#0A2540"
              strokeWidth="10"
            />
            <circle
              cx="222"
              cy="176"
              r="56"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2"
              opacity="0.8"
            />
            <text
              x="222"
              y="172"
              textAnchor="middle"
              fontFamily="Georgia, serif"
              fontSize="18"
              fontWeight="700"
              fill="#0A2540"
            >
              Experiência
            </text>
            <line x1="176" y1="181" x2="268" y2="181" stroke="#BA2221" strokeWidth="2.5" />
            <rect x="180" y="192" width="84" height="5" rx="2.5" fill="#CBD5E1" />
            <rect x="188" y="203" width="68" height="5" rx="2.5" fill="#CBD5E1" />
          </svg>
        </div>
      </div>
    </section>
  );
}
