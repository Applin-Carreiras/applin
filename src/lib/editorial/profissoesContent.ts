import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  normalizeCboSearchText,
  type ProfissaoDetalhe,
} from "./profissoes";
import { getProfissaoCuradoria, resolveAtividadesProfissao } from "./profissoesCuradoria";
import type { BlogPost } from "@/lib/seo/blog";
import { WIKIDATA_TOPIC_TAXONOMY, type WikidataEntityRef } from "@/lib/seo/wikidataTaxonomy";

export { formatPortugueseJobTitle };

const LOWERCASE_CONNECTORS = new Set([
  "a",
  "ao",
  "aos",
  "as",
  "com",
  "da",
  "das",
  "de",
  "do",
  "dos",
  "e",
  "em",
  "na",
  "nas",
  "no",
  "nos",
  "o",
  "os",
  "ou",
  "para",
  "por",
  "sem",
]);

export interface ProfissaoEditorialSection {
  readonly id: string;
  readonly heading: string;
  readonly paragraphs: readonly string[];
}

export interface ProfissaoEditorialOverride {
  readonly introExtra?: string;
  readonly resumeTipExtra?: string;
}

/**
 * Ponto de extensão para curadoria manual futura (sem alterar o template SSR).
 */
export const PROFISSAO_EDITORIAL_OVERRIDES: Readonly<Record<string, ProfissaoEditorialOverride>> = {};

const GRANDE_GRUPO_CONTEXT: Readonly<Record<string, string>> = {
  "1": "gestão, liderança de equipes e tomada de decisão organizacional",
  "2": "formação superior, análise técnica especializada e responsabilidade regulatória",
  "3": "atuação técnica de nível médio, suporte especializado e controle de processos",
  "4": "rotinas administrativas, atendimento ao público, registros e organização documental",
  "5": "serviços essenciais, atendimento direto, comércio varejista e manutenção cotidiana",
  "6": "produção agropecuária, manejo rural e atividades ligadas ao campo",
  "7": "produção industrial, logística, transporte, obras civis e manutenção operacional",
  "8": "operação de máquinas, linhas industriais contínuas e controle de qualidade",
  "9": "manutenção mecânica, elétrica e reparação de equipamentos e sistemas",
};

/**
 * Gera 4 seções editoriais ricas (~600-850 palavras), 100% factuais a partir de CBO + CAGED 12m,
 * otimizadas para indexação orgânica (SEO) e citações em buscadores generativos (GEO).
 */
