export type IndicatorTrend = "up" | "down" | "neutral";

export interface IndicatorHistoryPoint {
  date: string;
  label: string;
  value: number;
  formattedValue: string;
}

export interface WorkerIndicator {
  id: string;
  slug: string;
  label: string;
  shortLabel: string;
  category: "trabalho" | "economia";
  value: string;
  delta?: string;
  trend: IndicatorTrend;
  /** True when an upward move is positive for the worker (e.g. minimum wage, formal jobs). */
  positiveIsGood: boolean;
  source: string;
  referenceDate: string;
  sourceName: string;
  sourceUrl: string;
  frequency: string;
  impactForWorker: string;
  history: readonly IndicatorHistoryPoint[];
}

interface BcbDataPoint {
  data: string;
  valor: string;
}

interface BcbSeriesSpec {
  id: string;
  seriesCode: number;
  unit: "percent" | "currency";
  deltaUnit: "pp" | "percent";
  fallback: WorkerIndicator;
}

function makeHistory(
  points: readonly [string, number][],
  unit: "percent" | "currency"
): readonly IndicatorHistoryPoint[] {
  return points.map(([label, value]) => ({
    date: label,
    label,
    value,
    formattedValue: formatIndicatorValue(value, unit),
  }));
}

function formatNumberPtBr(value: number, minDecimals: number, maxDecimals = minDecimals): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

function formatIndicatorValue(value: number, unit: "percent" | "currency"): string {
  if (unit === "currency") {
    const hasCents = Math.round(value * 100) % 100 !== 0;
    return `R$ ${formatNumberPtBr(value, hasCents ? 2 : 0)}`;
  }
  return `${formatNumberPtBr(value, 1, 2)}%`;
}

