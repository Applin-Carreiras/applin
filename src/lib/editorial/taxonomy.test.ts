import { describe, expect, it } from "vitest";
import { getPostKicker } from "./taxonomy";

describe("getPostKicker", () => {
  it("notícia exibe a editoria de publicação, não a categoria padrão", () => {
    expect(
      getPostKicker({
        slug: "inss-paga-beneficios-final-5",
        type: "news",
        category: "Carreira & Nichos",
        section: "direitos-e-dinheiro",
        publishedSection: "direitos-e-dinheiro",
      }),
    ).toBe("Direitos & Dinheiro");
  });

  it("notícia que trocou de editoria mantém o rótulo da editoria de publicação", () => {
    expect(
      getPostKicker({
        slug: "caged-por-setor",
        type: "news",
        category: "Carreira & Nichos",
        section: "carreira",
        publishedSection: "mercado-e-dados",
      }),
    ).toBe("Mercado & Dados");
  });

  it("notícia sem editoria válida cai para a categoria", () => {
    expect(
      getPostKicker({ slug: "slug-sem-mapa", type: "news", category: "Carreira & Nichos", section: "xpto" }),
    ).toBe("Carreira & Nichos");
  });

  it("guia continua exibindo a categoria", () => {
    expect(
      getPostKicker({
        slug: "como-passar-na-gupy",
        type: "guide",
        category: "Gupy & Plataformas",
        section: "oficios-e-curriculo",
      }),
    ).toBe("Gupy & Plataformas");
  });
});
