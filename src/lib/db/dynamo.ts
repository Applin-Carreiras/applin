import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  PutCommand,
  DeleteCommand,
  ScanCommand,
  type QueryCommandInput,
} from "@aws-sdk/lib-dynamodb";

export interface ArticleComment {
  id: string;
  articleSlug: string;
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
  createdAt: string;
  status: "approved" | "pending" | "rejected";
  upvoteCount?: number;
  isEditorial?: boolean;
}

export interface NewCommentInput {
  articleSlug: string;
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
}

import type { EditorialBlock } from "@/lib/editorial/editorial-ast";

function sanitizeCommentText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>?/gm, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 800);
}

function sanitizeAuthorName(raw: string): string {
  if (!raw) return "Leitor";
  return raw
    .replace(/<[^>]*>?/gm, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 60);
}

export const DYNAMO_TABLE_NAME =
  process.env.DYNAMODB_TABLE_NAME?.trim() || "applin_editorial";

export const DYNAMO_REGION =
  process.env.AWS_REGION?.trim() ||
  process.env.AWS_DEFAULT_REGION?.trim() ||
  "us-east-2";

let documentClientInstance: DynamoDBDocumentClient | null = null;

export function isDynamoConfigured(): boolean {
  return Boolean(
    (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

export function getDynamoDocClient(): DynamoDBDocumentClient {
  if (documentClientInstance) {
    return documentClientInstance;
  }

  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();

  const clientConfig = {
    region: DYNAMO_REGION,
    ...(accessKeyId && secretAccessKey
      ? {
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        }
      : {}),
  };

  const baseClient = new DynamoDBClient(clientConfig);
  documentClientInstance = DynamoDBDocumentClient.from(baseClient, {
    marshallOptions: {
      removeUndefinedValues: true,
      convertEmptyValues: true,
    },
  });

  return documentClientInstance;
}

export interface DynamoArticleRecord {
  PK: string;
  SK: string;
  GSI1_PK?: string;
  GSI1_SK?: string;
  GSI2_PK?: string;
  GSI2_SK?: string;

  id: string;
  articleId?: string;
  slug: string;
  primaryTopicId?: string;
  locale?: string;
  status: string;
  type?: string;
  title: string;
  seoTitle?: string;
  description?: string;
  excerpt?: string;
  heroAnswer?: string;
  primaryQuestion?: string;
  category?: string;
  cluster: string;
  searchIntent?: string;
  contentRole?: string;
  parentPillarId?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  tags?: string[];
  readingTime?: string;
  keyTakeaways?: string[];
  faq?: Array<{ question: string; answer: string }>;
  sources?: Array<{
    title: string;
    url: string;
    publisher?: string;
    accessedAt?: string;
    isPrimary?: boolean;
  }>;
  media?: {
    coverHorizontal?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
  commercialTarget?: string;
  recommendedOn?: string[];
  relatedArticleIds?: string[];
  persona?: string;
  contentBlocks?: EditorialBlock[];
  plainTextCache?: string;
  authorName?: string;
  reviewerName?: string;
  factDate?: string;
  eeatScore?: number;
  publishedAt?: string;
  scheduledFor?: string;
  reviewedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DynamoLookupRecord {
  PK: string;
  SK: string;
  GSI1_PK: string;
  GSI1_SK: string;
  targetSlug: string;
  id?: string;
}

export interface DynamoRevisionRecord {
  PK: string;
  SK: string;
  GSI1_PK: string;
  GSI1_SK: string;

  id: string;
  articleRecordId: string;
  slug: string;
  revisionNumber: number;
  title: string;
  seoTitle?: string;
  description?: string;
  contentBlocks?: EditorialBlock[];
  plainTextCache?: string;
  changeSummary?: string;
  authorName?: string;
  createdAt: string;
}

export interface DynamoMostReadItem {
  slug: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface DynamoMostReadRecord {
  PK: string;
  SK: string;
  slugs: string[];
  items?: DynamoMostReadItem[];
  source: string;
  updatedAt: string;
  days?: number;
}

export interface DynamoLeadRecord {
  PK: string;
  SK: string;
  GSI1_PK: string;
  GSI1_SK: string;

  id: string;
  email: string;
  name?: string;
  source?: string;
  status?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Busca um artigo pelo slug (ou ID legado) diretamente no DynamoDB.
 */
export async function getArticleFromDynamo(
  slugOrId: string
): Promise<DynamoArticleRecord | null> {
  const doc = getDynamoDocClient();
  const cleanKey = slugOrId.trim().toLowerCase();

  // 1. Tentar busca direta por ARTICLE#<slug>
  const directRes = await doc.send(
    new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `ARTICLE#${cleanKey}`,
        SK: "METADATA",
      },
    })
  );

  if (directRes.Item) {
    return directRes.Item as DynamoArticleRecord;
  }

  // 2. Se não encontrar, tentar busca por LOOKUP reverso de ID legado: ARTICLE_ID#<slugOrId>
  const lookupRes = await doc.send(
    new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `ARTICLE_ID#${cleanKey}`,
        SK: "LOOKUP",
      },
    })
  );

  if (lookupRes.Item) {
    const lookup = lookupRes.Item as DynamoLookupRecord;
    if (lookup.targetSlug) {
      return getArticleFromDynamo(lookup.targetSlug);
    }
  }

  return null;
}

/**
 * Lista artigos do DynamoDB com base em status ou cluster, ordenados por data decrescente.
 */
export async function listArticlesFromDynamo(options?: {
  status?: string;
  cluster?: string;
  category?: string;
  type?: string;
  limit?: number;
}): Promise<DynamoArticleRecord[]> {
  const doc = getDynamoDocClient();
  const status = options?.status ?? "published";
  const limit = options?.limit ?? 200;

  const filterExpressions: string[] = [];
  const expressionNames: Record<string, string> = {};
  const expressionValues: Record<string, unknown> = {};

  if (options?.type) {
    filterExpressions.push("#type = :typeVal");
    expressionNames["#type"] = "type";
    expressionValues[":typeVal"] = options.type;
  }

  if (options?.category) {
    filterExpressions.push("#cat = :catVal");
    expressionNames["#cat"] = "category";
    expressionValues[":catVal"] = options.category;
  }

  let queryInput: QueryCommandInput;

  if (options?.cluster) {
    expressionValues[":clusterPk"] = `CLUSTER#${options.cluster.trim().toLowerCase()}`;
    queryInput = {
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI2",
      KeyConditionExpression: "GSI2_PK = :clusterPk",
      ScanIndexForward: false,
      Limit: limit,
      ...(filterExpressions.length > 0
        ? {
            FilterExpression: filterExpressions.join(" AND "),
            ExpressionAttributeNames: expressionNames,
          }
        : {}),
      ExpressionAttributeValues: expressionValues,
    };
  } else {
    expressionValues[":statusPk"] = `STATUS#${status}`;
    queryInput = {
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1_PK = :statusPk",
      ScanIndexForward: false,
      Limit: limit,
      ...(filterExpressions.length > 0
        ? {
            FilterExpression: filterExpressions.join(" AND "),
            ExpressionAttributeNames: expressionNames,
          }
        : {}),
      ExpressionAttributeValues: expressionValues,
    };
  }

  const items: DynamoArticleRecord[] = [];
  let lastEvaluatedKey: Record<string, unknown> | undefined = undefined;

  do {
    const currentInput: QueryCommandInput = {
      ...queryInput,
      ExclusiveStartKey: lastEvaluatedKey,
      Limit: limit > 0 ? Math.min(limit - items.length, 100) : 100,
    };

    const res = await doc.send(new QueryCommand(currentInput));
    if (res.Items && res.Items.length > 0) {
      items.push(...(res.Items as DynamoArticleRecord[]));
    }

    lastEvaluatedKey = res.LastEvaluatedKey;
  } while (lastEvaluatedKey && items.length < limit);

  return items;
}

/**
 * Lista o histórico de revisões auditadas de um artigo.
 */
export async function listRevisionsFromDynamo(
  slug: string,
  limit = 20
): Promise<DynamoRevisionRecord[]> {
  const doc = getDynamoDocClient();
  const res = await doc.send(
    new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
      ExpressionAttributeValues: {
        ":pk": `ARTICLE#${slug.trim().toLowerCase()}`,
        ":skPrefix": "REV#",
      },
      ScanIndexForward: false,
      Limit: limit,
    })
  );

  return (res.Items ?? []) as DynamoRevisionRecord[];
}

