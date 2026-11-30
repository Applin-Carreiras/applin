/**
 * Feature flags server-side do portal.
 *
 * Comentários permanecem implementados e os dados existentes continuam
 * preservados. A reativação exige apenas APPLIN_COMMENTS_ENABLED=true no
 * ambiente do servidor, sem alterar o código editorial ou o DynamoDB.
 */
export function isCommentsFeatureEnabled(): boolean {
  return process.env.APPLIN_COMMENTS_ENABLED === "true";
}
