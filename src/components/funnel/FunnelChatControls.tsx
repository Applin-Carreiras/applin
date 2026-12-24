"use client";

import type { RefObject } from "react";
import Link from "next/link";
import { ArrowRight, FileText, HelpCircle, Lock, Upload } from "lucide-react";
import type { TargetJobInput } from "@/lib/funnel/apiClient";
import { QUICK_AREAS } from "./funnelChatCopy";

export interface StagedResumeFile {
  file: File;
  extension: "pdf" | "docx";
  extractedText: string;
  sizeLabel: string;
}

export interface FunnelChatControlsProps {
  step: "nome" | "area" | "cidade" | "email" | "upload" | "vaga";
  activeArea: string;
  inputValue: string;
  onInputChange: (v: string) => void;
  showCustomArea: boolean;
  analysisConsent: boolean;
  onAnalysisConsentChange: (v: boolean) => void;
  marketingOptIn: boolean;
  onMarketingOptInChange: (v: boolean) => void;
  stagedFile: StagedResumeFile | null;
  scannedPdfDetected: boolean;
  onToggleScannedHelp: () => void;
  jobMode: TargetJobInput["mode"] | null;
  onSelectJobMode: (mode: TargetJobInput["mode"] | null) => void;
  jobInput: string;
  onJobInputChange: (v: string) => void;
  isBusy: boolean;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onNomeSubmit: (e: React.FormEvent) => void;
  onAreaSelect: (area: string) => void;
  onAreaSubmit: (e: React.FormEvent) => void;
  onCidadeSubmit: (e: React.FormEvent) => void;
  onEmailSubmit: (e: React.FormEvent) => void;
  onFileSelected: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeFile: () => void;
  onSkipJob: () => void;
  onTargetJobSubmit: (e: React.FormEvent) => void;
}

export default function FunnelChatControls({
  step,
  activeArea,
  inputValue,
  onInputChange,
  showCustomArea,
  analysisConsent,
  onAnalysisConsentChange,
  marketingOptIn,
  onMarketingOptInChange,
  stagedFile,
  scannedPdfDetected,
  onToggleScannedHelp,
  jobMode,
  onSelectJobMode,
  jobInput,
  onJobInputChange,
  isBusy,
  fileInputRef,
  onNomeSubmit,
  onAreaSelect,
  onAreaSubmit,
  onCidadeSubmit,
  onEmailSubmit,
  onFileSelected,
  onChangeFile,
  onSkipJob,
  onTargetJobSubmit,
}: FunnelChatControlsProps) {
  return (
    <div className="shrink-0 border-t border-slate-200/70 bg-[#F7F7F5] px-4 pt-3 pb-2">
      {step === "nome" && (
        <form
          onSubmit={onNomeSubmit}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Digite seu primeiro nome..."
            autoComplete="given-name"
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-[15px] text-[#0A2540] shadow-2xs focus:border-[#0A2540] focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Continuar"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0A2540] text-white shadow-xs transition hover:bg-[#133863]"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      )}

      {step === "area" && (
        <div className="space-y-3">
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Áreas de atuação"
          >
            {QUICK_AREAS.map((area) => (
              <button
                key={area}
                type="button"
                onClick={() => onAreaSelect(area)}
                className="min-h-[42px] cursor-pointer rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-[#0A2540] shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
              >
                {area}
              </button>
            ))}
          </div>
          {showCustomArea && (
            <form
              onSubmit={onAreaSubmit}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={inputValue}
                onChange={(e) => onInputChange(e.target.value)}
                placeholder="Ex.: Recepcionista, Soldador, Zelador..."
                className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-[15px] text-[#0A2540] shadow-2xs focus:border-[#0A2540] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Confirmar"
                className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0A2540] text-white shadow-xs transition hover:bg-[#133863]"
              >
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
          )}
        </div>
      )}

      {step === "cidade" && (
        <form
          onSubmit={onCidadeSubmit}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="Ex.: Campinas, SP"
            autoComplete="address-level2"
            className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-[15px] text-[#0A2540] shadow-2xs focus:border-[#0A2540] focus:outline-none"
          />
          <button
            type="submit"
            disabled={isBusy}
            aria-label={isBusy ? "Salvando..." : "Continuar"}
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#0A2540] text-white shadow-xs transition hover:bg-[#133863] disabled:opacity-60"
          >
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </form>
      )}

      {step === "email" && (
        <form onSubmit={onEmailSubmit} className="space-y-3">
          <input
            type="email"
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            placeholder="seuemail@exemplo.com"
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
              Autorizo a análise do meu currículo com proteção LGPD (arquivo
              excluído automaticamente em 30 dias), conforme a{" "}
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
              Quero receber dicas práticas de vagas e currículo por e-mail.
            </span>
          </label>

          <button
            type="submit"
            disabled={isBusy}
            className="min-h-[50px] w-full cursor-pointer rounded-xl bg-emerald-500 px-5 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-60"
          >
            {isBusy ? "Salvando..." : "Salvar e enviar meu currículo"}
          </button>
        </form>
      )}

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
            className="flex min-h-[76px] w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-emerald-500/60 bg-white px-4 py-4 text-center shadow-xs transition hover:border-emerald-500 hover:bg-emerald-50/40 disabled:opacity-60"
          >
            <Upload className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <span className="font-sans text-base font-extrabold text-[#0A2540]">
              {isBusy
                ? "Lendo seu arquivo..."
                : scannedPdfDetected
                  ? "Enviar outro arquivo (Word ou PDF)"
                  : "Escolher arquivo (PDF ou Word)"}
            </span>
            <span className="text-xs text-slate-600">
              PDF (.pdf) ou Word (.docx) · Até 5 MB
            </span>
          </button>

          {scannedPdfDetected && (
            <button
              type="button"
              onClick={onToggleScannedHelp}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 text-xs font-bold text-[#0A2540] hover:bg-slate-100"
            >
              <HelpCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
              <span>Como transformar imagem em PDF de texto</span>
            </button>
          )}

          <p className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-emerald-800">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Leitura privada · Sem publicar seus dados</span>
          </p>
        </div>
      )}

      {step === "vaga" && stagedFile && (
        <div className="space-y-3">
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

          {!jobMode && (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => onSelectJobMode("description")}
                className="min-h-[48px] w-full cursor-pointer rounded-xl bg-emerald-500 px-4 text-base font-extrabold text-slate-950 shadow-sm transition hover:bg-emerald-400"
              >
                Tenho uma vaga específica
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={onSkipJob}
                className="min-h-[48px] w-full cursor-pointer rounded-xl border-2 border-[#0A2540]/25 bg-white px-4 text-sm font-bold text-[#0A2540] transition hover:border-[#0A2540] hover:bg-slate-50 disabled:opacity-60"
              >
                {isBusy
                  ? "Enviando currículo..."
                  : `Fazer avaliação geral para ${activeArea || "sua área"}`}
              </button>
            </div>
          )}

          {jobMode === "description" && (
            <form onSubmit={onTargetJobSubmit} className="space-y-2.5">
              <textarea
                rows={3}
                value={jobInput}
                onChange={(e) => onJobInputChange(e.target.value)}
                placeholder="Cole o nome da vaga ou os requisitos dela aqui..."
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
                  className="min-h-[48px] flex-1 cursor-pointer rounded-xl bg-emerald-500 px-4 text-base font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-60"
                >
                  {isBusy ? "Enviando..." : "Continuar para o Raio-X"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
