import { GetCommand, PutCommand, QueryCommand } from "@aws-sdk/lib-dynamodb";
import {
  DYNAMO_TABLE_NAME,
  getDynamoDocClient,
  isDynamoConfigured,
} from "./dynamo.ts";

export interface DynamoWebStoryRecord {
  PK: string;
  SK: string;
  GSI1_PK: string;
  GSI1_SK: string;
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published" | "archived";
  locale: "pt-BR";
  category: string;
  authorName: string;
  sourceSlug?: string;
  sourceType?: "article" | "news";
  posterPortraitUrl: string;
  posterSquareUrl?: string;
  posterLandscapeUrl?: string;
  publisherLogoUrl?: string;
  outlinkUrl: string;
  outlinkLabel: string;
  slides: Array<{
    id: string;
    kicker?: string;
    title: string;
    text: string;
    imageUrl: string;
    imageAlt: string;
    layout?: "bottom" | "center";
  }>;
  publishedAt: string;
  updatedAt: string;
}

/**
 * Busca um Web Story pelo slug no DynamoDB (isolado de ARTICLE# via prefixo WEB_STORY#).
 */
export async function getWebStoryFromDynamo(
  slug: string,
): Promise<DynamoWebStoryRecord | null> {
  if (!isDynamoConfigured()) return null;
  const doc = getDynamoDocClient();
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  const res = await doc.send(
    new GetCommand({
      TableName: DYNAMO_TABLE_NAME,
      Key: {
        PK: `WEB_STORY#${cleanSlug}`,
        SK: "METADATA",
      },
    }),
  );

  return (res.Item as DynamoWebStoryRecord) || null;
}

/**
 * Lista Web Stories do DynamoDB por status, ordenados por data decrescente.
 */
export async function listWebStoriesFromDynamo(options?: {
  status?: "draft" | "published" | "archived";
  limit?: number;
}): Promise<DynamoWebStoryRecord[]> {
  if (!isDynamoConfigured()) return [];
  const doc = getDynamoDocClient();
  const status = options?.status ?? "published";
  const limit = options?.limit ?? 50;

  const res = await doc.send(
    new QueryCommand({
      TableName: DYNAMO_TABLE_NAME,
      IndexName: "GSI1",
      KeyConditionExpression: "GSI1_PK = :statusPk",
      ExpressionAttributeValues: {
        ":statusPk": `WEB_STORY_STATUS#${status}`,
      },
      ScanIndexForward: false,
      Limit: limit,
    }),
  );

  return (res.Items ?? []) as DynamoWebStoryRecord[];
}

/**
 * Salva ou atualiza um Web Story no DynamoDB.
 */
export async function saveWebStoryToDynamo(
  story: Omit<DynamoWebStoryRecord, "PK" | "SK" | "GSI1_PK" | "GSI1_SK">,
): Promise<void> {
  const doc = getDynamoDocClient();
  const cleanSlug = story.slug.trim().toLowerCase();
  const publishedAtIso = story.publishedAt
    ? new Date(story.publishedAt).toISOString()
    : new Date().toISOString();
  const status = story.status || "published";

  const item: DynamoWebStoryRecord = {
    ...story,
    slug: cleanSlug,
    publishedAt: publishedAtIso,
    updatedAt: story.updatedAt || new Date().toISOString(),
    PK: `WEB_STORY#${cleanSlug}`,
    SK: "METADATA",
    GSI1_PK: `WEB_STORY_STATUS#${status}`,
    GSI1_SK: `${publishedAtIso}#${cleanSlug}`,
  };

  await doc.send(
    new PutCommand({
      TableName: DYNAMO_TABLE_NAME,
      Item: item,
    }),
  );
}
