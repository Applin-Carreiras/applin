import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { createRoot } from "react-dom/client";
import { act } from "react";
import StickySectionHero from "./StickySectionHero";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("StickySectionHero (Smart Sticky Sync with RootHeader)", () => {
  let container: HTMLDivElement | null = null;
  let primaryHeader: HTMLElement | null = null;
  let rafCallback: FrameRequestCallback | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);

    // Simula um <header> interno antes do RootHeader para garantir seletor específico
    const innerHeader = document.createElement("header");
    innerHeader.getBoundingClientRect = () =>
      ({ height: 300, top: 0, bottom: 300, left: 0, right: 0, width: 0, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    container.appendChild(innerHeader);

    primaryHeader = document.createElement("header");
    primaryHeader.setAttribute("data-header-hidden", "false");
    primaryHeader.getBoundingClientRect = () =>
      ({ height: 72, top: 0, bottom: 72, left: 0, right: 1440, width: 1440, x: 0, y: 0, toJSON: () => ({}) }) as DOMRect;
    document.body.prepend(primaryHeader);

    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallback = cb;
      return 1;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
  });

  afterEach(() => {
    if (container?.parentNode) container.parentNode.removeChild(container);
    if (primaryHeader?.parentNode) primaryHeader.parentNode.removeChild(primaryHeader);
    container = null;
    primaryHeader = null;
    rafCallback = null;
    vi.restoreAllMocks();
  });

  it("positions below visible RootHeader (72px) and hides in sync when data-header-hidden='true'", async () => {
    const mountPoint = document.createElement("div");
    container!.appendChild(mountPoint);

    const root = createRoot(mountPoint);
    await act(async () => {
      root.render(
        <StickySectionHero
          title="Calculadora de PIS/PASEP 2027"
          backHref="/ferramentas"
          backLabel="← Ferramentas"
        >
          <h1>Calculadora de PIS/PASEP 2027</h1>
        </StickySectionHero>,
      );
    });

    const section = mountPoint.querySelector("section")!;
    section.getBoundingClientRect = () =>
      ({ height: 200, top: -220, bottom: -20, left: 0, right: 1440, width: 1440, x: 0, y: -220, toJSON: () => ({}) }) as DOMRect;

    await act(async () => {
      rafCallback?.(0);
    });

    const stickyBar = mountPoint.querySelector('[role="region"]') as HTMLElement;
    expect(stickyBar).not.toBeNull();
    expect(stickyBar.style.top).toBe("72px");
    expect(stickyBar.className).toContain("opacity-100");
    expect(stickyBar.getAttribute("aria-hidden")).toBeNull();

    const backLink = stickyBar.querySelector('a[href="/ferramentas"]')!;
    expect(backLink.className).toContain("min-h-[44px]");

    // Simula RootHeader ocultando ao rolar para baixo
    await act(async () => {
      primaryHeader!.setAttribute("data-header-hidden", "true");
      await Promise.resolve();
    });

    expect(stickyBar.className).toContain("opacity-0");
    expect(stickyBar.className).toContain("pointer-events-none");
    expect(stickyBar.getAttribute("aria-hidden")).toBe("true");
    expect(stickyBar.style.transform).toBe("translateY(calc(-100% - 72px))");

    // Simula RootHeader reaparecendo ao rolar para cima
    await act(async () => {
      primaryHeader!.setAttribute("data-header-hidden", "false");
      await Promise.resolve();
    });

    expect(stickyBar.className).toContain("opacity-100");
    expect(stickyBar.style.top).toBe("72px");
    expect(stickyBar.style.transform).toBe("translateY(0)");

    await act(async () => {
      root.unmount();
    });
  });
});
