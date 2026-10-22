import { describe, expect, it } from "vitest";
import { generateStaticParams, generateMetadata } from "./page";
import { getPublishedTopics } from "@/lib/editorial/topics";

describe("Topic dynamic route (/topico/[topic])", () => {
  it("generates static params for all published topics", async () => {
    const params = await generateStaticParams();
    expect(params.length).toBeGreaterThan(0);

    for (const param of params) {
      expect(param.topic).toBeTruthy();
      expect(param.topic).toBe(param.topic.toLowerCase());
      expect(param.topic).not.toMatch(/\s/);
    }
  });

  it("builds consistent canonical metadata for valid topics with >= 3 articles", async () => {
    const publishedTopics = getPublishedTopics("pt-BR");
    const popularTopic = publishedTopics.find((t) => t.count >= 3);
    expect(popularTopic).toBeDefined();

    const metadata = await generateMetadata({
      params: Promise.resolve({ topic: popularTopic!.slug }),
    });

    expect(metadata.title).toContain("Tópicos | Blog Applin");
    expect(metadata.alternates?.canonical).toBe(
      `https://applin.com.br/topico/${popularTopic!.slug}`
    );
    expect(metadata.robots).toMatchObject({
      index: true,
      follow: true,
    });
  });

  it("applies noindex, follow to thin topics with fewer than 3 articles", async () => {
    const publishedTopics = getPublishedTopics("pt-BR");
    const thinTopic = publishedTopics.find((t) => t.count < 3);
    expect(thinTopic).toBeDefined();

    const metadata = await generateMetadata({
      params: Promise.resolve({ topic: thinTopic!.slug }),
    });

    expect(metadata.title).toContain("Tópicos | Blog Applin");
    expect(metadata.alternates?.canonical).toBe(
      `https://applin.com.br/topico/${thinTopic!.slug}`
    );
    expect(metadata.robots).toEqual({
      index: false,
      follow: true,
    });
  });

  it("returns empty metadata for non-existent topics", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ topic: "topico-inexistente-xyz-999" }),
    });

    expect(metadata).toEqual({});
  });
});
