import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  generateOtpCode,
  hashOtpCode,
  saveOtp,
  verifyOtp,
  dispatchOtpAndMagicLink,
} from "./otp";
import * as sesClientModule from "@/lib/mail/sesClient";

describe("OTP (One-Time Password) - Autenticação por Código Numérico de 6 Dígitos", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("gera código numérico de exatamente 6 dígitos entre 100000 e 999999", () => {
    const code = generateOtpCode();
    expect(code).toBeDefined();
    expect(code.length).toBe(6);
    expect(/^\d{6}$/.test(code)).toBe(true);
    const num = Number.parseInt(code, 10);
    expect(num).toBeGreaterThanOrEqual(100000);
    expect(num).toBeLessThan(1000000);
  });

  it("gera hash HMAC consistente para o mesmo código", () => {
    const code = "741852";
    const hash1 = hashOtpCode(code);
    const hash2 = hashOtpCode(code);
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64); // SHA-256 hex
  });

  it("salva e valida código OTP legítimo com perfil completo (Nome, Estado e Cidade)", async () => {
    const email = "mariana.teste@gmail.com";
    const code = "852963";

    await saveOtp({
      email,
      code,
      name: "Mariana Souza",
      state: "MG",
      city: "Belo Horizonte",
    });

    const result = await verifyOtp(email, code);
    expect(result.success).toBe(true);
    expect(result.user).toBeDefined();
    expect(result.user?.name).toBe("Mariana Souza");
    expect(result.user?.email).toBe(email);
    expect(result.user?.state).toBe("MG");
    expect(result.user?.city).toBe("Belo Horizonte");
    expect(result.user?.provider).toBe("email");
  });

  it("rejeita código incorreto e contabiliza tentativas restantes", async () => {
    const email = "carlos.tentativa@gmail.com";
    const realCode = "123456";

    await saveOtp({ email, code: realCode });

    const result = await verifyOtp(email, "999999");
    expect(result.success).toBe(false);
    expect(result.error).toContain("Código incorreto");
    expect(result.error).toContain("4 tentativas");
  });

  it("invalida o código após uso bem-sucedido (prevenção contra replay)", async () => {
    const email = "uso.unico@gmail.com";
    const code = "654321";

    await saveOtp({ email, code });

    const firstTry = await verifyOtp(email, code);
    expect(firstTry.success).toBe(true);

    const secondTry = await verifyOtp(email, code);
    expect(secondTry.success).toBe(false);
    expect(secondTry.error).toContain("não encontrado ou já utilizado");
  });

  it("despacha e-mail com código no assunto e no corpo via Amazon SES", async () => {
    vi.spyOn(sesClientModule, "isSesConfigured").mockReturnValue(true);
    const sendMailSpy = vi.spyOn(sesClientModule, "sendMail").mockResolvedValue({
      success: true,
      messageId: "ses-otp-7890",
    });

    const result = await dispatchOtpAndMagicLink({
      email: "leitor.notificacao@applin.com.br",
      name: "João Silva",
      state: "SP",
      city: "São Paulo",
    });

    expect(result.success).toBe(true);
    expect(result.messageId).toBe("ses-otp-7890");
    expect(sendMailSpy).toHaveBeenCalledTimes(1);

    const callArgs = sendMailSpy.mock.calls[0][0];
    expect(callArgs.to).toBe("leitor.notificacao@applin.com.br");
    // O assunto deve conter o código para aparecer nas notificações do celular
    expect(callArgs.subject).toMatch(/\d{6}.*Applin Carreiras/);
    expect(callArgs.html).toContain("Seu código de acesso:");
    expect(callArgs.text).toContain("Seu código de acesso é:");
  });
});
