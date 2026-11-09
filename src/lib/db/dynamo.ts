import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  QueryCommand,
  PutCommand,
  type QueryCommandInput,
} from "@aws-sdk/lib-dynamodb";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";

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
