import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isInternalHost, capturePostHogEvent } from './posthog';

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
});
