/**
 * AWS Unified Client Layer (Applin)
 * Centraliza e reexporta todos os serviços AWS utilizados pelo portal:
 * - S3: Processamento e upload de mídias/capas WebP com CDN Cloudflare
 * - DynamoDB: Persistência serverless de artigos, revisões e leads
 * - SES: Disparos transacionais de e-mail e boas-vindas
 */

export * from "./s3";
export * from "@/lib/db/dynamo";
export * from "@/lib/mail/sesClient";
