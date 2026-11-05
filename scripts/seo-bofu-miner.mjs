#!/usr/bin/env node
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

function loadEnv() {
  for (const file of ['.env.local', '.env']) {
    const fullPath = path.join(projectRoot, file);
    if (!fs.existsSync(fullPath)) continue;
    try {
      const content = fs.readFileSync(fullPath, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const [k, ...v] = trimmed.split('=');
        if (k && !process.env[k.trim()]) {
          process.env[k.trim()] = v.join('=').trim().replace(/^["']|["']$/g, '');
        }
      }
    } catch {}
  }
}

loadEnv();

// Regex canônico BoFu (Decisão, Comparação, Preço, Avaliação) para PT-BR e EN
export const DEFAULT_BOFU_REGEX =
  '\\b(vs|versus|alternativa|alternativas|concorrente|concorrentes|comparativo|comparar|preço|preco|preços|custo|quanto custa|vale a pena|avaliação|avaliacao|avaliações|review|reviews|melhor|melhores|plano|planos)\\b';

// Curva de CTR Benchmark orgânico por posição média (agregado de mercado Desktop/Mobile)
export const CTR_BENCHMARKS = {
  1: 28.5,
  2: 15.7,
  3: 11.0,
  4: 8.0,
  5: 6.1,
  6: 4.8,
  7: 3.8,
  8: 3.1,
  9: 2.5,
  10: 2.0,
  11: 1.6,
  12: 1.3,
  13: 1.1,
  14: 1.0,
  15: 0.9,
  16: 0.8,
  17: 0.7,
  18: 0.6,
  19: 0.5,
  20: 0.4,
};

export function getBenchmarkCtr(pos) {
  const rounded = Math.max(1, Math.min(20, Math.round(pos)));
  return CTR_BENCHMARKS[rounded] || 0.4;
}

function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    days: 90,
    minImpressions: 1,
    limit: 50,
    json: false,
    opportunities: false,
    all: false,
    regex: DEFAULT_BOFU_REGEX,
    country: undefined, // ex: 'bra'
    device: undefined, // ex: 'mobile' | 'desktop'
    keyFile:
      process.env.GSC_KEY_FILE ||
      '/home/genildo/.config/gcp/applin-508820-aa4a21ca4085.json',
    siteUrl: process.env.GSC_SITE_URL || 'sc-domain:applin.com.br',
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--days' && args[i + 1]) {
      options.days = parseInt(args[++i], 10);
    } else if (arg === '--min-impressions' && args[i + 1]) {
      options.minImpressions = parseInt(args[++i], 10);
    } else if (arg === '--limit' && args[i + 1]) {
      options.limit = parseInt(args[++i], 10);
    } else if (arg === '--regex' && args[i + 1]) {
      options.regex = args[++i];
    } else if (arg === '--all') {
      options.all = true;
    } else if (arg === '--country' && args[i + 1]) {
      options.country = args[++i];
    } else if (arg === '--device' && args[i + 1]) {
      options.device = args[++i];
    } else if (arg === '--opportunities') {
      options.opportunities = true;
    } else if (arg === '--json') {
      options.json = true;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`
Uso: npm run seo:bofu [opções]

Opções:
  --opportunities         Modo BOFU 2.0: Agrupa por URL e calcula o Score de Oportunidade ponderado
  --days <N>              Dias de histórico para analisar (padrão: 90)
  --min-impressions <N>   Mínimo de impressões para listar (padrão: 1)
  --limit <N>             Quantidade máxima de linhas (padrão: 50)
  --country <código>      Filtra por país (ex: bra para Brasil)
  --device <tipo>         Filtra por dispositivo (ex: mobile, desktop, tablet)
  --regex <padrao>        Expressão regular de intenção (padrão: BoFu termos PT/EN)
  --json                  Emite saída pura em formato JSON
  --help, -h              Exibe esta mensagem de ajuda
`);
      process.exit(0);
    }
  }

  return options;
}

