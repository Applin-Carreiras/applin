import { describe, it, expect } from "vitest";
import { useSafeTranslation } from "./useSafeTranslation";
import { MICRO_SAAS_PRICE_LABEL } from "@/lib/billing";

describe("useSafeTranslation", () => {
  it("replaces __PRICE_BRL_COMMA__ placeholder in faq answer", () => {
    const { t } = useSafeTranslation();
    const faqs = t("ajuda.faq", { returnObjects: true }) as Array<{
      question: string;
      answer: string;
    }>;

    expect(Array.isArray(faqs)).toBe(true);
    const lockedPackageFaq = faqs.find((f) =>
      f.question.includes("relatório") || f.question.includes("borrada")
    );
    expect(lockedPackageFaq).toBeDefined();
    expect(lockedPackageFaq?.answer).not.toContain("__PRICE_BRL_COMMA__");
    expect(lockedPackageFaq?.answer).toContain(MICRO_SAAS_PRICE_LABEL);
  });

  it("replaces __PRICE_BRL_COMMA__ in single string lookup", () => {
    const { t } = useSafeTranslation();
    const a10 = t("faq.a10");
    if (a10 && a10 !== "faq.a10") {
      expect(a10).not.toContain("__PRICE_BRL_COMMA__");
      expect(a10).toContain(MICRO_SAAS_PRICE_LABEL);
    }
  });
});
