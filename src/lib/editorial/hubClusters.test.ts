import { describe, expect, it } from "vitest";
import {
  groupItemsByEditorialSection,
  resolveHubItemSection,
} from "./hubClusters";

describe("hubClusters (Web Stories & Podcasts section classification)", () => {
  it("prioritizes explicit section and known legacy slugs", () => {
    expect(
      resolveHubItemSection({
        section: "direitos-e-dinheiro",
        title: "Currículo para Motorista",
      }),
    ).toBe("direitos-e-dinheiro");

    expect(
      resolveHubItemSection({
        sourceSlug: "curriculo-para-porteiro",
        category: "Carreira & Renda",
      }),
    ).toBe("oficios-e-curriculo");
  });

  it("classifies items deterministically by category and title keywords", () => {
    expect(
      resolveHubItemSection({
        category: "Profissionais 50+",
        title: "Currículo 50+: Modelo Visual de 1 Página",
      }),
    ).toBe("maturidade-50");

    expect(
      resolveHubItemSection({
        category: "Carreira & Renda",
        title: "MEI em 2027: 5 Mudanças no DAS e Aposentadoria",
      }),
    ).toBe("negocios-e-mei");

    expect(
      resolveHubItemSection({
        category: "Direitos",
        title: "Abono Salarial PIS/PASEP 2026: Prazo de Saque",
      }),
    ).toBe("direitos-e-dinheiro");

    expect(
      resolveHubItemSection({
        category: "Profissões e Ofícios",
        title: "Currículo para Motorista: 2 Modelos, CNH e CBO",
      }),
    ).toBe("oficios-e-curriculo");

    expect(
      resolveHubItemSection({
        category: "Carreira & Renda",
        title: "Campo Grande: seleção interna para estágio da GCM",
      }),
    ).toBe("mercado-e-dados");

    expect(
      resolveHubItemSection({
        category: "Carreira",
        title: "Como se destacar em entrevistas de emprego",
      }),
    ).toBe("carreira");
  });

  it("groups items by editorial section sorted by item count descending", () => {
    const items = [
      { id: "1", section: "carreira" as const },
      { id: "2", section: "oficios-e-curriculo" as const },
      { id: "3", section: "oficios-e-curriculo" as const },
      { id: "4", section: "maturidade-50" as const },
    ];

    const groups = groupItemsByEditorialSection(items, (i) => i.section);
    expect(groups.map((g) => [g.section.slug, g.items.length])).toEqual([
      ["oficios-e-curriculo", 2],
      ["carreira", 1],
      ["maturidade-50", 1],
    ]);
  });
});
