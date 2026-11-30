import { describe, expect, it } from "vitest";
import { generateMetadata, generateStaticParams } from "./page";

describe("Retired topic route (/topico/[topic])", () => {
  it("does not generate public topic pages", () => {
    expect(generateStaticParams()).toEqual([]);
  });

  it("marks the retired route noindex while historical redirects are handled separately", () => {
    expect(generateMetadata({ params: Promise.resolve({ topic: "curriculo" }) }).robots).toEqual({
      index: false,
      follow: true,
    });
  });
});
