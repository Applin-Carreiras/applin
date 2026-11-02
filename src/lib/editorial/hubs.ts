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
    path: "/blog?categoria=curriculo",
    label: "Currículo",
    title: "Currículo: guias práticos para conquistar sua próxima vaga",
    description: "Confira os guias do Blog Applin para criar, formatar e revisar seu currículo profissional com modelos prontos, palavras-chave e total compatibilidade com ATS.",
    intro: "Aprenda a estruturar seu currículo, destacar experiências e adaptar cada candidatura com mais clareza.",
    shortcutArticleIds: ["pdf-vs-word-resume", "ats-resume-basics", "ai-resume-writing"],
    clusters: [
      { id: "ats-fundamentos", title: "Currículo ATS", description: "Entenda como preparar um currículo claro para sistemas de recrutamento.", questions: [{ question: "O que é um currículo ATS?", answer: "É um currículo organizado com texto legível e informações relevantes para facilitar a leitura por sistemas de triagem e recrutadores." }] },
      { id: "formatacao-legibilidade", title: "Formatação e legibilidade", description: "Escolha formatos, estruturas e elementos que tornam seu currículo mais fácil de ler.", questions: [{ question: "Qual formato de currículo é mais indicado?", answer: "O formato ideal depende da vaga, mas deve priorizar leitura simples, seções claras e compatibilidade com o canal de candidatura." }] },
      { id: "palavras-chave", title: "Palavras-chave", description: "Aprenda a destacar competências e termos importantes para cada oportunidade.", questions: [{ question: "Como escolher palavras-chave para o currículo?", answer: "Use os termos que descrevem requisitos, ferramentas e competências presentes na vaga, sempre mantendo fidelidade à sua experiência." }] },
    ],
  },
  {
    id: "carreira",
    path: "/blog?categoria=carreira",
    label: "Carreira",
    title: "Carreira: decisões e próximos passos profissionais",
    description: "Explore conteúdos práticos do Blog Applin para planejar mudanças de área, conquistar seu primeiro emprego, estágio e acelerar sua trajetória profissional.",
    intro: "Encontre orientações para transformar objetivos profissionais em próximos passos possíveis.",
    shortcutArticleIds: ["first-job-resume", "career-change-resume", "junior-developer-resume"],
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
    ],
  },
  {
    id: "emprego",
    path: "/blog?categoria=emprego",
    label: "Emprego",
    title: "Emprego: preparação para processos seletivos",
    description: "Acesse os guias do Blog Applin sobre triagem na Gupy, plataformas de vagas, testes seletivos e estratégias práticas para conquistar entrevistas de emprego.",
    intro: "Prepare sua candidatura e entenda melhor as etapas que levam da vaga à entrevista.",
    shortcutArticleIds: ["gupy-resume-screening", "send-resume-by-whatsapp"],
    clusters: [
      {
        id: "plataformas-recrutamento",
        title: "Plataformas de recrutamento e ATS",
        description: "Melhore sua candidatura em sites, sistemas de triagem e plataformas digitais de contratação.",
        questions: [
          { question: "Como aumentar as chances de o currículo ser encontrado?", answer: "Mantenha o currículo atualizado, use termos relacionados à vaga e preencha as informações solicitadas pela plataforma com consistência." },
          { question: "Como funcionam os filtros de triagem da Gupy e outros ATS?", answer: "As plataformas utilizam algoritmos de correspondência com base em palavras-chave da vaga, requisitos obrigatórios e testes de perfil para ranquear candidatos." },
        ],
      },
      {
        id: "processos-seletivos",
        title: "Processos seletivos e entrevistas",
        description: "Estratégias para se destacar em etapas seletivas, dinâmicas de grupo e entrevistas com recrutadores.",
        questions: [
          { question: "Como se preparar para entrevistas de emprego e dinâmicas online?", answer: "Estude o modelo de negócio da empresa, elabore exemplos reais utilizando o método STAR e prepare perguntas pertinentes para o entrevistador." },
          { question: "O que são fatores críticos de sucesso em uma seleção?", answer: "São os critérios essenciais que diferenciam candidatos aprovados, como aderência técnica, comunicação assertiva e alinhamento com a cultura da equipe." },
        ],
      },
    ],
  },
  {
    id: "profissoes",
    path: "/blog?categoria=profissoes",
    label: "Profissões",
    title: "Profissões: currículos e caminhos para diferentes áreas",
    description: "Descubra como estruturar seu currículo para diferentes profissões e ofícios com modelos prontos, competências essenciais e dicas práticas para o mercado.",
    intro: "Veja como valorizar competências e experiências de diferentes profissões em uma candidatura mais forte.",
    shortcutArticleIds: ["cashier-resume", "driver-resume", "electrician-resume"],
    clusters: [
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
          { question: "Cursos rápidos de atendimento valorizam o currículo?", answer: "Sim, especialmente cursos de técnicas de vendas, relações interpessoais, sistemas de PDV e atendimento ao público." },
        ],
      },
      {
        id: "operacional-tecnico",
        title: "Funções técnicas e operacionais",
        description: "Orientações completas para motoristas, porteiros, eletricistas, mecânicos e equipes de manutenção.",
        questions: [
          { question: "O que destacar em currículos para cargos técnicos ou operacionais?", answer: "Destaque licenças obrigatórias (como CNH profissional ou certificações NR), equipamentos manuseados e rotinas de segurança cumpridas." },
          { question: "Como comprovar experiência em ofícios manuais sem carteira assinada?", answer: "Descreva os tipos de serviços prestados, projetos concluídos, referências de clientes e fotos de trabalhos realizados quando aplicável." },
        ],
      },
    ],
  },
  {
    id: "mercado-de-trabalho",
    path: "/blog?categoria=mercado-de-trabalho",
    label: "Mercado de trabalho",
    title: "Mercado de trabalho: mudanças, oportunidades e experiência",
    description: "Acompanhe análises e dicas do Blog Applin sobre tendências de mercado, recolocação após os 50 anos, trabalho autônomo e novos caminhos de empregabilidade.",
    intro: "Entenda como apresentar sua trajetória e navegar diferentes momentos do mercado de trabalho.",
    shortcutArticleIds: ["return-to-work-resume", "self-employed-resume", "older-worker-resume"],
    clusters: [
      { id: "profissionais-50-plus", title: "Profissionais 50+", description: "Valorize experiência e atualize sua apresentação profissional.", questions: [{ question: "Como destacar experiência sem deixar o currículo muito longo?", answer: "Priorize experiências recentes e relevantes, resumindo atividades antigas que ainda contribuam para a vaga pretendida." }] },
      { id: "experiencia-informal-autonomo", title: "Experiência autônoma e informal", description: "Transforme trabalhos autônomos e informais em experiências profissionais claras.", questions: [{ question: "Experiência informal pode entrar no currículo?", answer: "Sim. Descreva a atividade, o período, as responsabilidades e as competências desenvolvidas de forma objetiva." }] },
      { id: "retorno-mercado", title: "Retorno ao mercado", description: "Organize sua trajetória para voltar a buscar oportunidades com mais confiança.", questions: [{ question: "Como explicar um período fora do mercado?", answer: "Apresente o período com transparência e destaque cursos, projetos, cuidados pessoais ou outras atividades relevantes realizadas nesse intervalo." }] },
    ],
  },
] as const;

