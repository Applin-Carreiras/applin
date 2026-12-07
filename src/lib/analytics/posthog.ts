/**
 * @fileoverview Utilitário enxuto e seguro para eventos essenciais no PostHog.
 * Não lança erros em SSR nem adiciona dependências ao bundle do cliente.
 */

import { trackEvent } from '@/lib/analytics';
import type { CopyResource } from '@/lib/editorial/copy-resources';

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
 * Verifica se o hostname atual corresponde a ambiente local ou de homologação/desenvolvimento.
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
 * Dispara evento personalizado no PostHog se inicializado no cliente.
 * Ignora silenciosamente em ambiente de desenvolvimento ou hosts de teste para evitar poluição de dados e poupar cota.
 */
export function capturePostHogEvent(
  eventName: string,
  properties?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location.hostname)) return;

  const posthog = window.posthog;
  if (posthog && typeof posthog.capture === 'function') {
    try {
      posthog.capture(eventName, properties);
    } catch {
      // Ignora silenciosamente em caso de bloqueio por adblockers
    }
  }
}

export function trackEditorialCopy(
  eventName: 'editorial_copy_section_view' | 'editorial_copy_success' | 'editorial_generator_click',
  slug: string,
  resource: CopyResource,
): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV === 'development' || isInternalHost(window.location.hostname)) return;

  const capture = () => capturePostHogEvent(eventName, { article_slug: slug, resource_type: resource });
  if (window.posthog?.capture) {
    capture();
  } else if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    window.addEventListener('applin:posthog-ready', capture, { once: true });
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

function capturePodcastMetric(eventName: string, properties: Record<string, unknown>): void {
  capturePostHogEvent(eventName, properties);

  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location?.hostname)) return;

  trackEvent(eventName, properties);
}

/**
 * Rastreia o início de reprodução de um episódio do podcast Applin Lê (PostHog + GA4).
 */
export function trackPodcastPlay(slug: string, title: string, episodeNumber?: string): void {
  capturePodcastMetric('podcast_play', {
    episode_slug: slug,
    episode_title: title,
    ...(episodeNumber ? { episode_number: episodeNumber } : {}),
  });
}

/**
 * Rastreia marcos de conclusão de áudio (25%, 50%, 75%, 100%) no PostHog + GA4.
 */
export function trackPodcastListenDepth(
  slug: string,
  depthPercent: 25 | 50 | 75 | 100,
  title?: string
): void {
  capturePodcastMetric('podcast_listen_depth', {
    episode_slug: slug,
    depth_percent: depthPercent,
    ...(title ? { episode_title: title } : {}),
  });
}

/**
 * Rastreia tempo efetivo escutado ao pausar, trocar de episódio ou concluir (ignora < 3s).
 */
export function trackPodcastListenSummary(
  slug: string,
  listenedSeconds: number,
  totalSeconds: number
): void {
  const roundedListened = Math.round(listenedSeconds);
  if (roundedListened < 3) return;

  capturePodcastMetric('podcast_listen_summary', {
    episode_slug: slug,
    listened_seconds: roundedListened,
    total_seconds: Math.round(totalSeconds),
  });
}
