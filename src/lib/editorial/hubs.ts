import type { BlogCluster } from "./config";

export interface BlogHubCluster {
  id: BlogCluster;
  title: string;
  description: string;
  questions: readonly { question: string; answer: string }[];
}

export type BlogHubId = "curriculo" | "carreira" | "emprego" | "profissoes" | "mercado-de-trabalho";

export interface BlogHub {
  id: BlogHubId;
  path: string;
  label: string;
  title: string;
  description: string;
  intro: string;
  shortcutArticleIds: readonly string[];
  clusters: readonly BlogHubCluster[];
}

export const BLOG_HUBS: readonly BlogHub[] = [
  {
    id: "curriculo",
    path: "/?categoria=curriculo",
    label: "Currículo & WhatsApp",
    title: "Currículo e WhatsApp: modelos práticos para conquistar sua vaga",
    description: "Guias práticos do Applin para montar currículo simples, evitar reprovações em robôs ATS e enviar mensagens profissionais diretas pelo WhatsApp.",
    intro: "Aprenda a estruturar seu currículo, destacar sua experiência real e abordar recrutadores com segurança.",
    shortcutArticleIds: [
      "como-fazer-curriculo-em-pdf-pelo-celular",
      "como-estruturar-a-secao-de-habilidades-no-curriculo-para-passar-no-ats",
      "ai-resume-writing",
    ],
    clusters: [
      { id: "ats-fundamentos", title: "Currículo ATS", description: "Entenda como preparar um currículo claro para sistemas de recrutamento.", questions: [{ question: "O que é um currículo ATS?", answer: "É um currículo organizado com texto legível e informações relevantes para facilitar a leitura por sistemas de triagem e recrutadores." }] },
      { id: "formatacao-legibilidade", title: "Formatação e legibilidade", description: "Escolha formatos, estruturas e elementos que tornam seu currículo mais fácil de ler.", questions: [{ question: "Qual formato de currículo é mais indicado?", answer: "O formato ideal depende da vaga, mas deve priorizar leitura simples, seções claras e compatibilidade com o canal de candidatura." }] },
      { id: "palavras-chave", title: "Palavras-chave", description: "Aprenda a destacar competências e termos importantes para cada oportunidade.", questions: [{ question: "Como escolher palavras-chave para o currículo?", answer: "Use os termos que descrevem requisitos, ferramentas e competências presentes na vaga, sempre mantendo fidelidade à sua experiência." }] },
      {
        id: "profissoes-oficios",
        title: "Profissões e ofícios gerais",
        description: "Encontre orientações para apresentar experiências práticas em diferentes áreas do mercado de trabalho.",
        questions: [
          { question: "Como adaptar o currículo para uma profissão específica?", answer: "Destaque atividades realizadas, ferramentas dominadas e resultados que tenham relação direta com a profissão e a vaga desejada." },
        ],
      },
      {
        id: "servicos-atendimento",
        title: "Serviços, comércio e atendimento",
        description: "Guias práticos para caixas, recepcionistas, balconistas, vendedores e funções de atendimento ao cliente.",
        questions: [
          { question: "Como destacar experiência em atendimento ao cliente e vendas?", answer: "Mencione a rotina de atendimento, relacionamento com clientes, controle de caixa e cumprimento de metas comerciais com precisão." },
        ],
      },
      {
        id: "operacional-tecnico",
        title: "Funções técnicas e operacionais",
        description: "Orientações completas para motoristas, porteiros, eletricistas, mecânicos e equipes de manutenção.",
        questions: [
          { question: "O que destacar em currículos para cargos técnicos ou operacionais?", answer: "Destaque licenças obrigatórias (como CNH profissional ou certificações NR), equipamentos manuseados e rotinas de segurança cumpridas." },
        ],
      },
    ],
  },
  {
    id: "carreira",
    path: "/?categoria=carreira",
    label: "Carreira",
    title: "Carreira: decisões seguras, estabilidade e próximos passos",
    description: "Orientações práticas de carreira para profissionais experientes, transição segura de área, primeiro emprego e valorização da trajetória real.",
    intro: "Encontre caminhos sólidos para proteger sua trajetória, planejar mudanças e crescer com pé no chão.",
    shortcutArticleIds: [
      "curriculo-para-transicao-de-carreira",
      "transicao-de-carreira-aos-40-anos-passo-a-passo",
      "como-encontrar-emprego-rapido-5-estrategias-para-acelerar-sua-busca",
    ],
    clusters: [
      {
        id: "carreira",
        title: "Planejamento e evolução de carreira",
        description: "Reflita sobre objetivos, desenvolvimento de competências e decisões estratégicas para sua trajetória profissional.",
        questions: [
          { question: "Como começar a planejar minha carreira?", answer: "Comece identificando seus objetivos, habilidades atuais e o próximo passo mais viável para se aproximar da carreira desejada." },
          { question: "Como usar ferramentas de inteligência artificial no planejamento profissional?", answer: "Utilize IA para simular entrevistas, identificar competências em alta no mercado e estruturar planos práticos de estudo e evolução." },
        ],
      },
      {
        id: "primeiro-emprego-estagio",
        title: "Primeiro emprego e estágio",
        description: "Orientações práticas para estudantes, estagiários e jovens em busca da primeira oportunidade profissional.",
        questions: [
          { question: "Como fazer um currículo para primeiro emprego ou estágio sem ter experiência?", answer: "Destaque projetos acadêmicos, trabalhos voluntários, cursos complementares, habilidades práticas e o objetivo profissional alinhado à vaga." },
          { question: "O que recrutadores mais valorizam em candidatos iniciantes?", answer: "Recrutadores buscam interesse genuíno pela área, capacidade de aprendizado contínuo, comunicação clara e postura colaborativa." },
        ],
      },
      {
        id: "transicao-de-carreira",
        title: "Transição e recolocação de carreira",
        description: "Estratégias para pivotar de área, transferir competências e mudar de rumo profissional com consistência.",
        questions: [
          { question: "É possível mudar de área profissional sem precisar começar do zero?", answer: "Sim. Competências como gestão, comunicação e resolução de problemas são transferíveis. Apresente essas conexões de forma evidente no currículo." },
          { question: "Qual o melhor momento para iniciar uma transição de carreira?", answer: "O momento ideal é quando você já mapeou o mercado-alvo, adquiriu competências essenciais para a nova área e construiu uma reserva financeira de apoio." },
        ],
      },
      {
        id: "plataformas-recrutamento",
        title: "Plataformas de recrutamento e ATS",
        description: "Melhore sua candidatura em sites, sistemas de triagem e plataformas digitais de contratação.",
        questions: [
          { question: "Como aumentar as chances de o currículo ser encontrado?", answer: "Mantenha o currículo atualizado, use termos relacionados à vaga e preencha as informações solicitadas pela plataforma com consistência." },
        ],
      },
      {
        id: "processos-seletivos",
        title: "Processos seletivos e entrevistas",
        description: "Estratégias para se destacar em etapas seletivas, dinâmicas de grupo e entrevistas com recrutadores.",
        questions: [
          { question: "Como se preparar para entrevistas de emprego e dinâmicas online?", answer: "Estude o modelo de negócio da empresa, elabore exemplos reais e prepare perguntas pertinentes para o entrevistador." },
        ],
      },
      {
        id: "retorno-mercado",
        title: "Retorno ao mercado",
        description: "Organize sua trajetória para voltar a buscar oportunidades com mais confiança.",
        questions: [
          { question: "Como explicar um período fora do mercado?", answer: "Apresente o período com transparência e destaque cursos, projetos, cuidados pessoais ou outras atividades relevantes realizadas nesse intervalo." },
        ],
      },
    ],
  },
  {
    id: "emprego",
    path: "/?categoria=emprego",
    label: "Direitos & Dinheiro",
    title: "Direitos, CLT e Dinheiro: segurança no trabalho e na renda",
    description: "Guias claros sobre direitos na CLT, rescisão, FGTS, INSS, PIS/PASEP, seguro-desemprego e proteção financeira para quem trabalha e sustenta a família.",
    intro: "Entenda seus direitos trabalhistas, faça contas com clareza e evite armadilhas na contratação e na renda.",
    shortcutArticleIds: ["guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt"],
    clusters: [
      {
        id: "direitos-clt-rescisao",
        title: "Rescisão, Aviso Prévio e Jornada CLT",
        description: "Regras práticas sobre demissão, aviso prévio, seguro-desemprego, férias e escala de trabalho.",
        questions: [
          { question: "Qual o prazo para a empresa pagar a rescisão trabalhista?", answer: "Pela CLT, a empresa tem até 10 dias corridos após o término do contrato para quitar as verbas rescisórias." },
        ],
      },
      {
        id: "salario-beneficios-tabelas",
        title: "Salário, Tabelas e Benefícios",
        description: "Tabelas atualizadas de INSS, IRRF, Salário Mínimo, 13º salário e calendário do PIS/PASEP.",
        questions: [
          { question: "Como conferir os descontos do INSS e IRRF no holerite?", answer: "O cálculo é progressivo por faixa salarial; você pode simular os valores exatos na calculadora gratuita de salário líquido do Applin." },
        ],
      },
      {
        id: "fgts-credito-trabalhador",
        title: "FGTS, Saque-Aniversário e Crédito CLT",
        description: "Regras de saque do FGTS, multa de 40% e cuidados com empréstimo consignado CLT.",
        questions: [
          { question: "Quem opta pelo saque-aniversário perde a multa de 40% na demissão?", answer: "Não. A multa rescisória de 40% continua garantida na demissão sem justa causa, mas o saldo principal fica retido." },
        ],
      },
    ],
  },
  {
    id: "profissoes",
    path: "/?categoria=profissoes",
    label: "Negócios & MEI",
    title: "Negócios, MEI e Renda Própria: formalização e finanças",
    description: "Conteúdos práticos para autônomos e microempreendedores individuais (MEI): DAS, teto de faturamento, abertura gratuita no Gov.br e finanças do negócio.",
    intro: "Orientações pé no chão para organizar serviços próprios, formalizar o MEI e proteger sua renda.",
    shortcutArticleIds: ["self-employed-resume"],
    clusters: [
      {
        id: "mei-regras-obrigacoes",
        title: "Abertura, DAS e Regras do MEI",
        description: "Passo a passo gratuito no Gov.br, tabela do DAS-MEI, limite de faturamento e nota fiscal.",
        questions: [
          { question: "Quanto custa abrir um MEI no Gov.br?", answer: "A abertura do MEI pelo Portal do Empreendedor (Gov.br) é 100% gratuita; você paga apenas o boleto mensal do DAS após formalizado." },
        ],
      },
      {
        id: "financas-autonomos",
        title: "Finanças e Comparativo CLT vs. MEI",
        description: "Contas PJ gratuitas, maquininhas, aposentadoria do autônomo e comparativo financeiro entre CLT e MEI.",
        questions: [
          { question: "Vale a pena sair da CLT para ser MEI?", answer: "Depende do valor ofertado: é preciso incluir no cálculo férias + 1/3, 13º salário, FGTS e contribuição previdenciária." },
        ],
      },
      {
        id: "experiencia-informal-autonomo",
        title: "Trabalho autônomo e renda própria",
        description: "Organize serviços autônomos e transforme trabalho independente em renda previsível.",
        questions: [
          { question: "Autônomo pode contribuir para o INSS sem ter empresa?", answer: "Sim, como contribuinte individual ou formalizando-se como MEI quando a atividade for permitida." },
        ],
      },
    ],
  },
  {
    id: "mercado-de-trabalho",
    path: "/?categoria=mercado-de-trabalho",
    label: "Mercado & Dados",
    title: "Mercado e Dados do Brasil: emprego, salários e longevidade",
    description: "Análises com dados reais do IBGE, Novo Caged e CBO sobre setores que mais contratam, evolução salarial e recolocação profissional após os 45 e 50 anos.",
    intro: "Acompanhe os números reais do emprego no Brasil e entenda onde estão as oportunidades mais seguras.",
    shortcutArticleIds: ["older-worker-resume"],
    clusters: [
      {
        id: "mercado-dados-indicadores",
        title: "Novo CAGED, IBGE e Indicadores",
        description: "Balanços oficiais do emprego formal, PNAD Contínua e tendências salariais no Brasil.",
        questions: [
          { question: "Quais setores mais contratam com carteira assinada?", answer: "Serviços, comércio e indústria lideram o saldo de admissões no Novo CAGED." },
        ],
      },
      { id: "profissionais-50-plus", title: "Profissionais 50+", description: "Valorize experiência e atualize sua apresentação profissional.", questions: [{ question: "Como destacar experiência sem deixar o currículo muito longo?", answer: "Priorize experiências recentes e relevantes, resumindo atividades antigas que ainda contribuam para a vaga pretendida." }] },
    ],
  },
] as const;