export function buildProfissaoEditorialSections(
  detalhe: ProfissaoDetalhe,
): ProfissaoEditorialSection[] {
  const titulo = formatPortugueseJobTitle(detalhe.titulo);
  const { cbo_formatado, hierarquia, sinonimos, mercado_caged_12m: caged } = detalhe;
  const override = PROFISSAO_EDITORIAL_OVERRIDES[detalhe.cbo];
  const curadoria = getProfissaoCuradoria(detalhe.cbo);
  const atividadesCuradas = resolveAtividadesProfissao(detalhe);
  const grupoContexto =
    GRANDE_GRUPO_CONTEXT[hierarquia.grande_grupo.codigo] ||
    "atividades profissionais formalizadas no mercado brasileiro";

  const sinonimosTexto =
    sinonimos.length > 0
      ? `No dia a dia das empresas e em anúncios de emprego, a função também costuma aparecer com nomes equivalentes como ${sinonimos
          .slice(0, 5)
          .map((s) => `"${formatPortugueseJobTitle(s)}"`)
          .join(", ")}.`
      : "Na Carteira de Trabalho Digital e no eSocial, o cargo é registrado diretamente sob esta denominação oficial do Ministério do Trabalho e Emprego.";

  const atividadesResumo =
    atividadesCuradas.length > 0
      ? `Entre as atribuições práticas da rotina de ${titulo}, destacam-se: ${atividadesCuradas
          .slice(0, 4)
          .map((a) => a.toLowerCase())
          .join("; ")}.`
      : `A ocupação integra o grande grupo de ${hierarquia.grande_grupo.titulo.toLowerCase()}, com foco em ${grupoContexto}.`;

  const sec1Paragraphs: string[] = [
    `${titulo} é uma ocupação oficialmente catalogada sob o código CBO ${cbo_formatado} na Classificação Brasileira de Ocupações (CBO 2002), mantida pelo Ministério do Trabalho e Emprego (MTE). Dentro da estrutura oficial, ela pertence à família ${hierarquia.familia.codigo} (${formatPortugueseJobTitle(hierarquia.familia.titulo)}), área voltada para ${grupoContexto}.`,
    `${sinonimosTexto} ${atividadesResumo}`,
  ];
  if (override?.introExtra) sec1Paragraphs.push(override.introExtra);

  const sections: ProfissaoEditorialSection[] = [
    {
      id: "o-que-faz",
      heading: `O que faz um(a) ${titulo} (CBO ${cbo_formatado}) na prática`,
      paragraphs: sec1Paragraphs,
    },
  ];

  // Seção 2 — Quanto ganha (CLT / Novo CAGED 12m)
  if (caged.disponivel && caged.geral) {
    const g = caged.geral;
    const mediano = formatCurrencyBrl(g.salario_admissao_mediano ?? g.salario_admissao_medio);
    const medio = formatCurrencyBrl(g.salario_admissao_medio);
    const faixaTexto =
      g.salario_admissao_p25 !== null && g.salario_admissao_p75 !== null
        ? `A faixa P25–P75 — que representa aproximadamente os 50% centrais dos salários de admissão válidos (sem equivaler a piso ou teto salarial) — vai de ${formatCurrencyBrl(g.salario_admissao_p25)} a ${formatCurrencyBrl(g.salario_admissao_p75)} por mês.`
        : "Os valores variam conforme o porte da empresa, o piso salarial do sindicato local e a experiência comprovada.";

    sections.push({
      id: "quanto-ganha",
      heading: `Quanto ganha ${titulo} com carteira assinada (CLT)`,
      paragraphs: [
        `De acordo com os microdados oficiais do Novo CAGED acumulados em ${caged.meses_cobertos} meses (${caged.janela_inicio} a ${caged.janela_fim}), o salário mediano de admissão para ${titulo} no Brasil é de ${mediano}, enquanto a média salarial inicial fica em ${medio} (base de ${formatIntegerPtBr(g.amostra_salarial)} contratações válidas).`,
        `${faixaTexto} Vale lembrar que o Novo CAGED mede exclusivamente o salário contratual de entrada (admissão CLT), sem somar eventuais horas extras, adicional noturno, insalubridade, periculosidade ou benefícios como vale-alimentação.`,
      ],
    });
  }

  // Seção 3 — Mercado 45+ e melhores estados
  if (caged.disponivel && caged.geral) {
    const g = caged.geral;
    const r45 = caged.recorte_45_mais;
    const saldoStr = g.saldo >= 0 ? `positivo de +${formatIntegerPtBr(g.saldo)} postos` : `de ${formatIntegerPtBr(g.saldo)} postos`;
    const topEstados =
      caged.por_uf.length > 0
        ? caged.por_uf
            .slice(0, 3)
            .map(
              (u) =>
                `${u.nome_uf} (${formatIntegerPtBr(u.admissoes)} admissões e mediana de ${formatCurrencyBrl(u.salario_admissao_mediano ?? u.salario_admissao_medio)})`,
            )
            .join(", ")
        : null;

    const p1 = r45
      ? `Nos últimos ${caged.meses_cobertos} meses, a ocupação ${titulo} somou ${formatIntegerPtBr(g.admissoes)} admissões formais no país, com saldo líquido ${saldoStr}. Desse total, ${formatIntegerPtBr(r45.admissoes)} admissões (${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}%) foram de trabalhadores com 45 anos ou mais, com salário mediano de admissão 45+ de ${formatCurrencyBrl(r45.salario_admissao_mediano ?? r45.salario_admissao_medio)} — frente à mediana geral de ${formatCurrencyBrl(g.salario_admissao_mediano ?? g.salario_admissao_medio)}.`
      : `Nos últimos ${caged.meses_cobertos} meses, a ocupação ${titulo} somou ${formatIntegerPtBr(g.admissoes)} admissões formais no Brasil, com saldo líquido ${saldoStr}.`;

    const p2 = topEstados
      ? `Geograficamente, os estados que mais contrataram ${titulo} no período foram ${topEstados}. Comparar o salário regional na tabela abaixo ajuda a calibrar sua pretensão salarial antes da entrevista.`
      : "As oportunidades se distribuem por diferentes regiões do Brasil, acompanhando o ritmo do comércio, da indústria e dos serviços locais.";

    sections.push({
      id: "mercado-45-mais",
      heading: `Mercado de trabalho 45+ e melhores estados para ${titulo}`,
      paragraphs: [p1, p2],
    });
  }

  // Seção 4 — Como destacar no currículo ATS
  const tituloNorm = titulo.toLowerCase();
  const sinonimosDistintos = sinonimos
    .map((s) => formatPortugueseJobTitle(s))
    .filter((s) => s.toLowerCase() !== tituloNorm)
    .slice(0, 2);

  const trechoSinonimos =
    sinonimosDistintos.length > 0
      ? ` (ou o sinônimo usado no anúncio da vaga, como ${sinonimosDistintos.join(" ou ")})`
      : "";

  const sec4Paragraphs: string[] = [
    `Para aumentar suas chances de passar na triagem automática de portais como Gupy, Kenoby e Sólides, coloque o título oficial "${titulo}"${trechoSinonimos} logo no objetivo profissional e no cabeçalho das experiências anteriores.`,
    curadoria?.focoCurriculo
      ? `${curadoria.focoCurriculo} Prefira um currículo limpo de 1 coluna em PDF ou Word, sem gráficos ou caixas de texto complexas.`
      : `Prefira um currículo limpo de 1 coluna em PDF ou Word, sem gráficos ou caixas de texto complexas, listando resultados práticos ligados às atividades oficiais da CBO ${cbo_formatado} — como pontualidade, cumprimento de normas de segurança, organização de rotinas e domínio de ferramentas da função.`,
  ];
  if (override?.resumeTipExtra) sec4Paragraphs.push(override.resumeTipExtra);

  sections.push({
    id: "curriculo-ats",
    heading: `Como destacar a experiência de ${titulo} no currículo (Gupy e ATS)`,
    paragraphs: sec4Paragraphs,
  });

  return sections;
}

