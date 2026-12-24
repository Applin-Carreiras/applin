import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildAnaliseServiceJsonLd,
  generateMetadata,
} from "./page";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";
import * as featureFlag from "@/lib/funnel/featureFlag";

describe("/servicos/analisar-curriculo SEO & GEO metadata/structured data", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sets canonical URL and index/follow when funnel is enabled, and noindex when disabled", () => {
    vi.spyOn(featureFlag, "isFunnelEnabled").mockReturnValue(true);
    const metaEnabled = generateMetadata();
    expect(metaEnabled.alternates?.canonical).toBe(
      RESUME_ANALYSIS_OFFER.canonicalUrl
    );
    expect(metaEnabled.robots).toEqual({ index: true, follow: true });

    vi.spyOn(featureFlag, "isFunnelEnabled").mockReturnValue(false);
    const metaDisabled = generateMetadata();
    expect(metaDisabled.robots).toEqual({ index: false, follow: false });
  });

  it("emits consistent Service, Offer, Organization and BreadcrumbList JSON-LD from central catalog", () => {
    const jsonLd = buildAnaliseServiceJsonLd();
    const graph = jsonLd["@graph"];

    const service = graph.find((n) => n["@type"] === "Service") as
      | Record<string, unknown>
      | undefined;
    expect(service).toBeDefined();
    expect(service?.["@id"]).toBe(RESUME_ANALYSIS_OFFER.serviceId);
    expect(service?.provider).toEqual(
      expect.objectContaining({
        "@type": "Organization",
        "@id": RESUME_ANALYSIS_OFFER.organizationId,
        name: "Applin Carreiras",
      })
    );
    expect(service?.offers).toEqual(
      expect.objectContaining({
        "@type": "Offer",
        sku: RESUME_ANALYSIS_OFFER.productId,
        price: RESUME_ANALYSIS_OFFER.priceSchema,
        priceCurrency: RESUME_ANALYSIS_OFFER.currency,
      })
    );

    const breadcrumb = graph.find((n) => n["@type"] === "BreadcrumbList");
    expect(breadcrumb).toBeDefined();
  });
});
