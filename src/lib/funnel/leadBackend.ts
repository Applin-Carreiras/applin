/**
 * Helper server-side para resolução de endpoints e credenciais do backend de leads.
 * Utilizado exclusivamente em Route Handlers do Next.js (App Router).
 */

export function getLeadBackendUrl(): string {
  return (
    process.env.INTERNAL_API_URL ??
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "https://api.genildoburgos.tech"
  )
    .trim()
    .replace(/\/$/, "");
}

export function getLeadProjectApiKey(): string {
  return (
    process.env.APPLIN_PROJECT_API_KEY ??
    process.env.PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_APPLIN_API_KEY ??
    ""
  ).trim();
}

export function getLeadWorkspaceId(): string {
  return (
    process.env.APPLIN_WORKSPACE_ID ??
    process.env.WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_APPLIN_WORKSPACE_ID ??
    ""
  ).trim();
}

export function buildLeadBackendHeaders(incomingHeaders?: Headers): Record<string, string> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const apiKey = getLeadProjectApiKey();
  if (apiKey) {
    headers["Authorization"] = `Bearer ${apiKey}`;
  }

  const workspaceId = getLeadWorkspaceId();
  if (workspaceId) {
    headers["x-workspace-id"] = workspaceId;
  }

  if (incomingHeaders) {
    const forwardedFor =
      incomingHeaders.get("x-forwarded-for") ||
      incomingHeaders.get("x-real-ip");
    if (forwardedFor) {
      headers["x-forwarded-for"] = forwardedFor;
    }

    const userAgent = incomingHeaders.get("user-agent");
    if (userAgent) {
      headers["user-agent"] = userAgent;
    }
  }

  return headers;
}
