"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { Briefcase, FileText, ShieldCheck, Upload } from "lucide-react";
import type { TargetJobInput } from "@/lib/funnel/apiClient";

export interface StagedResumeFile {
  file: File;
  extension: "pdf" | "docx";
  extractedText: string;
  sizeLabel: string;
}

export interface FunnelChatControlsProps {
  step: "upload" | "vaga" | "email";
  nomeValue: string;
  onNomeChange: (v: string) => void;
  emailValue: string;
  onEmailChange: (v: string) => void;
  analysisConsent: boolean;
  onAnalysisConsentChange: (v: boolean) => void;
  marketingOptIn: boolean;
  onMarketingOptInChange: (v: boolean) => void;
  stagedFile: StagedResumeFile | null;
  jobMode: TargetJobInput["mode"] | null;
  onSelectJobMode: (mode: TargetJobInput["mode"] | null) => void;
  jobInput: string;
  onJobInputChange: (v: string) => void;
  isBusy: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFileSelected: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeFile: () => void;
  onSkipJob: () => void;
  onTargetJobSubmit: (e: React.FormEvent) => void;
  onEmailSubmit: (e: React.FormEvent) => void;
}

export default function FunnelChatControls({
  step,
  nomeValue,
  onNomeChange,
  emailValue,
  onEmailChange,
  analysisConsent,
  onAnalysisConsentChange,
  marketingOptIn,
  onMarketingOptInChange,
  stagedFile,
  jobMode,
  onSelectJobMode,
  jobInput,
  onJobInputChange,
  isBusy,
  fileInputRef,
  onFileSelected,
  onChangeFile,
  onSkipJob,
  onTargetJobSubmit,
  onEmailSubmit,
}: FunnelChatControlsProps) {
  return (
    <div className="shrink-0 border-t border-slate-200 bg-slate-50 p-4">
      {step === "upload" && (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            onChange={onFileSelected}
            className="sr-only"
            aria-label="Selecionar arquivo de currículo em PDF ou DOCX"
          />
          <button
            type="button"
            disabled={isBusy}
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[88px] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[#0A2540]/45 bg-white px-4 py-4 text-center transition hover:border-[#0A2540] hover:bg-slate-50 disabled:opacity-60"
          >
            <Upload className="h-6 w-6 text-[#BA2221]" aria-hidden="true" />
            <span className="text-base font-bold text-[#0A2540]">
              {isBusy
                ? "Lendo seu currículo..."
                : "Toque para enviar seu currículo"}
            </span>
            <span className="text-xs text-slate-600">
              PDF com texto ou Word (.docx) · Até 5 MB · Leitura inicial grátis
            </span>
          </button>
          <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-emerald-800">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            Armazenamento privado criptografado · Exclusão automática em 30 dias
          </p>
        </div>
      )}

      {step === "vaga" && (
        <div className="space-y-3">
          {stagedFile && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-700/25 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-950">
              <span className="flex min-w-0 items-center gap-2 font-bold">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{stagedFile.file.name}</span>
                <span className="shrink-0 text-xs font-semibold text-emerald-800">
                  ({stagedFile.sizeLabel})
                </span>
              </span>
              <button
                type="button"
                onClick={onChangeFile}
                className="shrink-0 cursor-pointer text-xs font-bold underline"
              >
                Trocar arquivo
              </button>
            </div>
          )}

          <div>
            <label
              htmlFor="funnel-first-name"
              className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Como prefere ser chamado(a)?
            </label>
            <input
              id="funnel-first-name"
              type="text"
              value={nomeValue}
              onChange={(e) => onNomeChange(e.target.value)}
              placeholder="Digite seu primeiro nome (ex.: Maria)"
              autoComplete="given-name"
              className="min-h-[48px] w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
            />
          </div>

          {!jobMode && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onSelectJobMode("role")}
                className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BA2221] px-4 text-base font-bold text-white transition hover:bg-[#991B1B]"
              >
                <Briefcase className="h-4 w-4" aria-hidden="true" />
                <span>Informar cargo desejado</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectJobMode("description")}
                className="min-h-[48px] w-full cursor-pointer rounded-xl border-2 border-[#0A2540]/30 bg-white px-4 text-base font-bold text-[#0A2540] transition hover:border-[#0A2540] hover:bg-slate-50"
              >
                Colar descrição completa da vaga
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onSkipJob}
                className="min-h-[40px] w-full cursor-pointer rounded-lg px-3 text-sm font-semibold text-slate-600 underline hover:text-[#0A2540] disabled:opacity-60"
              >
                Fazer análise geral sem vaga específica
              </button>
            </div>
          )}

          {jobMode === "role" && (
            <form onSubmit={onTargetJobSubmit} className="space-y-2.5">
              <input
                type="text"
                value={jobInput}
                onChange={(e) => onJobInputChange(e.target.value)}
                placeholder="Ex.: Auxiliar Administrativo, Conferente, Motorista..."
                className="min-h-[48px] w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSelectJobMode(null)}
                  className="min-h-[48px] cursor-pointer rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-xl bg-[#BA2221] px-4 text-base font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
                >
                  Continuar
                </button>
              </div>
            </form>
          )}

          {jobMode === "description" && (
            <form onSubmit={onTargetJobSubmit} className="space-y-2.5">
              <textarea
                rows={3}
                value={jobInput}
                onChange={(e) => onJobInputChange(e.target.value)}
                placeholder="Cole a descrição da vaga (atividades e requisitos)..."
                className="w-full rounded-xl border-2 border-slate-300 bg-white p-3 text-sm text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSelectJobMode(null)}
                  className="min-h-[48px] cursor-pointer rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-slate-700"
                >
                  Voltar
                </button>
                <button
                  type="submit"
                  disabled={isBusy}
                  className="min-h-[48px] flex-1 cursor-pointer rounded-xl bg-[#BA2221] px-4 text-base font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
                >
                  Continuar
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {step === "email" && (
        <form onSubmit={onEmailSubmit} className="space-y-3">
          <input
            type="email"
            value={emailValue}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="seuemail@exemplo.com.br"
            autoComplete="email"
            required
            className="min-h-[48px] w-full rounded-xl border-2 border-slate-300 bg-white px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
          />

          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-slate-300 bg-white p-3 text-sm leading-snug text-slate-900">
            <input
              type="checkbox"
              checked={analysisConsent}
              onChange={(e) => onAnalysisConsentChange(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#0A2540]"
            />
            <span>
              <strong className="text-[#BA2221]">(Obrigatório)</strong> Concordo
              em enviar meu currículo para armazenamento privado e análise
              automatizada por inteligência artificial, conforme a{" "}
              <Link
                href="/privacidade#analise-curriculo"
                target="_blank"
                className="font-bold text-[#0A2540] underline"
              >
                Política de Privacidade
              </Link>
              .
            </span>
          </label>

          <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm leading-snug text-slate-700">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => onMarketingOptInChange(e.target.checked)}
              className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#0A2540]"
            />
            <span>
              <strong>(Opcional)</strong> Quero receber lembretes da análise e
              dicas do Applin (descadastro em 1 clique).
            </span>
          </label>

          <button
            type="submit"
            disabled={isBusy}
            className="min-h-[50px] w-full cursor-pointer rounded-xl bg-[#BA2221] px-5 text-base font-bold text-white transition hover:bg-[#991B1B] disabled:opacity-60"
          >
            {isBusy
              ? "Preparando seu Pix..."
              : "Continuar para o Pix (R$ 9,90)"}
          </button>
        </form>
      )}
    </div>
  );
}
