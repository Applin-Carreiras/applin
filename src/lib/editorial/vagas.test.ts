/**
 * Testes do contrato CDN de vagas e guardrails de SEO.
 *
 * Cobre:
 * - Validação de schema de contracts/vagas-cdn.contract.json
 * - Density Guard (isVagasRouteIndexable)
 * - Ausência de JobPosting no schema.org emitido
 * - Fallback seguro (retorno de índice vazio quando CDN offline)
 */

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isVagasRouteIndexable,
  MIN_INDEXABLE_JOBS,
  fetchJobsIndexSafe,
  fetchJobsCargoSafe,
} from "./vagas";
import {
  buildJobsHubSchema,
  buildJobsCargoSchema,
  buildJobsCidadeSchema,
} from "@/components/seo/JobsSchemas";

// ── Contrato CDN ──────────────────────────────────────────────────────────────

describe("contracts/vagas-cdn.contract.json", () => {
  it("deve existir e ter schemaVersion 1", () => {
    const contractPath = resolve(process.cwd(), "contracts/vagas-cdn.contract.json");
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    expect(contract.schemaVersion).toBe(1);
  });

  it("deve declarar a chave s3 vagasIndex apontando para dados/vagas/index.json", () => {
    const contractPath = resolve(process.cwd(), "contracts/vagas-cdn.contract.json");
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    expect(contract.s3Keys.vagasIndex).toBe("dados/vagas/index.json");
  });

  it("deve declarar a chave s3 vagasCargosPrefix apontando para dados/vagas/cargos", () => {
    const contractPath = resolve(process.cwd(), "contracts/vagas-cdn.contract.json");
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    expect(contract.s3Keys.vagasCargosPrefix).toBe("dados/vagas/cargos");
  });

  it("deve declarar a entidade VagasCdnJob com campos obrigatórios do contrato", () => {
    const contractPath = resolve(process.cwd(), "contracts/vagas-cdn.contract.json");
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    const entity = contract.entities.VagasCdnJob;
    expect(entity).toBeDefined();
    const required: string[] = entity.required;
    for (const field of ["id", "title", "company", "city", "state", "citySlug", "modality", "applyUrl"]) {
      expect(required).toContain(field);
    }
  });

  it("deve listar enum de modality como presencial | hibrido | remoto", () => {
    const contractPath = resolve(process.cwd(), "contracts/vagas-cdn.contract.json");
    const contract = JSON.parse(readFileSync(contractPath, "utf-8"));
    const modality: string[] = contract.entities.VagasCdnJob.enumValues.modality;
    expect(modality).toEqual(expect.arrayContaining(["presencial", "hibrido", "remoto"]));
  });
});

// ── Density Guard ─────────────────────────────────────────────────────────────

describe("isVagasRouteIndexable", () => {
  it("retorna false para contagem abaixo do mínimo", () => {
    for (let i = 0; i < MIN_INDEXABLE_JOBS; i++) {
      expect(isVagasRouteIndexable(i)).toBe(false);
    }
  });

  it("retorna true no exato limite (MIN_INDEXABLE_JOBS)", () => {
    expect(isVagasRouteIndexable(MIN_INDEXABLE_JOBS)).toBe(true);
  });

  it("retorna true acima do limite", () => {
    expect(isVagasRouteIndexable(MIN_INDEXABLE_JOBS + 1)).toBe(true);
    expect(isVagasRouteIndexable(100)).toBe(true);
  });

  it("MIN_INDEXABLE_JOBS deve ser 3", () => {
    expect(MIN_INDEXABLE_JOBS).toBe(3);
  });
});

// ── Fallback seguro ───────────────────────────────────────────────────────────

describe("fetchJobsIndexSafe", () => {
  it("retorna índice vazio (não null) quando CDN não responde", async () => {
    // A CDN não está disponível em ambiente de teste — o safe wrapper garante estrutura válida
    const result = await fetchJobsIndexSafe();
    expect(result).not.toBeNull();
    expect(result.schemaVersion).toBe(1);
    expect(Array.isArray(result.cargos)).toBe(true);
    expect(typeof result.totalActiveJobs).toBe("number");
  });
});