const CURATED_PROFISSAO_SEO_TITLES: Record<string, string> = {
  "trabalhador-de-servicos-de-limpeza-e-conservacao-de-areas-publicas":
    "CBO 5142-25: Limpeza e Conservação de Áreas Públicas",
  "motorista-de-furgao-ou-veiculo-similar":
    "CBO 7823-10: Motorista de Furgão, Salário e Funções",
  "vendedor-de-comercio-varejista":
    "CBO 5211-10: Vendedor de Comércio Varejista e Salário",
};

/**
 * Gera um `<title>` estratégico de alto CTR (≤ 60 caracteres) com palavra-chave
 * e código CBO preservados à esquerda, evitando truncamento na SERP do Google.
 */
export function buildProfissaoSeoTitle(
  tituloNatural: string,
  cboFormatado: string,
  maxLength = 60,
  slug?: string,
): string {
  if (slug && CURATED_PROFISSAO_SEO_TITLES[slug]) {
    return CURATED_PROFISSAO_SEO_TITLES[slug];
  }

  const cleanTitle = tituloNatural.replace(/\s+/g, " ").trim();
  const baseTitle = cleanTitle.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim() || cleanTitle;

  const candidates = [
    `${cleanTitle}: salário CLT e CBO ${cboFormatado} | Applin`,
    `${cleanTitle} (CBO ${cboFormatado}): salário CLT | Applin`,
    `${baseTitle}: salário CLT e CBO ${cboFormatado} | Applin`,
    `${baseTitle} (CBO ${cboFormatado}): salário CLT | Applin`,
    `${baseTitle} (CBO ${cboFormatado}): salário CLT`,
    `${baseTitle} — CBO ${cboFormatado} | Applin`,
  ];

  for (const candidate of candidates) {
    if (candidate.length <= maxLength) return candidate;
  }

  // Fallback limpo em limite de palavra mantendo CBO e sufixo "salário CLT"
  const suffix = ` (CBO ${cboFormatado}): salário`;
  const budget = Math.max(12, maxLength - suffix.length);
  const words = baseTitle.split(" ");
  let shortened = "";
  for (const word of words) {
    const next = shortened ? `${shortened} ${word}` : word;
    if (next.length > budget) break;
    shortened = next;
  }
  const finalBase = (shortened || baseTitle.slice(0, budget))
    .replace(/[\s,;-]+$/, "")
    .replace(/\s+(?:de|da|do|das|dos|e|em|para|ou)$/i, "");
  return `${finalBase}${suffix}`.slice(0, maxLength).trim();
}