export const FALLBACK_INDICATORS: readonly WorkerIndicator[] = [
  {
    id: "desemprego",
    slug: "desemprego",
    label: "Desemprego (PNAD)",
    shortLabel: "Desemprego",
    category: "trabalho",
    value: "5,2%",
    delta: "-0,2 p.p.",
    trend: "down",
    positiveIsGood: false,
    source: "IBGE/BCB",
    referenceDate: "09/2026",
    sourceName: "IBGE — PNAD Contínua (Série BCB SGS 24369)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/sociais/trabalho/9173-pesquisa-nacional-por-amostra-de-domicilios-continua-trimestral.html",
    frequency: "Mensal (trimestre móvel)",
    impactForWorker:
      "Mede o percentual de brasileiros na força de trabalho que estão procurando emprego. Taxas menores indicam mercado mais aquecido e maior poder de negociação salarial.",
    history: makeHistory(
      [
        ["04/2026", 5.8],
        ["05/2026", 5.7],
        ["06/2026", 5.5],
        ["07/2026", 5.4],
        ["08/2026", 5.4],
        ["09/2026", 5.2],
      ],
      "percent"
    ),
  },
  {
    id: "salario-minimo",
    slug: "salario-minimo",
    label: "Salário Mínimo",
    shortLabel: "Sal. Mínimo",
    category: "trabalho",
    value: "R$ 1.518",
    trend: "neutral",
    positiveIsGood: true,
    source: "MTE/BCB",
    referenceDate: "2026",
    sourceName: "Governo Federal / Banco Central (Série SGS 1619)",
    sourceUrl: "https://dadosabertos.bcb.gov.br/dataset/1619-salario-minimo",
    frequency: "Reajuste anual",
    impactForWorker:
      "Piso nacional da remuneração formal no Brasil. Também corrige benefícios do INSS, seguro-desemprego, abono salarial PIS/Pasep e a contribuição mensal do MEI.",
    history: makeHistory(
      [
        ["2022", 1212],
        ["2023", 1320],
        ["2024", 1412],
        ["2025", 1518],
        ["2026", 1518],
      ],
      "currency"
    ),
  },
  {
    id: "caged",
    slug: "caged",
    label: "Vagas CLT (Caged)",
    shortLabel: "Novo Caged",
    category: "trabalho",
    value: "+121,3 mil",
    trend: "up",
    positiveIsGood: true,
    source: "MTE",
    referenceDate: "09/2026",
    sourceName: "Ministério do Trabalho e Emprego — Novo Caged",
    sourceUrl: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/estatisticas-trabalho/novo-caged",
    frequency: "Mensal",
    impactForWorker:
      "Saldo líquido entre admissões e demissões com carteira assinada no país. Saldo positivo mostra quais setores estão abrindo vagas formais com direitos CLT.",
    history: [
      { date: "04/2026", label: "04/2026", value: 145.2, formattedValue: "+145,2 mil" },
      { date: "05/2026", label: "05/2026", value: 138.4, formattedValue: "+138,4 mil" },
      { date: "06/2026", label: "06/2026", value: 162.0, formattedValue: "+162,0 mil" },
      { date: "07/2026", label: "07/2026", value: 141.5, formattedValue: "+141,5 mil" },
      { date: "08/2026", label: "08/2026", value: 154.1, formattedValue: "+154,1 mil" },
      { date: "09/2026", label: "09/2026", value: 121.3, formattedValue: "+121,3 mil" },
    ],
  },
  {
    id: "ipca-12m",
    slug: "ipca-12m",
    label: "IPCA 12m",
    shortLabel: "IPCA 12m",
    category: "economia",
    value: "4,8%",
    trend: "neutral",
    positiveIsGood: false,
    source: "IBGE/BCB",
    referenceDate: "09/2026",
    sourceName: "IBGE — IPCA Acumulado 12m (Série BCB SGS 13522)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html",
    frequency: "Mensal",
    impactForWorker:
      "Índice oficial da inflação brasileira. Mostra o quanto o custo de alimentação, transporte e serviços subiu no último ano e serve de base para reajustes salariais.",
    history: makeHistory(
      [
        ["04/2026", 4.5],
        ["05/2026", 4.58],
        ["06/2026", 4.62],
        ["07/2026", 4.7],
        ["08/2026", 4.75],
        ["09/2026", 4.8],
      ],
      "percent"
    ),
  },
  {
    id: "selic",
    slug: "selic",
    label: "Selic Meta",
    shortLabel: "Selic",
    category: "economia",
    value: "14,25%",
    trend: "neutral",
    positiveIsGood: false,
    source: "Copom/BCB",
    referenceDate: "09/2026",
    sourceName: "Banco Central do Brasil — Copom (Série SGS 432)",
    sourceUrl: "https://www.bcb.gov.br/controleinflacao/taxaselic",
    frequency: "A cada 45 dias (Copom)",
    impactForWorker:
      "Taxa básica de juros da economia. Juros altos encarecem empréstimos e financiamentos para pequenas empresas (MEI/PME), mas aumentam o rendimento da reserva em renda fixa.",
    history: makeHistory(
      [
        ["04/2026", 13.75],
        ["05/2026", 14.25],
        ["06/2026", 14.25],
        ["07/2026", 14.25],
        ["08/2026", 14.25],
        ["09/2026", 14.25],
      ],
      "percent"
    ),
  },
];

const BCB_SERIES_SPECS: readonly BcbSeriesSpec[] = [
  { id: "desemprego", seriesCode: 24369, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[0] },
  { id: "salario-minimo", seriesCode: 1619, unit: "currency", deltaUnit: "percent", fallback: FALLBACK_INDICATORS[1] },
  { id: "ipca-12m", seriesCode: 13522, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[3] },
  { id: "selic", seriesCode: 432, unit: "percent", deltaUnit: "pp", fallback: FALLBACK_INDICATORS[4] },
];

function formatReferenceDate(rawDate?: string): string {
  if (!rawDate) return "";
  const parts = rawDate.split("/");
  if (parts.length === 3) {
    return `${parts[1]}/${parts[2]}`;
  }
  return rawDate;
}

