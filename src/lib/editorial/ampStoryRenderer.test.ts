import { describe, it, expect } from "vitest";
import amphtmlValidator from "amphtml-validator";
import { renderAmpStoryHtml } from "./ampStoryRenderer";
import {
  validateWebStoryPayload,
  type WebStoryRecord,
} from "./webStories";

function buildValidStory(): WebStoryRecord {
  return {
    slug: "salario-minimo-2026-regras",
    title: "Salário mínimo 2026: o que muda para quem trabalha de CLT",
    description:
      "Resumo prático com os novos valores, impacto no INSS e o que conferir no holerite.",
    status: "published",
    locale: "pt-BR",
    category: "Notícias",
    authorName: "Applin Editorial",
    sourceSlug: "salario-minimo-2026",
    sourceType: "news",
    posterPortraitUrl:
      "https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/poster-3x4.webp",
    outlinkUrl: "https://applin.com.br/noticias/salario-minimo-2026",
    outlinkLabel: "Ler notícia completa",
    publishedAt: "2026-11-28T00:00:00.000Z",
    updatedAt: "2026-11-28T00:00:00.000Z",
    slides: [
      {
        id: "slide-1",
        kicker: "Notícias",
        title: "Salário mínimo 2026: veja o novo valor",
        text: "Entenda como o reajuste impacta o seu salário líquido e benefícios.",
        imageUrl:
          "https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/slide-bg-9x16.webp",
        imageAlt: "Carteira de trabalho brasileira",
        layout: "bottom",
      },
      {
        id: "slide-2",
        title: "Quem tem direito ao piso nacional",
        text: "Vale para trabalhadores com carteira assinada, domésticos e aposentados pelo INSS.",
        imageUrl:
          "https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/slide-bg-9x16.webp",
        imageAlt: "Trabalhador conferindo holerite",
        layout: "bottom",
      },
      {
        id: "slide-3",
        title: "Desconto do INSS e reflexo no 13º",
        text: "As faixas de contribuição acompanham o novo piso sem reduzir o ganho real.",
        imageUrl:
          "https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/slide-bg-9x16.webp",
        imageAlt: "Calculadora financeira",
        layout: "bottom",
      },
      {
        id: "slide-4",
        kicker: "Saiba mais",
        title: "Confira a tabela completa no Applin",
        text: "Toque abaixo para ver a matéria completa e calcular seu salário líquido.",
        imageUrl:
          "https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/slide-bg-9x16.webp",
        imageAlt: "Portal Applin",
        layout: "center",
      },
    ],
  };
}

describe("Web Stories — Validação Estrutural e AMP HTML", () => {
  it("aprova payload válido dentro dos limites do Google", () => {
    const errors = validateWebStoryPayload(buildValidStory());
    expect(errors).toEqual([]);
  });

  it("rejeita título acima de 60 caracteres e menos de 4 slides", () => {
    const story = buildValidStory();
    story.title = "Título excessivamente longo para testar o limite estrito de sessenta caracteres do Google";
    story.slides = story.slides.slice(0, 2);
    const errors = validateWebStoryPayload(story);
    expect(errors.length).toBeGreaterThanOrEqual(2);
  });

  it("gera HTML AMP estritamente válido no amphtml-validator (0 erros)", async () => {
    const story = buildValidStory();
    const html = renderAmpStoryHtml(story);

    expect(html).toContain(
      '<link rel="canonical" href="https://applin.com.br/web-stories/salario-minimo-2026-regras" />',
    );
    expect(html).toContain('poster-portrait-src="https://cdn.applin.com.br/web-stories/salario-minimo-2026-regras/poster-3x4.webp"');
    expect(html).toContain('"@type":"NewsArticle"');
    expect(html).not.toContain("background-audio");

    const validator = await amphtmlValidator.getInstance();
    const result = validator.validateString(html);
    expect(result.errors).toEqual([]);
    expect(result.status).toBe("PASS");
  }, 20_000);
});
