import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  createMagicLinkToken,
  verifyMagicLinkToken,
  dispatchMagicLinkEmail,
} from "./magicLink";
import * as sesClientModule from "@/lib/mail/sesClient";

describe("Magic Link - Autenticação Segura sem Senha", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("cria e valida com sucesso um token de Magic Link legítimo com estado e cidade", () => {
    const email = "maria.silva@outlook.com";
    const name = "Maria Silva";
    const state = "SP";
    const city = "Campinas";

    const token = createMagicLinkToken(email, name, state, city);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.includes(".")).toBe(true);

    const verified = verifyMagicLinkToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("maria.silva@outlook.com");
    expect(verified?.name).toBe("Maria Silva");
    expect(verified?.state).toBe("SP");
    expect(verified?.city).toBe("Campinas");
  });

  it("rejeita tokens adulterados ou com assinatura inválida", () => {
    const token = createMagicLinkToken("carlos@empresa.com", "Carlos");
    const [payload, signature] = token.split(".");

    // Altera a assinatura
    const tamperedSignature = `${signature}tampered`;
    const result1 = verifyMagicLinkToken(`${payload}.${tamperedSignature}`);
    expect(result1).toBeNull();

    // Altera o payload
    const tamperedPayload = Buffer.from(
      JSON.stringify({ email: "hacker@evil.com", exp: Date.now() + 60000 })
    ).toString("base64url");
    const result2 = verifyMagicLinkToken(`${tamperedPayload}.${signature}`);
    expect(result2).toBeNull();
  });

  it("rejeita strings arbitrárias ou tokens malformatados", () => {
    expect(verifyMagicLinkToken("")).toBeNull();
    expect(verifyMagicLinkToken("token-sem-ponto")).toBeNull();
    expect(verifyMagicLinkToken("a.b.c")).toBeNull();
  });

  it("despacha e-mail real via SES com link de confirmação e sem atalhos de demonstração", async () => {
    vi.spyOn(sesClientModule, "isSesConfigured").mockReturnValue(true);
    const sendMailSpy = vi.spyOn(sesClientModule, "sendMail").mockResolvedValue({
      success: true,
      messageId: "ses-msg-12345",
    });

    const result = await dispatchMagicLinkEmail({
      email: "leitor@applin.com.br",
      name: "Leitor",
      origin: "https://applin.com.br",
      redirectUrl: "/salvos",
    });

    expect(result.success).toBe(true);
    expect(result.messageId).toBe("ses-msg-12345");
    expect("previewUrl" in result).toBe(false);
    expect("simulated" in result).toBe(false);
    expect(sendMailSpy).toHaveBeenCalledTimes(1);
    expect(sendMailSpy.mock.calls[0][0].to).toBe("leitor@applin.com.br");
  });

  it("retorna erro caso o SES não esteja disponível", async () => {
    vi.spyOn(sesClientModule, "isSesConfigured").mockReturnValue(false);

    const result = await dispatchMagicLinkEmail({
      email: "teste@leitor.com",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("indisponível");
  });

  it("rejeita e-mails inválidos no despacho", async () => {
    const result = await dispatchMagicLinkEmail({
      email: "email-invalido-sem-arroba",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("e-mail válido");
  });
});
