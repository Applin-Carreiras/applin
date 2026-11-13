import { PutCommand, GetCommand, DeleteCommand } from "@aws-sdk/lib-dynamodb";
import {
  DYNAMO_TABLE_NAME,
  getDynamoDocClient,
  isDynamoConfigured,
} from "./dynamo";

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