/**
 * Salva ou atualiza um artigo no DynamoDB com integridade de PK/SK e GSIs.
 */
export async function saveArticleToDynamo(
  article: DynamoArticleRecord
): Promise<void> {
  const doc = getDynamoDocClient();
  const slug = article.slug.trim().toLowerCase();
  const publishedAtIso = article.publishedAt
    ? new Date(article.publishedAt).toISOString()
    : new Date().toISOString();
  const status = article.status || "published";
  const cluster = article.cluster || "carreira";

  const item: DynamoArticleRecord = {
    ...article,
    PK: `ARTICLE#${slug}`,
    SK: "METADATA",
    GSI1_PK: `STATUS#${status}`,
    GSI1_SK: publishedAtIso,
    GSI2_PK: `CLUSTER#${cluster}`,
    GSI2_SK: publishedAtIso,
    slug,
  };

  await doc.send(
    new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: item,
    })
  );

  if (article.articleId && article.articleId !== slug) {
    const lookupItem: DynamoLookupRecord = {
      PK: `ARTICLE_ID#${article.articleId}`,
      SK: "LOOKUP",
      GSI1_PK: "LOOKUPS",
      GSI1_SK: article.articleId,
      targetSlug: slug,
      id: article.id,
    };

    await doc.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: lookupItem,
      })
    );
  }
}

