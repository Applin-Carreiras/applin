/**
 * Utilitários de autenticação do Google Identity Services (GSI) para o Applin.
 * Decodifica com segurança o JWT retornado pelo Google e extrai os dados do leitor.
 */

export interface GoogleJwtPayload {
  sub: string;
  email: string;
  name: string;
  picture?: string;
  given_name?: string;
  family_name?: string;
  email_verified?: boolean;
}

export function parseGoogleCredential(credential: string): GoogleJwtPayload | null {
  if (!credential || typeof credential !== "string") return null;

  try {
    const parts = credential.split(".");
    if (parts.length < 2) return null;

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );

    const parsed = JSON.parse(jsonPayload);
    if (!parsed || typeof parsed.email !== "string" || typeof parsed.sub !== "string") {
      return null;
    }

    return parsed as GoogleJwtPayload;
  } catch (err) {
    console.error("[googleAuth] Falha ao decodificar token do Google:", err);
    return null;
  }
}

export function getGoogleClientId(): string {
  return process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID?.trim() || "";
}

export function isGoogleAuthAvailable(): boolean {
  const clientId = getGoogleClientId();
  return Boolean(clientId && !clientId.startsWith("placeholder"));
}
