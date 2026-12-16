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

const LAST_EDITORIAL_PATH_KEY = 'applin:last_editorial_path';
const MAX_PENDING_POSTHOG_EVENTS = 20;

interface PendingPostHogEvent {
  eventName: string;
  properties?: Record<string, unknown>;
}

const pendingPostHogEvents: PendingPostHogEvent[] = [];
let readyListenerAttached = false;

function flushPendingPostHogEvents(): void {
  if (typeof window === 'undefined') return;
  const posthog = window.posthog;
  if (!posthog || typeof posthog.capture !== 'function') return;

  while (pendingPostHogEvents.length > 0) {
    const next = pendingPostHogEvents.shift();
    if (!next) break;
    try {
      posthog.capture(next.eventName, next.properties);
    } catch {
      // Ignora silenciosamente em caso de bloqueio por adblockers
    }
  }
}

/**
 * Dispara evento personalizado no PostHog se inicializado no cliente.
 * Se o SDK ainda estiver em lazy-load, enfileira em memória até `applin:posthog-ready`.
 * Ignora silenciosamente em ambiente de desenvolvimento ou hosts de teste para evitar poluição de dados e poupar cota.
 */
export function capturePostHogEvent(
  eventName: string,
  properties?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV === 'development') return;
  if (isInternalHost(window.location?.hostname)) return;

  const posthog = window.posthog;
  if (posthog && typeof posthog.capture === 'function') {
    if (pendingPostHogEvents.length > 0) {
      flushPendingPostHogEvents();
    }
    try {
      posthog.capture(eventName, properties);
    } catch {
      // Ignora silenciosamente em caso de bloqueio por adblockers
    }
    return;
  }

  if (process.env.NEXT_PUBLIC_POSTHOG_KEY && typeof window.addEventListener === 'function') {
    if (pendingPostHogEvents.length >= MAX_PENDING_POSTHOG_EVENTS) {
      pendingPostHogEvents.shift();
    }
    pendingPostHogEvents.push({ eventName, properties });

    if (!readyListenerAttached) {
      readyListenerAttached = true;
      window.addEventListener(
        'applin:posthog-ready',
        () => {
          readyListenerAttached = false;
          flushPendingPostHogEvents();
        },
        { once: true }
      );
    }
  }
}

/**
 * Registra em sessionStorage o último artigo/notícia visitado na sessão para atribuição de funil.
 */
export function rememberEditorialPath(pathname: string): void {
  if (typeof window === 'undefined') return;
  if (!pathname.startsWith('/blog/') && !pathname.startsWith('/noticias/')) return;
  try {
    window.sessionStorage?.setItem(LAST_EDITORIAL_PATH_KEY, pathname);
  } catch {
    // Ignora em navegadores com storage bloqueado
  }
}

export function getLastEditorialPath(): string | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    return window.sessionStorage?.getItem(LAST_EDITORIAL_PATH_KEY) || undefined;
  } catch {
    return undefined;
  }
}

function classifyDestinationType(path: string): 'ferramenta' | 'profissao' | 'indicador' | 'outro' {
  if (path.startsWith('/ferramentas')) return 'ferramenta';
  if (path.startsWith('/profissoes')) return 'profissao';
  if (path.startsWith('/indicadores')) return 'indicador';
  return 'outro';
}

/**
 * Rastreia cliques em links internos contextuais do corpo editorial para ferramentas, profissões e indicadores.
 */
export function trackEditorialInternalClick(
  destinationPath: string,
  placement: 'inline' | 'callout' = 'inline'
): void {
  const sourcePath = typeof window !== 'undefined' ? window.location?.pathname || '' : '';
  capturePostHogEvent('editorial_internal_link_click', {
    source_path: sourcePath,
    destination_path: destinationPath,
    destination_type: classifyDestinationType(destinationPath),
    placement,
  });
}

/**
 * Rastreia a conclusão real de uma ação em ferramenta gratuita (cálculo, exportação PDF/Word ou cópia).
 */
export function trackToolCompleted(
  toolSlug: string,
  actionType: string,
  extra?: Record<string, unknown>
): void {
  const sourceArticlePath = getLastEditorialPath();
  capturePostHogEvent('tool_action_completed', {
    tool_slug: toolSlug,
    action_type: actionType,
    ...(sourceArticlePath ? { source_article_path: sourceArticlePath } : {}),
    ...extra,
  });
}

export function trackToolNextStepClick(
  toolSlug: string,
  destinationPath: string,
  placement: "primary" | "secondary" | "footer",
): void {
  capturePostHogEvent("tool_next_step_click", {
    tool_slug: toolSlug,
    source_path: `/ferramentas/${toolSlug}`,
    destination_path: destinationPath,
    placement,
  });
}

export function trackEditorialCopy(
  eventName: 'editorial_copy_section_view' | 'editorial_copy_success' | 'editorial_generator_click',
  slug: string,
  resource: CopyResource,
): void {
  if (typeof window === 'undefined' || process.env.NODE_ENV === 'development' || isInternalHost(window.location?.hostname)) return;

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