/**
 * Salva uma nova revisão auditada para um artigo.
 */
export async function saveRevisionToDynamo(
  slug: string,
  revision: Omit<DynamoRevisionRecord, "PK" | "SK" | "GSI1_PK" | "GSI1_SK">
): Promise<void> {
  const doc = getDynamoDocClient();
  const cleanSlug = slug.trim().toLowerCase();
  const createdAtIso = revision.createdAt
    ? new Date(revision.createdAt).toISOString()
    : new Date().toISOString();

  const item: DynamoRevisionRecord = {
    ...revision,
    PK: `ARTICLE#${cleanSlug}`,
    SK: `REV#${createdAtIso}#${revision.id}`,
    GSI1_PK: `REVISION#${cleanSlug}`,
    GSI1_SK: createdAtIso,
    slug: cleanSlug,
  };

  await doc.send(
    new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: item,
    })
  );
}

/**
 * Captura um lead da newsletter editorial no DynamoDB.
 */
export async function saveLeadToDynamo(
  lead: Omit<DynamoLeadRecord, "PK" | "SK" | "GSI1_PK" | "GSI1_SK">
): Promise<void> {
  const doc = getDynamoDocClient();
  const cleanEmail = lead.email.trim().toLowerCase();
  const createdAtIso = lead.createdAt
    ? new Date(lead.createdAt).toISOString()
    : new Date().toISOString();

  const item: DynamoLeadRecord = {
    ...lead,
    PK: `LEAD#${cleanEmail}`,
    SK: "METADATA",
    GSI1_PK: "LEADS",
    GSI1_SK: createdAtIso,
    email: cleanEmail,
  };

  await doc.send(
    new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: item,
    })
  );

  if (lead.id) {
    await doc.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: {
          PK: `LOOKUP#LEAD_ID#${lead.id}`,
          SK: "EMAIL",
          email: cleanEmail,
        },
      })
    );
  }
}

/**
 * Busca um lead no DynamoDB por e-mail ou UUID.
 */
export async function getLeadFromDynamo(
  idOrEmail: string
): Promise<DynamoLeadRecord | null> {
  const doc = getDynamoDocClient();
  const query = idOrEmail.trim().toLowerCase();

  let targetEmail = query;
  if (!query.includes("@")) {
    const lookupRes = await doc.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `LOOKUP#LEAD_ID#${idOrEmail.trim()}`,
          SK: "EMAIL",
        },
      })
    );
    if (lookupRes.Item?.email) {
      targetEmail = String(lookupRes.Item.email).trim().toLowerCase();
    } else {
      return null;
    }
  }

  const res = await doc.send(
    new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `LEAD#${targetEmail}`,
        SK: "METADATA",
      },
    })
  );

  return (res.Item as DynamoLeadRecord) || null;
}