export function getBlogHub(hubId: BlogHubId): BlogHub {
  const hub = BLOG_HUBS.find((h) => h.id === hubId);
  if (!hub) {
    throw new Error(`Hub editorial não encontrado: ${hubId}`);
  }
  return hub;
}

export const CLUSTER_TO_HUB: Record<BlogCluster, BlogHubId> = {
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  "profissoes-oficios": "curriculo",
  "servicos-atendimento": "curriculo",
  "operacional-tecnico": "curriculo",
  carreira: "carreira",
  "primeiro-emprego-estagio": "carreira",
  "transicao-de-carreira": "carreira",
  "plataformas-recrutamento": "carreira",
  "processos-seletivos": "carreira",
  "retorno-mercado": "carreira",
  "direitos-clt-rescisao": "emprego",
  "salario-beneficios-tabelas": "emprego",
  "fgts-credito-trabalhador": "emprego",
  "mei-regras-obrigacoes": "profissoes",
  "financas-autonomos": "profissoes",
  "experiencia-informal-autonomo": "profissoes",
  "mercado-dados-indicadores": "mercado-de-trabalho",
  "profissionais-50-plus": "mercado-de-trabalho",
};

export function getBlogHubForCluster(cluster?: string): BlogHub {
  const normalized = (cluster || "").toLowerCase() as BlogCluster;
  const hubId = CLUSTER_TO_HUB[normalized] || "carreira";
  return getBlogHub(hubId);
}
