import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import BlogTableOfContents from "./BlogTableOfContents";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sampleItems = [
  { id: "secao-1", text: "1. Introdução ao Modelo", level: 2 },
  { id: "secao-2", text: "2. Formatação para ATS", level: 2 },
  { id: "subsecao-1", text: "2.1 Dicas Especiais", level: 3 },
];

describe("BlogTableOfContents (A11y & Mobile Above-The-Fold)", () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
  });

  it("returns null when no headings are provided", () => {
    const html = renderToStaticMarkup(<BlogTableOfContents items={[]} />);
    expect(html).toBe("");
  });

  it("renders desktop standard TOC without collapsible button", () => {
    const html = renderToStaticMarkup(
      <BlogTableOfContents items={sampleItems} collapsible={false} />
    );

    expect(html).toContain('aria-label="Índice do artigo"');
    expect(html).toContain("Neste artigo");
    expect(html).toContain('href="#secao-1"');
    expect(html).toContain("1. Introdução ao Modelo");
    expect(html).toContain("2. Formatação para ATS");
    expect(html).not.toContain("aria-expanded");
  });

  it("renders mobile collapsible TOC collapsed by default with discreet footprint", () => {
    const html = renderToStaticMarkup(
      <BlogTableOfContents items={sampleItems} collapsible />
    );

    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("Neste artigo");
    expect(html).not.toContain('href="#secao-1"');
  });

  it("expands mobile collapsible TOC when clicked and displays heading links", async () => {
    const root = createRoot(container!);
    await act(async () => {
      root.render(<BlogTableOfContents items={sampleItems} collapsible />);
    });

    const button = container!.querySelector("button") as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(container!.querySelector("ul")).toBeNull();

    act(() => {
      button.click();
    });

    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(container!.querySelector("ul")).not.toBeNull();
    expect(container!.textContent).toContain("1. Introdução ao Modelo");
    expect(container!.textContent).toContain("2.1 Dicas Especiais");

    // Fecha novamente no segundo clique
    act(() => {
      button.click();
    });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(container!.querySelector("ul")).toBeNull();

    root.unmount();
  });

  it("renders desktop sticky sidebar variant with vertical guide, initial active heading and H2-only filtering", () => {
    const html = renderToStaticMarkup(
      <BlogTableOfContents items={sampleItems} variant="sidebar" />
    );

    expect(html).toContain('aria-label="Sumário do artigo"');
    expect(html).toContain("Índice");
    expect(html).toContain("border-l border-zinc-200");
    expect(html).toContain("border-[#BA2221]");
    expect(html).toContain('aria-current="location"');
    expect(html).toContain("1. Introdução ao Modelo");
    expect(html).toContain("2. Formatação para ATS");
    expect(html).toContain("min-h-[44px]");
    expect(html).not.toContain("2.1 Dicas Especiais");
    expect(html).not.toContain("overflow-y-auto");
    expect(html).not.toContain("aria-expanded");
  });

  it("renders mobile-footer TOC as full-width bottom bar (>=48px) and opens accessible bottom drawer with H2 headings", async () => {
    const root = createRoot(container!);
    await act(async () => {
      root.render(<BlogTableOfContents items={sampleItems} variant="mobile-footer" />);
    });

    const trigger = container!.querySelector('button[aria-label="Abrir índice do artigo"]') as HTMLButtonElement;
    expect(trigger).not.toBeNull();
    expect(trigger.className).toContain("inset-x-0");
    expect(trigger.className).toContain("min-h-[48px]");
    expect(trigger.textContent).toContain("Índice do artigo");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(container!.querySelector('[role="dialog"]')).toBeNull();

    await act(async () => {
      trigger.click();
    });

    const dialog = container!.querySelector('[role="dialog"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.getAttribute("aria-modal")).toBe("true");
    expect(dialog?.textContent).toContain("1. Introdução ao Modelo");
    expect(dialog?.textContent).toContain("2. Formatação para ATS");
    expect(dialog?.textContent).not.toContain("2.1 Dicas Especiais");

    const closeBtn = container!.querySelector('button[aria-label="Fechar índice do artigo"]') as HTMLButtonElement;
    await act(async () => {
      closeBtn.click();
    });
    expect(container!.querySelector('[role="dialog"]')).toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it("updates active heading on click in sidebar variant", async () => {
    const target = document.createElement("h2");
    target.id = "secao-2";
    const scrollIntoViewSpy = vi.fn();
    target.scrollIntoView = scrollIntoViewSpy;
    document.body.appendChild(target);

    const root = createRoot(container!);
    await act(async () => {
      root.render(<BlogTableOfContents items={sampleItems} variant="sidebar" />);
    });

    const links = Array.from(container!.querySelectorAll("a"));
    expect(links[0]?.getAttribute("aria-current")).toBe("location");
    expect(links[1]?.getAttribute("aria-current")).toBeNull();

    act(() => {
      links[1]?.click();
    });

    expect(links[1]?.getAttribute("aria-current")).toBe("location");
    expect(links[0]?.getAttribute("aria-current")).toBeNull();
    expect(scrollIntoViewSpy).toHaveBeenCalled();
    expect(window.location.hash).toBe("#secao-2");

    root.unmount();
    target.remove();
  });

  it("auto-opens a collapsed <details> target when clicked from TOC", async () => {
    const details = document.createElement("details");
    details.id = "modelo-2";
    const summary = document.createElement("summary");
    summary.textContent = "Modelo 2";
    details.appendChild(summary);
    details.scrollIntoView = vi.fn();
    document.body.appendChild(details);

    const root = createRoot(container!);
    await act(async () => {
      root.render(
        <BlogTableOfContents
          items={[{ id: "modelo-2", text: "Modelo 2", level: 3 }]}
          collapsible
        />
      );
    });

    const toggleBtn = container!.querySelector("button")!;
    act(() => toggleBtn.click());

    const link = container!.querySelector('a[href="#modelo-2"]') as HTMLAnchorElement;
    expect(details.open).toBe(false);
    act(() => link.click());

    expect(details.open).toBe(true);
    expect(window.location.hash).toBe("#modelo-2");

    root.unmount();
    details.remove();
  });
});
