import { useSyncExternalStore } from "react";
import { getCurrentUser } from "@/lib/auth/authStore";

/**
 * Gerenciamento do Histórico de Leitura do Applin restrito a leitores cadastrados.
 * Não armazena dados para usuários deslogados / anônimos.
 * Leitores autenticados acompanham os artigos abertos no navegador.
 */

export interface ReadingHistoryItem {
  slug: string;
  title: string;
  readAt: string;
}

const STORAGE_KEY = "applin_reading_history_v1";
export const READING_HISTORY_EVENT = "applin:reading-history-changed";
const MAX_HISTORY_ITEMS = 12;

const EMPTY_HISTORY: ReadingHistoryItem[] = [];
let cachedRaw: string | null = null;
let cachedParsed: ReadingHistoryItem[] = EMPTY_HISTORY;

export function getReadingHistory(): ReadingHistoryItem[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;

  // Bloqueio estrito: usuários deslogados não possuem histórico acumulado
  const currentUser = getCurrentUser();
  if (!currentUser) {
    cachedRaw = null;
    cachedParsed = EMPTY_HISTORY;
    return EMPTY_HISTORY;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      cachedRaw = null;
      cachedParsed = EMPTY_HISTORY;
      return EMPTY_HISTORY;
    }
    if (raw === cachedRaw) {
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const valid = parsed.filter(
        (item): item is ReadingHistoryItem =>
          Boolean(item && typeof item.slug === "string" && typeof item.title === "string")
      );
      cachedRaw = raw;
      cachedParsed = valid;
      return valid;
    }
  } catch {
    // Falha silenciosa
  }
  return EMPTY_HISTORY;
}

function notifyHistoryChange() {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(READING_HISTORY_EVENT));
  } catch {
    // navegadores legados
  }
}

/**
 * Registra um artigo visualizado no histórico recente.
 * Bloqueado para usuários deslogados.
 */
export function recordArticleRead(slug: string, title: string): void {
  if (!slug || typeof window === "undefined") return;

  const currentUser = getCurrentUser();
  if (!currentUser) {
    // Bloqueio estrito: não armazena nada para anônimos
    return;
  }

  try {
    const current = getReadingHistory();
    const filtered = current.filter((item) => item.slug !== slug);
    const updated: ReadingHistoryItem[] = [
      {
        slug,
        title,
        readAt: new Date().toISOString(),
      },
      ...filtered,
    ].slice(0, MAX_HISTORY_ITEMS);

    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = updated;
    notifyHistoryChange();
  } catch {
    // storage restrito
  }
}

/**
 * Remove um item individual do histórico de leitura.
 */
export function removeReadingHistoryItem(slug: string): void {
  if (!slug || typeof window === "undefined") return;

  const currentUser = getCurrentUser();
  if (!currentUser) return;

  try {
    const current = getReadingHistory();
    const updated = current.filter((item) => item.slug !== slug);
    const serialized = JSON.stringify(updated);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = updated;
    notifyHistoryChange();
  } catch {
    // storage restrito
  }
}

/**
 * Limpa todo o histórico de leitura do leitor.
 */
export function clearReadingHistory(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    cachedRaw = null;
    cachedParsed = EMPTY_HISTORY;
    notifyHistoryChange();
  } catch {
    // storage restrito
  }
}

export function subscribeToReadingHistory(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(READING_HISTORY_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(READING_HISTORY_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function useReadingHistory(): ReadingHistoryItem[] {
  return useSyncExternalStore(
    subscribeToReadingHistory,
    getReadingHistory,
    () => EMPTY_HISTORY
  );
}
