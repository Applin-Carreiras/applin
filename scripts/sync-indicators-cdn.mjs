import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const S3_REGION =
  process.env.AWS_REGION?.trim() ||
  process.env.AWS_DEFAULT_REGION?.trim() ||
  "us-east-2";

const S3_BUCKET_NAME =
  process.env.BLOG_IMAGES_BUCKET?.trim() ||
  process.env.AWS_S3_BUCKET?.trim() ||
  "gb-core-blog-images-public-prod-genildoburgos";

const S3_OBJECT_KEY = "editorial/indicators.json";

const FALLBACK_CAGED = {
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
};

const SERIES_SPECS = [
  {
    id: "desemprego",
    slug: "desemprego",
    seriesCode: 24369,
    label: "Desemprego (PNAD)",
    shortLabel: "Desemprego",
    category: "trabalho",
    positiveIsGood: false,
    source: "IBGE/BCB",
    sourceName: "IBGE — PNAD Contínua (Série BCB SGS 24369)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/sociais/trabalho/9173-pesquisa-nacional-por-amostra-de-domicilios-continua-trimestral.html",
    frequency: "Mensal (trimestre móvel)",
    impactForWorker:
      "Mede o percentual de brasileiros na força de trabalho que estão procurando emprego. Taxas menores indicam mercado mais aquecido e maior poder de negociação salarial.",
    unit: "percent",
    deltaUnit: "pp",
  },
  {
    id: "salario-minimo",
    slug: "salario-minimo",
    seriesCode: 1619,
    label: "Salário Mínimo",
    shortLabel: "Sal. Mínimo",
    category: "trabalho",
    positiveIsGood: true,
    source: "MTE/BCB",
    sourceName: "Governo Federal / Banco Central (Série SGS 1619)",
    sourceUrl: "https://dadosabertos.bcb.gov.br/dataset/1619-salario-minimo",
    frequency: "Reajuste anual",
    impactForWorker:
      "Piso nacional da remuneração formal no Brasil. Também corrige benefícios do INSS, seguro-desemprego, abono salarial PIS/Pasep e a contribuição mensal do MEI.",
    unit: "currency",
    deltaUnit: "percent",
  },
  {
    id: "ipca-12m",
    slug: "ipca-12m",
    seriesCode: 13522,
    label: "IPCA 12m",
    shortLabel: "IPCA 12m",
    category: "economia",
    positiveIsGood: false,
    source: "IBGE/BCB",
    sourceName: "IBGE — IPCA Acumulado 12m (Série BCB SGS 13522)",
    sourceUrl: "https://www.ibge.gov.br/estatisticas/economicas/precos-e-custos/9256-indice-nacional-de-precos-ao-consumidor-amplo.html",
    frequency: "Mensal",
    impactForWorker:
      "Índice oficial da inflação brasileira. Mostra o quanto o custo de alimentação, transporte e serviços subiu no último ano e serve de base para reajustes salariais.",
    unit: "percent",
    deltaUnit: "pp",
  },
  {
    id: "selic",
    slug: "selic",
    seriesCode: 432,
    label: "Selic Meta",
    shortLabel: "Selic",
    category: "economia",
    positiveIsGood: false,
    source: "Copom/BCB",
    sourceName: "Banco Central do Brasil — Copom (Série SGS 432)",
    sourceUrl: "https://www.bcb.gov.br/controleinflacao/taxaselic",
    frequency: "A cada 45 dias (Copom)",
    impactForWorker:
      "Taxa básica de juros da economia. Juros altos encarecem empréstimos e financiamentos para pequenas empresas (MEI/PME), mas aumentam o rendimento da reserva em renda fixa.",
    unit: "percent",
    deltaUnit: "pp",
  },
];

function formatNumberPtBr(value, minDecimals, maxDecimals = minDecimals) {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: minDecimals,
    maximumFractionDigits: maxDecimals,
  });
}

