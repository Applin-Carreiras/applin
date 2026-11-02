import { readFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REQUIRED_REDIRECT_SLUGS = ["curriculo-com-ia", "como-enviar-curriculo-pelo-whatsapp"];

export function validateRedirectTargets(articles) {
  for (const slug of REQUIRED_REDIRECT_SLUGS) {
    const published = articles.some((item) => {
      if (typeof item === "string") {
        return (
          (item.includes(`slug: "${slug}"`) || item.includes(`"slug": "${slug}"`)) &&
          (/"pt-BR"\s*:\s*\{[\s\S]*?status:\s*"published"/.test(item) || /"status"\s*:\s*"published"/.test(item))
        );
      }
      return item?.manifest?.slug === slug && item?.manifest?.status === "published";
    });
    if (!published) throw new Error(`Destino de redirect ausente ou não publicado no registry: ${slug}`);
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = resolve(__dirname, "..");
const registryFile = join(projectRoot, "src/lib/editorial/registry.generated.ts");
const registryContent = readFileSync(registryFile, "utf8");

validateRedirectTargets([registryContent]);
console.log("Redirect targets válidos.");

