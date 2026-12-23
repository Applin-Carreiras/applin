import { describe, expect, it, vi, afterEach } from "vitest";
import { LeadApiRejectionError, submitLead } from "./leadService";

describe("leadService - Correção #3 (HTTP 4xx vs falha de rede)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("propaga LeadApiRejectionError em rejeição HTTP 400/422 em vez de mascarar como sucesso offline", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 400,
        json: async () => ({ message: "É necessário aceitar o termo de consentimento." }),
      }))
    );

    await expect(
      submitLead({
        email: "leitor@exemplo.com.br",
        leadIntent: "resume_kit",
      })
    ).rejects.toThrow(LeadApiRejectionError);
  });

  it("mantém fallback offline apenas em falha real de rede", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new TypeError("Failed to fetch");
      })
    );

    const res = await submitLead({
      email: "leitor@exemplo.com.br",
      leadIntent: "resume_kit",
    });

    expect(res.success).toBe(true);
    expect(res.offlineSaved).toBe(true);
    expect(res.leadId).toMatch(/^offline_/);
  });
});
