import { describe, it, expect } from "vitest";
import {
  createMagicLinkToken,
  verifyMagicLinkToken,
  dispatchMagicLinkEmail,
} from "./magicLink";

describe("Magic Link - Autenticação Segura sem Senha", () => {
  it("cria e valida com sucesso um token de Magic Link legítimo", () => {
    const email = "maria.silva@outlook.com";
    const name = "Maria Silva";

    const token = createMagicLinkToken(email, name);
    expect(token).toBeDefined();
    expect(typeof token).toBe("string");
    expect(token.includes(".")).toBe(true);

    const verified = verifyMagicLinkToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("maria.silva@outlook.com");
    expect(verified?.name).toBe("Maria Silva");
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

  it("despacha link no modo de homologação (simulado) quando SES não está ativo", async () => {
    const result = await dispatchMagicLinkEmail({
      email: "teste@leitor.com",
      name: "Leitor Teste",
      origin: "http://localhost:3000",
      redirectUrl: "/salvos",
    });

    expect(result.success).toBe(true);
    expect(result.simulated).toBe(true);
    expect(result.previewUrl).toBeDefined();
    expect(result.previewUrl).toContain("/auth/confirm?token=");
    expect(result.previewUrl).toContain("&redirect=%2Fsalvos");
  });

  it("rejeita e-mails inválidos no despacho", async () => {
    const result = await dispatchMagicLinkEmail({
      email: "email-invalido-sem-arroba",
    });

    expect(result.success).toBe(false);
    expect(result.error).toContain("e-mail válido");
  });
});
