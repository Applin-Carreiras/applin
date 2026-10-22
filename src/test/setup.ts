import "@testing-library/jest-dom/vitest";

// Hermetic fallback for unmocked fetch calls in unit tests to prevent network hangs
const originalFetch = global.fetch;
global.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (url.includes("api.genildoburgos.tech")) {
    return {
      ok: false,
      status: 503,
      statusText: "Service Unavailable (Test Environment)",
      json: async () => ({ articles: [] }),
      text: async () => "",
    } as Response;
  }
  return originalFetch(input, init);
};
