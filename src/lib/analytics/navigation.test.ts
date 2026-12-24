import { afterEach, describe, expect, it, vi } from "vitest";
import {
  classifyNavPageType,
  sanitizeDestinationPath,
  trackNavOpen,
  trackNavSelect,
  trackNavView,
} from "./navigation";
import {
  isFunnelEnabled,
  isServicesPromotionEnabled,
} from "@/lib/funnel/featureFlag";

const trackEventMock = vi.fn();
const capturePostHogEventMock = vi.fn();

vi.mock("@/lib/analytics", () => ({
  trackEvent: (...args: unknown[]) => trackEventMock(...args),
}));

vi.mock("@/lib/analytics/posthog", () => ({
  capturePostHogEvent: (...args: unknown[]) => capturePostHogEventMock(...args),
}));

describe("navigation analytics & services feature flag", () => {
  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
  });

  it("classifies portal routes into controlled NavPageType values", () => {
    expect(classifyNavPageType("/")).toBe("home");
    expect(classifyNavPageType("/blog/guia-rescisao")).toBe("article");
    expect(classifyNavPageType("/noticias/direitos-e-dinheiro/nova-regra")).toBe("news");
    expect(classifyNavPageType("/oficios-e-curriculo")).toBe("section");
    expect(classifyNavPageType("/ferramentas/consulta-cbo")).toBe("tools");
    expect(classifyNavPageType("/profissoes/porteiro")).toBe("professions");
    expect(classifyNavPageType("/indicadores/caged")).toBe("indicators");
    expect(classifyNavPageType("/salvos")).toBe("saved");
    expect(classifyNavPageType("/privacidade")).toBe("institutional");
    expect(classifyNavPageType("/desconhecido")).toBe("other");
  });

  it("strips query params and hashes from destination paths to avoid PII leakage", () => {
    expect(
      sanitizeDestinationPath("/busca?q=meu-email@exemplo.com#topo"),
    ).toBe("/busca");
    expect(sanitizeDestinationPath("/ferramentas/consulta-cbo?utm=1")).toBe(
      "/ferramentas/consulta-cbo",
    );
  });

  it("emits nav_view, nav_open, and nav_select to PostHog and GA4", () => {
    trackNavView({
      surface: "desktop_bar",
      pageType: "article",
      servicesVisible: false,
    });
    expect(capturePostHogEventMock).toHaveBeenCalledWith("nav_view", {
      surface: "desktop_bar",
      page_type: "article",
      services_visible: false,
    });
    expect(trackEventMock).toHaveBeenCalledWith("nav_view", {
      surface: "desktop_bar",
      page_type: "article",
      services_visible: false,
    });

    trackNavOpen({
      surface: "desktop_dropdown",
      groupId: "guias",
      pageType: "home",
    });
    expect(capturePostHogEventMock).toHaveBeenCalledWith("nav_open", {
      surface: "desktop_dropdown",
      group_id: "guias",
      page_type: "home",
    });

    trackNavSelect({
      surface: "mobile_drawer",
      groupId: "profissoes-e-salarios",
      destinationId: "consulta-cbo",
      destinationPath: "/ferramentas/consulta-cbo?ref=secret",
      pageType: "article",
    });
    expect(capturePostHogEventMock).toHaveBeenCalledWith("nav_select", {
      surface: "mobile_drawer",
      group_id: "profissoes-e-salarios",
      destination_id: "consulta-cbo",
      destination_path: "/ferramentas/consulta-cbo",
      page_type: "article",
    });
  });

  it("blocks services promotion whenever funnel is disabled, even if promotion flag is true", () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "false");
    vi.stubEnv("NEXT_PUBLIC_SERVICES_PROMOTION_ENABLED", "true");
    expect(isFunnelEnabled()).toBe(false);
    expect(isServicesPromotionEnabled()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_SERVICES_PROMOTION_ENABLED", "false");
    expect(isFunnelEnabled()).toBe(true);
    expect(isServicesPromotionEnabled()).toBe(false);

    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_SERVICES_PROMOTION_ENABLED", "true");
    expect(isServicesPromotionEnabled()).toBe(true);
  });
});
