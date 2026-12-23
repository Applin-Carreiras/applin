import { describe, expect, it } from "vitest";
import { isNonProductionHostname, isTelemetryAllowedServer } from "./telemetryGuard";

describe("telemetryGuard - Isolamento de Homologação (M0-A)", () => {
  it("bloqueia telemetria server-side quando NEXT_PUBLIC_APP_ENV é staging ou development", () => {
    expect(isTelemetryAllowedServer("production", "staging")).toBe(false);
    expect(isTelemetryAllowedServer("production", "development")).toBe(false);
    expect(isTelemetryAllowedServer("development", "production")).toBe(false);
  });

  it("permite telemetria server-side apenas em produção", () => {
    expect(isTelemetryAllowedServer("production", undefined)).toBe(true);
    expect(isTelemetryAllowedServer("production", "production")).toBe(true);
  });

  it("identifica hostnames de homologação, localhost e previews", () => {
    expect(isNonProductionHostname("dev.applin.com.br")).toBe(true);
    expect(isNonProductionHostname("localhost")).toBe(true);
    expect(isNonProductionHostname("127.0.0.1")).toBe(true);
    expect(isNonProductionHostname("applin-web-stagin.workers.dev")).toBe(true);
    expect(isNonProductionHostname("applin-preview.vercel.app")).toBe(true);
    expect(isNonProductionHostname("applin.com.br")).toBe(false);
  });
});
