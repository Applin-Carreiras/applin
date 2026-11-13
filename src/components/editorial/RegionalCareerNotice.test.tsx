import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RegionalCareerNotice from "./RegionalCareerNotice";
import * as authStoreModule from "@/lib/auth/authStore";

describe("RegionalCareerNotice (SEO & Personalização Regional)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("não renderiza nada se o usuário não estiver logado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);
    const html = renderToStaticMarkup(<RegionalCareerNotice />);
    expect(html).toBe("");
  });

  it("não renderiza nada se o usuário logado não possuir estado cadastrado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "u-1",
      name: "João",
      email: "joao@gmail.com",
      provider: "google",
    });
    const html = renderToStaticMarkup(<RegionalCareerNotice />);
    expect(html).toBe("");
  });

  it("renderiza aviso contextual quando o usuário possuir estado e cidade", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "u-1",
      name: "João",
      email: "joao@gmail.com",
      state: "BA",
      city: "Salvador",
      provider: "google",
    });

    const html = renderToStaticMarkup(<RegionalCareerNotice />);
    expect(html).toContain("Guia Regional • Salvador - BA");
    expect(html).toContain("Bahia (BA)");
    expect(html).toContain("Pisos salariais e convenções coletivas");
  });
});
