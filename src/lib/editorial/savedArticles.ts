import { useSyncExternalStore } from "react";
import { getCurrentUser } from "@/lib/auth/authStore";

/**
 * Gerenciamento local-first com sincronização em nuvem (DynamoDB)
 * de artigos salvos (favoritos) no Applin.
 * Utiliza o localStorage do navegador com suporte nativo a useSyncExternalStore (React 19)
 * e integração assíncrona com o DynamoDB.
 */

const STORAGE_KEY = "applin_saved_articles_v1";
export const SAVED_ARTICLES_EVENT = "applin:saved-articles-changed";

const EMPTY_SLUGS: string[] = [];
let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SLUGS;

export function getSavedArticleSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_SLUGS;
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
 * Salva um slug localmente e, se houver usuário conectado, sincroniza em nuvem no DynamoDB.
 */
export function saveArticleSlug(slug: string): boolean {
  if (!slug || typeof window === "undefined") return false;
  try {
    const slugs = getSavedArticleSlugs();
    if (!slugs.includes(slug)) {
      const updated = [slug, ...slugs];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      cachedRaw = JSON.stringify(updated);
      cachedParsed = updated;
      notifyChange();

      // Sincronização assíncrona em background com DynamoDB
      const user = getCurrentUser();
      if (user && typeof fetch !== "undefined") {
        fetch("/api/user/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            action: "save",
            slug,
          }),
        }).catch(() => {
          // Mantém resiliência caso o usuário esteja offline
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
 * Remove um slug localmente e, se houver usuário conectado, remove do DynamoDB.
 */
export function removeSavedArticleSlug(slug: string): boolean {
  if (!slug || typeof window === "undefined") return false;
  try {
    const slugs = getSavedArticleSlugs();
    if (slugs.includes(slug)) {
      const updated = slugs.filter((s) => s !== slug);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      cachedRaw = JSON.stringify(updated);
      cachedParsed = updated;
      notifyChange();

      // Exclusão assíncrona em background no DynamoDB
      const user = getCurrentUser();
      if (user && typeof fetch !== "undefined") {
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
  if (isArticleSaved(slug)) {
    removeSavedArticleSlug(slug);
    return false;
  }
  saveArticleSlug(slug);
  return true;
}

/**
 * Sincroniza em lote os artigos locais com o acervo em nuvem do DynamoDB.
 */
export async function syncSavedArticlesWithServer(userId: string): Promise<string[]> {
  if (typeof window === "undefined" || !userId) return getSavedArticleSlugs();

  try {
    const localSlugs = getSavedArticleSlugs();
    const response = await fetch("/api/user/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        action: "sync",
        localSlugs,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data.success && Array.isArray(data.slugs)) {
        const mergedSlugs: string[] = data.slugs;
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(mergedSlugs));
        cachedRaw = JSON.stringify(mergedSlugs);
        cachedParsed = mergedSlugs;
        notifyChange();
        return mergedSlugs;
      }
    }
  } catch {
    // Offline ou erro transitório
  }

  return getSavedArticleSlugs();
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