export const BLOG_HUB_BY_ID = Object.fromEntries(BLOG_HUBS.map((hub) => [hub.id, hub])) as Record<BlogHubId, BlogHub>;

export const CLUSTER_TO_HUB: Record<string, BlogHubId> = {
  // curriculo
  "ats-fundamentos": "curriculo",
  "formatacao-legibilidade": "curriculo",
  "palavras-chave": "curriculo",
  curriculo: "curriculo",

  // carreira
  carreira: "carreira",
  "primeiro-emprego-estagio": "carreira",
  "transicao-de-carreira": "carreira",

  // emprego
  "plataformas-recrutamento": "emprego",
  "processos-seletivos": "emprego",
  emprego: "emprego",

  // profissoes
  "profissoes-oficios": "profissoes",
  "servicos-atendimento": "profissoes",
  "operacional-tecnico": "profissoes",
  profissoes: "profissoes",

  // mercado de trabalho
  "profissionais-50-plus": "mercado-de-trabalho",
  "experiencia-informal-autonomo": "mercado-de-trabalho",
  "retorno-mercado": "mercado-de-trabalho",
  "mercado-de-trabalho": "mercado-de-trabalho",
};

const ARTICLE_SLUG_CLUSTER_OVERRIDE: Record<string, BlogCluster> = {
  // Carreira -> Primeiro emprego & Estágio
  "curriculo-primeiro-emprego-sem-experiencia": "primeiro-emprego-estagio",
  "curriculo-para-estagio-como-fazer": "primeiro-emprego-estagio",
  "como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia": "primeiro-emprego-estagio",
  "curriculo-para-programador-junior": "primeiro-emprego-estagio",
  "curriculo-estagio-tecnologia": "primeiro-emprego-estagio",

  // Carreira -> Transição de carreira
  "curriculo-para-quem-quer-mudar-de-area-profissional": "transicao-de-carreira",
  "transicao-de-carreira-aos-40-anos-passo-a-passo": "transicao-de-carreira",

  // Emprego -> Processos seletivos
  "fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir": "processos-seletivos",

  // Profissões -> Serviços e atendimento
  "curriculo-operador-de-caixa": "servicos-atendimento",
  "curriculo-para-recepcionista": "servicos-atendimento",
  "curriculo-vendedor-de-loja": "servicos-atendimento",
  "curriculo-auxiliar-administrativo": "servicos-atendimento",
  "curriculo-cuidador-de-idosos": "servicos-atendimento",

  // Profissões -> Funções técnicas e operacionais
  "curriculo-para-porteiro": "operacional-tecnico",
  "curriculo-para-motorista": "operacional-tecnico",
  "curriculo-para-eletricista": "operacional-tecnico",
  "curriculo-motorista-de-caminhao": "operacional-tecnico",
  "curriculo-mecanico-tecnico-manutencao": "operacional-tecnico",
  "curriculo-para-servicos-gerais": "operacional-tecnico",
  "curriculo-auxiliar-de-producao": "operacional-tecnico",
  "curriculo-eletricista-industrial-predial": "operacional-tecnico",
};

export function resolveArticleCluster(articleSlugOrId: string, currentCluster: BlogCluster): BlogCluster {
  return ARTICLE_SLUG_CLUSTER_OVERRIDE[articleSlugOrId] ?? currentCluster;
}

export function getBlogHubById(id: string): BlogHub | undefined {
  return BLOG_HUB_BY_ID[id as BlogHubId];
}

export function getBlogHubForCluster(cluster?: string | null): BlogHub {
  if (!cluster) {
    return BLOG_HUB_BY_ID["carreira"];
  }
  const key = cluster.trim().toLowerCase();
  const hubId = CLUSTER_TO_HUB[key];
  if (hubId && BLOG_HUB_BY_ID[hubId]) {
    return BLOG_HUB_BY_ID[hubId];
  }
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      `[editorial/hubs] Unknown cluster "${cluster}" (normalized "${key}") not found in CLUSTER_TO_HUB; falling back to "carreira" hub.`,
    );
  }
  return BLOG_HUB_BY_ID["carreira"];
}
