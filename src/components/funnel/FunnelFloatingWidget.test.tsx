import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import FunnelFloatingWidget from "./FunnelFloatingWidget";
import { getFloatingCalloutPool } from "./funnelChatCopy";

let mockPathname = "/blog/como-fazer-curriculo";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("FunnelFloatingWidget (Launcher Contextual v2.0)", () => {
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

  it("adapts callout copy to article context (Gupy/ATS, Modelos, Profissões, Global)", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");

    // Modelos de currículo
    mockPathname = "/blog/como-fazer-curriculo";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(
      getFloatingCalloutPool(mockPathname).some((msg) =>
        container!.textContent?.includes(msg)
      )
    ).toBe(true);

    // Gupy / ATS
    mockPathname = "/blog/curriculo-para-gupy-ats";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(
      getFloatingCalloutPool(mockPathname).some((msg) =>
        container!.textContent?.includes(msg)
      )
    ).toBe(true);

    // Profissões
    mockPathname = "/profissoes/motorista-de-caminhao";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(
      getFloatingCalloutPool(mockPathname).some((msg) =>
        container!.textContent?.includes(msg)
      )
    ).toBe(true);

    // Fallback global (Home)
    mockPathname = "/";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(
      getFloatingCalloutPool(mockPathname).some((msg) =>
        container!.textContent?.includes(msg)
      )
    ).toBe(true);
  });

  it("hides itself on /analise route to avoid duplicating full-page experience", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    mockPathname = "/analise";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });
    expect(container!.innerHTML).toBe("");
  });

  it("opens 100% full-screen on mobile viewports when launcher button is clicked", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    mockPathname = "/blog/como-fazer-curriculo";
    await act(async () => {
      root!.render(<FunnelFloatingWidget />);
    });

    const launcher = container!.querySelector(
      'button[aria-label="Abrir assistente de Raio-X de currículo Applin"]'
    ) as HTMLButtonElement;
    expect(launcher).not.toBeNull();

    await act(async () => {
      launcher.click();
    });

    const wrapper = container!.firstElementChild as HTMLElement;
    expect(wrapper.className).toContain("inset-0");
    expect(wrapper.className).toContain("h-[100dvh]");
    expect(wrapper.className).toContain("w-screen");
  });
});
