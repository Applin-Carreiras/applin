export interface WikidataEntityRef {
  readonly qid: string;
  readonly name: string;
  readonly url: string;
}

/**
 * Mapeamento canônico de tópicos e ocupações para entidades ontológicas do Wikidata.
 * Padrão Entity-First SEO e Generative Engine Optimization (GEO).
 */
export const WIKIDATA_TOPIC_TAXONOMY: Readonly<Record<string, WikidataEntityRef>> = {
  // Fundamentos de Currículo e ATS
  "curriculo": { qid: "Q186649", name: "Curriculum vitae", url: "https://www.wikidata.org/wiki/Q186649" },
  "curriculo-ats": { qid: "Q4781462", name: "Applicant Tracking System", url: "https://www.wikidata.org/wiki/Q4781462" },
  "ats": { qid: "Q4781462", name: "Applicant Tracking System", url: "https://www.wikidata.org/wiki/Q4781462" },
  "ats-fundamentos": { qid: "Q4781462", name: "Applicant Tracking System", url: "https://www.wikidata.org/wiki/Q4781462" },
  "formatacao-ats": { qid: "Q4781462", name: "Applicant Tracking System", url: "https://www.wikidata.org/wiki/Q4781462" },
  "formatacao-curriculo": { qid: "Q186649", name: "Curriculum vitae", url: "https://www.wikidata.org/wiki/Q186649" },
  "modelo-de-curriculo": { qid: "Q186649", name: "Curriculum vitae", url: "https://www.wikidata.org/wiki/Q186649" },

  // Processo Seletivo e Entrevistas
  "entrevista-de-emprego": { qid: "Q850171", name: "Entrevista de emprego", url: "https://www.wikidata.org/wiki/Q850171" },
  "entrevista": { qid: "Q850171", name: "Entrevista de emprego", url: "https://www.wikidata.org/wiki/Q850171" },
  "entrevista-50-mais": { qid: "Q850171", name: "Entrevista de emprego", url: "https://www.wikidata.org/wiki/Q850171" },
  "etarismo": { qid: "Q438946", name: "Etarismo", url: "https://www.wikidata.org/wiki/Q438946" },
  "processo-seletivo": { qid: "Q724395", name: "Recrutamento e seleção", url: "https://www.wikidata.org/wiki/Q724395" },
  "processos-seletivos": { qid: "Q724395", name: "Recrutamento e seleção", url: "https://www.wikidata.org/wiki/Q724395" },
  "metodo-star": { qid: "Q7600867", name: "Técnica STAR de entrevista", url: "https://www.wikidata.org/wiki/Q7600867" },

  // Carreira, Mercado e Empregabilidade
  "carreira": { qid: "Q28640", name: "Carreira profissional", url: "https://www.wikidata.org/wiki/Q28640" },
  "transicao-de-carreira": { qid: "Q28640", name: "Transição de carreira", url: "https://www.wikidata.org/wiki/Q28640" },
  "mercado-de-trabalho": { qid: "Q650462", name: "Mercado de trabalho e emprego", url: "https://www.wikidata.org/wiki/Q650462" },
  "emprego": { qid: "Q650462", name: "Emprego", url: "https://www.wikidata.org/wiki/Q650462" },
  "recolocacao-profissional": { qid: "Q650462", name: "Recolocação profissional", url: "https://www.wikidata.org/wiki/Q650462" },
  "trabalho-autonomo": { qid: "Q611606", name: "Trabalho autônomo", url: "https://www.wikidata.org/wiki/Q611606" },
  "prestador-de-servico": { qid: "Q611606", name: "Prestador de serviço autônomo", url: "https://www.wikidata.org/wiki/Q611606" },

  // Legislação, Normas e Órgãos Oficiais (Brasil)
  "clt": { qid: "Q4886861", name: "Consolidação das Leis do Trabalho", url: "https://www.wikidata.org/wiki/Q4886861" },
  "direitos-trabalhistas": { qid: "Q29485", name: "Direito do trabalho", url: "https://www.wikidata.org/wiki/Q29485" },
  "mte": { qid: "Q10330366", name: "Ministério do Trabalho e Emprego", url: "https://www.wikidata.org/wiki/Q10330366" },
  "cnh": { qid: "Q1108253", name: "Carteira Nacional de Habilitação", url: "https://www.wikidata.org/wiki/Q1108253" },
  "mei": { qid: "Q20059522", name: "Microempreendedor Individual", url: "https://www.wikidata.org/wiki/Q20059522" },
  "nr-10": { qid: "Q10337837", name: "Norma Regulamentadora 10", url: "https://www.wikidata.org/wiki/Q10337837" },
  "salario-minimo": { qid: "Q186228", name: "Salário mínimo", url: "https://www.wikidata.org/wiki/Q186228" },
  "inss": { qid: "Q10303067", name: "Instituto Nacional do Seguro Social", url: "https://www.wikidata.org/wiki/Q10303067" },
  "irrf": { qid: "Q179088", name: "Imposto de renda", url: "https://www.wikidata.org/wiki/Q179088" },
  "imposto-de-renda": { qid: "Q179088", name: "Imposto de renda", url: "https://www.wikidata.org/wiki/Q179088" },
  "fgts": { qid: "Q10286504", name: "Fundo de Garantia do Tempo de Serviço", url: "https://www.wikidata.org/wiki/Q10286504" },
  "seguro-desemprego": { qid: "Q1142006", name: "Seguro-desemprego", url: "https://www.wikidata.org/wiki/Q1142006" },
  "pis-pasep": { qid: "Q10343381", name: "PIS/PASEP", url: "https://www.wikidata.org/wiki/Q10343381" },
  "rescisao": { qid: "Q1334427", name: "Rescisão contratual", url: "https://www.wikidata.org/wiki/Q1334427" },
  "ibge": { qid: "Q268072", name: "Instituto Brasileiro de Geografia e Estatística", url: "https://www.wikidata.org/wiki/Q268072" },

  // Tecnologia e Plataformas
  "inteligencia-artificial": { qid: "Q11660", name: "Inteligência artificial", url: "https://www.wikidata.org/wiki/Q11660" },
  "whatsapp": { qid: "Q28913988", name: "WhatsApp", url: "https://www.wikidata.org/wiki/Q28913988" },
  "linkedin": { qid: "Q213660", name: "LinkedIn", url: "https://www.wikidata.org/wiki/Q213660" },

  // Ocupações e Ofícios Essenciais (CBO / Profissões)
  "porteiro": { qid: "Q1414436", name: "Porteiro", url: "https://www.wikidata.org/wiki/Q1414436" },
  "controlador-de-acesso": { qid: "Q1414436", name: "Controlador de acesso", url: "https://www.wikidata.org/wiki/Q1414436" },
  "motorista": { qid: "Q214151", name: "Motorista", url: "https://www.wikidata.org/wiki/Q214151" },
  "eletricista": { qid: "Q165030", name: "Eletricista", url: "https://www.wikidata.org/wiki/Q165030" },
  "recepcionista": { qid: "Q154944", name: "Recepcionista", url: "https://www.wikidata.org/wiki/Q154944" },
  "cuidador": { qid: "Q1036034", name: "Cuidador de pessoas", url: "https://www.wikidata.org/wiki/Q1036034" },
  "auxiliar-de-limpeza": { qid: "Q1325780", name: "Auxiliar de limpeza", url: "https://www.wikidata.org/wiki/Q1325780" },
  "servicos-gerais": { qid: "Q1325780", name: "Trabalhador de serviços gerais", url: "https://www.wikidata.org/wiki/Q1325780" },
  "administracao": { qid: "Q188451", name: "Administração e serviços de escritório", url: "https://www.wikidata.org/wiki/Q188451" },
  "auxiliar-administrativo": { qid: "Q188451", name: "Auxiliar administrativo", url: "https://www.wikidata.org/wiki/Q188451" },
  "operador-de-caixa": { qid: "Q15975416", name: "Operador de caixa", url: "https://www.wikidata.org/wiki/Q15975416" },
  "mecanico": { qid: "Q327047", name: "Mecânico de manutenção", url: "https://www.wikidata.org/wiki/Q327047" },
  "supermercado": { qid: "Q180406", name: "Supermercado", url: "https://www.wikidata.org/wiki/Q180406" },
};

