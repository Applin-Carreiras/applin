import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import ApplinLePlayer from "./ApplinLePlayer";
import type { ApplinLeVideo } from "@/lib/editorial/applinLeVideos";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockVideo: ApplinLeVideo = {
  youtubeId: "DI9iDaInz-w",
  title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
  durationLabel: "9 minutos",
  durationIso: "PT9M9S",
  publishedAt: "2026-11-13T03:01:50Z",
  thumbnailUrl: "https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg",
  audioPersona: "Dora Ramos",
};

describe("ApplinLePlayer (Lite Facade & Audio/Video Flywheel)", () => {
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

  it("renders lite facade in static markup with 16:9 proportion and no iframe", () => {
    const html = renderToStaticMarkup(<ApplinLePlayer video={mockVideo} />);

    expect(html).toContain("aspect-video");
    expect(html).toContain("Applin Lê · Ensaio Narrado com Dora Ramos");
    expect(html).toContain("9 minutos");
    expect(html).toContain("https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg");
    expect(html).toContain("Aperte o play para ouvir a versão narrada");
    expect(html).not.toContain("<iframe");
  });

  it("replaces facade with youtube-nocookie iframe upon click (Zero CLS)", async () => {
    if (!container) return;
    const root = createRoot(container);

    await act(async () => {
      root.render(<ApplinLePlayer video={mockVideo} />);
    });

    const button = container.querySelector("button");
    expect(button).not.toBeNull();
    expect(container.querySelector("iframe")).toBeNull();

    await act(async () => {
      button?.click();
    });

    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/DI9iDaInz-w?autoplay=1&rel=0"
    );
    expect(iframe?.getAttribute("title")).toBe(mockVideo.title);
    expect(iframe?.getAttribute("allow")).toContain("autoplay");
    expect(container.querySelector(".aspect-video")).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });
});
