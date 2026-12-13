import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HomeProfissoesStrip from "./HomeProfissoesStrip";
import type { ProfissaoDestaque } from "@/lib/editorial/profissoes";

const SAMPLE_ITEMS: ProfissaoDestaque[] = [
  {
    cbo: "514320",
    cbo_formatado: "5143-20",
    slug: "faxineiro-514320",
    titulo: "Faxineiro",
    admissoes_45_mais_12m: 471700,
    salario_admissao_mediano: 1717.2,
  },
  {
    cbo: "521110",
    cbo_formatado: "5211-10",
    slug: "vendedor-de-comercio-varejista",
    titulo: "Vendedor De Comércio Varejista",
    admissoes_45_mais_12m: 112013,
    salario_admissao_mediano: 1758,
  },
];

describe("HomeProfissoesStrip", () => {
  it("renderiza os cards de profissões com links diretos, capitalização natural e dados CAGED", () => {
    const html = renderToStaticMarkup(
      <HomeProfissoesStrip items={SAMPLE_ITEMS} totalOcupacoesAtivas={2725} />,
    );

    expect(html).toContain("Guia de Profissões e Salários (CBO)");
    expect(html).toContain('href="/profissoes"');
    expect(html).toContain('href="/profissoes/faxineiro-514320"');
    expect(html).toContain('href="/profissoes/vendedor-de-comercio-varejista"');
    expect(html).toContain("Vendedor de comércio varejista");
    expect(html).toContain("CBO 5143-20");
    expect(html).toContain("471.700");
    expect(html).toContain('href="/ferramentas/consulta-cbo"');
    expect(html).toContain('href="/ferramentas/comparador-profissoes"');
  });

  it("não renderiza nada quando a lista está vazia", () => {
    const html = renderToStaticMarkup(<HomeProfissoesStrip items={[]} />);
    expect(html).toBe("");
  });
});
