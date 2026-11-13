import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as magicLinkHandler } from "./magic-link/route";
import { POST as verifyHandler } from "./verify/route";
import { NextRequest } from "next/server";
import { createMagicLinkToken } from "@/lib/auth/magicLink";
import * as sesClientModule from "@/lib/mail/sesClient";

describe("API Routes - Magic Link Auth Flow", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("POST /api/auth/magic-link rejeita requisição sem e-mail válido", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ email: "invalido" }),
    });

    const res = await magicLinkHandler(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("POST /api/auth/magic-link gera e envia o link para e-mail legítimo", async () => {
    vi.spyOn(sesClientModule, "isSesConfigured").mockReturnValue(true);
    vi.spyOn(sesClientModule, "sendMail").mockResolvedValue({
      success: true,
      messageId: "ses-12345",
    });

    const req = new NextRequest("http://localhost:3000/api/auth/magic-link", {
      method: "POST",
      body: JSON.stringify({ email: "genildo.leitor@gmail.com", redirectUrl: "/salvos" }),
    });

    const res = await magicLinkHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.message).toBe("Link de acesso enviado com sucesso para seu e-mail!");
    expect(data.previewUrl).toBeUndefined();
  });

  it("POST /api/auth/verify valida token assinado e retorna perfil do usuário", async () => {
    const token = createMagicLinkToken("ana.costa@hotmail.com", "Ana Costa", "RJ", "Niterói");
    const req = new NextRequest("http://localhost:3000/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ token }),
    });

    const res = await verifyHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.user.email).toBe("ana.costa@hotmail.com");
    expect(data.user.name).toBe("Ana Costa");
    expect(data.user.state).toBe("RJ");
    expect(data.user.city).toBe("Niterói");
    expect(data.user.provider).toBe("email");
  });

  it("POST /api/auth/verify rejeita token corrompido", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/verify", {
      method: "POST",
      body: JSON.stringify({ token: "token.falso" }),
    });

    const res = await verifyHandler(req);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.success).toBe(false);
  });
});
