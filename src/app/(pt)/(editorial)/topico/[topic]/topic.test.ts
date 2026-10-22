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
    expect(metadata.robots).toMatchObject({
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

  it("sanitizes title length to <= 60 chars and description to 110-155 chars for representative topics", async () => {
    const publishedTopics = getPublishedTopics("pt-BR");
    const longTopic = publishedTopics.find((t) => t.slug.length > 35) ?? publishedTopics[0];
    const shortTopic = publishedTopics.find((t) => t.slug.length < 15) ?? publishedTopics[0];
    const sampleTopics = [publishedTopics[0], longTopic, shortTopic];

    for (const t of sampleTopics) {
      const metadata = await generateMetadata({
        params: Promise.resolve({ topic: t.slug }),
      });

      expect(typeof metadata.title).toBe("string");
      expect((metadata.title as string).length).toBeLessThanOrEqual(60);
      expect((metadata.title as string).length).toBeGreaterThan(10);

      expect(typeof metadata.description).toBe("string");
      expect((metadata.description as string).length).toBeLessThanOrEqual(155);
      expect((metadata.description as string).length).toBeGreaterThanOrEqual(110);
    }
  });

  it("applies noindex for thin tags with < 3 posts and index for tags with >= 3 posts", async () => {
    const publishedTopics = getPublishedTopics("pt-BR");
    const thinTopic = publishedTopics.find((t) => t.count < 3);
    const richTopic = publishedTopics.find((t) => t.count >= 3);

    expect(thinTopic).toBeDefined();
    expect(richTopic).toBeDefined();

    if (thinTopic) {
      const thinMetadata = await generateMetadata({
        params: Promise.resolve({ topic: thinTopic.slug }),
      });
      const thinRobots = thinMetadata.robots as { index?: boolean; follow?: boolean };
      expect(thinRobots.follow).toBe(true);
      expect(thinRobots.index).toBe(false);
    }

    if (richTopic) {
      const richMetadata = await generateMetadata({
        params: Promise.resolve({ topic: richTopic.slug }),
      });
      const richRobots = richMetadata.robots as { index?: boolean; follow?: boolean };
      expect(richRobots.follow).toBe(true);
      expect(richRobots.index).toBe(true);
    }
  });
});
