import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  computeSessionSignature,
  getDraftsSecret,
  hasDraftAccess,
  assertDraftAccess,
  safeEqual,
} from "./draftGuard";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

// Mock next/headers
const mockGetCookie = vi.fn();
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: mockGetCookie,
    set: vi.fn(),
    delete: vi.fn(),
  })),
}));

describe("Draft Guard Protection", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCookie.mockReturnValue(undefined);
  });

  it("should compute deterministic SHA-256 session signature", async () => {
    const sig1 = await computeSessionSignature("my-secret");
    const sig2 = await computeSessionSignature("my-secret");
    const sigDifferent = await computeSessionSignature("other-secret");

    expect(sig1).toBe(sig2);
    expect(sig1).not.toBe(sigDifferent);
    expect(sig1.length).toBe(64);
  });

  it("should validate strings in constant time with safeEqual", () => {
    expect(safeEqual("token123", "token123")).toBe(true);
    expect(safeEqual("token123", "token456")).toBe(false);
    expect(safeEqual("token123", "short")).toBe(false);
  });

  it("should reject access when no cookie and no query param are provided", async () => {
    const authorized = await hasDraftAccess();
    expect(authorized).toBe(false);
  });

  it("should reject access with invalid query key", async () => {
    const authorized = await hasDraftAccess({ key: "wrong-token" });
    expect(authorized).toBe(false);
  });

  it("should grant access with valid query key", async () => {
    const secret = getDraftsSecret();
    const authorized = await hasDraftAccess({ key: secret });
    expect(authorized).toBe(true);
  });

  it("should grant access when valid session cookie exists", async () => {
    const secret = getDraftsSecret();
    const validSignature = await computeSessionSignature(secret);

    mockGetCookie.mockReturnValue({ value: validSignature });

    const authorized = await hasDraftAccess();
    expect(authorized).toBe(true);
  });

  it("should trigger notFound() when assertDraftAccess fails", async () => {
    await expect(assertDraftAccess({ key: "unauthorized" })).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("should succeed without error when assertDraftAccess passes", async () => {
    const secret = getDraftsSecret();
    await expect(assertDraftAccess({ key: secret })).resolves.toBeUndefined();
  });
});
