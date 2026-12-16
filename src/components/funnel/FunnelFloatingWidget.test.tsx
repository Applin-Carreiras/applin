import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import FunnelFloatingWidget from "./FunnelFloatingWidget";

let mockPathname = "/blog/como-fazer-curriculo";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("FunnelFloatingWidget (RD-Style Launcher)", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    mockPathname = "/blog/como-fazer-curriculo";
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    vi.unstubAllEnvs();
    container = null;
    root = null;
  });

  it("renders nothing when NEXT_PUBLIC_FUNNEL_ENABLED is off", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "false");
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(container!.innerHTML).toBe("");
  });

  it("renders RD-style launcher on editorial pages when feature flag is on", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(container!.textContent).toContain("Analise seu currículo grátis em 1 min");
    expect(
      container!.querySelector(
        'button[aria-label="Abrir assistente de análise gratuita de currículo"]'
      )
    ).toBeTruthy();
  });

  it("hides itself on /analise route to avoid duplicating full-page chat", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    mockPathname = "/analise";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(container!.innerHTML).toBe("");
  });
});
