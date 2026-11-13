import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, PUT } from "./profile/route";
import { NextRequest } from "next/server";
import * as dynamoModule from "@/lib/db/dynamo";

describe("API Route - /api/user/profile", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe("GET /api/user/profile", () => {
    it("retorna HTTP 400 quando userId não for fornecido", async () => {
      const req = new NextRequest("http://localhost:3000/api/user/profile");
      const res = await GET(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("userId é obrigatório");
    });

    it("retorna HTTP 200 com perfil do usuário quando DynamoDB estiver configurado", async () => {
      vi.spyOn(dynamoModule, "isDynamoConfigured").mockReturnValue(true);
      vi.spyOn(dynamoModule, "getUserFromDynamo").mockResolvedValue({
        PK: "USER#user-123",
        SK: "PROFILE",
        id: "user-123",
        name: "Carlos Eduardo",
        email: "carlos@gmail.com",
        state: "SP",
        city: "Campinas",
        provider: "google",
        createdAt: "2026-11-13T10:00:00Z",
        lastLoginAt: "2026-11-13T10:00:00Z",
      });

      const req = new NextRequest("http://localhost:3000/api/user/profile?userId=user-123");
      const res = await GET(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.name).toBe("Carlos Eduardo");
      expect(data.user.state).toBe("SP");
      expect(data.user.city).toBe("Campinas");
    });

    it("retorna HTTP 404 quando o usuário não existir no DynamoDB", async () => {
      vi.spyOn(dynamoModule, "isDynamoConfigured").mockReturnValue(true);
      vi.spyOn(dynamoModule, "getUserFromDynamo").mockResolvedValue(null);

      const req = new NextRequest("http://localhost:3000/api/user/profile?userId=user-inexistente");
      const res = await GET(req);
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
    });
  });

  describe("PUT /api/user/profile", () => {
    it("retorna HTTP 400 se userId não for fornecido", async () => {
      const req = new NextRequest("http://localhost:3000/api/user/profile", {
        method: "PUT",
        body: JSON.stringify({ name: "Nome" }),
      });
      const res = await PUT(req);
      expect(res.status).toBe(400);
    });

    it("retorna HTTP 400 se o nome tiver menos de 2 caracteres", async () => {
      const req = new NextRequest("http://localhost:3000/api/user/profile", {
        method: "PUT",
        body: JSON.stringify({ userId: "u-1", name: "A" }),
      });
      const res = await PUT(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.error).toContain("pelo menos 2 caracteres");
    });

    it("atualiza com sucesso e retorna perfil atualizado", async () => {
      vi.spyOn(dynamoModule, "isDynamoConfigured").mockReturnValue(true);
      vi.spyOn(dynamoModule, "getUserFromDynamo").mockResolvedValue({
        PK: "USER#u-1",
        SK: "PROFILE",
        id: "u-1",
        name: "Antigo Nome",
        email: "u1@applin.com.br",
        provider: "email",
        createdAt: "2026-11-13T10:00:00Z",
        lastLoginAt: "2026-11-13T10:00:00Z",
      });

      vi.spyOn(dynamoModule, "saveUserToDynamo").mockResolvedValue({
        PK: "USER#u-1",
        SK: "PROFILE",
        id: "u-1",
        name: "Novo Nome",
        email: "u1@applin.com.br",
        state: "RJ",
        city: "Niterói",
        provider: "email",
        createdAt: "2026-11-13T10:00:00Z",
        lastLoginAt: "2026-11-13T10:00:00Z",
      });

      const req = new NextRequest("http://localhost:3000/api/user/profile", {
        method: "PUT",
        body: JSON.stringify({
          userId: "u-1",
          name: "Novo Nome",
          state: "RJ",
          city: "Niterói",
        }),
      });

      const res = await PUT(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.user.name).toBe("Novo Nome");
      expect(data.user.state).toBe("RJ");
      expect(data.user.city).toBe("Niterói");
    });
  });
});