/**
 * Gera meta description concisa (≤ 152 caracteres) com salário mediano de admissão,
 * recorte temporal do Novo CAGED e recorte 45+ quando couber.
 */
export function buildProfissaoMetaDescription(
  tituloNatural: string,
  cboFormatado: string,
  salarioMediano: string,
  mesesCobertos = 12,
  maxLength = 152,
): string {
  const janela = `${mesesCobertos}m`;
  const candidates = [
    `${tituloNatural} (CBO ${cboFormatado}): salário mediano de ${salarioMediano} na CLT, admissões 45+ (${janela}) no Novo CAGED e como destacar no currículo.`,
    `CBO ${cboFormatado} (${tituloNatural}): salário mediano de ${salarioMediano} na CLT, vagas 45+ (${janela}) no Novo CAGED e dicas de currículo.`,
    `CBO ${cboFormatado}: salário mediano de ${salarioMediano} na CLT, admissões 45+ (${janela}) no Novo CAGED e atividades oficiais para o currículo.`,
  ];

  for (const candidate of candidates) {
    if (candidate.length <= maxLength) return candidate;
  }
  return candidates[candidates.length - 1].slice(0, maxLength).trim();
}

/**
 * Gera bloco declarativo autossuficiente para citação direta (GEO) combinando
 * número + recorte etário 45+ + estado líder (UF) + período + fonte oficial + tabulação Applin.
 */
export function buildProfissaoGeoCitationBlock(detalhe: ProfissaoDetalhe): string | null {
  const caged = detalhe.mercado_caged_12m;
  if (!caged.disponivel || !caged.por_uf.length) return null;

  const titulo = formatPortugueseJobTitle(detalhe.titulo).toLowerCase();
  const periodo =
    caged.janela_inicio && caged.janela_fim
      ? `entre ${caged.janela_inicio} e ${caged.janela_fim}`
      : `nos últimos ${caged.meses_cobertos} meses fechados`;

  const ufCom45 = caged.por_uf
    .filter((u) => typeof u.admissoes_45_mais === "number" && u.admissoes_45_mais > 0)
    .sort((a, b) => (b.admissoes_45_mais ?? 0) - (a.admissoes_45_mais ?? 0))[0];

  if (ufCom45 && ufCom45.admissoes_45_mais !== null) {
    return `Em ${ufCom45.nome_uf} (${ufCom45.uf}), foram registradas ${formatIntegerPtBr(ufCom45.admissoes_45_mais)} admissões formais de ${titulo} com 45 anos ou mais ${periodo} (mediana salarial CLT estadual de ${formatCurrencyBrl(ufCom45.salario_admissao_mediano ?? ufCom45.salario_admissao_medio)}), segundo o Novo CAGED/MTE, em tabulação do Applin.`;
  }

  const topUf = caged.por_uf[0];
  return `Em ${topUf.nome_uf} (${topUf.uf}), foram registradas ${formatIntegerPtBr(topUf.admissoes)} admissões formais de ${titulo} ${periodo} (mediana salarial CLT estadual de ${formatCurrencyBrl(topUf.salario_admissao_mediano ?? topUf.salario_admissao_medio)}), segundo o Novo CAGED/MTE, em tabulação do Applin.`;
}