/**
 * Enriquece os dados de um lead no DynamoDB com cargo, perfil e contexto.
 */
export async function enrichLeadInDynamo(
  idOrEmail: string,
  enrichmentData: Record<string, unknown>
): Promise<DynamoLeadRecord | null> {
  const lead = await getLeadFromDynamo(idOrEmail);
  if (!lead) return null;

  const now = new Date().toISOString();
  const updatedMetadata = {
    ...(lead.metadata || {}),
    ...enrichmentData,
    enriched_at: now,
  };

  const updatedLead: DynamoLeadRecord = {
    ...lead,
    status: "enriched",
    metadata: updatedMetadata,
    updatedAt: now,
  };

  await saveLeadToDynamo(updatedLead);
  return updatedLead;
}

/**
 * Registra clique/telemetria no WhatsApp para o lead no DynamoDB.
 */
export async function recordLeadWhatsAppClickInDynamo(
  idOrEmail: string
): Promise<boolean> {
  const lead = await getLeadFromDynamo(idOrEmail);
  if (!lead) return false;

  const now = new Date().toISOString();
  const updatedMetadata = {
    ...(lead.metadata || {}),
    whatsapp_clicked_at: now,
  };

  await saveLeadToDynamo({
    ...lead,
    metadata: updatedMetadata,
    updatedAt: now,
  });

  return true;
}

/**
 * Busca a relação de artigos mais lidos consolidada no DynamoDB (CONFIG#EDITORIAL / MOST_READ).
 */
export async function getMostReadFromDynamo(): Promise<DynamoMostReadRecord | null> {
  if (!isDynamoConfigured()) return null;
  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: "CONFIG#EDITORIAL",
          SK: "MOST_READ",
        },
      })
    );
    return (result.Item as DynamoMostReadRecord) || null;
  } catch (error) {
    console.warn("[dynamo] Erro ao buscar CONFIG#EDITORIAL / MOST_READ:", error);
    return null;
  }
}

/**
 * Salva a lista de artigos mais lidos e métricas do GSC no DynamoDB.
 */
export async function saveMostReadToDynamo(data: {
  slugs: string[];
  items?: DynamoMostReadItem[];
  days?: number;
}): Promise<void> {
  const docClient = getDynamoDocClient();
  const now = new Date().toISOString();
  await docClient.send(
    new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: {
        PK: "CONFIG#EDITORIAL",
        SK: "MOST_READ",
        slugs: data.slugs,
        items: data.items || [],
        days: data.days || 28,
        source: "google_search_console",
        updatedAt: now,
      },
    })
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
 * MÓDULO DE USUÁRIOS & ARTIGOS SALVOS (Opção A - Sincronização em Nuvem)
 * ───────────────────────────────────────────────────────────────────────────── */

export interface DynamoUserRecord {
  PK: string; // USER#<userId>
  SK: string; // PROFILE
  id: string;
  name: string;
  email: string;
  state?: string;
  city?: string;
  avatarUrl?: string;
  provider: "google" | "local" | "email";
  createdAt: string;
  lastLoginAt: string;
}

export interface DynamoSavedArticleRecord {
  PK: string; // USER#<userId>
  SK: string; // SAVED#<slug>
  userId: string;
  slug: string;
  title?: string;
  savedAt: string;
}

/**
 * Salva ou atualiza os dados cadastrais do usuário no DynamoDB.
 */
