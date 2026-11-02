import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogAuthorCard from "./BlogAuthorCard";

describe("BlogAuthorCard", () => {
  it("renders compact author card mapping Genildo Burgos to Applin Editorial", () => {
    const html = renderToStaticMarkup(<BlogAuthorCard authorName="Genildo Burgos" locale="pt-BR" compact />);
    expect(html).toContain("Applin Editorial");
    expect(html).toContain("logo-full.png");
    expect(html).not.toContain("Genildo-Burgos-Analista-De-Automacao.png");
    // Ensures no unconfigured host prefix in src
    expect(html).not.toContain("https://applin.com.br/testimonials");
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
