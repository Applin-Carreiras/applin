import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Nova Home Editorial Minimalista (3 Componentes)", () => {
  const html = renderToStaticMarkup(<InstitutionalLandingClient />);

  it("renders Componente 1: HeroSearch with single H1, search form and quick shortcuts", () => {
    expect(html).toContain('id="home-main-title"');
    expect(html).toContain("Guias práticos e mensagens prontas para quem faz o Brasil funcionar");
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    expect(h1Count).toBe(1);
    expect(html).toContain('action="/busca"');
    expect(html).toContain("Mais lidos:");
    expect(html).toContain("01. Enviar pelo WhatsApp");
    expect(html).toContain("02. Objetivo no Currículo");
  });

  it("renders Componente 2: PostFeedGrid with articles feed, pagination and mobile spotlight", () => {
    expect(html).toContain('id="feed-artigos"');
    expect(html).toContain("MAIS LIDO DA SEMANA");
    expect(html).toContain("Anterior");
    expect(html).toContain("Próxima");
  });

  it("renders Componente 3: ConversionBanner with Harvard ATS Kit", () => {
    expect(html).toContain("Pronto para criar seu currículo profissional?");
    expect(html).toContain("Gere seu PDF pronto para processos seletivos");
    expect(html).toContain("Criar Currículo Grátis");
  });

  it("enforces editorial invariants: zero commercial residual blocks", () => {
    expect(html).not.toContain("BeforeAfterComparison");
    expect(html).not.toContain("TestimonialsSection");
    expect(html).not.toContain("TrustSection");
    expect(html).not.toContain("FinalCtaSection");
    expect(html).not.toContain("Falar no WhatsApp");
    expect(html).not.toContain("Ver serviços");
    expect(html).not.toContain("/servicos");
  });
});