const FALLBACK_GUIDE_SLUGS = [
  "curriculo-para-servicos-gerais",
  "estados-que-mais-contratam-45-mais",
  "como-enviar-curriculo-pelo-whatsapp",
] as const;

/**
 * Mapeamento explícito (Matriz de Linkagem Bidirecional) de `/profissoes/[slug]`
 * para o guia principal correspondente em `/blog/[slug]`.
 */
export const PROFISSAO_PRIMARY_GUIDE_SLUGS: Readonly<Record<string, readonly string[]>> = {
  frentista: ["curriculo-para-frentista"],
  "assistente-administrativo": ["curriculo-auxiliar-administrativo"],
  "auxiliar-de-escritorio": ["curriculo-auxiliar-administrativo"],
  "auxiliar-de-logistica": ["curriculo-auxiliar-logistica-estoque"],
  "repositor-de-mercadorias": ["curriculo-para-repositor-de-mercadorias"],
  "auxiliar-nos-servicos-de-alimentacao": ["curriculo-para-auxiliar-de-cozinha"],
  "cozinheiro-geral": ["curriculo-para-cozinheira", "curriculo-para-auxiliar-de-cozinha"],
  "atendente-de-lojas-e-mercados": ["curriculo-para-balconista", "curriculo-para-vendedor"],
  pedreiro: ["curriculo-para-pedreiro", "curriculo-para-auxiliar-de-manutencao-predial"],
  "servente-de-obras": ["curriculo-para-servente-de-obras"],
  "trabalhador-da-manutencao-de-edificacoes-514325": ["curriculo-para-auxiliar-de-manutencao-predial"],
  "alimentador-de-linha-de-producao": ["curriculo-para-auxiliar-de-producao"],
  "faxineiro-514320": ["curriculo-para-diarista-e-faxineira", "curriculo-para-auxiliar-de-limpeza"],
  "motorista-de-caminhao-rotas-regionais-e-internacionais": ["curriculo-para-motorista"],
  "motorista-de-onibus-urbano": ["curriculo-para-motorista"],
  "vendedor-de-comercio-varejista": ["curriculo-para-vendedor"],
  "porteiro-de-edificios": ["curriculo-para-porteiro"],
  "operador-de-caixa": ["curriculo-operador-de-caixa"],
  "vigilante-patrimonial": ["curriculo-para-vigilante"],
  vigia: ["curriculo-para-vigilante"],
  "zelador-de-edificio": ["curriculo-para-zelador"],
  "recepcionista-em-geral": ["curriculo-para-recepcionista"],
  "tecnico-de-enfermagem": ["curriculo-tecnico-de-enfermagem"],
};

/**
 * Resolve até 3 guias publicados do acervo `/blog` mais aderentes à ocupação CBO.
 */
