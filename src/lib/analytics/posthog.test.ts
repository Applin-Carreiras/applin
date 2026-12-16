import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isInternalHost,
  capturePostHogEvent,
  rememberEditorialPath,
  trackEditorialInternalClick,
  trackToolCompleted,
  trackToolNextStepClick,
  trackPodcastPlay,
  trackPodcastListenDepth,
  trackPodcastListenSummary,
} from './posthog';

describe('PostHog Analytics (isInternalHost)', () => {
  it('should identify localhost and loopback addresses as internal', () => {
    expect(isInternalHost('localhost')).toBe(true);
    expect(isInternalHost('127.0.0.1')).toBe(true);
    expect(isInternalHost('0.0.0.0')).toBe(true);
    expect(isInternalHost('my-mac.local')).toBe(true);
  });

  it('should identify staging/dev subdomain as internal', () => {
    expect(isInternalHost('dev.applin.com.br')).toBe(true);
    expect(isInternalHost('preview.dev.applin.com.br')).toBe(true);
  });

  it('should allow production canonical domain', () => {
    expect(isInternalHost('applin.com.br')).toBe(false);
    expect(isInternalHost('www.applin.com.br')).toBe(false);
  });

  it('should handle undefined or empty hostname gracefully', () => {
    expect(isInternalHost(undefined)).toBe(false);
    expect(isInternalHost('')).toBe(false);
  });
});

