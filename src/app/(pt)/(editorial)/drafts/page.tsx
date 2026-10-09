import type { Metadata } from "next";
import {
  fetchRemoteArticlesList,
  getBacklogStats,
  listBacklogQueue,
  listDraftArticles,
  listPipelineRuns,
  type BacklogQueueItem,
  type BacklogStats,
  type DraftArticleRecord,
  type PipelineRun,
  type RemoteArticleListItem,
} from "@/lib/editorial/articleService";
import { assertDraftAccess } from "@/lib/editorial/draftGuard";
import EditorialPanelClient, { type EditorialTab } from "./EditorialPanelClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rascunhos Editoriais (Sandbox) | Applin",
  description: "Sandbox seguro de acompanhamento e revisão de artigos e notícias gerados por IA.",
  robots: { index: false, follow: false },
};

interface DraftsHubPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}

const VALID_TABS: EditorialTab[] = ["kanban", "publicados", "calendario", "config"];

function resolveInitialTab(value: string | string[] | undefined): EditorialTab {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (candidate && (VALID_TABS as string[]).includes(candidate)) {
    return candidate as EditorialTab;
  }
  return "kanban";
}

/**
 * Converte um RemoteArticleListItem (lista de publicados) para o formato de
 * card consumido pelo painel (DraftArticleRecord), preservando mídia/datas.
 */
function toDraftRecord(item: RemoteArticleListItem): DraftArticleRecord {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    status: item.status || "published",
    type: item.type,
    cluster: item.cluster,
    category: item.category,
    authorName: item.authorName,
    publishedAt: item.publishedAt,
    updatedAt: item.updatedAt,
    description: item.description,
    excerpt: item.excerpt,
    media: item.media,
  };
}

export default async function DraftsHubPage({ searchParams }: DraftsHubPageProps) {
  // Exige autorização estrita (cookie de sessão válido ou chave de acesso) -> caso contrário retorna 404.
  // Mantém o gate como primeira ação do corpo (Next 16: searchParams é uma Promise, resolvida dentro do guard).
  await assertDraftAccess(searchParams);

  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const initialTab = resolveInitialTab(resolvedSearchParams?.tab);

  // Busca em paralelo todos os dados dos tópicos (tempo real, skipCache/no-store).
  const [
    draftRecords,
    reviewRecords,
    readyRecords,
    publishedList,
    pendingQueue,
    approvedQueue,
    stats,
    pipelineRuns,
  ]: [
    DraftArticleRecord[],
    DraftArticleRecord[],
    DraftArticleRecord[],
    RemoteArticleListItem[],
    { items: BacklogQueueItem[]; total: number },
    { items: BacklogQueueItem[]; total: number },
    BacklogStats | null,
    PipelineRun[],
  ] = await Promise.all([
    listDraftArticles({ status: "draft", limit: 50 }),
    listDraftArticles({ status: "review", limit: 50 }),
    listDraftArticles({ status: "ready_to_publish", limit: 50 }),
    fetchRemoteArticlesList({ status: "published", limit: 50, skipCache: true }),
    listBacklogQueue({ status: "PENDING", limit: 50 }),
    listBacklogQueue({ status: "APPROVED", limit: 50 }),
    getBacklogStats(),
    listPipelineRuns({ limit: 20 }),
  ]);

  // Coluna "Aprovados/Prontos" = ready_to_publish + published (publicados vêm da lista pública).
  const publishedRecords = publishedList.map(toDraftRecord);
  const ready: DraftArticleRecord[] = [...readyRecords, ...publishedRecords];

  // Pautas abertas = PENDING + APPROVED (desduplicado por id).
  const seenPautaIds = new Set<string>();
  const pautas: BacklogQueueItem[] = [...pendingQueue.items, ...approvedQueue.items].filter(
    (item) => {
      if (!item.id || seenPautaIds.has(item.id)) return false;
      seenPautaIds.add(item.id);
      return true;
    },
  );

  return (
    <main className="min-h-screen bg-stone-50">
      <EditorialPanelClient
        initialTab={initialTab}
        drafts={draftRecords}
        inReview={reviewRecords}
        ready={ready}
        published={publishedRecords}
        pautas={pautas}
        stats={stats}
        pipelineRuns={pipelineRuns}
      />
    </main>
  );
}
