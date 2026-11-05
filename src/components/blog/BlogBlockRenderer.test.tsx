import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogBlockRenderer, { renderInlineContent } from "./BlogBlockRenderer";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";

describe("BlogBlockRenderer", () => {
  it("renders heading and paragraph blocks with inline bold formatting", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Introdução ao Currículo", id: "intro" },
      { type: "paragraph", content: "Este é um texto com **destaque em negrito** e *ênfase*." },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain('id="intro"');
    expect(html).toContain("Introdução ao Currículo</h2>");
    expect(html).toContain('<strong class="text-foreground font-semibold">destaque em negrito</strong>');
    expect(html).toContain("<em>ênfase</em>");
  });

  it("renders comparison table and checklist blocks", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "comparison_table",
        rows: [
          { label: "Formato", recommended: "Use PDF padrão", avoid: "Não use imagem pura" },
        ],
      },
      {
        type: "checklist",
        items: ["Item 1 do checklist", "Item 2 com **palavra-chave**"],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain("Formato");
    expect(html).toContain("Use PDF padrão");
    expect(html).toContain("Não use imagem pura");
    expect(html).toContain("Item 1 do checklist");
    expect(html).toContain('<strong class="text-foreground font-semibold">palavra-chave</strong>');
  });

  it("handles empty or malformed comparison tables by returning null without crashing or rendering empty headers", () => {
    const emptyBlocks = [
      {
        type: "comparison_table" as const,
        rows: [],
      },
      {
        type: "comparison_table" as const,
        rows: [{ label: "", recommended: "", avoid: "" }],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={emptyBlocks as unknown as EditorialBlock[]} />);
    expect(html).not.toContain("Critério");
    expect(html).not.toContain("Recomendado");
    expect(html).not.toContain("Evitar");
  });

  it("renders comparison table when rows are provided as array tuples [label, recommended, avoid]", () => {
    const tupleBlocks = [
      {
        type: "comparison_table" as const,
        rows: [
          ["Aspecto", "Situação Atual (Sem Preparo)", "Situação Ideal (Com Preparo)"],
          ["Cultura", "Acolhimento contínuo", "Foco apenas em cobrança"],
        ],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={tupleBlocks as unknown as EditorialBlock[]} />);
    expect(html).toContain("Aspecto");
    expect(html).toContain("Situação Atual (Sem Preparo)");
    expect(html).toContain("Situação Ideal (Com Preparo)");
    expect(html).toContain("Cultura");
  });

  it("renders example box with title and paragraphs", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "example_box",
        title: "Exemplo Prático de Resumo",
        paragraphs: ["Profissional com 5 anos de experiência em logística."],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain("Exemplo Prático de Resumo");
    expect(html).toContain("Profissional com 5 anos de experiência em logística.");
  });

  it("highlights bracketed placeholders in example box with high contrast badge", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "example_box",
        title: "Modelo de Perfil",
        paragraphs: ["Atuo como [Cargo Desejado] com foco em [Área de Especialização]."],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain("bg-amber-100");
    expect(html).toContain("[Cargo Desejado]");
    expect(html).toContain("[Área de Especialização]");
  });

  it("parses inline links properly", () => {
    const html = renderToStaticMarkup(
      <div>
        {renderInlineContent("Consulte o [guia profissional](article:ats-resume-basics) ou [nossos serviços](/#catalogo).")}
      </div>
    );

    expect(html).toContain('href="/blog/curriculo-ats-o-que-e"');
    expect(html).toContain("guia profissional");
    expect(html).toContain('href="/#catalogo"');
    expect(html).toContain("nossos serviços");
  });

  it("renders image block with lazy loading, alt text and caption", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "image",
        src: "https://cdn.applin.com.br/blog/articles/tech/infografico-ats.webp",
        alt: "Infográfico explicativo sobre funcionamento do ATS",
        caption: "Figura 1: Fluxo de triagem algorítmica de currículos.",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain("infografico-ats.webp");
    expect(html).toContain('alt="Infográfico explicativo sobre funcionamento do ATS"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain("<figcaption");
    expect(html).toContain("Figura 1: Fluxo de triagem algorítmica de currículos.");
  });
});
