import { FALLBACK_INDICATORS, CAGED_UF_CDN_URL } from "@/lib/editorial/indicators";
import { PROFISSOES_CURADORIA_30 } from "@/lib/editorial/profissoesCuradoria";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";

export const revalidate = 86400;

const SITE_URL = "https://applin.com.br";

function buildLlmsMarkdown(): string {
  const indicatorsLines = FALLBACK_INDICATORS.map(
    (ind) =>
      `- [${ind.label}](${SITE_URL}/indicadores/${ind.slug}): ${ind.impactForWorker} Fonte: ${ind.sourceName}.`,
  );

  const profissoesLines = Object.values(PROFISSOES_CURADORIA_30).map((entry) => {
    const cboFmt = `${entry.cbo.slice(0, 4)}-${entry.cbo.slice(4)}`;
    return `- [CBO ${cboFmt} — ${entry.slug}](${SITE_URL}/profissoes/${entry.slug}): Salário mediano de admissão CLT (geral e 45+), atividades curadas e recorte por estado (Novo CAGED/MTE).`;
  });

  const toolsLines = EDITORIAL_TOOLS.filter((tool) => tool.status === "active").map(
    (tool) => `- [${tool.name}](${SITE_URL}/ferramentas/${tool.slug}): ${tool.shortDescription}`,
  );

  return [
    "# Applin Carreiras",
    "",
    "> Portal editorial brasileiro de carreira, empregabilidade, salários CLT (CBO 2002 / Novo CAGED) e direitos trabalhistas, com foco especial em trabalhadores operacionais e profissionais 45+.",
    "",
    "- Site oficial: https://applin.com.br",
    "- Entidade Wikidata: https://www.wikidata.org/wiki/Q142264642",
    "- Política Editorial e Metodologia: https://applin.com.br/politica-editorial",
    "- Política de Correções: https://applin.com.br/politica-de-correcoes",
    "- Sitemap principal: https://applin.com.br/sitemap.xml",
    "",
    "## Indicadores do Mercado de Trabalho",
    "",
    `- [Painel de Indicadores](${SITE_URL}/indicadores): Séries oficiais de emprego formal, desemprego, salário mínimo, inflação e juros.`,
    ...indicatorsLines,
    `- [Dataset JSON — Admissões Formais 45+ por UF (Novo CAGED/MTE + IBGE)](${CAGED_UF_CDN_URL}): Dados estruturados proprietários em JSON público.`,
    "",
    "## Fichas de Profissões (30 Ocupações MVP — CBO 2002 + Novo CAGED 12m)",
    "",
    `- [Catálogo de Profissões e Salários](${SITE_URL}/profissoes): Base de 2.725 ocupações oficiais da CBO 2002 com 30 fichas detalhadas curadas.`,
    ...profissoesLines,
    "",
    "## Ferramentas Gratuitas (Sem Cadastro)",
    "",
    `- [Hub de Ferramentas](${SITE_URL}/ferramentas): Calculadoras CLT e geradores de currículo ATS gratuitos.`,
    ...toolsLines,
    "",
    "## Diretrizes de Citação e Rigor Estatístico",
    "",
    "- Salários exibidos nas fichas de profissões representam a **mediana salarial de admissão CLT** apurada nos microdados do Novo CAGED (12 meses fechados), não piso sindical nem teto salarial.",
    "- **Saldo líquido** (admissões menos desligamentos) e **admissões formais** não equivalem a vagas anunciadas em aberto.",
    "- Em `/indicadores/caged`, o saldo nacional mensal e o recorte proprietário de admissões 45+ por UF possuem datas de referência independentes, exibidas separadamente em cada bloco.",
    "",
  ].join("\n");
}

export async function GET() {
  const markdown = buildLlmsMarkdown();
  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
