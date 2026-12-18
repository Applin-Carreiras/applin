import { readFileSync } from "node:fs";

export function findRedirectChains(rules) {
  const bySource = new Map(rules.map((rule) => [rule.source, rule.destination]));
  return rules.flatMap((rule) => bySource.has(rule.destination)
    ? [`${rule.source} -> ${rule.destination} -> ${bySource.get(rule.destination)}`]
    : []);
}

const source = readFileSync("src/lib/seo/redirects.ts", "utf8");
const rules = [...source.matchAll(/source:\s*"([^"]+)"[^\n]+destination:\s*"([^"]+)"/g)]
  .map((match) => ({ source: match[1], destination: match[2] }));
const chains = findRedirectChains(rules);
if (chains.length) throw new Error(`Chains de redirect detectadas:\n${chains.join("\n")}`);

const proxySource = readFileSync("src/proxy.ts", "utf8");
const prunedBlock = proxySource.match(/PRUNED_ARTICLE_SLUGS[\s\S]*?new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? "";
const prunedSlugs = new Set([...prunedBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const goneTargets = rules
  .filter((rule) => {
    const clean = rule.destination.replace(/\/+$/, "");
    const slug = clean.startsWith("/blog/")
      ? clean.slice("/blog/".length)
      : clean.startsWith("/noticias/")
        ? clean.slice("/noticias/".length).split("/").at(-1) || ""
        : "";
    return slug && prunedSlugs.has(slug);
  })
  .map((rule) => `${rule.source} -> ${rule.destination} (410 Gone)`);
if (goneTargets.length) {
  throw new Error(`Redirects apontando para URLs 410 Gone detectados:\n${goneTargets.join("\n")}`);
}

const noindexSource = readFileSync("src/lib/seo/noindex.ts", "utf8");
const noindexBlock = noindexSource.match(/NOINDEX_SLUGS[\s\S]*?new Set\(\[([\s\S]*?)\]\)/)?.[1] ?? "";
const noindexSlugs = new Set([...noindexBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));
const noindexTargets = rules
  .filter((rule) => {
    const clean = rule.destination.replace(/\/+$/, "");
    const slug = clean.startsWith("/blog/")
      ? clean.slice("/blog/".length)
      : clean.startsWith("/noticias/")
        ? clean.slice("/noticias/".length).split("/").at(-1) || ""
        : "";
    return slug && noindexSlugs.has(slug);
  })
  .map((rule) => `${rule.source} -> ${rule.destination} (NOINDEX)`);
if (noindexTargets.length) {
  throw new Error(`Redirects apontando para URLs NOINDEX detectados:\n${noindexTargets.join("\n")}`);
}

console.log("Redirects sem chains, sem destinos 410 e sem destinos noindex.");
