import type { Metadata } from "next";
import { fetchRemoteArticlesList } from "@/lib/editorial/articleService";
import { assertDraftAccess } from "@/lib/editorial/draftGuard";
import DraftsListClient from "./DraftsListClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rascunhos Editoriais (Sandbox) | Applin",
  description: "Sandbox seguro de acompanhamento e revisão de artigos e notícias gerados por IA.",
  robots: { index: false, follow: false },
};

interface DraftsHubPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function DraftsHubPage({ searchParams }: DraftsHubPageProps) {
  // Exige autorização estrita (cookie de sessão válido ou chave de acesso) -> caso contrário retorna 404
  await assertDraftAccess(searchParams);

  // Busca rascunhos e itens em revisão com cache desabilitado (tempo real)
  const [drafts, inReview] = await Promise.all([
    fetchRemoteArticlesList({ status: "draft", limit: 50, skipCache: true }),
    fetchRemoteArticlesList({ status: "review", limit: 50, skipCache: true }),
  ]);

  // Desduplica por id
  const seenIds = new Set<string>();
  const allDrafts = [...inReview, ...drafts].filter((item) => {
    if (!item.id || seenIds.has(item.id)) return false;
    seenIds.add(item.id);
    return true;
  });

  const newsCount = allDrafts.filter(
    (d) => d.type === "news" || d.category === "noticias" || d.cluster === "noticias",
  ).length;
  const blogCount = allDrafts.length - newsCount;

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Cabeçalho do Hub */}
        <header className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900 border border-amber-200">
                  <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                  Sandbox Editorial Protegido
                </span>
                <span className="inline-flex items-center rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-600 border border-stone-200">
                  noindex, nofollow
                </span>
              </div>
              <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
                Rascunhos & Validação de Agentes
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-stone-600">
                Acompanhe e audite os artigos de blog e notícias gerados com autonomia pelos agentes de IA.
                Conteúdos nesta área <strong>não são indexados pelo Google</strong> e <strong>não entram no RSS</strong> até serem revisados e publicados.
              </p>
            </div>

            {/* Métricas rápidas */}
            <div className="flex flex-wrap gap-4 border-l border-stone-200 pl-6">
              <div className="text-center">
                <span className="block text-2xl font-bold text-stone-900">{allDrafts.length}</span>
                <span className="text-xs font-medium text-stone-500">Pendentes</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-bold text-indigo-600">{blogCount}</span>
                <span className="text-xs font-medium text-stone-500">📚 Blog</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-bold text-sky-600">{newsCount}</span>
                <span className="text-xs font-medium text-stone-500">📰 Notícias</span>
              </div>
              <div className="text-center">
                <span className="block text-2xl font-bold text-amber-600">{inReview.length}</span>
                <span className="text-xs font-medium text-stone-500">Em Revisão</span>
              </div>
            </div>
          </div>
        </header>

        {/* Listagem de Rascunhos com Filtros Interativos */}
        <section aria-label="Lista de rascunhos" className="mt-8">
          <DraftsListClient drafts={allDrafts} />
        </section>
      </div>
    </main>
  );
}
