import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogBlockRenderer, {
  renderInlineContent,
  findVideoInsertionIndex,
  findAdInsertionIndex,
} from "./BlogBlockRenderer";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";

describe("BlogBlockRenderer", () => {
  it.each([
    ["warning", "**Alerta contra golpes:** Nunca pague taxas.", "Alerta contra golpes", "Nunca pague taxas."],
    ["warning", "**Alerta de segurança (LGPD)**: Proteja seus dados.", "Alerta de segurança (LGPD)", "Proteja seus dados."],
    ["warning", "Fique atento: Confira o remetente.", "Fique atento", "Confira o remetente."],
    ["info", "**Dica prática**: Atualize seus contatos.", "Dica prática", "Atualize seus contatos."],
    ["warning", "Atenção ao anúncio antes de enviar o currículo.", "Fique atento", "Atenção ao anúncio antes de enviar o currículo."],
    ["info", "**CNH:** Confira a validade do documento.", "Dica prática", "CNH: Confira a validade do documento."],
    ["warning", "**Atenção:**", "Atenção", ""],
  ] as const)("renders one title for %s callout %s", (variant, text, title, expectedBody) => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={[{ type: "callout", variant, text }]} />);

    const aside = container.querySelector("aside")!;
    const label = container.querySelector(`#${aside.getAttribute("aria-labelledby")}`);
    expect(aside.firstElementChild).toBe(label);
    expect(label?.textContent).toBe(title);
    expect(aside.textContent).toBe(title + expectedBody);
  });

  it("preserves inline formatting and links after an editorial title", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={[{
      type: "callout",
      variant: "warning",
      text: "**Alerta contra golpes:** Confira o [guia oficial](https://www.gov.br/) e **nunca pague** taxas.",
    }]} />);

    const aside = container.querySelector("aside");
    expect(aside?.querySelector("a")?.getAttribute("href")).toBe("https://www.gov.br/");
    expect(aside?.querySelector("strong")?.textContent).toBe("nunca pague");
  });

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
    expect(html).not.toContain("<details");
    expect(html).not.toContain("/ferramentas/gerador-curriculo-ats");
  });

  it("opens the first numbered model per section and renders every full model in the initial HTML", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Modelos de currículo" },
      { type: "example_box", title: "Modelo 1 — Patrimonial", paragraphs: ["Conteúdo patrimonial"] },
      { type: "heading", level: 3, text: "Modelo 2 — Sem experiência", id: "modelo-2" },
      { type: "paragraph", content: "Introdução para recém-formados" },
      { type: "example_box", title: "Modelo 2 — Sem experiência", paragraphs: ["Conteúdo de formação"] },
      { type: "heading", level: 2, text: "Outros exemplos" },
      { type: "example_box", title: "Modelo 3 — Avulso", paragraphs: ["Conteúdo avulso"] },
    ];
    const body = document.createElement("div");
    body.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    const [first, second, ...others] = body.querySelectorAll("details");

    expect(others).toHaveLength(0);
    expect(first.open).toBe(true);
    expect(second.open).toBe(false);
    expect(second.id).toBe("modelo-2");
    expect(second.textContent).toContain("Conteúdo de formação");
    expect(body.textContent).toContain("Introdução para recém-formados");
    expect(body.querySelectorAll('a[href="/ferramentas/gerador-curriculo-ats"]')).toHaveLength(1);
  });

  it("compacts matching experience pairs and preserves existing generator links", () => {
    const blocks: EditorialBlock[] = [
      { type: "list", items: ["**Em vez de escrever:** *Fazia rondas.*"] },
      { type: "paragraph", content: "**Escreva:** *Realizava rondas preventivas.*" },
      { type: "whatsapp_message", messageText: "Olá! Segue meu currículo." },
      { type: "paragraph", content: "[Personalize](https://applin.com.br/ferramentas/gerador-mensagem-whatsapp?origem=guia)" },
    ];
    const body = document.createElement("div");
    body.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);

    expect(body.innerHTML).toContain("Fraca:");
    expect(body.innerHTML).toContain("border-[#C92A2A]");
    expect(body.innerHTML).toContain("Melhor:");
    expect(body.innerHTML).toContain("border-[#0C2340]");
    expect(body.querySelectorAll('a[href*="gerador-mensagem-whatsapp"]')).toHaveLength(1);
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

  it("inserts the ad before the first heading at or beyond 60% of the article", () => {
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

    expect(findAdInsertionIndex(blocks)).toBe(9);
  });

  it("renders the article ad between the expected sections", () => {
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

    const html = renderToStaticMarkup(
      <BlogBlockRenderer blocks={blocks} adSlot={<div id="ad-test">Anúncio In-Article</div>} />
    );

    const adPosition = html.indexOf('id="ad-test"');
    expect(adPosition).toBeGreaterThan(html.indexOf('id="h2-3"'));
    expect(adPosition).toBeLessThan(html.indexOf('id="h2-4"'));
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

  it("keeps the player and ad in the reading flow", () => {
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

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        videoSlot={<div id="video-test">Applin Lê</div>}
        adSlot={<div id="ad-test">Anúncio In-Article</div>}
      />
    );

    const videoPosition = html.indexOf('id="video-test"');
    expect(videoPosition).toBeGreaterThan(html.indexOf('id="h2-1"'));
    expect(videoPosition).toBeLessThan(html.indexOf('id="h2-2"'));
    expect(html.indexOf('id="ad-test"')).toBeGreaterThan(videoPosition);
  });
  it("renders a short article with the player at the end and without an ad or an email form", () => {
    const blocks: EditorialBlock[] = [{ type: "paragraph", content: "Artigo curto." }];
    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        videoSlot={<div id="video-test">Applin Lê</div>}
        adSlot={<div id="ad-test">Anúncio In-Article</div>}
      />
    );

    expect(html).toContain("Artigo curto.");
    expect(html.indexOf('id="video-test"')).toBeGreaterThan(html.indexOf("Artigo curto."));
    expect(html).not.toContain('id="ad-test"');
    expect(html).not.toContain("<form");
  });

});
