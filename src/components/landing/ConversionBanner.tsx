"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Download, FileText, Loader2, X } from "lucide-react";
import { submitLead, enrichLead, APPLIN_LEAD_ASSETS } from "@/lib/funnel/leadService";

export default function ConversionBanner() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [downloadUrls, setDownloadUrls] = useState<{ docx: string; pdf: string }>({
    docx: APPLIN_LEAD_ASSETS.harvardModelDocx,
    pdf: APPLIN_LEAD_ASSETS.harvardModelPdf,
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!consent) {
      setErrorMessage("Por favor, aceite a política de privacidade para receber o modelo.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const res = await submitLead({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        leadIntent: "resume_kit",
        sourceSlug: "home-conversion-banner",
        sourcePageType: "blog_home",
        careerMoment: "unemployed_seeking",
      });

      if (res.success) {
        if (role.trim() && res.leadId) {
          try {
            await enrichLead(res.leadId, { targetRole: role.trim() });
          } catch {
            // falha silenciosa de enriquecimento
          }
        }

        if (res.downloadUrlDocx || res.downloadUrlPdf) {
          setDownloadUrls({
            docx: res.downloadUrlDocx || APPLIN_LEAD_ASSETS.harvardModelDocx,
            pdf: res.downloadUrlPdf || APPLIN_LEAD_ASSETS.harvardModelPdf,
          });
        }

        setIsSuccess(true);
      } else {
        setErrorMessage("Não foi possível enviar agora. Verifique seus dados e tente novamente.");
      }
    } catch {
      setErrorMessage("Erro de conexão ao processar seu pedido. Tente novamente em instantes.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function closeModal() {
    setIsModalOpen(false);
    setIsSuccess(false);
    setErrorMessage("");
  }

  return (
    <>
      {/* BANNER RETANGULAR ESCURO COM BORDAS ARREDONDADAS */}
      <section
        aria-label="Gerador gratuito de currículo profissional"
        className="my-8 sm:my-10 w-full overflow-hidden rounded-2xl bg-[#0B1528] px-6 py-6 sm:px-8 sm:py-8 text-white shadow-lg border border-slate-800"
      >
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 text-center md:text-left">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-snug">
              Pronto para criar seu currículo profissional?
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Gere seu PDF pronto para processos seletivos e sistemas de recrutamento (ATS) em 2 minutos.
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="inline-flex min-h-[48px] w-full md:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] px-6 py-3 text-base font-bold text-zinc-950 transition-all duration-150 cursor-pointer shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
            >
              <span>Criar Currículo Grátis</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* MODAL ACESSÍVEL DE CAPTURA DO MODELO GRATUITO */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-cv-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={(e) => e.target === e.currentTarget && closeModal()}
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-2xl border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-50">
            {/* Botão Fechar */}
            <button
              type="button"
              onClick={closeModal}
              aria-label="Fechar janela"
              className="absolute right-4 top-4 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            {!isSuccess ? (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                    <FileText className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 id="modal-cv-title" className="text-xl font-bold tracking-tight">
                      Modelo Harvard Gratuito
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                      Formato limpo aprovado em robôs ATS (Gupy, Kenoby)
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label htmlFor="lead-name" className="block text-sm font-semibold mb-1">
                      Seu nome completo
                    </label>
                    <input
                      id="lead-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ex: Carlos Eduardo Silva"
                      className="w-full min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-email" className="block text-sm font-semibold mb-1">
                      Seu melhor e-mail
                    </label>
                    <input
                      id="lead-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Ex: carlos.silva@email.com"
                      className="w-full min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                  </div>

                  <div>
                    <label htmlFor="lead-role" className="block text-sm font-semibold mb-1">
                      Cargo ou ocupação desejada
                    </label>
                    <input
                      id="lead-role"
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="Ex: Porteiro, Logística, Cuidador..."
                      className="w-full min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-2.5 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-emerald-600"
                    />
                  </div>

                  <div className="flex items-start gap-2 pt-1">
                    <input
                      id="lead-consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      className="mt-1 h-5 w-5 rounded-sm border-zinc-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <label htmlFor="lead-consent" className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed cursor-pointer">
                      Concordo em receber o modelo em meu e-mail e aceito a{" "}
                      <a href="/privacidade" target="_blank" className="underline font-semibold">
                        Política de Privacidade
                      </a>
                      . O Applin não vende dados nem cobra por serviços.
                    </label>
                  </div>

                  {errorMessage && (
                    <div className="rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3 text-xs text-red-700 dark:text-red-300">
                      {errorMessage}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] font-bold text-zinc-950 transition-colors disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer shadow-md"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Enviando modelo...</span>
                      </>
                    ) : (
                      <>
                        <span>Baixar Modelo Gratuito</span>
                        <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </button>
                </form>
              </>
            ) : (
              <div className="py-6 text-center space-y-4">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-bold tracking-tight">Modelo pronto para você!</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm mx-auto">
                  Enviamos o modelo de currículo no padrão Harvard para seu e-mail. Você também pode baixar o arquivo agora:
                </p>
                <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
                  <a
                    href={downloadUrls.docx}
                    download
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold px-5 py-2.5 transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Baixar DOCX (Word)</span>
                  </a>
                  <a
                    href={downloadUrls.pdf}
                    download
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 font-semibold px-5 py-2.5 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Baixar PDF</span>
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
