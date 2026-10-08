import { describe, it, expect } from "vitest";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import fs from "node:fs";
import path from "node:path";

// Lista negra estrita de clichês de IA
const BANNED_AI_PATTERNS = [
  /no mercado de trabalho cada vez mais concorrido/i,
  /no cenário (atual|dinâmico|competitivo|em constante evolução)/i,
  /no mundo (dinâmico|globalizado|de hoje)/i,
  /é de suma importância/i,
  /vale (ressaltar|destacar|lembrar) que/i,
  /em suma|em conclusão|para finalizar/i,
  /um leque de oportunidades/i,
  /navegar pelas complexidades/i,
  /sem mais delongas/i,
  /divisor de águas/i,
];

describe("🛡️ Innegotiable Editorial & SEO Quality Guard", () => {
  const publishedPosts = blogPostsFromRegistry.filter(
    (p) => p.status === "published",
  );

  it("Garante que há publicações registradas para auditoria", () => {
    expect(publishedPosts.length).toBeGreaterThan(0);
  });

  for (const post of publishedPosts) {
    describe(`Auditoria Editorial: [${post.slug}]`, () => {
      const isLegacy =
        new Date(post.publishedAt ?? "2000-01-01") < new Date("2026-09-21");

      if (isLegacy) {
        it.todo("Legado: Revisar densidade de conteúdo mínima");
        it.todo("Legado: Revisar remoção de clichês de IA (IA Fluff)");
        it.todo(
          "Legado: Revisar presença de blocos de exemplos práticos concretos",
        );
        it.todo("Legado: Revisar presença de tabela Markdown estruturada");
        it.todo(
          "Legado: Revisar malha de links internos saudáveis (>= 3 links)",
        );
        it.todo(
          "Legado: Revisar capas válidas e texto alternativo semântico descritivo",
        );
        it.todo("Legado: Revisar limites estritos de caracteres na SERP");
        it.todo(
          "Legado: Revisar formato Hero Answer no Manifest (>= 40 palavras)",
        );
        return;
      }

      // Lê o conteúdo do arquivo AST
      const astFilePath = path.join(
        process.cwd(),
        "src",
        "content",
        "blog",
        post.articleId,
        "article.ast.json",
      );
      const doc = fs.existsSync(astFilePath)
        ? JSON.parse(fs.readFileSync(astFilePath, "utf8"))
        : null;
      const blocks: Array<{
        type: string;
        content?: string;
        items?: string[];
        rows?: string[][];
      }> = doc?.blocks || [];

      const plainText = blocks
        .map((b) => {
          if (b.content) return b.content;
          if (Array.isArray(b.items)) return b.items.join(" ");
          if (Array.isArray(b.rows))
            return b.rows
              .map((r) => (Array.isArray(r) ? r.join(" ") : ""))
              .join(" ");
          return "";
        })
        .join(" ");
      const rawContent = JSON.stringify(blocks);

      // 1. Densidade e Contagem de Palavras
      if (!doc) {
        it.todo(
          `[${post.slug}] Conteúdo AST armazenado remotamente no PostgreSQL/API`,
        );
      } else {
        it("Deve possuir densidade de conteúdo mínima (conforme tipo de conteúdo)", () => {
          const minWords = post.type === "news" ? 450 : 1200;
          const wordCount = plainText.split(/\s+/).filter(Boolean).length;
          expect(
            wordCount,
            `O artigo '${post.slug}' tem apenas ${wordCount} palavras. O mínimo exigido para '${post.type}' é ${minWords}.`,
          ).toBeGreaterThanOrEqual(minWords);
        });

        // 2. Anti-Clichês de IA
        it("Não deve conter clichês ou frases vazias de modelos de linguagem (IA Fluff)", () => {
          const violations: string[] = [];
          for (const pattern of BANNED_AI_PATTERNS) {
            const match = rawContent.match(pattern);
            if (match) {
              violations.push(`"${match[0]}"`);
            }
          }
          expect(
            violations,
            `Clichês de IA detectados no artigo '${post.slug}': ${violations.join(", ")}. Substitua por dados factuais ou exemplos reais.`,
          ).toHaveLength(0);
        });

        // 3. E-E-A-T & Exemplos Práticos
        it("Deve conter exemplos práticos concretos conforme o tipo de conteúdo", () => {
          const minExamples = post.type === "news" ? 1 : 3;
          const matches = (
            rawContent.match(
              /exemplo|antes e depois|modelo pronto|na prática/gi,
            ) || []
          ).length;
          expect(
            matches,
            `O artigo '${post.slug}' possui poucas referências práticas (${matches}). Exigido mínimo de ${minExamples} blocos práticos.`,
          ).toBeGreaterThanOrEqual(minExamples);
        });

        // 4. Presença de Tabelas Comparativas (proibida em notícias)
        it("Deve seguir a regra de tabela conforme o tipo (artigo exige, notícia proíbe)", () => {
          const hasTable = blocks.some((b) => b.type === "table");
          if (post.type === "news") {
            expect(
              hasTable,
              `A notícia '${post.slug}' não deve conter tabela comparativa.`,
            ).toBe(false);
          } else {
            expect(
              hasTable,
              `O artigo '${post.slug}' não possui nenhuma tabela estruturada. Tabelas são fundamentais para retenção e Featured Snippets.`,
            ).toBe(true);
          }
        });

        // 5. Malha de Links Internos
        it("Deve possuir malha interna saudável conforme o tipo de conteúdo", () => {
          const minLinks = post.type === "news" ? 1 : 3;
          const internalLinks = (
            rawContent.match(/href="\/blog\/[^"]+"/g) ||
            rawContent.match(/\[.*?\]\(\/blog\/.*?\)/g) ||
            rawContent.match(/article:[a-z0-9-]+/g) ||
            []
          ).length;
          expect(
            internalLinks,
            `O artigo '${post.slug}' possui apenas ${internalLinks} links internos. Mínimo exigido: ${minLinks} links para fortalecer a malha de clusters.`,
          ).toBeGreaterThanOrEqual(minLinks);
        });
      }

      // 6. Integridade de Mídia e Tags Alt
      it("Deve conter capas válidas e texto alternativo semântico descritivo", () => {
        expect(
          post.media?.coverHorizontal,
          `Artigo '${post.slug}' sem coverHorizontal`,
        ).toBeDefined();
        expect(
          post.media?.coverSquare,
          `Artigo '${post.slug}' sem coverSquare`,
        ).toBeDefined();

        const altText = post.media?.coverAlt || "";
        expect(
          altText.length,
          `O alt text de '${post.slug}' é muito curto (${altText.length} caracteres). Mínimo exigido: 20 caracteres semânticos.`,
        ).toBeGreaterThanOrEqual(20);
      });

      // 7. Limites de Título e Meta Description na SERP
      it("Deve respeitar limites estritos de caracteres para evitar corte na SERP", () => {
        const titles = [post.seoTitle, post.title].filter(Boolean) as string[];
        const validTitle = titles.find((t) => t.length >= 35 && t.length <= 80) || post.seoTitle || post.title;
        expect(
          validTitle.length,
          `Título de '${post.slug}' fora da faixa recomendada (35-80 caracteres). Atual: ${validTitle.length}.`,
        ).toBeGreaterThanOrEqual(35);
        expect(validTitle.length).toBeLessThanOrEqual(80);

        expect(
          post.description.length,
          `Meta description de '${post.slug}' fora da faixa ideal (100-165 caracteres). Atual: ${post.description.length}.`,
        ).toBeGreaterThanOrEqual(100);
        expect(post.description.length).toBeLessThanOrEqual(165);
      });

      // 8. Formato Hero Answer no Manifest
      it("Deve conter heroAnswer substantiva (mínimo 35 palavras)", () => {
        const heroWords = (post.heroAnswer || "")
          .split(/\s+/)
          .filter(Boolean).length;
        expect(
          heroWords,
          `heroAnswer de '${post.slug}' possui apenas ${heroWords} palavras. Mínimo de 35 palavras diretas para acionar Featured Snippet.`,
        ).toBeGreaterThanOrEqual(35);
      });
    });
  }
});
