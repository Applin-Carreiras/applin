import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as verifyOtpHandler } from "./otp/verify/route";
import { NextRequest } from "next/server";
import { saveOtp } from "@/lib/auth/otp";

describe("API Route - POST /api/auth/otp/verify", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna HTTP 400 se o e-mail ou código forem inválidos", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({ email: "invalido", code: "123" }),
    });

    const res = await verifyOtpHandler(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("retorna HTTP 401 se o código informado estiver incorreto", async () => {
    await saveOtp({
      email: "leitor.verificar@applin.com.br",
      code: "777888",
    });

    const req = new NextRequest("http://localhost:3000/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({
        email: "leitor.verificar@applin.com.br",
        code: "000000",
      }),
    });

    const res = await verifyOtpHandler(req);
    expect(res.status).toBe(401);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("Código incorreto");
  });

  it("retorna HTTP 200 e autentica o usuário quando o código OTP for válido", async () => {
    await saveOtp({
      email: "ana.valida@gmail.com",
      code: "555222",
      name: "Ana Valida",
      state: "PR",
      city: "Curitiba",
    });

    const req = new NextRequest("http://localhost:3000/api/auth/otp/verify", {
      method: "POST",
      body: JSON.stringify({
        email: "ana.valida@gmail.com",
        code: "555222",
      }),
    });

    const res = await verifyOtpHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.user.email).toBe("ana.valida@gmail.com");
    expect(data.user.name).toBe("Ana Valida");
    expect(data.user.state).toBe("PR");
    expect(data.user.city).toBe("Curitiba");
    expect(data.user.provider).toBe("email");
  });
});
