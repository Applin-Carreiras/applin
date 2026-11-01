import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { POST as handlePostLead } from "./route";
import { PATCH as handlePatchEnrich } from "./[id]/enrich/route";
import { POST as handlePostWhatsAppClick } from "./[id]/whatsapp-click/route";

describe("Leads Proxy Route Handlers", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.NEXT_PUBLIC_SITE_URL = "https://api.test.tech";
    process.env.APPLIN_PROJECT_API_KEY = "pk_test_123";
    process.env.APPLIN_WORKSPACE_ID = "ws_test_456";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.APPLIN_PROJECT_API_KEY;
    delete process.env.APPLIN_WORKSPACE_ID;
  });

  describe("POST /api/leads", () => {
    it("returns 400 when body is invalid JSON or empty", async () => {
      const req = new NextRequest("http://localhost:3000/api/leads", {
        method: "POST",
        body: "invalid-json",
      });

      const res = await handlePostLead(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toContain("inválido");
    });

    it("returns 400 when email is missing or lacks @", async () => {
      const req = new NextRequest("http://localhost:3000/api/leads", {
        method: "POST",
        body: JSON.stringify({ name: "Carlos", email: "invalid-email" }),
      });

      const res = await handlePostLead(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toContain("e-mail é obrigatório");
    });

    it("forwards valid lead capture payload to backend with credentials and client headers", async () => {
      const mockBackendResponse = {
        success: true,
        leadId: "lead-uuid-1",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
      };

      global.fetch = vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => mockBackendResponse,
      });

      const req = new NextRequest("http://localhost:3000/api/leads", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "177.18.25.10",
          "user-agent": "Mozilla/5.0 TestBrowser",
        },
        body: JSON.stringify({
          email: "carlos@exemplo.com",
          name: "Carlos",
          leadIntent: "resume_kit",
        }),
      });

      const res = await handlePostLead(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.leadId).toBe("lead-uuid-1");

      expect(global.fetch).toHaveBeenCalledWith(
        "https://api.test.tech/v1/products/applin/leads",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: "Bearer pk_test_123",
            "x-workspace-id": "ws_test_456",
            "x-forwarded-for": "177.18.25.10",
            "user-agent": "Mozilla/5.0 TestBrowser",
          }),
        })
      );
    });

    it("returns 502 when backend fetch throws network error", async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error("Connection refused"));

      const req = new NextRequest("http://localhost:3000/api/leads", {
        method: "POST",
        body: JSON.stringify({ email: "test@exemplo.com" }),
      });

      const res = await handlePostLead(req);
      expect(res.status).toBe(502);
      const data = await res.json();
      expect(data.message).toContain("Falha de comunicação");
    });
  });

  describe("PATCH /api/leads/[id]/enrich", () => {
    it("returns 400 when id is missing or empty", async () => {
      const req = new NextRequest("http://localhost:3000/api/leads//enrich", {
        method: "PATCH",
        body: JSON.stringify({ targetRole: "Porteiro" }),
      });

      const res = await handlePatchEnrich(req, {
        params: Promise.resolve({ id: "" }),
      });
      expect(res.status).toBe(400);
    });

    it("forwards enrichment payload to backend", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => ({ success: true, enriched: true }),
      });

      const req = new NextRequest("http://localhost:3000/api/leads/lead-uuid-1/enrich", {
        method: "PATCH",
        body: JSON.stringify({ targetRole: "Porteiro", hasCurrentResume: "no_resume" }),
      });

      const res = await handlePatchEnrich(req, {
        params: Promise.resolve({ id: "lead-uuid-1" }),
      });
      expect(res.status).toBe(200);

      expect(global.fetch).toHaveBeenCalledWith(
        "https://api.test.tech/v1/products/applin/leads/lead-uuid-1/enrich",
        expect.objectContaining({
          method: "PATCH",
          headers: expect.objectContaining({
            Authorization: "Bearer pk_test_123",
            "x-workspace-id": "ws_test_456",
          }),
        })
      );
    });
  });

  describe("POST /api/leads/[id]/whatsapp-click", () => {
    it("forwards whatsapp telemetry click to backend", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        status: 200,
        ok: true,
        json: async () => ({ success: true, windowStarted: true }),
      });

      const req = new NextRequest(
        "http://localhost:3000/api/leads/lead-uuid-1/whatsapp-click",
        { method: "POST" }
      );

      const res = await handlePostWhatsAppClick(req, {
        params: Promise.resolve({ id: "lead-uuid-1" }),
      });
      expect(res.status).toBe(200);

      expect(global.fetch).toHaveBeenCalledWith(
        "https://api.test.tech/v1/products/applin/leads/lead-uuid-1/whatsapp-click",
        expect.objectContaining({
          method: "POST",
          headers: expect.objectContaining({
            Authorization: "Bearer pk_test_123",
            "x-workspace-id": "ws_test_456",
          }),
        })
      );
    });
  });
});
