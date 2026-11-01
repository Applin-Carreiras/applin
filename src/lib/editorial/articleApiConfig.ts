export function getApiBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://applin.com.br")
    .trim()
    .replace(/\/$/, "");
}

export function getProjectApiKey(): string {
  return (process.env.APPLIN_PROJECT_API_KEY ?? "").trim();
}

export function getWorkspaceId(): string {
  return (process.env.APPLIN_WORKSPACE_ID ?? "").trim();
}

export function buildApiHeaders(): Record<string, string> {
  const apiKey = getProjectApiKey();
  const workspaceId = getWorkspaceId();
  return {
    "Content-Type": "application/json",
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
}