export function resolveRelatedGuidesForProfissao(
  detalhe: ProfissaoDetalhe,
  publishedPosts: readonly BlogPost[],
  limit = 3,
): BlogPost[] {
  const selected: BlogPost[] = [];
  const seen = new Set<string>();

  const primarySlugs = PROFISSAO_PRIMARY_GUIDE_SLUGS[detalhe.slug] || [];
  for (const slug of primarySlugs) {
    if (selected.length >= limit) break;
    const found = publishedPosts.find((p) => p.slug === slug && p.status === "published" && p.type !== "news");
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      selected.push(found);
    }
  }

  const tokens = normalizeCboSearchText(
    [detalhe.titulo, ...detalhe.sinonimos.slice(0, 5), detalhe.hierarquia.familia.titulo].join(" "),
  )
    .split(" ")
    .filter((t) => t.length >= 4 && !LOWERCASE_CONNECTORS.has(t));

  const uniqueTokens = Array.from(new Set(tokens));

  const scored = publishedPosts
    .filter((p) => p.status === "published" && p.type !== "news")
    .map((post) => {
      const hay = normalizeCboSearchText(
        [post.slug.replace(/-/g, " "), post.title, post.cluster ?? "", ...(post.tags ?? [])].join(" "),
      );
      let score = 0;
      for (const tok of uniqueTokens) {
        if (hay.includes(tok)) score += 3;
      }
      if (hay.includes("curriculo")) score += 1;
      return { post, score };
    })
    .filter((item) => item.score >= 3)
    .sort((a, b) => b.score - a.score);

  for (const { post } of scored) {
    if (selected.length >= limit) break;
    if (!seen.has(post.slug)) {
      seen.add(post.slug);
      selected.push(post);
    }
  }

  // Completa com guias pilares caso o cargo específico ainda não tenha 3 guias dedicados
  if (selected.length < limit) {
    for (const slug of FALLBACK_GUIDE_SLUGS) {
      if (selected.length >= limit) break;
      const found = publishedPosts.find((p) => p.slug === slug && p.status === "published");
      if (found && !seen.has(found.slug)) {
        seen.add(found.slug);
        selected.push(found);
      }
    }
  }

  return selected;
}

/**
 * Resolve entidades ontológicas verificadas do Wikidata para a ocupação (GEO / Entity-First SEO).
 */
export function resolveWikidataEntitiesForProfissao(
  detalhe: ProfissaoDetalhe,
): WikidataEntityRef[] {
  const hay = normalizeCboSearchText(
    [detalhe.slug.replace(/-/g, " "), detalhe.titulo, ...detalhe.sinonimos].join(" "),
  );

  const matched: WikidataEntityRef[] = [];
  const seenQids = new Set<string>();

  for (const [key, ref] of Object.entries(WIKIDATA_TOPIC_TAXONOMY)) {
    const keyPhrase = key.replace(/-/g, " ");
    if (keyPhrase.length >= 4 && hay.includes(keyPhrase) && !seenQids.has(ref.qid)) {
      seenQids.add(ref.qid);
      matched.push(ref);
    }
  }

  // Sempre inclui MTE e Mercado de Trabalho como contexto ontológico base
  for (const baseKey of ["mte", "mercado-de-trabalho"]) {
    const ref = WIKIDATA_TOPIC_TAXONOMY[baseKey];
    if (ref && !seenQids.has(ref.qid)) {
      seenQids.add(ref.qid);
      matched.push(ref);
    }
  }

  return matched.slice(0, 5);
}

export interface AtividadeSeoDetail {
  readonly resumoPratico: string;
  readonly exemploCurriculo: string;
}

/**
 * Gera texto explicativo prático e exemplo de frase para currículo ATS
 * para cada atividade/competência oficial da CBO (usado em <details> expansíveis para SEO e GEO).
 */
export function buildAtividadeSeoDetail(
  atividade: string,
  detalhe: ProfissaoDetalhe,
): AtividadeSeoDetail {
  const titulo = formatPortugueseJobTitle(detalhe.titulo);
  const familia = formatPortugueseJobTitle(detalhe.hierarquia.familia.titulo);
  const ativLimpa = String(atividade || "").trim().replace(/\.+$/, "");
  const ativLower = ativLimpa ? `${ativLimpa.charAt(0).toLowerCase()}${ativLimpa.slice(1)}` : "";

  return {
    resumoPratico: `Na rotina de ${titulo} (CBO ${detalhe.cbo_formatado}), ${ativLower} faz parte das responsabilidades oficiais descritas pelo Ministério do Trabalho e Emprego para o grupo de ${familia.toLowerCase()}. Recrutadores costumam avaliar essa competência tanto na triagem de currículos quanto na entrevista prática.`,
    exemploCurriculo: `Atuação como ${titulo} com experiência prática em ${ativLower}, mantendo organização, cumprimento de prazos e qualidade na rotina da equipe.`,
  };
}
