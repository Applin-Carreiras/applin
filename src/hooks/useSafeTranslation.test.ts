import { describe, it, expect } from "vitest";
import { useSafeTranslation } from "./useSafeTranslation";

describe("useSafeTranslation", () => {
  it("resolves active string keys from locale file", () => {
    const { t } = useSafeTranslation();

    expect(t("header.closeMenu")).toBe("Fechar menu");
    expect(t("header.openMenu")).toBe("Abrir menu");
    expect(t("footer.rights")).toBe("© 2026 Applin. Todos os direitos reservados.");
    expect(t("ajuda.title")).toBe("Central de Ajuda");
    expect(t("termos.title")).toBe("Termos de Uso");
    expect(t("privacidade.title")).toBe("Política de Privacidade");
  });

  it("resolves structured array/object when returnObjects is true", () => {
    const { t } = useSafeTranslation();
    const faqs = t("ajuda.faq", { returnObjects: true }) as Array<{
      question: string;
      answer: string;
    }>;

    expect(Array.isArray(faqs)).toBe(true);
    expect(faqs.length).toBeGreaterThan(0);

    const lockedPackageFaq = faqs.find((f) =>
      f.question.includes("relatório") || f.question.includes("borrada")
    );
    expect(lockedPackageFaq).toBeDefined();
    expect(lockedPackageFaq?.answer).not.toContain("__PRICE_BRL_COMMA__");
    expect(lockedPackageFaq?.answer).toContain("acervo de guias práticos");
  });

  it("handles variable interpolation using {{ name }} pattern", () => {
    const { t } = useSafeTranslation();

    const interpolated = t("inexistent.greeting", {
      defaultValue: "Olá {{ user }}, bem-vindo ao {{ service }}!",
      user: "Maria",
      service: "Applin",
    });
    expect(interpolated).toBe("Olá Maria, bem-vindo ao Applin!");

    const partial = t("inexistent.partial", {
      defaultValue: "Item {{ id }}: {{ label }}",
      id: "42",
    });
    expect(partial).toBe("Item 42: ");
  });

  it("handles fallback values properly when key is not found", () => {
    const { t } = useSafeTranslation();

    expect(t("missing.key")).toBe("missing.key");
    expect(t("missing.key", "Texto Padrão")).toBe("Texto Padrão");
    expect(t("missing.key", { defaultValue: "Opções Padrão" })).toBe("Opções Padrão");

    const defaultObject = { fallback: true };
    expect(t("missing.object", { returnObjects: true, defaultValue: defaultObject })).toEqual(defaultObject);
    expect(t("missing.object", { returnObjects: true })).toBe("missing.object");
  });

  it("provides i18n object with language and getFixedT", () => {
    const { i18n, resolvedLocale } = useSafeTranslation();

    expect(resolvedLocale).toBe("pt");
    expect(i18n.language).toBe("pt");
    expect(typeof i18n.getFixedT).toBe("function");

    const fixedT = i18n.getFixedT("pt");
    expect(fixedT("header.closeMenu")).toBe("Fechar menu");
  });
});