async function getAccessToken(keyPath) {
  if (!fs.existsSync(keyPath)) {
    throw new Error(`Arquivo de credenciais da Service Account não encontrado: ${keyPath}`);
  }

  const creds = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    }),
  ).toString('base64url');

  const sign = crypto.createSign('RSA-SHA256');
  sign.update(`${header}.${claim}`);
  const signature = sign.sign(creds.private_key, 'base64url');
  const jwt = `${header}.${claim}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt,
    }),
  });

  if (!tokenRes.ok) {
    const errorText = await tokenRes.text();
    throw new Error(`Falha na autenticação OAuth2 com a Service Account: ${errorText}`);
  }

  const tokenData = await tokenRes.json();
  return tokenData.access_token;
}

function getDateRange(days) {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);
  start.setDate(start.getDate() - days + 1);

  return {
    startDate: start.toISOString().split('T')[0],
    endDate: end.toISOString().split('T')[0],
  };
}

async function queryGSC(accessToken, siteUrl, options) {
  const { startDate, endDate } = getDateRange(options.days);
  const encodedSite = encodeURIComponent(siteUrl);
  const apiUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodedSite}/searchAnalytics/query`;

  const filters = [];

  // Se não estiver com --all, aplica o filtro regex BoFu
  if (!options.all && options.regex) {
    filters.push({
      dimension: 'query',
      operator: 'includingRegex',
      expression: options.regex,
    });
  }

  if (options.country) {
    filters.push({
      dimension: 'country',
      operator: 'equals',
      expression: options.country.toLowerCase(),
    });
  }

  if (options.device) {
    filters.push({
      dimension: 'device',
      operator: 'equals',
      expression: options.device.toLowerCase(),
    });
  }

  const requestBody = {
    startDate,
    endDate,
    dimensions: ['query', 'page'],
    dimensionFilterGroups: filters.length > 0 ? [{ filters }] : undefined,
    rowLimit: 25000,
    dataState: 'all',
  };

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Erro na API do Google Search Console: ${res.status} ${errText}`);
  }

  const data = await res.json();
  const rows = data.rows || [];

  const bofuRegexCompiled = new RegExp(DEFAULT_BOFU_REGEX, 'i');

  const mapped = rows
    .map((r) => ({
      query: r.keys[0],
      page: r.keys[1],
      impressions: r.impressions,
      clicks: r.clicks,
      ctr: r.ctr * 100,
      position: Math.round(r.position * 10) / 10,
      isBofu: bofuRegexCompiled.test(r.keys[0]),
    }))
    .filter((r) => r.impressions >= options.minImpressions);

  return {
    period: { startDate, endDate },
    rows: mapped,
    totalFound: mapped.length,
  };
}

/**
 * Agrupa consultas por URL e calcula o Score de Oportunidade Ponderado (BOFU 2.0)
 * Critérios:
 * - Volume de Impressões: 30%
 * - CTR Gap vs Benchmark: 30%
 * - Posição Crítica (3 a 15): 25%
 * - Intenção BoFu Identificada: 15%
 */
export function calculateOpportunities(rows) {
  const pagesMap = new Map();

  for (const r of rows) {
    if (!pagesMap.has(r.page)) {
      pagesMap.set(r.page, {
        page: r.page,
        impressions: 0,
        clicks: 0,
        posWeightSum: 0,
        queries: [],
        bofuQueriesCount: 0,
      });
    }

    const item = pagesMap.get(r.page);
    item.impressions += r.impressions;
    item.clicks += r.clicks;
    item.posWeightSum += r.position * r.impressions;
    item.queries.push({
      query: r.query,
      impressions: r.impressions,
      clicks: r.clicks,
      position: r.position,
      isBofu: r.isBofu,
    });
    if (r.isBofu) item.bofuQueriesCount++;
  }

  if (pagesMap.size === 0) return [];

  // Encontra máxima impressão para normalização
  const allPages = Array.from(pagesMap.values());
  const maxImpressions = Math.max(...allPages.map((p) => p.impressions), 1);

  const scored = allPages.map((p) => {
    const avgPosition = Math.round((p.posWeightSum / p.impressions) * 10) / 10;
    const actualCtr = p.impressions > 0 ? (p.clicks / p.impressions) * 100 : 0;
    const expectedCtr = getBenchmarkCtr(avgPosition);
    const ctrGap = Math.max(0, expectedCtr - actualCtr);
    const potentialClicksGain = Math.round(p.impressions * (ctrGap / 100));

    // 1. Score Impressões (30%): escala relativa
    const scoreImpressions = Math.min(100, (p.impressions / maxImpressions) * 100);

    // 2. Score CTR Gap (30%): quão distante está do benchmark esperado
    const scoreCtrGap = expectedCtr > 0 ? Math.min(100, (ctrGap / expectedCtr) * 100) : 0;

    // 3. Score Posição Crítica (25%): pico nas posições 3.0 a 12.0
    let scorePosition = 30;
    if (avgPosition >= 3.0 && avgPosition <= 12.0) {
      scorePosition = 100 - Math.abs(avgPosition - 6.0) * 5;
    } else if (avgPosition < 3.0) {
      scorePosition = 65; // Já ranqueia top 1-2, margem menor de salto
    } else if (avgPosition <= 20.0) {
      scorePosition = Math.max(20, 70 - (avgPosition - 12.0) * 5);
    }

    // 4. Score Intenção BoFu (15%): presença de termos de decisão
    const hasBofu = p.bofuQueriesCount > 0;
    const scoreIntent = hasBofu ? 100 : 35;

    // Score Final Ponderado
    const opportunityScore = Math.round(
      scoreImpressions * 0.3 + scoreCtrGap * 0.3 + scorePosition * 0.25 + scoreIntent * 0.15,
    );

    // Ordena queries por impressões
    p.queries.sort((a, b) => b.impressions - a.impressions);
    const topQuery = p.queries[0]?.query || '-';

    return {
      page: p.page,
      impressions: p.impressions,
      clicks: p.clicks,
      actualCtr: Math.round(actualCtr * 100) / 100,
      expectedCtr: Math.round(expectedCtr * 100) / 100,
      ctrGap: Math.round(ctrGap * 100) / 100,
      potentialClicksGain,
      position: avgPosition,
      opportunityScore,
      hasBofu,
      bofuQueriesCount: p.bofuQueriesCount,
      topQuery,
      totalQueriesCount: p.queries.length,
    };
  });

  // Ordena por Opportunity Score decrescente
  scored.sort((a, b) => b.opportunityScore - a.opportunityScore);

  return scored;
}

function formatOpportunitiesTable(pages, period) {
  console.log(`\n================================================================================`);
  console.log(` 🏆 APPLIN BOFU 2.0 — Relatório de Oportunidades & Priorização de CTR`);
  console.log(` Período: ${period.startDate} até ${period.endDate} | Propriedade: sc-domain:applin.com.br`);
  console.log(`================================================================================\n`);

  if (pages.length === 0) {
    console.log(`Nenhuma oportunidade identificada para os filtros selecionados.`);
    return;
  }

  console.log(
    `Score | URL                                         |  Pos | Imp  | Cliq | CTR Real | CTR Alvo | Ganho Est. | Consulta Líder (Top Query)`,
  );
  console.log(
    `------+---------------------------------------------+------+------+------+----------+----------+------------+---------------------------------`,
  );

  for (const p of pages) {
    let scoreColor = `\x1b[34m`; // azul
    if (p.opportunityScore >= 75) scoreColor = `\x1b[32m`; // verde (alta prioridade)
    else if (p.opportunityScore >= 50) scoreColor = `\x1b[33m`; // amarelo

    const scoreBadge = `${scoreColor}${p.opportunityScore.toString().padStart(4)}/100\x1b[0m`;
    const cleanUrl = p.page.replace('https://applin.com.br', '');
    const shortUrl = cleanUrl.length > 43 ? `${cleanUrl.slice(0, 40)}...` : cleanUrl.padEnd(43);
    const pos = p.position.toFixed(1).padStart(4);
    const imp = `${p.impressions}`.padStart(4);
    const cliq = `${p.clicks}`.padStart(4);
    const ctrReal = `${p.actualCtr.toFixed(1)}%`.padStart(8);
    const ctrAlvo = `${p.expectedCtr.toFixed(1)}%`.padStart(8);
    const gain = `+${p.potentialClicksGain}`.padStart(10);
    const topQ = p.topQuery.length > 33 ? `${p.topQuery.slice(0, 30)}...` : p.topQuery.padEnd(33);

    console.log(
      `${scoreBadge} | ${shortUrl} | ${pos} | ${imp} | ${cliq} | ${ctrReal} | ${ctrAlvo} | ${gain} | ${topQ}`,
    );
  }

  console.log(
    `------+---------------------------------------------+------+------+------+----------+----------+------------+---------------------------------\n`,
  );
  console.log(`📌 Como Interpretar & Executar o BOFU 2.0:`);
  console.log(
    `   1. \x1b[32mScore >= 75 (Prioridade Máxima)\x1b[0m: Páginas no Top 3-12 com impressões consolidadas e CTR abaixo do benchmark.`,
  );
  console.log(
    `   2. \x1b[33mCTR Real × CTR Alvo\x1b[0m: O gap indica que o usuário busca decisão, mas o snippet/título promete apenas didática geral.`,
  );
  console.log(
    `   3. \x1b[34mGanho Est.\x1b[0m: Cliques adicionais estimados ao alinhar o <title>, Hero Verdict e Tabela Comparativa de Decisão.\n`,
  );
}

function formatQueryTable(rows, period) {
  console.log(`\n================================================================================`);
  console.log(` 🎯 APPLIN SEO BOFU MINER — Oportunidades de Fundo de Funil por Query`);
  console.log(` Período: ${period.startDate} até ${period.endDate} | Propriedade: sc-domain:applin.com.br`);
  console.log(`================================================================================\n`);

  if (rows.length === 0) {
    console.log(`Nenhuma consulta BoFu encontrada para o critério selecionado.`);
    return;
  }

  console.log(
    `Pos  | Imp  | Cliq |  CTR%  | Consulta (Query)                                | URL de Destino`,
  );
  console.log(
    `-----+------+------+--------+-------------------------------------------------+----------------------------------------`,
  );

  let top10Count = 0;
  let top3Count = 0;

  for (const r of rows) {
    let posBadge = `${r.position.toFixed(1)}`.padStart(4);
    if (r.position <= 3.0) {
      top3Count++;
      posBadge = `\x1b[32m${posBadge}\x1b[0m`; // verde
    } else if (r.position <= 10.0) {
      top10Count++;
      posBadge = `\x1b[33m${posBadge}\x1b[0m`; // amarelo
    } else {
      posBadge = `\x1b[34m${posBadge}\x1b[0m`; // azul
    }

    const imp = `${r.impressions}`.padStart(4);
    const cliq = `${r.clicks}`.padStart(4);
    const ctr = `${r.ctr.toFixed(1)}%`.padStart(6);
    const shortQuery = r.query.length > 47 ? `${r.query.slice(0, 44)}...` : r.query.padEnd(47);
    const cleanUrl = r.page.replace('https://applin.com.br', '');

    console.log(`${posBadge} | ${imp} | ${cliq} | ${ctr} | ${shortQuery} | ${cleanUrl}`);
  }

  console.log(
    `-----+------+------+--------+-------------------------------------------------+----------------------------------------\n`,
  );
  console.log(`💡 Diagnóstico & Ações Rápidas:`);
  console.log(
    `   - \x1b[32mTop 3 (${top3Count})\x1b[0m: Posições consolidadas. Se CTR < 3%, ajuste o <title> e meta description para focar na decisão.`,
  );
  console.log(
    `   - \x1b[33mTop 10 (${top10Count})\x1b[0m: 1ª página. Adicione o Hero Verdict / Tabela Comparativa nos primeiros 100 caracteres.`,
  );
  console.log(
    `   - \x1b[34m2ª Página (${rows.length - top10Count - top3Count})\x1b[0m: Volume represado. Enriquecer o H2 exato para impulsionar para o Top 10.`,
  );
  console.log(
    `   👉 Para ver o ranking priorizado por URL com projeção de cliques, use: \x1b[1mnpm run seo:bofu -- --opportunities\x1b[0m\n`,
  );
}

async function main() {
  const options = parseArgs();

  try {
    const token = await getAccessToken(options.keyFile);
    const result = await queryGSC(token, options.siteUrl, options);

    if (options.opportunities) {
      const opportunities = calculateOpportunities(result.rows);
      const limited = opportunities.slice(0, options.limit);

      if (options.json) {
        console.log(
          JSON.stringify(
            {
              period: result.period,
              totalUrlsAnalyzed: opportunities.length,
              opportunities: limited,
            },
            null,
            2,
          ),
        );
      } else {
        formatOpportunitiesTable(limited, result.period);
      }
    } else {
      // Modo por Query
      result.rows.sort((a, b) => b.impressions - a.impressions);
      const limited = result.rows.slice(0, options.limit);

      if (options.json) {
        console.log(
          JSON.stringify(
            {
              period: result.period,
              totalRows: result.totalFound,
              rows: limited,
            },
            null,
            2,
          ),
        );
      } else {
        formatQueryTable(limited, result.period);
      }
    }
  } catch (err) {
    console.error(`\n❌ Erro ao executar BoFu Miner: ${err.message}\n`);
    process.exit(1);
  }
}

main();
