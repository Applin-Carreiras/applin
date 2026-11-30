/**
 * Camada de dados de Vagas Nacionais — CDN-first com ISR e fallback seguro.
 *
 * Padrão espelhado de indicators.ts:
 * 1. Busca index.json e cargos/<slug>.json da Cloudflare CDN.
 * 2. Se a CDN falhar, retorna estruturas vazias sem quebrar o build/render.
 *
 * Guardrail: nunca emite JobPosting em nenhum ponto desta camada.
 */

/** Mínimo de vagas ativas para indexação de rotas de cargo/cidade (Density Guard). */
export const MIN_INDEXABLE_JOBS = 3;

/** Retorna true quando a rota /vagas/[cargo] ou /vagas/[cargo]/[cidade] deve ser indexável. */
export function isVagasRouteIndexable(count: number): boolean {
  return count >= MIN_INDEXABLE_JOBS;
}

// ── Types ─────────────────────────────────────────────────────────────────────

export type JobModality = "presencial" | "hibrido" | "remoto";

export interface JobCard {
  id: string;
  title: string;
  company: string | null;
  city: string;
  state: string;
  citySlug: string;
  modality: JobModality;
  salaryLabel: string | null;
  publishedAt: string;
  sourceName: string;
  applyUrl: string;
}

export interface JobsCargoSummary {
  slug: string;
  label: string;
  cboCode: string | null;
  activeCount: number;
  avgSalaryBrl: number | null;
  topCities: string[];
}

export interface JobsIndex {
  schemaVersion: 1;
  generatedAt: string;
  totalActiveJobs: number;
  cargos: JobsCargoSummary[];
}

export interface JobsCargoPayload {
  schemaVersion: 1;
  generatedAt: string;
  slug: string;
  label: string;
  cboCode: string | null;
  avgSalaryBrl: number | null;
  salarySource: string | null;
  commonRequirements: string[];
  jobs: JobCard[];
}

// ── URLs & cache config ───────────────────────────────────────────────────────

const CDN_BASE =
  process.env.VAGAS_CDN_BASE_URL?.trim() ||
  "https://cdn.applin.com.br/dados/vagas";

const VAGAS_REVALIDATE_SECONDS = 3600;

// ── Fetchers ──────────────────────────────────────────────────────────────────

/**
 * Busca o índice de cargos/vagas da CDN.
 * Retorna null em caso de falha (CDN offline ou schema inválido).
 */
export async function fetchJobsIndex(): Promise<JobsIndex | null> {
  try {
    const res = await fetch(`${CDN_BASE}/index.json`, {
      signal: AbortSignal.timeout(2000),
      next: { revalidate: VAGAS_REVALIDATE_SECONDS, tags: ["vagas-feed"] },
    });
    if (!res.ok) return null;

    const payload = (await res.json()) as Partial<JobsIndex>;
    if (payload.schemaVersion !== 1 || !Array.isArray(payload.cargos)) {
      return null;
    }
    return payload as JobsIndex;
  } catch {
    return null;
  }
}

/**
 * Busca o payload completo de um cargo específico da CDN.
 * Retorna null se o cargo não existir ou a CDN falhar.
 */
export async function fetchJobsCargo(slug: string): Promise<JobsCargoPayload | null> {
  try {
    const res = await fetch(`${CDN_BASE}/cargos/${encodeURIComponent(slug)}.json`, {
      signal: AbortSignal.timeout(2000),
      next: { revalidate: VAGAS_REVALIDATE_SECONDS, tags: ["vagas-feed"] },
    });
    if (!res.ok) return null;

    const payload = (await res.json()) as Partial<JobsCargoPayload>;
    if (payload.schemaVersion !== 1 || !Array.isArray(payload.jobs)) {
      return null;
    }
    return payload as JobsCargoPayload;
  } catch {
    return null;
  }
}

/**
 * Carrega o índice de vagas com fallback seguro (retorna índice vazio em vez de null).
 * Use este helper nas rotas de página para evitar erros de build offline.
 */
export async function fetchJobsIndexSafe(): Promise<JobsIndex> {
  const result = await fetchJobsIndex();
  return (
    result ?? {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      totalActiveJobs: 0,
      cargos: [],
    }
  );
}

/**
 * Carrega o payload de um cargo com fallback seguro (retorna cargo vazio).
 */
export async function fetchJobsCargoSafe(slug: string): Promise<JobsCargoPayload> {
  const result = await fetchJobsCargo(slug);
  return (
    result ?? {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      slug,
      label: slug,
      cboCode: null,
      avgSalaryBrl: null,
      salarySource: null,
      commonRequirements: [],
      jobs: [],
    }
  );
}

/**
 * Retorna os slugs de cargo elegíveis para geração estática.
 * Usado em generateStaticParams das rotas /vagas/[cargo] e /vagas/[cargo]/[cidade].
 */
export async function getIndexableCargoSlugs(): Promise<string[]> {
  const index = await fetchJobsIndex();
  if (!index) return [];
  return index.cargos
    .filter((c) => isVagasRouteIndexable(c.activeCount))
    .map((c) => c.slug);
}

/**
 * Retorna os pares [cargo, cidade] elegíveis para geração estática.
 */
export async function getIndexableCargosCidades(): Promise<
  Array<{ cargoSlug: string; cidadeSlug: string }>
> {
  const index = await fetchJobsIndex();
  if (!index) return [];

  const pairs: Array<{ cargoSlug: string; cidadeSlug: string }> = [];
  for (const cargo of index.cargos) {
    if (!isVagasRouteIndexable(cargo.activeCount)) continue;
    const payload = await fetchJobsCargo(cargo.slug);
    if (!payload) continue;

    const cityCount: Record<string, number> = {};
    for (const job of payload.jobs) {
      cityCount[job.citySlug] = (cityCount[job.citySlug] ?? 0) + 1;
    }
    for (const [cidadeSlug, count] of Object.entries(cityCount)) {
      if (isVagasRouteIndexable(count)) {
        pairs.push({ cargoSlug: cargo.slug, cidadeSlug });
      }
    }
  }
  return pairs;
}
