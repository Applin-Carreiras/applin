import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ToolSharePrompt from "./ToolSharePrompt";

describe("ToolSharePrompt", () => {
  it("não renderiza quando visible é false", () => {
    const html = renderToStaticMarkup(
      <ToolSharePrompt
        toolSlug="gerador-curriculo-ats"
        toolName="Gerador de Currículo ATS"
        visible={false}
      />
    );
    expect(html).toBe("");
  });

  it("renderiza link do WhatsApp com UTM, copiar link e botão Agora não quando visible é true", () => {
    const html = renderToStaticMarkup(
      <ToolSharePrompt
        toolSlug="gerador-curriculo-ats"
        toolName="Gerador de Currículo ATS"
        visible={true}
        headline="Currículo pronto!"
      />
    );

    expect(html).toContain("Currículo pronto!");
    expect(html).toContain("https://wa.me/?text=");
    expect(html).toContain("utm_source%3Dwhatsapp");
    expect(html).toContain("gerador-curriculo-ats");
    expect(html).toContain("Enviar no WhatsApp");
    expect(html).toContain("Copiar link");
    expect(html).toContain("Agora não");
  });
});
