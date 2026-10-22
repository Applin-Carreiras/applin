import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  APPLIN_LEAD_ASSETS,
  buildDefaultWhatsAppLink,
  enrichLead,
  extractNavigationContext,
  submitLead,
  syncOfflineLeads,
  trackWhatsAppClick,
} from "./leadService";

describe("leadService", () => {
  const originalFetch = global.fetch;
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
    Object.defineProperty(window, "location", {
      value: originalLocation,
      writable: true,
    });
  });

  describe("getApiUrl and getLeadsApiEndpoint", () => {
    it("returns api.genildoburgos.tech by default instead of nonexistent api.applin.com.br", async () => {
      const { getApiUrl } = await import("./leadService");
      expect(getApiUrl()).toBe("https://api.genildoburgos.tech");
    });

    it("resolves relative proxy endpoint /api/leads in browser environment", async () => {
      const { getLeadsApiEndpoint } = await import("./leadService");
      expect(getLeadsApiEndpoint()).toBe("/api/leads");
      expect(getLeadsApiEndpoint("/123/enrich")).toBe("/api/leads/123/enrich");
      expect(getLeadsApiEndpoint("123/whatsapp-click")).toBe("/api/leads/123/whatsapp-click");
    });
  });

  describe("buildDefaultWhatsAppLink", () => {
    it("generates wa.me link with encoded greeting and name", () => {
      const link = buildDefaultWhatsAppLink({ name: "Carlos Silva" });
      expect(link).toContain("https://wa.me/558796561296?text=");
      expect(link).toContain(encodeURIComponent("Olá! Sou Carlos Silva."));
      expect(link).toContain(encodeURIComponent("Modelo de Currículo Profissional Padrão Harvard"));
    });

    it("generates wa.me link without name when name is empty", () => {
      const link = buildDefaultWhatsAppLink({});
      expect(link).toContain(encodeURIComponent("Olá!"));
    });
  });

  describe("extractNavigationContext", () => {
    it("extracts UTM parameters from location.search", () => {
      delete (window as unknown as { location?: unknown }).location;
      (window as unknown as { location: { search: string } }).location = {
        search: "?utm_source=google&utm_medium=cpc&utm_campaign=curriculo_porteiro&utm_content=anuncio1&utm_term=curriculo",
      };

      const context = extractNavigationContext();
      expect(context.utmSource).toBe("google");
      expect(context.utmMedium).toBe("cpc");
      expect(context.utmCampaign).toBe("curriculo_porteiro");
      expect(context.utmContent).toBe("anuncio1");
      expect(context.utmTerm).toBe("curriculo");
    });
  });

  describe("submitLead", () => {
    it("submits lead online successfully", async () => {
      const mockResult = {
        success: true,
        leadId: "lead-1234",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
        whatsappDirectLink: "https://wa.me/558796561296",
        downloadUrlDocx: APPLIN_LEAD_ASSETS.harvardModelDocx,
        downloadUrlPdf: APPLIN_LEAD_ASSETS.harvardModelPdf,
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResult,
      });

      const res = await submitLead({
        email: "carlos@exemplo.com",
        name: "Carlos",
        phone: "(11) 98888-7777",
        careerMoment: "unemployed_seeking",
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/leads"),
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            "Content-Type": "application/json",
          }),
        })
      );
      expect(res.success).toBe(true);
      expect(res.leadId).toBe("lead-1234");
      expect(res.downloadUrlDocx).toBe(APPLIN_LEAD_ASSETS.harvardModelDocx);
    });

    it("falls back to offline localStorage on network error without throwing", async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error("Network connection lost"));

      const res = await submitLead({
        email: "carlos@exemplo.com",
        name: "Carlos",
        phone: "(11) 98888-7777",
      });

      expect(res.success).toBe(true);
      expect(res.offlineSaved).toBe(true);
      expect(res.leadId).toMatch(/^offline_/);
      expect(res.downloadUrlDocx).toBe(APPLIN_LEAD_ASSETS.harvardModelDocx);

      const stored = localStorage.getItem("applin_offline_leads_v1");
      expect(stored).not.toBeNull();
      expect(stored).toContain("carlos@exemplo.com");
    });
  });

  describe("enrichLead", () => {
    it("enriches lead online successfully", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          leadId: "lead-1234",
          status: "enriched",
          enriched: true,
        }),
      });

      const res = await enrichLead("lead-1234", {
        targetRole: "Portaria",
        hasCurrentResume: "no_resume",
      });

      expect(res.success).toBe(true);
      expect(res.enriched).toBe(true);
    });

    it("queues enrichment when offline or offline leadId", async () => {
      const res = await enrichLead("offline_12345", {
        targetRole: "Portaria",
      });

      expect(res.success).toBe(true);
      expect(res.offlineSaved).toBe(true);
      const stored = localStorage.getItem("applin_offline_leads_v1");
      expect(stored).toContain("Portaria");
    });
  });

  describe("trackWhatsAppClick", () => {
    it("calls endpoint and records click", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          leadId: "lead-1234",
          windowStarted: true,
          recordedAt: new Date().toISOString(),
        }),
      });

      const res = await trackWhatsAppClick("lead-1234");
      expect(res.success).toBe(true);
      expect(res.windowStarted).toBe(true);
    });
  });

  describe("syncOfflineLeads", () => {
    it("syncs stored offline leads when back online", async () => {
      localStorage.setItem(
        "applin_offline_leads_v1",
        JSON.stringify([
          {
            id: "temp-1",
            type: "capture",
            data: { email: "offline@exemplo.com", name: "Offline Lead" },
            queuedAt: Date.now(),
          },
        ])
      );

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          leadId: "real-id-999",
          status: "new",
        }),
      });

      await syncOfflineLeads();

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("/api/leads"),
        expect.any(Object)
      );
      expect(localStorage.getItem("applin_offline_leads_v1")).toBeNull();
    });
  });
});