describe('PostHog Analytics (capturePostHogEvent)', () => {
  const originalWindow = global.window;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    global.window = originalWindow;
    vi.unstubAllEnvs();
  });

  it('should safely no-op when window is undefined', () => {
    // @ts-expect-error - simulating SSR environment
    delete global.window;
    expect(() => capturePostHogEvent('test_event')).not.toThrow();
  });

  it('should not forward events on internal host (localhost)', () => {
    const captureMock = vi.fn();
    global.window = {
      location: { hostname: 'localhost' },
      posthog: { capture: captureMock },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    capturePostHogEvent('test_event', { key: 'val' });
    expect(captureMock).not.toHaveBeenCalled();
  });

  it('should not forward events on dev subdomain', () => {
    const captureMock = vi.fn();
    global.window = {
      location: { hostname: 'dev.applin.com.br' },
      posthog: { capture: captureMock },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    capturePostHogEvent('test_event', { key: 'val' });
    expect(captureMock).not.toHaveBeenCalled();
  });

  it('should not forward events when NODE_ENV is development', () => {
    const captureMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      posthog: { capture: captureMock },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'development');
    capturePostHogEvent('test_event', { key: 'val' });
    expect(captureMock).not.toHaveBeenCalled();
  });

  it('should forward events in production on canonical domain', () => {
    const captureMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      posthog: { capture: captureMock },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    capturePostHogEvent('test_event', { key: 'val' });
    expect(captureMock).toHaveBeenCalledWith('test_event', { key: 'val' });
  });

  it('queues cold-start events until applin:posthog-ready fires', () => {
    const captureMock = vi.fn();
    const listeners = new Map<string, () => void>();
    global.window = {
      location: { hostname: 'applin.com.br', pathname: '/blog/como-enviar-curriculo-pelo-whatsapp' },
      addEventListener: (ev: string, cb: () => void) => {
        listeners.set(ev, cb);
      },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('NEXT_PUBLIC_POSTHOG_KEY', 'phc_test_key');

    capturePostHogEvent('$pageview', { page_path: '/blog/como-enviar-curriculo-pelo-whatsapp' });
    expect(captureMock).not.toHaveBeenCalled();
    expect(listeners.has('applin:posthog-ready')).toBe(true);

    global.window.posthog = { capture: captureMock };
    listeners.get('applin:posthog-ready')?.();
    expect(captureMock).toHaveBeenCalledWith('$pageview', {
      page_path: '/blog/como-enviar-curriculo-pelo-whatsapp',
    });
  });

  it('tracks editorial internal clicks and tool completion with source article attribution', () => {
    const captureMock = vi.fn();
    const store = new Map<string, string>();
    global.window = {
      location: { hostname: 'applin.com.br', pathname: '/blog/tabela-inss-2027-faixas-aliquotas-calcular' },
      posthog: { capture: captureMock },
      sessionStorage: {
        getItem: (k: string) => store.get(k) ?? null,
        setItem: (k: string, v: string) => {
          store.set(k, v);
        },
      },
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    rememberEditorialPath('/blog/tabela-inss-2027-faixas-aliquotas-calcular');
    trackEditorialInternalClick('/ferramentas/calculadora-salario-liquido-clt', 'inline');
    trackToolCompleted('calculadora-salario-liquido-clt', 'calculate');
    trackToolNextStepClick('calculadora-salario-liquido-clt', '/ferramentas/simulador-escala-6x1', 'primary');

    expect(captureMock).toHaveBeenCalledWith('tool_next_step_click', {
      tool_slug: 'calculadora-salario-liquido-clt',
      source_path: '/ferramentas/calculadora-salario-liquido-clt',
      destination_path: '/ferramentas/simulador-escala-6x1',
      placement: 'primary',
    });

    expect(captureMock).toHaveBeenCalledWith('editorial_internal_link_click', {
      source_path: '/blog/tabela-inss-2027-faixas-aliquotas-calcular',
      destination_path: '/ferramentas/calculadora-salario-liquido-clt',
      destination_type: 'ferramenta',
      placement: 'inline',
    });
    expect(captureMock).toHaveBeenCalledWith('tool_action_completed', {
      tool_slug: 'calculadora-salario-liquido-clt',
      action_type: 'calculate',
      source_article_path: '/blog/tabela-inss-2027-faixas-aliquotas-calcular',
    });
  });
});

describe('Podcast Analytics Tracking (PostHog + GA4)', () => {
  const originalWindow = global.window;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    global.window = originalWindow;
    vi.unstubAllEnvs();
  });

  it('forwards podcast_play and podcast_listen_depth to PostHog and GA4 in production', () => {
    const captureMock = vi.fn();
    const gtagMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      posthog: { capture: captureMock },
      gtag: gtagMock,
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    trackPodcastPlay('como-enviar-curriculo-pelo-whatsapp', 'WhatsApp', '#01');
    trackPodcastListenDepth('como-enviar-curriculo-pelo-whatsapp', 50, 'WhatsApp');

    expect(captureMock).toHaveBeenCalledWith('podcast_play', {
      episode_slug: 'como-enviar-curriculo-pelo-whatsapp',
      episode_title: 'WhatsApp',
      episode_number: '#01',
    });
    expect(gtagMock).toHaveBeenCalledWith('event', 'podcast_play', {
      episode_slug: 'como-enviar-curriculo-pelo-whatsapp',
      episode_title: 'WhatsApp',
      episode_number: '#01',
    });
    expect(captureMock).toHaveBeenCalledWith('podcast_listen_depth', {
      episode_slug: 'como-enviar-curriculo-pelo-whatsapp',
      depth_percent: 50,
      episode_title: 'WhatsApp',
    });
  });

  it('ignores podcast_listen_summary under 3 seconds and forwards >= 3s', () => {
    const captureMock = vi.fn();
    const gtagMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      posthog: { capture: captureMock },
      gtag: gtagMock,
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    trackPodcastListenSummary('ep-teste', 2, 360);
    expect(captureMock).not.toHaveBeenCalled();

    trackPodcastListenSummary('ep-teste', 45, 360);
    expect(captureMock).toHaveBeenCalledWith('podcast_listen_summary', {
      episode_slug: 'ep-teste',
      listened_seconds: 45,
      total_seconds: 360,
    });
    expect(gtagMock).toHaveBeenCalledWith('event', 'podcast_listen_summary', {
      episode_slug: 'ep-teste',
      listened_seconds: 45,
      total_seconds: 360,
    });
  });
});
