import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bucketizeAtsScore,
  sanitizeFunnelEventProperties,
  trackFunnelEvent,
} from "./telemetry";
import * as analytics from "@/lib/analytics";
import * as posthog from "@/lib/analytics/posthog";

describe("Funnel Telemetry ([Funil 17] — PostHog + GA4 sem PII)", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("strips PII and resume text strictly via allowlist", () => {
    const clean = sanitizeFunnelEventProperties({
      email: "maria@exemplo.com",
      nome: "Maria Silva",
      resumeText: "Experiência confidencial completa...",
      cpf: "123.456.789-00",
      file_extension: "pdf",
      target_job_mode: "description",
      ats_score_bucket: bucketizeAtsScore(74),
      utm_source: "google",
    });

    expect(clean).toEqual({
      file_extension: "pdf",
      target_job_mode: "description",
      ats_score_bucket: "60-79",
      utm_source: "google",
    });
    expect("email" in clean).toBe(false);
    expect("nome" in clean).toBe(false);
    expect("resumeText" in clean).toBe(false);
  });

  it("propagates persisted UTMs to both PostHog and GA4 on funnel events", () => {
    sessionStorage.setItem(
      "applin:funnel:utms",
      JSON.stringify({ utm_source: "instagram", utm_campaign: "analise_ats" })
    );
    const gaSpy = vi.spyOn(analytics, "trackEvent").mockImplementation(() => {});
    const phSpy = vi
      .spyOn(posthog, "capturePostHogEvent")
      .mockImplementation(() => {});

    const sent = trackFunnelEvent("funil_pago", {
      amount_brl: 9.9,
      payment_method: "pix",
      email: "nao-deve-ir@exemplo.com",
    });

    expect(sent).toEqual({
      utm_source: "instagram",
      utm_campaign: "analise_ats",
      amount_brl: 9.9,
      payment_method: "pix",
    });
    expect(gaSpy).toHaveBeenCalledWith("funil_pago", sent);
    expect(phSpy).toHaveBeenCalledWith("funil_pago", sent);
  });
});
