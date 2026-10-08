"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { publishDraftAction, lockDraftSessionAction } from "./actions";

interface DraftActionBarProps {
  articleId: string;
  slug: string;
  type?: string;
  status?: string;
  authorName?: string;
  updatedAt?: string;
}

export default function DraftActionBar({
  articleId,
  slug,
  type = "article",
  status = "draft",
  authorName = "Genildo Burgos",
  updatedAt,
}: DraftActionBarProps) {
  const router = useRouter();
  const [reviewer, setReviewer] = useState("Genildo Burgos");
  const [isPublishing, setIsPublishing] = useState(false);
  const [isLocking, setIsLocking] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(
    status === "published" ? slug : null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLock = async () => {
    setIsLocking(true);
    try {
      await lockDraftSessionAction();
      router.push("/");
    } catch {
      setIsLocking(false);
    }
  };

  const handlePublish = async () => {
    if (!reviewer.trim()) {
      setErrorMsg("O nome do revisor é obrigatório para conformidade E-E-A-T.");
      return;
    }

    setIsPublishing(true);
    setErrorMsg(null);

    try {
      const res = await publishDraftAction(articleId, reviewer.trim());
      if (res.success && res.slug) {
        setPublishedSlug(res.slug);
      } else {
        setErrorMsg(res.error || "Falha ao publicar o artigo.");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro inesperado ao publicar.";
      setErrorMsg(message);
    } finally {
      setIsPublishing(false);
    }
  };

  const isNews = type === "news";
  const destinationPath = isNews ? `/noticias/${slug}` : `/blog/${slug}`;
  const publicUrl = isNews ? `/noticias/${publishedSlug || slug}` : `/blog/${publishedSlug || slug}`;

  return (
    <aside
      aria-label="Barra de controle editorial"
      className="sticky top-0 z-50 w-full border-b border-amber-300 bg-amber-50/95 backdrop-blur-md px-4 py-3 shadow-md"
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 text-sm">
        {/* Info lateral esquerda */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href="/drafts"
            className="flex items-center gap-1 font-semibold text-amber-900 transition hover:text-amber-700"
          >
            ← Painel de Rascunhos
          </Link>
          <span className="text-amber-300">|</span>
          {isNews ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 text-sky-800 px-2.5 py-0.5 text-xs font-bold border border-sky-300">
              📰 Notícia
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 text-indigo-800 px-2.5 py-0.5 text-xs font-bold border border-indigo-300">
              📚 Artigo Blog
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
            <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
            {publishedSlug ? "Publicado em Produção" : `Rascunho (${status})`}
          </span>
          <span className="hidden text-xs text-amber-800 lg:inline">
            Destino: <code className="font-mono font-semibold text-stone-800">{destinationPath}</code>
          </span>
          <span className="hidden text-xs text-amber-800 md:inline">
            Autor: <strong className="font-medium">{authorName}</strong>
            {updatedAt ? ` • Atualizado: ${new Date(updatedAt).toLocaleDateString("pt-BR")}` : ""}
          </span>
          <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-mono text-amber-800 border border-amber-200">
            ID: {articleId}
          </span>
        </div>

        {/* Ações lateral direita */}
        <div className="flex flex-wrap items-center gap-2">
          {publishedSlug ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-emerald-800">
                ✅ {isNews ? "Notícia" : "Artigo"} no ar e no RSS!
              </span>
              <Link
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Ver {isNews ? "Notícia Pública" : "Artigo Público"} ↗
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <label htmlFor="reviewer-input" className="sr-only">
                Nome do Revisor
              </label>
              <input
                id="reviewer-input"
                type="text"
                value={reviewer}
                onChange={(e) => setReviewer(e.target.value)}
                placeholder="Nome do revisor"
                className="rounded border border-amber-300 bg-white px-2.5 py-1 text-xs text-stone-800 shadow-inner focus:border-amber-500 focus:outline-none"
                title="Nome do revisor (E-E-A-T)"
              />
              <button
                type="button"
                onClick={handlePublish}
                disabled={isPublishing || isLocking}
                className="inline-flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
              >
                {isPublishing ? (
                  <>
                    <span className="h-3 w-3 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Publicando...
                  </>
                ) : (
                  <>🚀 Publicar {isNews ? "Notícia (/noticias)" : "Artigo (/blog)"}</>
                )}
              </button>
              <button
                type="button"
                onClick={handleLock}
                disabled={isLocking || isPublishing}
                title="Encerrar sessão segura e bloquear acesso às páginas de rascunho"
                className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-100/70 px-2.5 py-1.5 text-xs font-medium text-amber-900 transition hover:bg-amber-200 disabled:opacity-50"
              >
                {isLocking ? "Bloqueando..." : "🔒 Bloquear"}
              </button>
            </div>
          )}
        </div>
      </div>

      {errorMsg && (
        <div className="mx-auto mt-2 max-w-7xl rounded bg-red-100 px-3 py-1.5 text-xs text-red-800 border border-red-200">
          ⚠️ {errorMsg}
        </div>
      )}
    </aside>
  );
}
