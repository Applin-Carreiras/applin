import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  parseGoogleCredential,
  isGoogleAuthAvailable,
  getGoogleClientId,
} from "./googleAuth";
import { loginWithGoogleCredential } from "./authStore";

describe("Google Identity Services (GSI) - Utilitários de Autenticação", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  });

  it("identifica corretamente se o Google Auth está disponível", () => {
    expect(isGoogleAuthAvailable()).toBe(false);

    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = "placeholder-client-id";
    expect(isGoogleAuthAvailable()).toBe(false);

    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID = "123456789-abcdef.apps.googleusercontent.com";
    expect(isGoogleAuthAvailable()).toBe(true);
    expect(getGoogleClientId()).toBe("123456789-abcdef.apps.googleusercontent.com");
  });

  it("decodifica com segurança o JWT de resposta do Google GSI", () => {
    // Payload mock do Google JWT
    const payload = {
      sub: "10987654321",
      email: "leitor.applin@gmail.com",
      name: "Maria Aparecida",
      picture: "https://lh3.googleusercontent.com/a/avatar.jpg",
      email_verified: true,
    };

    // Monta o JWT em formato header.payload.signature
    const base64UrlPayload = btoa(JSON.stringify(payload))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    const mockJwt = `eyJhbGciOiJSUzI1NiIsImtpZCI6IjEyMyJ9.${base64UrlPayload}.mocksignature`;

    const parsed = parseGoogleCredential(mockJwt);
    expect(parsed).toBeDefined();
    expect(parsed?.sub).toBe("10987654321");
    expect(parsed?.email).toBe("leitor.applin@gmail.com");
    expect(parsed?.name).toBe("Maria Aparecida");
    expect(parsed?.picture).toBe("https://lh3.googleusercontent.com/a/avatar.jpg");
  });

  it("retorna null em tokens corrompidos ou malformados", () => {
    expect(parseGoogleCredential("token-invalido")).toBeNull();
    expect(parseGoogleCredential("")).toBeNull();
    expect(parseGoogleCredential("header.nao-e-json.signature")).toBeNull();
  });

  it("loginWithGoogleCredential atualiza o authStore com perfil real", () => {
    const payload = {
      sub: "888999",
      email: "carlos.silva@gmail.com",
      name: "Carlos Silva",
    };

    const base64UrlPayload = btoa(JSON.stringify(payload))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    const mockJwt = `header.${base64UrlPayload}.signature`;

    const profile = loginWithGoogleCredential(mockJwt);
    expect(profile).toBeDefined();
    expect(profile?.id).toBe("google-888999");
    expect(profile?.email).toBe("carlos.silva@gmail.com");
    expect(profile?.name).toBe("Carlos Silva");
    expect(profile?.provider).toBe("google");
  });
});
