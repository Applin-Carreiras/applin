import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogBlockRenderer, {
  analyzeParagraphBoldDensity,
  renderInlineContent,
  findVideoInsertionIndex,
  findAdInsertionIndex,
  findAdInsertionIndices,
  extractTrailingCoverCreditNote,
  sanitizeTableSourceNote,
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
    ["info", "[!WARNING] Golpe da consulta paga de CBO. Nunca pague taxas.", "Fique atento", "Golpe da consulta paga de CBO. Nunca pague taxas."],
    ["info", "[!TIP] Cuidado com foto da carteira em grupo de vaga.", "Dica prática", "Cuidado com foto da carteira em grupo de vaga."],
    ["info", "[!NOTE] Consulte sempre os canais oficiais.", "Importante", "Consulte sempre os canais oficiais."],
  ] as const)("renders one title for %s callout %s", (variant, text, title, expectedBody) => {
    const container = document.createElement("div");
    container.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={[{ type: "callout", variant, text }]} />);

    const aside = container.querySelector("aside")!;
    const label = container.querySelector(`#${aside.getAttribute("aria-labelledby")}`);
    expect(aside.firstElementChild).toBe(label);
    expect(label?.textContent).toBe(title);
    expect(aside.textContent).toBe(title + expectedBody);
    expect(aside.textContent).not.toMatch(/\[!(WARNING|TIP|NOTE|CAUTION|IMPORTANT)\]/i);
  });

  it("forces warning border styling when [!WARNING] appears in an info callout", () => {
    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={[{ type: "callout", variant: "info", text: "[!WARNING] Nunca pague PIX por certificado de CBO." }]}
      />
    );
    expect(html).toContain("border-[#C92A2A]");
    expect(html).toContain("Fique atento");
    expect(html).not.toContain("[!WARNING]");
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
      {
        type: "paragraph",
        content:
          "Este é um parágrafo comum mais longo para validar que apenas um **destaque curto** recebe peso semibold herdado e *ênfase* preservada.",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain('id="intro"');
    expect(html).toContain("Introdução ao Currículo</h2>");
    expect(html).toContain('<strong class="font-semibold text-inherit">destaque curto</strong>');
    expect(html).toContain("<em>ênfase</em>");
    expect(html).not.toContain('data-bold-density="high"');
  });

  it("softens high-density paragraph bolds without truncating text or altering strong semantics", () => {
    const byRatio =
      "O benefício paga **até R$ 1.518,00** para quem cumprir **todos os requisitos legais** ainda neste mês.";
    const bySpans =
      "Confira os pontos do edital: **prazo de inscrição**, **taxa isenta**, **prova objetiva** e entrega presencial em horário comercial para todos os candidatos inscritos.";

    expect(analyzeParagraphBoldDensity(byRatio).isHighDensity).toBe(true);
    expect(analyzeParagraphBoldDensity(bySpans).isHighDensity).toBe(true);

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={[
          { type: "paragraph", content: byRatio },
          { type: "paragraph", content: bySpans },
          {
            type: "callout",
            variant: "warning",
            text: "**Alerta:** Confira o prazo de **15 dias úteis** e **nunca pague taxas**.",
          },
        ]}
      />,
    );

    const container = document.createElement("div");
    container.innerHTML = html;
    const paragraphs = container.querySelectorAll("p");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0]?.getAttribute("data-bold-density")).toBe("high");
    expect(paragraphs[1]?.getAttribute("data-bold-density")).toBe("high");

    const pStrongs = container.querySelectorAll("p strong");
    expect(pStrongs.length).toBe(5);
    pStrongs.forEach((el) => {
      expect(el.className).toBe("font-medium text-inherit");
    });

    // Conteúdo textual preservado integralmente sem cortes
    expect(paragraphs[0]?.textContent).toBe(
      "O benefício paga até R$ 1.518,00 para quem cumprir todos os requisitos legais ainda neste mês.",
    );

    // Callout preserva font-bold original
    const asideStrong = container.querySelector("aside strong");
    expect(asideStrong?.className).toBe("text-foreground font-bold");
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

  it("compacts matching experience pairs without leaking markdown asterisks and preserves existing generator links", () => {
    const blocks: EditorialBlock[] = [
      { type: "list", items: ["**Em vez de escrever:** “Experiência em todos os setores do hospital.”"] },
      { type: "paragraph", content: "**Escreva:** “Atuei em clínica médica e acompanhei a passagem de plantão.”" },
      { type: "whatsapp_message", messageText: "Olá! Segue meu currículo." },
      { type: "paragraph", content: "[Personalize](https://applin.com.br/ferramentas/gerador-mensagem-whatsapp?origem=guia)" },
    ];
    const body = document.createElement("div");
    body.innerHTML = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);

    expect(body.innerHTML).toContain("Fraca");
    expect(body.innerHTML).toContain("border-[#BA2221]");
    expect(body.innerHTML).toContain("Melhor");
    expect(body.innerHTML).toContain("border-[#0A2540]");
    expect(body.textContent).not.toContain("**");
    expect(body.querySelectorAll('a[href*="gerador-mensagem-whatsapp"]')).toHaveLength(1);
  });

  it("highlights bracketed placeholders inline without amber pill boxes and bolds resume labels", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "example_box",
        title: "Modelo de Perfil",
        paragraphs: [
          "Objetivo — Técnico de enfermagem em [setor ou tipo de vaga].",
          "Atuo como [Cargo Desejado] com foco em [Área de Especialização].",
        ],
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).not.toContain("bg-amber-100");
    expect(html).not.toContain("inline-block");
    expect(html).toContain("decoration-dashed");
    expect(html).toContain("Objetivo — </strong>");
    expect(html).toContain("[Cargo Desejado]");
    expect(html).toContain("[Área de Especialização]");
  });

  it("parses links inside italic spans and renders discreet table source notes without CDN json links", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "table",
        headers: ["Ocupação", "Salário médio"],
        rows: [["Técnico de enfermagem, CBO 3222-05", "R$ 2.539,31"]],
      },
      {
        type: "paragraph",
        content:
          "*Fonte: Novo Caged / MTE e CBO 2002, referência abril de 2026, via [Base dos Dados](https://basedosdados.org/dataset/562b56a3-0b01-4735-a049-eeac5681f056). [Dados do recorte](https://cdn.applin.com.br/dados/caged_cbo_45_mais/latest.json).*",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);
    expect(html).toContain("not-prose -mt-1.5 mb-2 text-sm");
    expect(html).toContain('href="https://basedosdados.org/dataset/562b56a3-0b01-4735-a049-eeac5681f056"');
    expect(html).toContain(">Base dos Dados</a>");
    expect(html).not.toContain("[Base dos Dados](");
    expect(html).not.toContain("cdn.applin.com.br/dados/");
    expect(html).not.toContain("latest.json");
    expect(sanitizeTableSourceNote("Fonte: [Base](https://example.com). [JSON](https://cdn.applin.com.br/dados/x/latest.json).")).toBe(
      "Fonte: [Base](https://example.com)."
    );
  });

  it("extracts trailing cover photo credit paragraph into coverCreditNote", () => {
    const blocks: EditorialBlock[] = [
      { type: "paragraph", content: "Parágrafo final do artigo." },
      {
        type: "paragraph",
        content:
          "Foto de capa de Petra Mafalda, Prefeitura de Florianópolis, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Vacina%C3%A7%C3%A3o.jpg), sob licença [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/deed.pt).",
      },
    ];

    const extracted = extractTrailingCoverCreditNote(blocks);
    expect(extracted.blocks).toHaveLength(1);
    expect(extracted.coverCreditNote).toContain("Petra Mafalda");
    expect(extracted.coverCreditNote).toContain("CC BY 2.0");

    const unchanged = extractTrailingCoverCreditNote([{ type: "paragraph", content: "Texto comum." }]);
    expect(unchanged.blocks).toHaveLength(1);
    expect(unchanged.coverCreditNote).toBeUndefined();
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

  it("inserts the ad before the first heading at or beyond 35% of the article", () => {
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

    expect(findAdInsertionIndex(blocks)).toBe(6);
  });

  it("enforces at least 3 blocks after the top ad and avoids colliding with the video slot", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "H2 #1", id: "h2-1" },
      { type: "paragraph", content: "Parágrafo 1" },
      { type: "paragraph", content: "Parágrafo 2" },
      { type: "heading", level: 2, text: "H2 #2", id: "h2-2" },
      { type: "paragraph", content: "Parágrafo 3" },
      { type: "paragraph", content: "Parágrafo 4" },
      { type: "heading", level: 2, text: "H2 #3", id: "h2-3" },
      { type: "paragraph", content: "Parágrafo 5" },
    ];

    // 8 * 0.35 = 2.8 -> clamped to minIndex = 3 (H2 #2)
    expect(findAdInsertionIndex(blocks)).toBe(3);
    // When video occupies index 3 (H2 #2), ad shifts to the next H2 (index 6)
    expect(findAdInsertionIndex(blocks, { avoidIndex: 3 })).toBe(6);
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
    expect(adPosition).toBeGreaterThan(html.indexOf('id="h2-2"'));
    expect(adPosition).toBeLessThan(html.indexOf('id="h2-3"'));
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
  it("defers the Applin Lê player past the second section when it contains copyable models", () => {
    const blocks: EditorialBlock[] = [
      { type: "heading", level: 2, text: "Resposta direta", id: "h2-1" },
      { type: "paragraph", content: "Resumo objetivo." },
      { type: "heading", level: 2, text: "Modelos prontos para copiar", id: "h2-2" },
      { type: "whatsapp_message", title: "Modelo 1", messageText: "Olá! Segue meu currículo em PDF." },
      { type: "example_box", title: "Modelo 2", paragraphs: ["Exemplo de currículo pronto."] },
      { type: "heading", level: 2, text: "Checklist de envio", id: "h2-3" },
      { type: "paragraph", content: "Confira antes de enviar." },
    ];

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        videoSlot={<div id="video-test">Applin Lê</div>}
      />
    );

    const videoPosition = html.indexOf('id="video-test"');
    const secondModelPosition = html.indexOf("Exemplo de currículo pronto.");
    const thirdHeadingPosition = html.indexOf('id="h2-3"');

    expect(videoPosition).toBeGreaterThan(secondModelPosition);
    expect(videoPosition).toBeLessThan(thirdHeadingPosition);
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

  it("renders legacy callout blocks that provide content instead of text without throwing", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "callout",
        content: "**Dica prática:** Teste seu currículo no Bloco de Notas antes de enviar.",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);

    expect(html).toContain("Dica prática");
    expect(html).toContain("Teste seu currículo no Bloco de Notas antes de enviar.");
  });

  it("scales findAdInsertionIndices from 0 to 4 slots while keeping minimum spacing and avoiding copyable blocks", () => {
    const makeArticle = (length: number): EditorialBlock[] =>
      Array.from({ length }, (_, idx) =>
        idx % 4 === 0
          ? { type: "heading" as const, level: 2 as const, text: `Seção ${idx}`, id: `sec-${idx}` }
          : { type: "paragraph" as const, content: `Parágrafo ${idx}` },
      );

    expect(findAdInsertionIndices(makeArticle(5))).toEqual([]);
    expect(findAdInsertionIndices(makeArticle(10))).toHaveLength(1);
    expect(findAdInsertionIndices(makeArticle(16))).toHaveLength(2);
    expect(findAdInsertionIndices(makeArticle(22))).toHaveLength(3);

    const longIndices = findAdInsertionIndices(makeArticle(30));
    expect(longIndices).toHaveLength(4);
    for (let i = 1; i < longIndices.length; i++) {
      expect(longIndices[i]! - longIndices[i - 1]!).toBeGreaterThanOrEqual(4);
    }

    // Garante que nunca injeta adjacente a blocos copiáveis (example_box / whatsapp_message)
    const withCopyable = makeArticle(20);
    withCopyable[4] = { type: "whatsapp_message", title: "Modelo", messageText: "Olá!" };
    withCopyable[10] = { type: "example_box", title: "Exemplo", paragraphs: ["Texto"] };
    const safeIndices = findAdInsertionIndices(withCopyable);
    expect(safeIndices.length).toBeGreaterThanOrEqual(2);
    for (const idx of safeIndices) {
      expect(withCopyable[idx]?.type).not.toBe("whatsapp_message");
      expect(withCopyable[idx]?.type).not.toBe("example_box");
      expect(withCopyable[idx - 1]?.type).not.toBe("whatsapp_message");
      expect(withCopyable[idx - 1]?.type).not.toBe("example_box");
    }
  });

  it("renders multiple independent in-article ad slots when renderAdSlot is provided", () => {
    const blocks: EditorialBlock[] = Array.from({ length: 28 }, (_, idx) =>
      idx % 4 === 0
        ? { type: "heading" as const, level: 2 as const, text: `Seção ${idx}`, id: `sec-${idx}` }
        : { type: "paragraph" as const, content: `Conteúdo ${idx}` },
    );

    const html = renderToStaticMarkup(
      <BlogBlockRenderer
        blocks={blocks}
        renderAdSlot={(slotIdx) => <div data-ad-slot={slotIdx}>Ad {slotIdx}</div>}
      />,
    );

    expect(html).toContain('data-ad-slot="0"');
    expect(html).toContain('data-ad-slot="1"');
    expect(html).toContain('data-ad-slot="2"');
    expect(html).toContain('data-ad-slot="3"');
  });

  it("renders standalone >> Leia também paragraphs as clean inline callouts with crimson accent", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "paragraph",
        content: "**>> Leia também:** [Tabela DAS-MEI 2027: Cálculo, Vencimento e Pagamento](/blog/curriculo-com-ia)",
      },
      {
        type: "paragraph",
        content: ">> Leia mais: [Guia de IA](article:ai-resume-writing)",
      },
      {
        type: "paragraph",
        content: "No final da leitura, leia também as instruções oficiais do edital.",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);

    expect(html.match(/aria-label="Leia também"/g)).toHaveLength(2);
    expect(html).toContain("border-l-[3px] border-[#BA2221]");
    expect(html).toContain("Leia também:");
    expect(html).toContain("Leia mais:");
    expect(html).toContain('href="/blog/curriculo-com-ia"');
    expect(html).toContain("Tabela DAS-MEI 2027: Cálculo, Vencimento e Pagamento");
    expect(html).not.toContain("&gt;&gt;");
    expect(html).toContain("No final da leitura, leia também as instruções oficiais do edital.");
  });

  it("renders attribution paragraphs immediately after tables as muted compact footnotes", () => {
    const blocks: EditorialBlock[] = [
      {
        type: "table",
        headers: ["Quando", "Limite geral"],
        rows: [["Até 15 de dezembro de 2026", "44 horas por semana"]],
      },
      {
        type: "paragraph",
        content:
          "As datas constam da [Emenda Constitucional nº 141 no Senado](https://www12.senado.leg.br/) e do [calendário de aplicação do Ministério do Trabalho e Emprego](https://www.gov.br/trabalho-e-emprego).",
      },
    ];

    const html = renderToStaticMarkup(<BlogBlockRenderer blocks={blocks} />);

    expect(html).toContain("not-prose -mt-1.5 mb-2 text-sm leading-snug text-zinc-600");
    expect(html).toContain("[&amp;_a]:!text-zinc-700");
    expect(html).toContain('href="https://www12.senado.leg.br/"');
    expect(html).toContain("Emenda Constitucional nº 141 no Senado");
  });

});
