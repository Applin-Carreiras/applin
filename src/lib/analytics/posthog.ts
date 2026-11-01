/**
 * @fileoverview Utilitário enxuto e seguro para eventos essenciais no PostHog.
 * Não lança erros em SSR nem adiciona dependências ao bundle do cliente.
 */

declare global {
  interface Window {
    posthog?: {
      capture: (eventName: string, properties?: Record<string, unknown>) => void;
      identify?: (distinctId: string, userProperties?: Record<string, unknown>) => void;
      reset?: () => void;
    };
  }
}

/**
 * Dispara evento personalizado no PostHog se inicializado no cliente.
 */
export function capturePostHogEvent(
  eventName: string,
  properties?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  const posthog = window.posthog;
  if (posthog && typeof posthog.capture === 'function') {
    try {
      posthog.capture(eventName, properties);
    } catch {
      // Ignora silenciosamente em caso de bloqueio por adblockers
    }
  }
}

/**
 * Rastreia engajamento de leitura profunda de artigos do acervo editorial.
 */
export function trackArticleReadDepth(slug: string, depthPercent: 25 | 50 | 75 | 100): void {
  capturePostHogEvent('article_read_depth', {
    article_slug: slug,
    depth_percent: depthPercent,
  });
}

/**
 * Rastreia cliques de leitores em fontes oficiais e acadêmicas (MTE, IBGE, Harvard, etc.).
 */
export function trackSourceCitationClick(articleSlug: string, sourceUrl: string, sourceTitle: string): void {
  capturePostHogEvent('editorial_source_click', {
    article_slug: articleSlug,
    source_url: sourceUrl,
    source_title: sourceTitle,
  });
}

/**
 * Rastreia consultas na barra de busca editorial.
 */
export function trackEditorialSearch(query: string, resultsCount: number): void {
  capturePostHogEvent('editorial_search_performed', {
    query: query.trim(),
    results_count: resultsCount,
  });
}