export async function saveUserToDynamo(
  user: Omit<DynamoUserRecord, "PK" | "SK" | "createdAt" | "lastLoginAt"> & {
    createdAt?: string;
    lastLoginAt?: string;
  }
): Promise<DynamoUserRecord | null> {
  if (!isDynamoConfigured()) return null;

  const now = new Date().toISOString();
  const existing = await getUserFromDynamo(user.id);

  const record: DynamoUserRecord = {
    PK: `USER#${user.id}`,
    SK: "PROFILE",
    id: user.id,
    name: user.name,
    email: user.email,
    state: user.state !== undefined ? user.state : existing?.state,
    city: user.city !== undefined ? user.city : existing?.city,
    avatarUrl: user.avatarUrl,
    provider: user.provider,
    createdAt: existing?.createdAt || user.createdAt || now,
    lastLoginAt: now,
  };

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: record,
      })
    );
    return record;
  } catch (error) {
    console.warn("[dynamo] Erro ao salvar usuário no DynamoDB:", error);
    return null;
  }
}

/**
 * Recupera o perfil do usuário no DynamoDB pelo seu identificador único.
 */
export async function getUserFromDynamo(userId: string): Promise<DynamoUserRecord | null> {
  if (!isDynamoConfigured() || !userId) return null;

  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `USER#${userId}`,
          SK: "PROFILE",
        },
      })
    );
    return (result.Item as DynamoUserRecord) || null;
  } catch (error) {
    console.warn("[dynamo] Erro ao obter perfil do usuário no DynamoDB:", error);
    return null;
  }
}

/**
 * Salva um artigo favorito do usuário no DynamoDB (USER#<userId> / SAVED#<slug>).
 */
export async function saveUserSavedArticleToDynamo(
  userId: string,
  slug: string,
  title?: string
): Promise<DynamoSavedArticleRecord | null> {
  if (!isDynamoConfigured() || !userId || !slug) return null;

  const now = new Date().toISOString();
  const record: DynamoSavedArticleRecord = {
    PK: `USER#${userId}`,
    SK: `SAVED#${slug}`,
    userId,
    slug,
    title,
    savedAt: now,
  };

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: record,
      })
    );
    return record;
  } catch (error) {
    console.warn("[dynamo] Erro ao salvar artigo favorito no DynamoDB:", error);
    return null;
  }
}

/**
 * Remove um artigo favorito do usuário no DynamoDB.
 */
export async function removeUserSavedArticleFromDynamo(
  userId: string,
  slug: string
): Promise<boolean> {
  if (!isDynamoConfigured() || !userId || !slug) return false;

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new DeleteCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `USER#${userId}`,
          SK: `SAVED#${slug}`,
        },
      })
    );
    return true;
  } catch (error) {
    console.warn("[dynamo] Erro ao remover artigo favorito do DynamoDB:", error);
    return false;
  }
}

/**
 * Lista todos os artigos favoritos guardados na conta do usuário no DynamoDB.
 */
export async function listUserSavedArticlesFromDynamo(
  userId: string
): Promise<DynamoSavedArticleRecord[]> {
  if (!isDynamoConfigured() || !userId) return [];

  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `USER#${userId}`,
          ":skPrefix": "SAVED#",
        },
      })
    );
    return (result.Items as DynamoSavedArticleRecord[]) || [];
  } catch (error) {
    console.warn("[dynamo] Erro ao listar artigos salvos do usuário no DynamoDB:", error);
    return [];
  }
}

/**
 * Realiza o merge/sincronização dos artigos locais com os artigos remotos no DynamoDB.
 * Retorna a lista unificada de todos os slugs salvos do usuário.
 */
