import { describe, it, expect, vi, beforeEach } from "vitest";
import { POST as googleAuthHandler } from "./route";
import { NextRequest } from "next/server";
import * as dynamoModule from "@/lib/db/dynamo";

describe("API Route - POST /api/auth/google", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna HTTP 400 se a credencial ou perfil estiverem ausentes", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/google", {
      method: "POST",
      body: JSON.stringify({}),
    });

    const res = await googleAuthHandler(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("retorna HTTP 400 se a credencial do Google for malformada", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/google", {
      method: "POST",
      body: JSON.stringify({ credential: "token.invalido" }),
    });

    const res = await googleAuthHandler(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("autentica perfil com sucesso, preserva estado e cidade cadastrados e retorna artigos salvos", async () => {
    vi.spyOn(dynamoModule, "isDynamoConfigured").mockReturnValue(true);

    vi.spyOn(dynamoModule, "getUserFromDynamo").mockResolvedValue({
      PK: "USER#google-115861471329617425592",
      SK: "PROFILE",
      id: "google-115861471329617425592",
      name: "Genildo Burgos",
      email: "gnldburgos@gmail.com",
      state: "PE",
      city: "Garanhuns",
      provider: "google",
      createdAt: "2026-11-13T00:00:00.000Z",
      lastLoginAt: "2026-11-13T00:00:00.000Z",
    });

    vi.spyOn(dynamoModule, "saveUserToDynamo").mockResolvedValue({
      PK: "USER#google-115861471329617425592",
      SK: "PROFILE",
      id: "google-115861471329617425592",
      name: "Genildo Burgos",
      email: "gnldburgos@gmail.com",
      state: "PE",
      city: "Garanhuns",
      provider: "google",
      createdAt: "2026-11-13T00:00:00.000Z",
      lastLoginAt: "2026-11-13T00:00:00.000Z",
    });

    vi.spyOn(dynamoModule, "listUserSavedArticlesFromDynamo").mockResolvedValue([
      {
        PK: "USER#google-115861471329617425592",
        SK: "SAVED#como-enviar-curriculo-pelo-whatsapp",
        userId: "google-115861471329617425592",
        slug: "como-enviar-curriculo-pelo-whatsapp",
        savedAt: "2026-11-13T00:00:00.000Z",
      },
    ]);

    const req = new NextRequest("http://localhost:3000/api/auth/google", {
      method: "POST",
      body: JSON.stringify({
        mockProfile: {
          id: "google-115861471329617425592",
          name: "Genildo Burgos",
          email: "gnldburgos@gmail.com",
        },
      }),
    });

    const res = await googleAuthHandler(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.user.id).toBe("google-115861471329617425592");
    expect(data.user.email).toBe("gnldburgos@gmail.com");
    expect(data.user.state).toBe("PE");
    expect(data.user.city).toBe("Garanhuns");
    expect(data.hasLocation).toBe(true);
    expect(data.savedSlugs).toEqual(["como-enviar-curriculo-pelo-whatsapp"]);
  });
});
