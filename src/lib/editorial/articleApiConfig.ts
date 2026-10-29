export function getApiBaseUrl(): string {
  return (
    process.env.INTERNAL_API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "https://api.genildoburgos.tech"
  )
    .trim()
    .replace(/\/$/, "");
}

export function getProjectApiKey(): string {
  return (
    process.env.APPLIN_PROJECT_API_KEY ??
    process.env.PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_APPLIN_API_KEY ??
    ""
  ).trim();
}

export function getWorkspaceId(): string {
  return (
    process.env.APPLIN_WORKSPACE_ID ??
    process.env.WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_APPLIN_WORKSPACE_ID ??
    ""
  ).trim();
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
