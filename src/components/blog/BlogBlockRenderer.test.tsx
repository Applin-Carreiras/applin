import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogBlockRenderer, {
  renderInlineContent,
  findVideoInsertionIndex,
  findLeadCaptureInsertionIndex,
  findAdInsertionIndex,
} from "./BlogBlockRenderer";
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
    expect(html).toContain('<strong class="text-foreground font-bold">destaque em negrito</strong>');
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
    expect(html).toContain('<strong class="text-foreground font-bold">palavra-chave</strong>');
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
        {renderInlineContent("Consulte o [guia profissional](article:ai-resume-writing) ou [nossos serviços](/#catalogo).")}
      </div>
    );

    expect(html).toContain('href="/blog/curriculo-com-ia"');
    expect(html).toContain("guia profissional");
    expect(html).toContain('href="/#catalogo"');
    expect(html).toContain("nossos serviços");
  });

  it("renders bold with internal asterisk, bold links, and humanizes path-as-label links", () => {
    const html = renderToStaticMarkup(
      <div>
        {renderInlineContent(
          "Selecione **PDF (*.pdf)**, confira **[nosso guia](/blog/curriculo-simples)**, simule em [/ferramentas/calculadora-rescisao-clt](/ferramentas/calculadora-rescisao-clt), veja [/indicadores/salario-minimo](/indicadores/salario-minimo) e leia [/blog/curriculo-com-ia](/blog/curriculo-com-ia)."
        )}
      </div>
    );

    expect(html).toContain("<strong");
    expect(html).toContain("PDF (*.pdf)");
    expect(html).not.toContain("**PDF");
    expect(html).toContain("nosso guia");
    expect(html).toContain("Calculadora de Rescisão Trabalhista CLT");
    expect(html).not.toContain(">/ferramentas/calculadora-rescisao-clt<");
    expect(html).toContain("Salário Mínimo");
    expect(html).not.toContain(">/indicadores/salario-minimo<");
    expect(html).not.toContain(">/blog/curriculo-com-ia<");
  });

  it("renders inline bold formatting inside comparison_table first column and table headers", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "comparison_table",
        rows: [
          { label: "**Dúvida no holerite**", recommended: "Guardar foto legível", avoid: "Discutir no grupo" },
        ],
      },
      {
        type: "table",
        headers: ["**Referência**", "Valor"],
        rows: [["**Salário mínimo**", "R$ 1.744,00"]],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).not.toContain("**Dúvida no holerite**");
    expect(html).toContain("Dúvida no holerite");
    expect(html).not.toContain("**Referência**");
    expect(html).toContain("Referência");
    expect(html).not.toContain("**Salário mínimo**");
    expect(html).toContain("Salário mínimo");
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
    expect(html).toContain("object-contain");
    expect(html).not.toContain("aspect-[1200/630]");
    expect(html).not.toContain("object-cover");
    expect(html).toContain("<figcaption");
    expect(html).toContain("Figura 1: Fluxo de triagem algorítmica de currículos.");
  });

  it("calculates lead capture insertion index around 35% of scroll / after second H2", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "H2 #1", id: "h2-1" },
      { type: "paragraph", content: "Parágrafo 1" },
      { type: "paragraph", content: "Parágrafo 2" },
      { type: "heading", level: 2, text: "H2 #2", id: "h2-2" },
      { type: "paragraph", content: "Parágrafo 3" },
      { type: "paragraph", content: "Parágrafo 4" },
      { type: "heading", level: 2, text: "H2 #3", id: "h2-3" },
      { type: "paragraph", content: "Parágrafo 5" },
      { type: "paragraph", content: "Parágrafo 6" },
      { type: "heading", level: 2, text: "H2 #4", id: "h2-4" },
    ];

    const idx = findLeadCaptureInsertionIndex(blocks);
    // 35% de 10 blocos é 3. O segundo H2 está no índice 3. Como 3 >= 3, retorna 3 (antes do H2 #2)
    expect(idx).toBe(3);
  });

  it("injects leadCaptureSlot into the reading flow at the calculated 35% index", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Seção Inicial", id: "sec-1" },
      { type: "paragraph", content: "Introdução ao artigo." },
      { type: "paragraph", content: "Mais detalhes operacionais." },
      { type: "heading", level: 2, text: "Segunda Seção", id: "sec-2" },
      { type: "paragraph", content: "Texto intermediário." },
      { type: "heading", level: 2, text: "Terceira Seção", id: "sec-3" },
      { type: "paragraph", content: "Conclusão e encerramento." },
    ];

    const slot = <div id="lead-slot-test">Card de Captura no Miolo</div>;
    const html = renderToStaticMarkup(
      <BlogBlockRenderer blocks={blocks} leadCaptureSlot={slot} />
    );

    expect(html).toContain('id="lead-slot-test"');
    expect(html).toContain("Card de Captura no Miolo");
    expect(html).toContain("not-prose");
    // O card deve aparecer antes da terceira seção
    expect(html.indexOf("Card de Captura no Miolo")).toBeLessThan(
      html.indexOf("Terceira Seção")
    );
  });

  it("calculates ad insertion index around 60% of blocks maintaining safe gap from lead index", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "H2 #1", id: "h2-1" },
      { type: "paragraph", content: "Parágrafo 1" },
      { type: "paragraph", content: "Parágrafo 2" },
      { type: "heading", level: 2, text: "H2 #2", id: "h2-2" },
      { type: "paragraph", content: "Parágrafo 3" },
      { type: "paragraph", content: "Parágrafo 4" },
      { type: "heading", level: 2, text: "H2 #3", id: "h2-3" },
      { type: "paragraph", content: "Parágrafo 5" },
      { type: "paragraph", content: "Parágrafo 6" },
      { type: "heading", level: 2, text: "H2 #4", id: "h2-4" },
      { type: "paragraph", content: "Parágrafo 7" },
      { type: "paragraph", content: "Parágrafo 8" },
    ];

    const leadIdx = findLeadCaptureInsertionIndex(blocks);
    const adIdx = findAdInsertionIndex(blocks, leadIdx);

    // 12 blocos: 60% é 7.2. Safe min index com leadIdx=3 + 3 = 6. O próximo H2 após índice 7 é o H2 #4 no índice 9.
    expect(adIdx).toBeGreaterThanOrEqual(leadIdx + 3);
    expect(adIdx).toBe(9);
  });

  it("injects adSlot in the reading flow separated from leadCaptureSlot", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Introdução", id: "h2-1" },
      { type: "paragraph", content: "P1" },
      { type: "paragraph", content: "P2" },
      { type: "heading", level: 2, text: "Segunda Seção", id: "h2-2" },
      { type: "paragraph", content: "P3" },
      { type: "paragraph", content: "P4" },
      { type: "heading", level: 2, text: "Terceira Seção", id: "h2-3" },
      { type: "paragraph", content: "P5" },
      { type: "paragraph", content: "P6" },
      { type: "heading", level: 2, text: "Quarta Seção", id: "h2-4" },
      { type: "paragraph", content: "P7" },
      { type: "paragraph", content: "P8" },
    ];

    const leadSlot = <div id="lead-test">Card Lead</div>;
    const adSlot = <div id="ad-test">Anúncio In-Article</div>;

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        leadCaptureSlot={leadSlot}
        adSlot={adSlot}
      />
    );

    expect(html).toContain('id="lead-test"');
    expect(html).toContain('id="ad-test"');

    const leadPos = html.indexOf('id="lead-test"');
    const adPos = html.indexOf('id="ad-test"');

    // O anúncio in-article deve vir significativamente depois do card de lead
    expect(leadPos).toBeLessThan(adPos);
  });

  it("calculates video insertion index right after the first H2 section (before the second H2)", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Resposta direta: modelo pronto", id: "resposta-direta" },
      { type: "paragraph", content: "Parágrafo 1 de resposta rápida." },
      { type: "paragraph", content: "Parágrafo 2 de resposta rápida." },
      { type: "paragraph", content: "Parágrafo 3 de resposta rápida." },
      { type: "heading", level: 2, text: "O que a vaga precisa entender", id: "secao-2" },
      { type: "paragraph", content: "Parágrafo 4" },
    ];

    const videoIdx = findVideoInsertionIndex(blocks);
    expect(videoIdx).toBe(4); // exatamente antes do segundo H2 (índice 4)
  });

  it("injects videoSlot right after the first section (Resposta direta) and spaces leadCaptureSlot after it", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Resposta direta: como fazer", id: "h2-1" },
      { type: "paragraph", content: "Resposta rápida 1" },
      { type: "paragraph", content: "Resposta rápida 2" },
      { type: "heading", level: 2, text: "Segunda Seção de Aprofundamento", id: "h2-2" },
      { type: "paragraph", content: "P3" },
      { type: "paragraph", content: "P4" },
      { type: "heading", level: 2, text: "Terceira Seção com Exemplos", id: "h2-3" },
      { type: "paragraph", content: "P5" },
      { type: "paragraph", content: "P6" },
      { type: "heading", level: 2, text: "Quarta Seção", id: "h2-4" },
      { type: "paragraph", content: "P7" },
    ];

    const videoSlot = <div id="video-test">Applin Lê Player Facade</div>;
    const leadSlot = <div id="lead-test">Card Lead</div>;

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        videoSlot={videoSlot}
        leadCaptureSlot={leadSlot}
      />
    );

    expect(html).toContain('id="video-test"');
    expect(html).toContain('id="lead-test"');

    const respPos = html.indexOf("Resposta direta: como fazer");
    const videoPos = html.indexOf('id="video-test"');
    const sec2Pos = html.indexOf("Segunda Seção de Aprofundamento");
    const leadPos = html.indexOf('id="lead-test"');

    // 1. Resposta direta vem primeiro
    expect(respPos).toBeLessThan(videoPos);
    // 2. Vídeo entra exatamente antes da Segunda Seção
    expect(videoPos).toBeLessThan(sec2Pos);
    // 3. LeadCaptureCard entra bem depois do vídeo
    expect(sec2Pos).toBeLessThan(leadPos);
  });
});
