import fs from "node:fs";
import path from "node:path";
import type { TocItem } from "@/components/blog/BlogTableOfContents";

function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "secao"
  );
}

export function extractTocFromBlocks(
  blocks: Array<{ type: string; level?: number; text?: string }>,
): TocItem[] {
  if (!Array.isArray(blocks)) return [];
  const usedIds = new Set<string>();
  return blocks
    .filter(
      (b): b is { type: "heading"; level: 2 | 3; text: string } =>
        b.type === "heading" && (b.level === 2 || b.level === 3) && typeof b.text === "string",
    )
    .map((b) => {
      const baseId = slugify(b.text);
      let id = baseId;
      let suffix = 2;
      while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
      usedIds.add(id);
      return { id, text: b.text, level: b.level };
    });
}

export function getBlogArticleToc(articleId: string): TocItem[] {
  const candidates = [
    path.join(process.cwd(), "src", "content", "blog", articleId, "article.ast.json"),
    path.join(process.cwd(), "websites", "applin", "src", "content", "blog", articleId, "article.ast.json"),
  ];
  const astPath = candidates.find((c) => fs.existsSync(c));
  if (astPath) {
    try {
      const raw = fs.readFileSync(astPath, "utf8");
      const doc = JSON.parse(raw);
      if (doc && Array.isArray(doc.blocks)) {
        return extractTocFromBlocks(doc.blocks);
      }
    } catch {
      // fallback gracioso
    }
  }

  return [];
}
