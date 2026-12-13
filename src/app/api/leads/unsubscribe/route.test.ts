import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET, POST } from "./route";
import { signUnsubscribeToken, verifyUnsubscribeToken } from "@/lib/mail/unsubscribeToken";
import * as dynamo from "@/lib/db/dynamo";

const TEST_SECRET = "test-unsubscribe-secret-2026";

describe("unsubscribeToken & /api/leads/unsubscribe", () => {
  beforeEach(() => {
    vi.stubEnv("NEWSLETTER_UNSUBSCRIBE_SECRET", TEST_SECRET);
    vi.spyOn(dynamo, "markLeadUnsubscribedInDynamo").mockResolvedValue({
      email: "leitor@exemplo.com",
      unsubscribedAt: "2026-12-13T10:00:00.000Z",
    });
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("signs and verifies HMAC tokens case-insensitively on email", () => {
    const token = signUnsubscribeToken("Leitor@Exemplo.com ", TEST_SECRET);
    expect(verifyUnsubscribeToken("leitor@exemplo.com", token, TEST_SECRET)).toBe(true);
    expect(verifyUnsubscribeToken("outro@exemplo.com", token, TEST_SECRET)).toBe(false);
    expect(verifyUnsubscribeToken("leitor@exemplo.com", "invalid-token", TEST_SECRET)).toBe(false);
  });

  it("returns 200 HTML and marks lead unsubscribed on valid GET", async () => {
    const token = signUnsubscribeToken("leitor@exemplo.com", TEST_SECRET);
    const req = new NextRequest(
      `https://applin.com.br/api/leads/unsubscribe?email=leitor@exemplo.com&token=${token}`,
    );

    const res = await GET(req);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/html");
    const html = await res.text();
    expect(html).toContain("Descadastro confirmado");
    expect(dynamo.markLeadUnsubscribedInDynamo).toHaveBeenCalledWith("leitor@exemplo.com");
  });

  it("returns 403 on invalid token in GET and POST", async () => {
    const reqGet = new NextRequest(
      "https://applin.com.br/api/leads/unsubscribe?email=leitor@exemplo.com&token=bad",
    );
    const resGet = await GET(reqGet);
    expect(resGet.status).toBe(403);

    const reqPost = new NextRequest(
      "https://applin.com.br/api/leads/unsubscribe?email=leitor@exemplo.com&token=bad",
      { method: "POST" },
    );
    const resPost = await POST(reqPost);
    expect(resPost.status).toBe(403);
    expect(dynamo.markLeadUnsubscribedInDynamo).not.toHaveBeenCalled();
  });

  it("supports RFC 8058 One-Click POST with query token", async () => {
    const token = signUnsubscribeToken("leitor@exemplo.com", TEST_SECRET);
    const req = new NextRequest(
      `https://applin.com.br/api/leads/unsubscribe?email=leitor@exemplo.com&token=${token}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "List-Unsubscribe=One-Click",
      },
    );

    const res = await POST(req);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { success: boolean; email: string };
    expect(body.success).toBe(true);
    expect(body.email).toBe("leitor@exemplo.com");
    expect(dynamo.markLeadUnsubscribedInDynamo).toHaveBeenCalledWith("leitor@exemplo.com");
  });
});
