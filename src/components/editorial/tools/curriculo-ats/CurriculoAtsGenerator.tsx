"use client";

import { trackToolCompleted } from "@/lib/analytics/posthog";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileCheck2,
  FileText,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { buildResumeArtifactClient } from "@/lib/editorial/curriculo-ats/generators";
import { EMPTY_RESUME, type ResumeData } from "@/lib/editorial/curriculo-ats/types";
import ConfirmModal from "./ConfirmModal";
import GeneratedResult from "./GeneratedResult";
import Step1Data from "./Step1Data";
import ToolSharePrompt from "../ToolSharePrompt";
import ToolNextStepsCard from "../ToolNextStepsCard";

const STORAGE_KEY = "applin_curriculo_ats_draft_v1";

export default function CurriculoAtsGenerator() {
  const [dataOpen, setDataOpen] = useState(true);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [hasExported, setHasExported] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [downloadedFmt, setDownloadedFmt] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [importToast, setImportToast] = useState<string | null>(null);
  const [data, setData] = useState<ResumeData>(EMPTY_RESUME);
  const [debouncedData, setDebouncedData] = useState<ResumeData>(EMPTY_RESUME);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as ResumeData;
          if (parsed?.basics) {
            setData(parsed);
            setDebouncedData(parsed);
          }
        }
      } catch {
        // ignora rascunho inválido
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignora erro de quota
    }
    const timer = setTimeout(() => setDebouncedData(data), 250);
    return () => clearTimeout(timer);
  }, [data]);

  const hasAnyData = Boolean(
    data.basics.name.trim() ||
      data.basics.email.trim() ||
      data.summary.trim() ||
      data.experience.length > 0
  );
  const hasRequired = Boolean(data.basics.name.trim() && data.basics.email.trim());

  const safeSlug =
    (data.basics.name || "curriculo")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "curriculo";

  const handleDownload = async (format: "pdf" | "docx" | "md") => {
    if (!hasRequired) {
      setDownloadError(
        "Preencha seu nome completo e e-mail em \"Seus dados\" abaixo para liberar o download gratuito.",
      );
      setDataOpen(true);
      setTimeout(() => {
        const card = document.getElementById("cartao-criador");
        card?.scrollIntoView({ behavior: "smooth", block: "start" });
        const firstInput = card?.querySelector<HTMLInputElement>("input:not([type='file'])");
        firstInput?.focus({ preventScroll: true });
      }, 60);
      return;
    }
    setDownloading(format);
    setDownloadError(null);
    setDownloadedFmt(null);
    try {
      const { blob, filename } = await buildResumeArtifactClient(data, format, safeSlug);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloadedFmt(format);
      setHasExported(true);
      trackToolCompleted("gerador-curriculo-ats", `download_${format}`);
      setTimeout(() => setDownloadedFmt((cur) => (cur === format ? null : cur)), 3000);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Erro ao gerar arquivo.");
    } finally {
      setDownloading(null);
    }
  };

  const handleGenerate = () => {
    setHasGenerated(true);
    setTimeout(() => {
      document.getElementById("resultado-curriculo")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleEditFromResult = () => {
    setDataOpen(true);
    document.getElementById("cartao-criador")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleConfirmClear = () => {
    setData(EMPTY_RESUME);
    setDebouncedData(EMPTY_RESUME);
    setHasGenerated(false);
    setDataOpen(true);
    setConfirmClearOpen(false);
  };

  const disabledHint = hasRequired ? undefined : "Preencha nome e e-mail para liberar";

  return (
    <div className="space-y-6">
      {/* Barra de ações e privacidade */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 px-4 py-3">
        <div className="inline-flex items-center gap-2 text-xs text-slate-700">
          <ShieldCheck className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
          <span>
            <strong>100% no seu aparelho:</strong> seus dados não são enviados para nenhum servidor.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={downloading !== null}
            aria-disabled={!hasRequired || downloading !== null}
            title={disabledHint || "Baixar em Word (.docx)"}
            onClick={() => handleDownload("docx")}
            className={`inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer ${
              !hasRequired ? "opacity-75" : ""
            }`}
          >
            {downloadedFmt === "docx" ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Word baixado
              </>
            ) : (
              <>
                <FileText className="h-3.5 w-3.5 text-[#0A2540]" aria-hidden="true" />
                {downloading === "docx" ? "Gerando..." : "Baixar Word (.docx)"}
              </>
            )}
          </button>

          <button
            type="button"
            disabled={downloading !== null}
            aria-disabled={!hasRequired || downloading !== null}
            title={disabledHint || "Baixar em PDF (Recomendado para Gupy e ATS)"}
            onClick={() => handleDownload("pdf")}
            className={`inline-flex items-center gap-1.5 rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white hover:bg-[#13385f] disabled:opacity-45 disabled:cursor-not-allowed transition shadow-xs cursor-pointer ${
              !hasRequired ? "opacity-80" : ""
            }`}
          >
            {downloadedFmt === "pdf" ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                PDF baixado
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {downloading === "pdf" ? "Gerando..." : "Baixar PDF Grátis"}
              </>
            )}
          </button>
        </div>
      </div>

      {downloadError ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700">
          {downloadError}
        </p>
      ) : null}

      {hasExported ? (
        <ToolNextStepsCard toolSlug="gerador-curriculo-ats" className="mt-0" />
      ) : null}

      <ToolSharePrompt
        toolSlug="gerador-curriculo-ats"
        toolName="Gerador de Currículo ATS Grátis"
        visible={hasExported}
        headline="Currículo pronto! Conhece alguém procurando emprego?"
        description="Muita gente ainda trava na triagem da Gupy ou paga caro por modelo. Mande este gerador gratuito no WhatsApp."
      />

      {/* Grid 5fr / 7fr no desktop */}
      <div className="grid gap-6 lg:grid-cols-[5fr_7fr] items-start">
        <div id="cartao-criador" className="min-w-0 space-y-4">
          <div className="rounded-xl border border-slate-200 overflow-hidden bg-white">
            <button
              type="button"
              aria-expanded={dataOpen}
              onClick={() => setDataOpen((v) => !v)}
              className="w-full px-4 py-3 bg-slate-50/70 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 transition"
            >
              <div className="flex items-center gap-2.5">
                {!dataOpen && data.basics.name.trim() ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : null}
                <span className="font-heading text-sm sm:text-base font-bold text-slate-900">
                  Seus dados
                </span>
              </div>
              {dataOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-500" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
            </button>

            {dataOpen ? (
              <div className="p-3.5 sm:p-4 border-t border-slate-100">
                <Step1Data
                  data={data}
                  onChange={setData}
                  onCompleteStep={handleGenerate}
                  onImportedSuccess={() => {
                    setImportToast("Dados importados! Revise os passos ou baixe seu currículo.");
                    setTimeout(() => setImportToast(null), 5000);
                  }}
                />
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={!hasAnyData}
              onClick={() => setConfirmClearOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Limpar dados
            </button>

            <button
              type="button"
              onClick={handleGenerate}
              className="lg:hidden inline-flex items-center gap-2 rounded-lg bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#13385f] transition-colors shadow-xs"
            >
              <FileCheck2 className="h-4 w-4" aria-hidden="true" />
              {hasGenerated ? "Atualizar currículo" : "Ver currículo"}
            </button>
          </div>
        </div>

        {/* Coluna direita: Prévia ao vivo sticky */}
        <div className={`min-w-0 lg:sticky lg:top-32 ${hasGenerated ? "block" : "hidden lg:block"}`}>
          <GeneratedResult
            data={debouncedData}
            onChange={(next) => {
              setData(next);
              setDebouncedData(next);
            }}
            onEdit={handleEditFromResult}
            onDownloadMd={() => handleDownload("md")}
            downloadingMd={downloading === "md"}
          />
        </div>
      </div>

      <ConfirmModal
        open={confirmClearOpen}
        title="Limpar todos os dados?"
        description="Essa ação apaga todas as informações que você preencheu até agora. Você não poderá desfazer."
        confirmLabel="Sim, limpar tudo"
        onConfirm={handleConfirmClear}
        onCancel={() => setConfirmClearOpen(false)}
      />

      {importToast ? (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-40 max-w-sm rounded-xl border border-emerald-200 bg-white px-4 py-3 shadow-lg flex items-center gap-2.5 text-xs text-slate-800"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
          <span>{importToast}</span>
          <button
            type="button"
            aria-label="Fechar aviso"
            onClick={() => setImportToast(null)}
            className="ml-1 text-slate-400 hover:text-slate-700 font-bold"
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}
