import { describe, expect, it } from "vitest";
import { GET } from "./llms.txt/route";
import { PROFISSOES_CURADORIA_30 } from "@/lib/editorial/profissoesCuradoria";

describe("GET /llms.txt (Índice IA / GEO)", () => {
  it("retorna HTTP 200 em text/markdown com indicadores, ferramentas, 30 fichas MVP e rigor metodológico", async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/markdown");

    const body = await res.text();
    expect(body).toContain("# Applin Carreiras");
    expect(body).toContain("https://www.wikidata.org/wiki/Q142264642");
    expect(body).toContain("https://applin.com.br/indicadores/caged");
    expect(body).toContain("https://cdn.applin.com.br/dados/caged_45_mais_uf/latest.json");
    expect(body).toContain("https://applin.com.br/ferramentas/gerador-curriculo-ats");
    expect(body).toContain("não equivalem a vagas anunciadas em aberto");

    for (const entry of Object.values(PROFISSOES_CURADORIA_30)) {
      expect(body).toContain(`https://applin.com.br/profissoes/${entry.slug}`);
    }
  });
});
