import { useSyncExternalStore } from "react";
import { getCurrentUser } from "@/lib/auth/authStore";

/**
 * Gerenciamento de artigos salvos (favoritos) restrito a leitores cadastrados.
 * Não armazena dados para usuários deslogados / anônimos.
 * Leitores autenticados têm seus favoritos sincronizados com o DynamoDB.
 */

const STORAGE_KEY = "applin_saved_articles_v1";
export const SAVED_ARTICLES_EVENT = "applin:saved-articles-changed";

const EMPTY_SLUGS: string[] = [];
let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SLUGS;

export function getSavedArticleSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_SLUGS;

  // Bloqueio estrito: usuários deslogados não possuem artigos salvos
  const currentUser = getCurrentUser();
  if (!currentUser) {
    cachedRaw = null;
    cachedParsed = EMPTY_SLUGS;
    return EMPTY_SLUGS;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = EMPTY_SLUGS;
      return EMPTY_SLUGS;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is string => typeof item === "string" && item.trim().length > 0
      );
      cachedRaw = raw;
      cachedParsed = valid;
      return valid;
    }
  } catch {
    // Falha silenciosa em caso de restrições de storage no navegador
  }
  return EMPTY_SLUGS;
}

export function isArticleSaved(slug: string): boolean {
  if (!slug || typeof window === "undefined") return false;
  const currentUser = getCurrentUser();
  if (!currentUser) return false;
  const slugs = getSavedArticleSlugs();
  return slugs.includes(slug);
}

function notifyChange() {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(SAVED_ARTICLES_EVENT));
  } catch {
    // navegadores antigos
  }
}

/**
 * Salva um slug nos favoritos.
 * Bloqueado para usuários deslogados — requer autenticação.
 */
export function saveArticleSlug(slug: string): boolean {
  if (!slug || typeof window === "undefined") return false;

  const user = getCurrentUser();
  if (!user) {
    // Bloqueio estrito: não salva nada localmente para usuários anônimos
    return false;
  }

  try {
    const slugs = getSavedArticleSlugs();
    if (!slugs.includes(slug)) {
      const updated = [slug, ...slugs];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      cachedRaw = JSON.stringify(updated);
      cachedParsed = updated;
      notifyChange();

      // Sincronização em nuvem no DynamoDB
      if (typeof fetch !== "undefined") {
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            action: "save",
            slug,
          }),
        }).catch(() => {
          // Mantém resiliência caso o usuário esteja temporariamente offline
        });
      }

      return true;
    }
  } catch {
    // storage cheio ou restrito
  }
  return false;
}

/**
 * Remove um slug dos favoritos.
 * Bloqueado para usuários deslogados.
 */
export function removeSavedArticleSlug(slug: string): boolean {
  if (!slug || typeof window === "undefined") return false;

  const user = getCurrentUser();
  if (!user) return false;

  try {
    const slugs = getSavedArticleSlugs();
    if (slugs.includes(slug)) {
      const updated = slugs.filter((s) => s !== slug);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      cachedRaw = JSON.stringify(updated);
      cachedParsed = updated;
      notifyChange();

      // Exclusão no DynamoDB
      if (typeof fetch !== "undefined") {
        fetch("/api/user/saved", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            slug,
          }),
        }).catch(() => {
          // Falha silenciosa
        });
      }

      return true;
    }
  } catch {
    // storage restrito
  }
  return false;
}

export function toggleSaveArticleSlug(slug: string): boolean {
  const user = getCurrentUser();
  if (!user) return false;

  if (isArticleSaved(slug)) {
    removeSavedArticleSlug(slug);
    return false;
  }
  saveArticleSlug(slug);
  return true;
}

/**
 * Busca e sincroniza os artigos salvos do usuário diretamente do DynamoDB.
 */
export async function syncSavedArticlesWithServer(userId: string): Promise<string[]> {
  if (typeof window === "undefined" || !userId) return EMPTY_SLUGS;

  try {
    const response = await fetch(`/api/user/saved?userId=${encodeURIComponent(userId)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && Array.isArray(data.slugs)) {
        const serverSlugs: string[] = data.slugs;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serverSlugs));
        cachedRaw = JSON.stringify(serverSlugs);
        cachedParsed = serverSlugs;
        notifyChange();
        return serverSlugs;
      }
    }
  } catch {
    // Offline ou erro transitório
  }

  return getSavedArticleSlugs();
}

/**
 * Atualiza os slugs salvos localmente e notifica a aplicação inteira.
 * Utilizado após autenticação bem-sucedida para carregar imediatamente os favoritos do leitor.
 */
export function setLocalSavedSlugs(slugs: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const valid = Array.isArray(slugs)
      ? slugs.filter((s): s is string => typeof s === "string" && s.trim().length > 0)
      : EMPTY_SLUGS;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(valid));
    cachedRaw = JSON.stringify(valid);
    cachedParsed = valid;
    notifyChange();
  } catch {
    // storage restrito
  }
}

/**
 * Limpa o cache local de artigos salvos (utilizado no logout).
 */
export function clearSavedArticlesCache(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedParsed = EMPTY_SLUGS;
    notifyChange();
  } catch {
    // storage restrito
  }
}

export function subscribeToSavedArticles(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(SAVED_ARTICLES_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(SAVED_ARTICLES_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useSavedArticleSlugs(): string[] {
  return useSyncExternalStore(
    subscribeToSavedArticles,
    getSavedArticleSlugs,
    () => EMPTY_SLUGS
  );
}

export function useIsArticleSaved(slug: string): boolean {
  const slugs = useSavedArticleSlugs();
  return slugs.includes(slug);
}
