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

  it("builds consistent canonical metadata for valid topics", async () => {
    const publishedTopics = getPublishedTopics("pt-BR");
    expect(publishedTopics.length).toBeGreaterThan(0);
    const sampleTopic = publishedTopics[0].slug;

    const metadata = await generateMetadata({
      params: Promise.resolve({ topic: sampleTopic }),
    });

    expect(metadata.title).toContain("Tópicos | Blog Applin");
    expect(metadata.alternates?.canonical).toBe(
      `https://applin.com.br/topico/${sampleTopic}`
    );
    expect(metadata.robots).toMatchObject({
      index: true,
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