function computeDelta(
  current: number,
  previous: number | undefined,
  deltaUnit: "pp" | "percent"
): { delta?: string; trend: IndicatorTrend } {
  if (previous === undefined || !Number.isFinite(previous) || previous === 0) {
    return { trend: "neutral" };
  }

  const diff = deltaUnit === "pp" ? current - previous : ((current - previous) / previous) * 100;
  if (Math.abs(diff) < 0.01) {
    return { trend: "neutral" };
  }

  const sign = diff > 0 ? "+" : "-";
  const formatted = formatNumberPtBr(Math.abs(diff), 1, deltaUnit === "pp" ? 2 : 1);
  return {
    delta: `${sign}${formatted}${deltaUnit === "pp" ? " p.p." : "%"}`,
    trend: diff > 0 ? "up" : "down",
  };
}

const INDICATORS_REVALIDATE_SECONDS = 86400;
const INDICATORS_CDN_URL =
  process.env.INDICATORS_CDN_URL?.trim() ||
  "https://cdn.applin.com.br/editorial/indicators.json";

async function fetchBcbSeries(spec: BcbSeriesSpec): Promise<WorkerIndicator> {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${spec.seriesCode}/dados/ultimos/12?formato=json`;
  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(2500),
      next: { revalidate: INDICATORS_REVALIDATE_SECONDS },
    });
    if (!response.ok) return spec.fallback;

    const data = (await response.json()) as BcbDataPoint[];
    if (!Array.isArray(data) || data.length === 0) return spec.fallback;

    const history: IndicatorHistoryPoint[] = [];
    for (const point of data) {
      const numeric = Number.parseFloat(point.valor ?? "");
      if (!Number.isFinite(numeric)) continue;
      const label = formatReferenceDate(point.data) || point.data;
      history.push({
        date: point.data,
        label,
        value: numeric,
        formattedValue: formatIndicatorValue(numeric, spec.unit),
      });
    }

    if (history.length === 0) return spec.fallback;

    const latestPoint = history[history.length - 1];
    const previousPoint = history.length > 1 ? history[history.length - 2] : undefined;
    const { delta, trend } = computeDelta(latestPoint.value, previousPoint?.value, spec.deltaUnit);

    return {
      ...spec.fallback,
      value: latestPoint.formattedValue,
      delta,
      trend,
      referenceDate: latestPoint.label || spec.fallback.referenceDate,
      history,
    };
  } catch {
    return spec.fallback;
  }
}

async function fetchCdnIndicators(): Promise<readonly WorkerIndicator[] | null> {
  try {
    const response = await fetch(INDICATORS_CDN_URL, {
      signal: AbortSignal.timeout(1500),
      next: { revalidate: INDICATORS_REVALIDATE_SECONDS },
    });
    if (!response.ok) return null;

    const payload = (await response.json()) as { indicators?: unknown };
    if (!Array.isArray(payload?.indicators) || payload.indicators.length === 0) {
      return null;
    }
    return payload.indicators as readonly WorkerIndicator[];
  } catch {
    return null;
  }
}

/**
 * Gold-standard indicator loader:
 * 1) Reads pre-synced JSON from Cloudflare CDN (~20ms, zero runtime dependency on gov APIs).
 * 2) Falls back to live Banco Central SGS API with 24h ISR cache.
 * 3) Falls back to static verified snapshot on any network/timeout failure.
 */
export async function fetchWorkerIndicators(): Promise<readonly WorkerIndicator[]> {
  const fromCdn = await fetchCdnIndicators();
  if (fromCdn) {
    return fromCdn;
  }

  const [desemprego, salarioMinimo, ipca, selic] = await Promise.all(
    BCB_SERIES_SPECS.map((spec) => fetchBcbSeries(spec))
  );

  return [desemprego, salarioMinimo, FALLBACK_INDICATORS[2], ipca, selic];
}

export async function getWorkerIndicatorBySlug(slug: string): Promise<WorkerIndicator | null> {
  const all = await fetchWorkerIndicators();
  return all.find((item) => item.slug === slug) ?? null;
}