function formatIndicatorValue(value, unit) {
  if (unit === "currency") {
    const hasCents = Math.round(value * 100) % 100 !== 0;
    return `R$ ${formatNumberPtBr(value, hasCents ? 2 : 0)}`;
  }
  return `${formatNumberPtBr(value, 1, 2)}%`;
}

function formatReferenceDate(rawDate) {
  const parts = String(rawDate || "").split("/");
  return parts.length === 3 ? `${parts[1]}/${parts[2]}` : String(rawDate || "");
}

function computeDelta(current, previous, deltaUnit) {
  if (previous === undefined || !Number.isFinite(previous) || previous === 0) {
    return { trend: "neutral" };
  }
  const diff = deltaUnit === "pp" ? current - previous : ((current - previous) / previous) * 100;
  if (Math.abs(diff) < 0.01) return { trend: "neutral" };
  const sign = diff > 0 ? "+" : "-";
  const formatted = formatNumberPtBr(Math.abs(diff), 1, deltaUnit === "pp" ? 2 : 1);
  return {
    delta: `${sign}${formatted}${deltaUnit === "pp" ? " p.p." : "%"}`,
    trend: diff > 0 ? "up" : "down",
  };
}

async function fetchSeries(spec) {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${spec.seriesCode}/dados/ultimos/12?formato=json`;
  const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) {
    throw new Error(`BCB HTTP ${response.status} for series ${spec.seriesCode}`);
  }
  const data = await response.json();
  const history = [];
  for (const point of data) {
    const numeric = Number.parseFloat(point.valor ?? "");
    if (!Number.isFinite(numeric)) continue;
    history.push({
      date: point.data,
      label: formatReferenceDate(point.data),
      value: numeric,
      formattedValue: formatIndicatorValue(numeric, spec.unit),
    });
  }
  const latest = history[history.length - 1];
  const previous = history.length > 1 ? history[history.length - 2] : undefined;
  const { delta, trend } = computeDelta(latest.value, previous?.value, spec.deltaUnit);

  return {
    id: spec.id,
    slug: spec.slug,
    label: spec.label,
    shortLabel: spec.shortLabel,
    category: spec.category,
    value: latest.formattedValue,
    ...(delta ? { delta } : {}),
    trend,
    positiveIsGood: spec.positiveIsGood,
    source: spec.source,
    referenceDate: latest.label,
    sourceName: spec.sourceName,
    sourceUrl: spec.sourceUrl,
    frequency: spec.frequency,
    impactForWorker: spec.impactForWorker,
    history,
  };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const [desemprego, salarioMinimo, ipca, selic] = await Promise.all(
    SERIES_SPECS.map((spec) => fetchSeries(spec))
  );

  const payload = {
    updatedAt: new Date().toISOString(),
    source: "bcb-sgs",
    indicators: [desemprego, salarioMinimo, FALLBACK_CAGED, ipca, selic],
  };

  if (dryRun) {
    console.log(JSON.stringify(payload, null, 2));
    return;
  }

  let changed = false;
  try {
    const prevRes = await fetch("https://cdn.applin.com.br/editorial/indicators.json", {
      signal: AbortSignal.timeout(5000),
    });
    if (prevRes.ok) {
      const prev = await prevRes.json();
      const prevSig = JSON.stringify((prev?.indicators || []).map((i) => [i.id, i.referenceDate, i.value]));
      const nextSig = JSON.stringify(payload.indicators.map((i) => [i.id, i.referenceDate, i.value]));
      changed = prevSig !== nextSig;
    } else {
      changed = true;
    }
  } catch {
    changed = true;
  }

  const client = new S3Client({ region: S3_REGION });
  await client.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: S3_OBJECT_KEY,
      Body: JSON.stringify(payload),
      ContentType: "application/json; charset=utf-8",
      CacheControl: "public, max-age=3600, s-maxage=86400",
    })
  );

  console.log(`Synced indicators to s3://${S3_BUCKET_NAME}/${S3_OBJECT_KEY} (changed=${changed})`);
}

main().catch((err) => {
  console.error("Failed to sync indicators:", err);
  process.exit(1);
});
