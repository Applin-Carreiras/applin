import { useSyncExternalStore } from "react";
import { parseGoogleCredential } from "@/lib/auth/googleAuth";

/**
 * Store de sessão de usuário para o portal Applin (Etapa 2 - Interface & Casca de Login).
 * Utiliza o localStorage do navegador e useSyncExternalStore do React 19 para permitir
 * transição instantânea de estado visual antes da amarração final com OAuth 2.0 no backend.
 */

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  state?: string;
  city?: string;
  avatarUrl?: string;
  provider: "google" | "local" | "email";
}

const STORAGE_KEY = "applin_user_session_v1";
export const AUTH_CHANGED_EVENT = "applin:auth-session-changed";

let cachedRaw: string | null = null;
let cachedUser: UserProfile | null = null;

export function getCurrentUser(): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedUser = null;
      return null;
    }
    if (raw === cachedRaw) {
      return cachedUser;
    }
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && typeof parsed.email === "string") {
      cachedRaw = raw;
      cachedUser = parsed as UserProfile;
      return cachedUser;
    }
  } catch {
    // falha silenciosa
  }
  return null;
}

function notifyAuthChange() {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT));
  } catch {
    // navegadores legados
  }
}

export function loginWithGoogleMock(customProfile?: Partial<UserProfile>): UserProfile {
  const profile: UserProfile = {
    id: customProfile?.id || "google-user-1029384756",
    name: customProfile?.name || "Genildo Burgos",
    email: customProfile?.email || "genildinho12@gmail.com",
    avatarUrl: customProfile?.avatarUrl,
    provider: "google",
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(profile);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedUser = profile;
    notifyAuthChange();

    // Sincronização em segundo plano com a tabela do DynamoDB
    if (typeof fetch !== "undefined") {
      try {
        const rawSaved = window.localStorage.getItem("applin_saved_articles_v1");
        const localSlugs = rawSaved ? JSON.parse(rawSaved) : [];
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: profile.id,
            action: "sync",
            localSlugs,
            userProfile: profile,
          }),
        }).catch(() => {
          // offline
        });
      } catch {
        // storage restrito
      }
    }
  }

  return profile;
}

/**
 * Realiza o login real com a credencial JWT retornada pelo Google Identity Services (GSI).
 */
export function loginWithGoogleCredential(credential: string): UserProfile | null {
  const payload = parseGoogleCredential(credential);
  if (!payload || !payload.email || !payload.sub) {
    return null;
  }

  const profile: UserProfile = {
    id: `google-${payload.sub}`,
    name: payload.name || payload.email.split("@")[0],
    email: payload.email,
    avatarUrl: payload.picture,
    provider: "google",
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(profile);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedUser = profile;
    notifyAuthChange();

    // Sincronização em segundo plano com a tabela do DynamoDB
    if (typeof fetch !== "undefined") {
      try {
        const rawSaved = window.localStorage.getItem("applin_saved_articles_v1");
        const localSlugs = rawSaved ? JSON.parse(rawSaved) : [];
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: profile.id,
            action: "sync",
            localSlugs,
            userProfile: profile,
          }),
        }).catch(() => {
          // offline
        });
      } catch {
        // storage restrito
      }
    }
  }

  return profile;
}

/**
 * Conecta e inicializa a sessão via Magic Link por e-mail com sincronização em nuvem.
 */
export function loginWithEmailProfile(profile: UserProfile): UserProfile {
  const normalizedProfile: UserProfile = {
    ...profile,
    provider: "email",
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(normalizedProfile);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedUser = normalizedProfile;
    notifyAuthChange();

    // Sincronização em segundo plano dos artigos salvos com o DynamoDB
    if (typeof fetch !== "undefined") {
      try {
        const rawSaved = window.localStorage.getItem("applin_saved_articles_v1");
        const localSlugs = rawSaved ? JSON.parse(rawSaved) : [];
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: normalizedProfile.id,
            action: "sync",
            localSlugs,
            userProfile: normalizedProfile,
          }),
        }).catch(() => {
          // offline
        });
      } catch {
        // storage restrito
      }
    }
  }

  return normalizedProfile;
}

/**
 * Atualiza campos do perfil do usuário atual (ex: Estado, Cidade, Nome)
 * e persiste no localStorage e sincronização com backend.
 */
export function updateUserProfile(partial: Partial<UserProfile>): UserProfile | null {
  const current = getCurrentUser();
  if (!current) return null;

  const updated: UserProfile = {
    ...current,
    ...partial,
  };

  if (typeof window !== "undefined") {
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedUser = updated;
    notifyAuthChange();

    // Sincronização em segundo plano
    if (typeof fetch !== "undefined") {
      try {
        const rawSaved = window.localStorage.getItem("applin_saved_articles_v1");
        const localSlugs = rawSaved ? JSON.parse(rawSaved) : [];
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: updated.id,
            action: "sync",
            localSlugs,
            userProfile: updated,
          }),
        }).catch(() => {
          // offline
        });
      } catch {
        // storage restrito
      }
    }
  }

  return updated;
}

export function logout(): void {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem("applin_saved_articles_v1");
    window.localStorage.removeItem("applin_reading_history_v1");
    cachedRaw = null;
    cachedUser = null;
    notifyAuthChange();
    try {
      window.dispatchEvent(new CustomEvent("applin:saved-articles-changed"));
      window.dispatchEvent(new CustomEvent("applin:reading-history-changed"));
    } catch {
      // safe fallback
    }
  }
}

export function subscribeAuth(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_CHANGED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(AUTH_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useCurrentUser(): UserProfile | null {
  return useSyncExternalStore(
    subscribeAuth,
    getCurrentUser,
    () => null
  );
}