describe("fetchJobsCargoSafe", () => {
  it("retorna cargo vazio (não null) quando CDN não responde", async () => {
    const result = await fetchJobsCargoSafe("cargo-inexistente");
    expect(result).not.toBeNull();
    expect(result.schemaVersion).toBe(1);
    expect(Array.isArray(result.jobs)).toBe(true);
    expect(result.slug).toBe("cargo-inexistente");
  });
});

// ── Schema.org — Guardrail JobPosting ────────────────────────────────────────

describe("buildJobsHubSchema — guardrail JobPosting", () => {
  it("não deve conter o tipo JobPosting", () => {
    const schema = buildJobsHubSchema();
    expect(JSON.stringify(schema)).not.toContain("JobPosting");
  });

  it("deve conter CollectionPage", () => {
    const schema = buildJobsHubSchema();
    expect(JSON.stringify(schema)).toContain("CollectionPage");
  });

  it("deve conter BreadcrumbList", () => {
    const schema = buildJobsHubSchema();
    expect(JSON.stringify(schema)).toContain("BreadcrumbList");
  });

  it("deve conter Organization com id #organization", () => {
    const schema = buildJobsHubSchema();
    const str = JSON.stringify(schema);
    expect(str).toContain("Organization");
    expect(str).toContain("#organization");
  });

  it("deve apontar canonical para /vagas", () => {
    const schema = buildJobsHubSchema();
    const str = JSON.stringify(schema);
    expect(str).toContain("https://applin.com.br/vagas");
  });
});

describe("buildJobsCargoSchema — guardrail JobPosting", () => {
  const params = {
    slug: "desenvolvedor",
    label: "Desenvolvedor / Tecnologia",
    jobCount: 10,
    cboCode: null,
    avgSalaryBrl: null,
    salarySource: null,
    faqItems: [
      { question: "Como me candidatar?", answer: "Clique em Ver vaga." },
    ],
  };

  it("não deve conter o tipo JobPosting", () => {
    expect(JSON.stringify(buildJobsCargoSchema(params))).not.toContain("JobPosting");
  });

  it("deve conter CollectionPage", () => {
    expect(JSON.stringify(buildJobsCargoSchema(params))).toContain("CollectionPage");
  });

  it("deve conter BreadcrumbList com 3 níveis", () => {
    const schema = buildJobsCargoSchema(params);
    const str = JSON.stringify(schema);
    expect(str).toContain("BreadcrumbList");
    // 3 ListItems: Início > Vagas > Cargo
    const matches = str.match(/"position":\s*[123]/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(3);
  });

  it("deve conter FAQPage quando faqItems forem fornecidos", () => {
    expect(JSON.stringify(buildJobsCargoSchema(params))).toContain("FAQPage");
  });

  it("não deve conter FAQPage quando faqItems estiver vazio", () => {
    const schema = buildJobsCargoSchema({ ...params, faqItems: [] });
    expect(JSON.stringify(schema)).not.toContain("FAQPage");
  });
});

describe("buildJobsCidadeSchema — guardrail JobPosting", () => {
  const params = {
    cargoSlug: "desenvolvedor",
    cargoLabel: "Desenvolvedor / Tecnologia",
    cidadeSlug: "sao-paulo-sp",
    cidadeLabel: "São Paulo — SP",
    jobCount: 5,
  };

  it("não deve conter o tipo JobPosting", () => {
    expect(JSON.stringify(buildJobsCidadeSchema(params))).not.toContain("JobPosting");
  });

  it("deve conter BreadcrumbList com 4 níveis", () => {
    const schema = buildJobsCidadeSchema(params);
    const str = JSON.stringify(schema);
    // 4 ListItems: Início > Vagas > Cargo > Cidade
    const matches = str.match(/"position":\s*[1234]/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(4);
  });
});
