import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  isInternalHost,
  setClarityTag,
  captureClarityEvent,
  identifyClarityUser,
} from './clarity';

describe('Microsoft Clarity (isInternalHost)', () => {
  it('identifies localhost and loopback as internal', () => {
    expect(isInternalHost('localhost')).toBe(true);
    expect(isInternalHost('127.0.0.1')).toBe(true);
    expect(isInternalHost('0.0.0.0')).toBe(true);
    expect(isInternalHost('server.local')).toBe(true);
  });

  it('identifies dev subdomain as internal', () => {
    expect(isInternalHost('dev.applin.com.br')).toBe(true);
    expect(isInternalHost('test.dev.applin.com.br')).toBe(true);
  });

  it('allows production canonical domain', () => {
    expect(isInternalHost('applin.com.br')).toBe(false);
    expect(isInternalHost('www.applin.com.br')).toBe(false);
  });

  it('handles empty or undefined hostname gracefully', () => {
    expect(isInternalHost(undefined)).toBe(false);
    expect(isInternalHost('')).toBe(false);
  });
});

describe('Microsoft Clarity (telemetry dispatchers)', () => {
  const originalWindow = global.window;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  afterEach(() => {
    global.window = originalWindow;
    vi.unstubAllEnvs();
  });

  it('safely no-ops during SSR (window undefined)', () => {
    // @ts-expect-error - simulating SSR environment
    delete global.window;
    expect(() => setClarityTag('category', 'curriculo')).not.toThrow();
    expect(() => captureClarityEvent('copy_template')).not.toThrow();
    expect(() => identifyClarityUser('user-123')).not.toThrow();
  });

  it('does not forward calls on localhost or internal host', () => {
    const clarityMock = vi.fn();
    global.window = {
      location: { hostname: 'localhost' },
      clarity: clarityMock,
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');
    setClarityTag('category', 'carreira');
    captureClarityEvent('copy_ats_model');
    identifyClarityUser('user_test');

    expect(clarityMock).not.toHaveBeenCalled();
  });

  it('does not forward calls when NODE_ENV is development', () => {
    const clarityMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      clarity: clarityMock,
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'development');
    setClarityTag('category', 'carreira');
    captureClarityEvent('copy_ats_model');

    expect(clarityMock).not.toHaveBeenCalled();
  });

  it('forwards set, event and identify in production on canonical host', () => {
    const clarityMock = vi.fn();
    global.window = {
      location: { hostname: 'applin.com.br' },
      clarity: clarityMock,
    } as unknown as Window & typeof globalThis;

    vi.stubEnv('NODE_ENV', 'production');

    setClarityTag('category', 'curriculo');
    expect(clarityMock).toHaveBeenCalledWith('set', 'category', 'curriculo');

    captureClarityEvent('copy_ats_template');
    expect(clarityMock).toHaveBeenCalledWith('event', 'copy_ats_template');

    identifyClarityUser('anon-1', 'sess-1', 'page-1', 'Anonymous');
    expect(clarityMock).toHaveBeenCalledWith('identify', 'anon-1', 'sess-1', 'page-1', 'Anonymous');
  });
});