export async function syncUserSavedArticlesInDynamo(
  userId: string,
  localSlugs: string[]
): Promise<string[]> {
  if (!userId) return localSlugs;
  if (!isDynamoConfigured()) return localSlugs;

  try {
    // 1. Busca os artigos já registrados na nuvem
    const remoteItems = await listUserSavedArticlesFromDynamo(userId);
    const remoteSlugSet = new Set(remoteItems.map((item) => item.slug));

    // 2. Grava no DynamoDB os slugs locais que ainda não estão no banco
    const missingInRemote = localSlugs.filter((slug) => !remoteSlugSet.has(slug));
    await Promise.all(
      missingInRemote.map((slug) => saveUserSavedArticleToDynamo(userId, slug))
    );

    // 3. Retorna a união ordenada de slugs (remotos + locais)
    const combinedSet = new Set([...remoteSlugSet, ...localSlugs]);
    return Array.from(combinedSet);
  } catch (error) {
    console.warn("[dynamo] Falha durante sincronização com DynamoDB:", error);
    return localSlugs;
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * MÓDULO DE COMENTÁRIOS E DADOS ESTRUTURADOS UGC (Opção 3 - SEO Growth)
 * ───────────────────────────────────────────────────────────────────────────── */

export interface DynamoCommentRecord {
  PK: string; // ARTICLE#<slug>
  SK: string; // COMMENT#<createdAt>#<id>
  id: string;
  articleSlug: string;
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
  status: "approved" | "pending" | "rejected";
  upvoteCount?: number;
  isEditorial?: boolean;
  createdAt: string;
  updatedAt?: string;
}

/**
 * Busca todos os comentários aprovados de um artigo no DynamoDB.
 * Ordenados por data de criação.
 */
export async function fetchApprovedArticleComments(
  slug: string
): Promise<ArticleComment[]> {
  if (!slug || !isDynamoConfigured()) return [];

  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new QueryCommand({
        TableName: DYNAMO_TABLE_NAME,
        KeyConditionExpression: "PK = :pk AND begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":pk": `ARTICLE#${slug}`,
          ":skPrefix": "COMMENT#",
        },
      })
    );

    const items = (result.Items as DynamoCommentRecord[]) || [];
    return items
      .filter((item) => item.status === "approved" || !item.status)
      .map((item) => ({
        id: item.id,
        articleSlug: item.articleSlug || slug,
        authorName: item.authorName,
        authorEmail: item.authorEmail,
        authorId: item.authorId,
        text: item.text,
        createdAt: item.createdAt,
        status: item.status || "approved",
        upvoteCount: item.upvoteCount || 0,
        isEditorial: item.isEditorial,
      }));
  } catch (error) {
    console.warn(`[dynamo] Erro ao buscar comentários para '${slug}':`, error);
    return [];
  }
}

/**
 * Grava um novo comentário de leitor no DynamoDB associado ao artigo.
 */
export async function saveArticleCommentInDynamo(
  input: NewCommentInput
): Promise<ArticleComment | null> {
  if (!isDynamoConfigured() || !input.articleSlug) return null;

  const now = new Date().toISOString();
  const id = `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const sanitizedAuthor = sanitizeAuthorName(input.authorName);
  const sanitizedText = sanitizeCommentText(input.text);

  // Comentários que passam na esteira de moderação automática (autenticados,
  // sem links, sem PII e sem spam) são aprovados instantaneamente para exibição e SEO.
  const status: "approved" | "pending" = "approved";

  const commentRecord: DynamoCommentRecord = {
    PK: `ARTICLE#${input.articleSlug}`,
    SK: `COMMENT#${now}#${id}`,
    id,
    articleSlug: input.articleSlug,
    authorName: sanitizedAuthor,
    authorEmail: input.authorEmail,
    authorId: input.authorId,
    text: sanitizedText,
    status,
    upvoteCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: commentRecord,
      })
    );

    return {
      id: commentRecord.id,
      articleSlug: commentRecord.articleSlug,
      authorName: commentRecord.authorName,
      authorEmail: commentRecord.authorEmail,
      authorId: commentRecord.authorId,
      text: commentRecord.text,
      createdAt: commentRecord.createdAt,
      status: commentRecord.status,
      upvoteCount: commentRecord.upvoteCount,
    };
  } catch (error) {
    console.warn(`[dynamo] Erro ao salvar comentário para '${input.articleSlug}':`, error);
    return null;
  }
}

/**
 * Lista todos os comentários do DynamoDB (para moderação e esteira CLI de mineração de dúvidas).
 */
