import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogShareBar from "./BlogShareBar";

describe("BlogShareBar (Padrão Editorial G1 & Acessibilidade WCAG 2.2 AAA)", () => {
  it("renders 3 accessible share buttons (Facebook, WhatsApp and General Share)", () => {
    const html = renderToStaticMarkup(
      <BlogShareBar title="Currículo para Mais de 50 Anos" locale="pt-BR" />
    );

    // Grupo de compartilhamento acessível
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Opções de compartilhamento do artigo"');

    // Botão Facebook com logo oficial
    expect(html).toContain('aria-label="Compartilhar no Facebook"');
    expect(html).toContain("text-[#1877F2]");

    // Botão WhatsApp com logo oficial
    expect(html).toContain('aria-label="Compartilhar no WhatsApp"');
    expect(html).toContain("text-[#25D366]");

    // Botão Geral / Web Share
    expect(html).toContain('aria-label="Mais opções de compartilhamento"');

    // Touch target generoso (min-h-[48px])
    expect(html).toContain("min-h-[48px]");
  });
});
