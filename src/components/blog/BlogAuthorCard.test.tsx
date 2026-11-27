import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogAuthorCard from "./BlogAuthorCard";

describe("BlogAuthorCard", () => {
  it("renders compact author card for Genildo Burgos with credentials and photo", () => {
    const html = renderToStaticMarkup(<BlogAuthorCard authorName="Genildo Burgos" locale="pt-BR" compact />);
    expect(html).toContain("Genildo Burgos");
    expect(html).toContain("Genildo-Burgos-Analista-De-Automacao.png");
    expect(html).toContain("Pesquisador de Ergonomia Digital");
    expect(html).not.toContain("https://applin.com.br/testimonials");
  });

  it("renders compact author card for Applin Editorial", () => {
    const html = renderToStaticMarkup(<BlogAuthorCard authorName="Applin Editorial" locale="pt-BR" compact />);
    expect(html).toContain("Applin Editorial");
    expect(html).toContain("favicon-512.png");
  });

  it("renders expanded author card with bio and credentials", () => {
    const html = renderToStaticMarkup(<BlogAuthorCard authorName="Camila Rocha" locale="pt-BR" compact={false} />);
    expect(html).toContain("Camila Rocha");
    expect(html).toContain("Consultora de Carreira");
    expect(html).toContain("camila-r.webp");
  });

  it("handles fallback author safely", () => {
    const html = renderToStaticMarkup(<BlogAuthorCard authorName="Autor Desconhecido" locale="pt-BR" compact />);
    expect(html).toContain("Autor Desconhecido");
  });
});