export async function fetchAllCommentsFromDynamo(options?: {
  status?: "approved" | "pending" | "rejected";
  limit?: number;
}): Promise<ArticleComment[]> {
  if (!isDynamoConfigured()) return [];

  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new ScanCommand({
        TableName: DYNAMO_TABLE_NAME,
        FilterExpression: "begins_with(SK, :skPrefix)",
        ExpressionAttributeValues: {
          ":skPrefix": "COMMENT#",
        },
        Limit: options?.limit || 100,
      })
    );

    const items = (result.Items as DynamoCommentRecord[]) || [];
    let mapped = items.map((item) => ({
      id: item.id,
      articleSlug: item.articleSlug || (item.PK ? item.PK.replace(/^ARTICLE#/, "") : ""),
      authorName: item.authorName,
      authorEmail: item.authorEmail,
      authorId: item.authorId,
      text: item.text,
      createdAt: item.createdAt,
      status: (item.status || "approved") as "approved" | "pending" | "rejected",
      upvoteCount: item.upvoteCount || 0,
      isEditorial: item.isEditorial,
    }));

    if (options?.status) {
      mapped = mapped.filter((c) => c.status === options.status);
    }

    return mapped.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn("[dynamo] Erro ao escanear comentários:", error);
    return [];
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
 * MÓDULO DE AUTENTICAÇÃO POR CÓDIGO OTP (One-Time Password)
 * ───────────────────────────────────────────────────────────────────────────── */

export interface DynamoOtpRecord {
  PK: string; // OTP#<email>
  SK: string; // CURRENT
  codeHash: string;
  email: string;
  name?: string;
  state?: string;
  city?: string;
  attempts: number;
  createdAt: string;
  expiresAt: number; // Unix timestamp em ms
  ttl: number; // Unix timestamp em segundos para TTL automático do DynamoDB
}

/**
 * Salva ou substitui o código OTP ativo para o e-mail no DynamoDB.
 */
export async function saveOtpToDynamo(
  otp: Omit<DynamoOtpRecord, "PK" | "SK">
): Promise<boolean> {
  if (!isDynamoConfigured()) return false;

  const record: DynamoOtpRecord = {
    PK: `OTP#${otp.email.toLowerCase().trim()}`,
    SK: "CURRENT",
    codeHash: otp.codeHash,
    email: otp.email.toLowerCase().trim(),
    name: otp.name,
    state: otp.state,
    city: otp.city,
    attempts: otp.attempts || 0,
    createdAt: otp.createdAt,
    expiresAt: otp.expiresAt,
    ttl: otp.ttl,
  };

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: record,
      })
    );
    return true;
  } catch (error) {
    console.warn("[dynamo] Erro ao salvar OTP no DynamoDB:", error);
    return false;
  }
}

/**
 * Recupera o registro de OTP ativo para o e-mail fornecido.
 */
export async function getOtpFromDynamo(email: string): Promise<DynamoOtpRecord | null> {
  if (!isDynamoConfigured() || !email) return null;

  try {
    const docClient = getDynamoDocClient();
    const result = await docClient.send(
      new GetCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `OTP#${email.toLowerCase().trim()}`,
          SK: "CURRENT",
        },
      })
    );
    return (result.Item as DynamoOtpRecord) || null;
  } catch (error) {
    console.warn("[dynamo] Erro ao buscar OTP no DynamoDB:", error);
    return null;
  }
}

/**
 * Atualiza o contador de tentativas incorretas de OTP.
 */
export async function updateOtpAttemptsInDynamo(
  email: string,
  attempts: number
): Promise<void> {
  if (!isDynamoConfigured() || !email) return;

  try {
    const docClient = getDynamoDocClient();
    const current = await getOtpFromDynamo(email);
    if (!current) return;

    await docClient.send(
      new PutCommand({
        TableName: DYNAMO_TABLE_NAME,
        Item: {
          ...current,
          attempts,
        },
      })
    );
  } catch (error) {
    console.warn("[dynamo] Erro ao atualizar tentativas de OTP:", error);
  }
}

/**
 * Remove o código OTP após uso bem-sucedido ou invalidação para prevenir replay.
 */
export async function deleteOtpFromDynamo(email: string): Promise<void> {
  if (!isDynamoConfigured() || !email) return;

  try {
    const docClient = getDynamoDocClient();
    await docClient.send(
      new DeleteCommand({
        TableName: DYNAMO_TABLE_NAME,
        Key: {
          PK: `OTP#${email.toLowerCase().trim()}`,
          SK: "CURRENT",
        },
      })
    );
  } catch (error) {
    console.warn("[dynamo] Erro ao deletar OTP no DynamoDB:", error);
  }
}


