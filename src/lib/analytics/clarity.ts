/**
 * @fileoverview Utilitário enxuto e seguro para telemetria no Microsoft Clarity.
 * Fornece type-safety, proteção contra SSR, bloqueio em dev/localhost e conformidade com LGPD.
 */

declare global {
  interface Window {
    clarity?: {
      (command: 'set', key: string, value: string | string[]): void;
      (command: 'event', eventName: string): void;
      (command: 'identify', customId: string, customSessionId?: string, customPageId?: string, friendlyName?: string): void;
      (command: 'consent', status?: boolean): void;
      (command: string, ...args: unknown[]): void;
      q?: unknown[];
    };
  }
}

/**
 * Verifica se o hostname atual corresponde a ambiente local ou de desenvolvimento.
 */
export function isInternalHost(hostname?: string): boolean {
  if (!hostname) return false;
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname.endsWith('.local') ||
    hostname.includes('dev.applin.com.br')
  );
}

/**
 * Define uma tag/dimensão customizada no Microsoft Clarity (ex: categoria editorial, autor, slug).
 */
export function setClarityTag(key: string, value: string | string[]): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location.hostname)) return;

  const clarity = window.clarity;
  if (typeof clarity === 'function') {
    try {
      clarity('set', key, value);
    } catch {
      // Ignora silenciosamente em caso de bloqueio por adblockers
    }
  }
}

/**
 * Dispara um evento personalizado no Microsoft Clarity (ex: cópia de modelo ATS, clique em fonte oficial).
 */
export function captureClarityEvent(eventName: string): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location.hostname)) return;

  const clarity = window.clarity;
  if (typeof clarity === 'function') {
    try {
      clarity('event', eventName);
    } catch {
      // Ignora silenciosamente
    }
  }
}

/**
 * Identifica a sessão no Clarity de forma anônima e segura.
 */
export function identifyClarityUser(
  customId: string,
  customSessionId?: string,
  customPageId?: string,
  friendlyName?: string
): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location.hostname)) return;

  const clarity = window.clarity;
  if (typeof clarity === 'function') {
    try {
      clarity('identify', customId, customSessionId, customPageId, friendlyName);
    } catch {
      // Ignora silenciosamente
    }
  }
}