/**
 * Normaliza qualquer string de tag para formato slug padronizado.
 */
function toSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Resolve entidade do Wikidata correspondente a uma tag ou termo livre.
 * Somente correspondências exatas são aceitas. Tags compostas ou ambiguas
 * permanecem em `keywords`, sem receber um `sameAs` inventado.
 */
export function resolveWikidataEntity(tag: string): WikidataEntityRef | undefined {
  if (!tag) return undefined;
  const slug = toSlug(tag);
  if (!slug) return undefined;

  return WIKIDATA_TOPIC_TAXONOMY[slug];
}

export interface ToolWikidataThing {
  readonly "@type": "Thing";
  readonly name: string;
  readonly sameAs: string;
}

/**
 * Mapeamento canônico de ferramentas (/ferramentas/[slug]) para entidades do Wikidata.
 */
export const TOOL_WIKIDATA_ABOUT: Readonly<Record<string, readonly ToolWikidataThing[]>> = {
  "calculadora-rescisao-clt": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Direito do trabalho", sameAs: "https://www.wikidata.org/wiki/Q29485" },
  ],
  "calculadora-salario-liquido-clt": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Direito do trabalho", sameAs: "https://www.wikidata.org/wiki/Q29485" },
  ],
  "gerador-mensagem-whatsapp": [
    { "@type": "Thing", name: "WhatsApp", sameAs: "https://www.wikidata.org/wiki/Q28913988" },
    { "@type": "Thing", name: "Emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
  "gerador-objetivo-curriculo": [
    { "@type": "Thing", name: "Curriculum vitae", sameAs: "https://www.wikidata.org/wiki/Q186649" },
    { "@type": "Thing", name: "Applicant Tracking System", sameAs: "https://www.wikidata.org/wiki/Q4781462" },
  ],
  "analisador-curriculo": [
    { "@type": "Thing", name: "Curriculum vitae", sameAs: "https://www.wikidata.org/wiki/Q186649" },
    { "@type": "Thing", name: "Applicant Tracking System", sameAs: "https://www.wikidata.org/wiki/Q4781462" },
  ],
  "gerador-curriculo-ats": [
    { "@type": "Thing", name: "Curriculum vitae", sameAs: "https://www.wikidata.org/wiki/Q186649" },
    { "@type": "Thing", name: "Applicant Tracking System", sameAs: "https://www.wikidata.org/wiki/Q4781462" },
  ],
  "calculadora-seguro-desemprego": [
    { "@type": "Thing", name: "Seguro-desemprego", sameAs: "https://www.wikidata.org/wiki/Q190024" },
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
  ],
  "consulta-cbo": [
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
    { "@type": "Thing", name: "Carreira profissional", sameAs: "https://www.wikidata.org/wiki/Q28640" },
    { "@type": "Thing", name: "Mercado de trabalho e emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
  "comparador-profissoes": [
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
    { "@type": "Thing", name: "Carreira profissional", sameAs: "https://www.wikidata.org/wiki/Q28640" },
    { "@type": "Thing", name: "Mercado de trabalho e emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
  "calculadora-pis-pasep": [
    { "@type": "Thing", name: "PIS/PASEP", sameAs: "https://www.wikidata.org/wiki/Q10343381" },
    { "@type": "Thing", name: "Salário mínimo", sameAs: "https://www.wikidata.org/wiki/Q186228" },
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
  ],
  "simulador-clt-x-mei": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Microempreendedor Individual", sameAs: "https://www.wikidata.org/wiki/Q20059522" },
    { "@type": "Thing", name: "Trabalho autônomo", sameAs: "https://www.wikidata.org/wiki/Q611606" },
  ],
  "simulador-escala-6x1": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Direito do trabalho", sameAs: "https://www.wikidata.org/wiki/Q29485" },
    { "@type": "Thing", name: "Salário mínimo", sameAs: "https://www.wikidata.org/wiki/Q186228" },
  ],
};
