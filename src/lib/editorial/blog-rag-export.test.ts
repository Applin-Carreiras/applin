import { describe, it, expect } from "vitest";
import path from "node:path";
import { existsSync, unlinkSync } from "node:fs";
import {
  parseCliOptions,
  buildSemanticBodyFromManifest,
  loadArticlesFromRegistry,
  exportBlogArticles,
} from "../../../scripts/blog-rag-export.mjs";

describe("blog-rag-export", () => {
  it("parses cli options correctly", () => {
    const options = parseCliOptions(["--pretty", "--out=dist/custom-export.json"]);
    expect(options.pretty).toBe(true);
    expect(options.outputFile).toContain("custom-export.json");
  });

  it("builds semantic body from manifest fields", () => {
    const manifest = {
      title: "Título de Teste",
      primaryQuestion: "Como fazer o teste?",
      heroAnswer: "Basta rodar o teste com vitest.",
      excerpt: "Um resumo conciso do teste.",
      description: "Descrição detalhada do artigo de teste.",
      keyTakeaways: ["Ponto 1", "Ponto 2"],
      faq: [
        { question: "Dúvida 1?", answer: "Resposta 1." },
      ],
    };

    const body = buildSemanticBodyFromManifest(manifest);
    expect(body).toContain("Título de Teste");
    expect(body).toContain("Pergunta Principal: Como fazer o teste?");
    expect(body).toContain("Resposta Resumida: Basta rodar o teste com vitest.");
    expect(body).toContain("Pontos-chave:\n- Ponto 1\n- Ponto 2");
    expect(body).toContain("Perguntas Frequentes:\nP: Dúvida 1?\nR: Resposta 1.");
  });

  it("loads articles directly from registry.generated.ts when content/blog is absent", async () => {
    const articles = await loadArticlesFromRegistry();
    expect(Array.isArray(articles)).toBe(true);
    expect(articles.length).toBeGreaterThan(0);

    const first = articles[0];
    expect(first).toBeDefined();
    expect(first.articleId).toBeDefined();
    expect(first.slug).toBeDefined();
    expect(first.title).toBeDefined();
    expect(first.body).toBeDefined();
    expect(first.body.length).toBeGreaterThan(0);
    expect(first.locale).toBe("pt-BR");
  });

  it("exports blog articles successfully to target json file", async () => {
    const tempOut = path.resolve(process.cwd(), "dist/test-rag-export.json");
    try {
      const result = await exportBlogArticles({ outputFile: tempOut });
      expect(result.articles.length).toBeGreaterThan(0);
      expect(result.publishedCount).toBeGreaterThan(0);
      expect(existsSync(tempOut)).toBe(true);
    } finally {
      if (existsSync(tempOut)) {
        unlinkSync(tempOut);
      }
    }
  });
});
