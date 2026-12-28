import { describe, expect, it } from "vitest";
import {
  buildAnaliseServiceJsonLd,
  generateMetadata,
} from "./page";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";

describe("/servicos/analisar-curriculo SEO & GEO metadata/structured data", () => {
  it("sets canonical URL and index/follow metadata", () => {
    const meta = generateMetadata();
    expect(meta.alternates?.canonical).toBe(
      RESUME_ANALYSIS_OFFER.canonicalUrl
    );
    expect(meta.robots).toEqual({ index: true, follow: true });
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
