import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EditorialCorrectionNotice from "./EditorialCorrectionNotice";

describe("EditorialCorrectionNotice", () => {
  it("renders accessible aside with links to contato-redacao and politica-de-correcoes", () => {
    const html = renderToStaticMarkup(<EditorialCorrectionNotice />);

    expect(html).toContain('aria-label="Aviso de correção e atualização editorial"');
    expect(html).toContain("Compromisso com a exatidão dos dados");
    expect(html).toContain('href="/contato-redacao"');
    expect(html).toContain("Avise a redação do Applin");
    expect(html).toContain('href="/politica-de-correcoes"');
    expect(html).toContain("Política de Correções");
  });

  it("applies custom className when provided", () => {
    const html = renderToStaticMarkup(<EditorialCorrectionNotice className="custom-test-class" />);

    expect(html).toContain("custom-test-class");
  });
});
