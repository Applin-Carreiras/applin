import { useSyncExternalStore } from "react";

export interface ToastMessage {
  id: string;
  text: string;
  type: "success" | "info";
  timestamp: number;
}

const TOAST_EVENT = "applin:toast-notification";
let currentToast: ToastMessage | null = null;

export function showApplinToast(text: string, type: "success" | "info" = "success"): void {
  if (typeof window === "undefined" || !text) return;

  currentToast = {
    id: `toast-${Date.now()}`,
    text,
    type,
    timestamp: Date.now(),
  };

  try {
    window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: currentToast }));
  } catch {
    // navegadores antigos
  }
}

export function clearApplinToast(): void {
  currentToast = null;
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent(TOAST_EVENT, { detail: null }));
    } catch {
      // ignore
    }
  }
}

function subscribeToast(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(TOAST_EVENT, callback);
  return () => {
    window.removeEventListener(TOAST_EVENT, callback);
  };
}

export function useApplinToast(): ToastMessage | null {
  return useSyncExternalStore(
    subscribeToast,
    () => currentToast,
    () => null
  );
}
