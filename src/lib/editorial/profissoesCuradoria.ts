import type { BlogArticleMedia } from "@/lib/editorial/types";
import { EDITORIAL_TOOLS, type EditorialTool } from "@/lib/editorial/tools";
import type { ProfissaoDetalhe } from "./profissoes";

export interface ProfissaoCuradoriaEntry {
  readonly cbo: string;
  readonly slug: string;
  readonly ferramentaPrincipalSlug: string;
  readonly atividadesCuradas: readonly string[];
  readonly media: BlogArticleMedia;
  readonly focoCurriculo?: string;
}

const CDN_ARTICLES = "https://cdn.applin.com.br/blog/articles";

/**
 * Termos de vazamento de Família CBO (atividades que pertencem a outro cargo da mesma família
 * na tabela bruta do MTE e não devem aparecer automaticamente em fichas sem curadoria).
 */
const GLOBAL_FAMILY_NOISE_PATTERNS: readonly RegExp[] = [
  /no[cç][oõ]es b[aá]sicas de enfermagem/i,
  /armazenar explosivos/i,
  /em paiol/i,
  /aparar unhas/i,
];

/**
 * Curadoria editorial tipada das 30 ocupações prioritárias (MVP /profissoes/[slug]).
 * Garante:
 * 1. Atividades 100% específicas do ofício (sem vazamentos de família CBO 2002).
 * 2. Fotos reais leves (WebP 16:9 na cdn.applin.com.br) com legenda descritiva e crédito E-E-A-T.
 */
export const PROFISSOES_CURADORIA_30: Readonly<Record<string, ProfissaoCuradoriaEntry>> = {
  "521125": {
    cbo: "521125",
    slug: "repositor-de-mercadorias",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Abastecer gôndolas, prateleiras e pontos promocionais conforme o giro de vendas",
      "Conferir datas de validade e aplicar a regra PVPS (primeiro que vence, primeiro que sai)",
      "Organizar e identificar mercadorias no estoque e no depósito da loja",
      "Atualizar etiquetas de preços, ofertas e cartazes de promoção",
      "Sinalizar rupturas de estoque e avisar o encarregado sobre necessidade de reposição",
      "Manter corredores, prateleiras e áreas de exposição limpos e acessíveis aos clientes",
      "Orientar clientes sobre a localização de produtos na loja",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-repositor-de-mercadorias/cover-horizontal.webp`,
      coverAlt: "Rotina de atendimento e abastecimento de mercadorias em loja de varejo",
      photographer: "Kampus Production",
      provider: "Pexels",
      sourcePageUrl: "https://www.pexels.com/photo/customer-paying-in-store-8422734/",
    },
    focoCurriculo: "Destaque controle de validade (PVPS), agilidade no abastecimento de gôndolas, uso de coletor de dados e organização de estoque.",
  },
  "414140": {
    cbo: "414140",
    slug: "auxiliar-de-logistica",
    ferramentaPrincipalSlug: "comparador-profissoes",
    atividadesCuradas: [
      "Receber, conferir e dar entrada em mercadorias comparando carga física com nota fiscal",
      "Separar, embalar e etiquetar pedidos (picking e packing) para expedição",
      "Organizar paletes, endereçamento de estoque e áreas de armazenagem no galpão",
      "Acompanhar carregamento e descarregamento de veículos de transporte",
      "Realizar inventários periódicos e registrar movimentações em planilhas ou sistemas WMS",
      "Apoiar o controle de avarias, devoluções e prazos de entrega",
      "Cumprir normas internas de segurança e uso de EPIs na área operacional",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-auxiliar-logistica-estoque/cover-horizontal.webp`,
      coverAlt: "Centro de distribuição com prateleiras porta-paletes e organização de estoque logístico",
      photographer: "Axisadman",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Modern_warehouse_with_pallet_rack_storage_system.jpg",
    },
    focoCurriculo: "Informe vivência com conferência de notas fiscais, separação de pedidos, inventário, sistemas de estoque (WMS) e operação de paleteira.",
  },
  "513505": {
    cbo: "513505",
    slug: "auxiliar-nos-servicos-de-alimentacao",
    ferramentaPrincipalSlug: "comparador-profissoes",
    atividadesCuradas: [
      "Higienizar, descascar, cortar e porcionar hortaliças, carnes e ingredientes para o pré-preparo",
      "Apoiar o cozinheiro no preparo e aquecimento de refeições, lanches e acompanhamentos",
      "Controlar a validade, temperatura e organização dos alimentos no estoque diário",
      "Montar pratos, marmitas, bandejas ou balcões de atendimento conforme o cardápio",
      "Higienizar utensílios, bancadas, equipamentos e áreas da cozinha seguindo normas da Vigilância Sanitária",
      "Descartar resíduos corretamente e manter o ambiente livre de contaminação cruzada",
      "Apoiar a reposição de insumos e comunicar faltas ao responsável pela cozinha",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-cozinheira/cover-horizontal.webp`,
      coverAlt: "Profissionais em cozinha profissional durante o pré-preparo e organização de refeições",
      photographer: "David Monniaux",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Cooks_050918_154402.jpg",
    },
    focoCurriculo: "Mencione experiência com boas práticas de manipulação de alimentos, pré-preparo, controle de validade e ritmo em cozinhas industriais ou restaurantes.",
  },
  "514320": {
    cbo: "514320",
    slug: "faxineiro-514320",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Limpar, varrer, lavar e higienizar pisos, salas, corredores e áreas comuns",
      "Higienizar banheiros, copas e vestiários com reposição de insumos (papel, sabonete)",
      "Remover poeira de móveis, balcões, vidros e superfícies de uso coletivo",
      "Recolher e separar resíduos comuns e recicláveis conforme o plano do local",
      "Diluir e utilizar produtos de limpeza com segurança e uso de EPIs",
      "Comunicar vazamentos, lâmpadas queimadas ou necessidade de reposição de materiais",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-diarista-e-faxineira/cover-horizontal.webp`,
      coverAlt: "Atividade de higienização e conservação de ambientes internos",
      photographer: "BananaHatahata",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/Main_Page",
    },
  },
  "782510": {
    cbo: "782510",
    slug: "motorista-de-caminhao-rotas-regionais-e-internacionais",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Conduzir caminhões e veículos pesados em rotas rodoviárias regionais ou interestaduais",
      "Conferir documentação da carga (NF-e, CT-e, MDF-e) e integridade de lacres e amarração",
      "Realizar checklist diário do veículo (pneus, freios, iluminação, níveis de óleo e água)",
      "Planejar paradas obrigatórias cumprindo a Lei do Motorista e normas de trânsito",
      "Registrar entregas, coletas e ocorrências em aplicativos de rastreamento ou romaneios",
      "Zelar pela conservação do veículo e reportar necessidade de manutenção preventiva",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-motorista/cover-horizontal.webp`,
      coverAlt: "Motorista profissional ao volante durante jornada de transporte",
      photographer: "Feliciano Guimarães",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Taxi_driver_(1438884409).jpg",
    },
  },
  "784205": {
    cbo: "784205",
    slug: "alimentador-de-linha-de-producao",
    ferramentaPrincipalSlug: "gerador-objetivo-curriculo",
    atividadesCuradas: [
      "Abastecer máquinas, esteiras e postos de trabalho com matérias-primas e componentes",
      "Embalar, rotular, conferir e paletizar produtos acabados ao final da linha",
      "Inspecionar visualmente peças e embalagens para identificar defeitos ou desvios",
      "Registrar volumes produzidos e ocorrências de parada em planilhas ou apontadores",
      "Manter o posto de trabalho organizado seguindo padrões 5S e normas de segurança industrial",
      "Apoiar operadores na troca de lote e limpeza básica da linha produtiva",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-auxiliar-de-producao/cover-horizontal.webp`,
      coverAlt: "Linha de montagem industrial com estações organizadas de produção",
      photographer: "User: Anonyme",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Hyundai_car_assembly_line.jpg",
    },
  },
  "715210": {
    cbo: "715210",
    slug: "pedreiro",
    ferramentaPrincipalSlug: "gerador-mensagem-whatsapp",
    atividadesCuradas: [
      "Executar alvenaria de tijolos, blocos estruturais e vedações conforme projeto",
      "Preparar argamassas, reboco, contrapiso e revestimentos cerâmicos ou porcelanatos",
      "Realizar marcação de obra com prumo, nível, esquadro e linha de pedreiro",
      "Efetuar reformas, reparos estruturais simples, chumbamentos e acabamentos",
      "Calcular consumo básico de materiais e orientar o apoio de serventes no canteiro",
      "Trabalhar com EPIs cumprindo normas de segurança em obras civis (NR-18)",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-pedreiro/cover-horizontal.webp`,
      coverAlt: "Alvenaria em tijolos e execução de obra na construção civil",
      photographer: "MR926",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Tijolo.JPG",
    },
  },
  "717020": {
    cbo: "717020",
    slug: "servente-de-obras",
    ferramentaPrincipalSlug: "gerador-mensagem-whatsapp",
    atividadesCuradas: [
      "Preparar argamassa, concreto e massa fina manualmente ou em betoneira",
      "Transportar tijolos, areia, cimento, ferramentas e materiais no canteiro de obras",
      "Auxiliar pedreiros, carpinteiros e armadores durante a execução das etapas da obra",
      "Realizar escavações leves, demolições simples e limpeza periódica do canteiro",
      "Organizar ferramentas, separar entulho e manter vias de circulação desobstruídas",
      "Utilizar capacete, botina, luvas e demais EPIs exigidos na construção civil",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-servente-de-obras/cover-horizontal.webp`,
      coverAlt: "Trabalhadores da construção civil em atividade no canteiro de obras",
      photographer: "wal_ 172619",
      provider: "Pexels",
      sourcePageUrl: "https://www.pexels.com/photo/black-and-white-construction-workers-on-site-38867950/",
    },
  },
  "521110": {
    cbo: "521110",
    slug: "vendedor-de-comercio-varejista",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Recepcionar clientes na loja, identificar necessidades e apresentar produtos adequados",
      "Demonstrar características, benefícios, condições de pagamento e garantias",
      "Negociar descontos dentro da política comercial e conduzir o fechamento da venda",
      "Acompanhar metas diárias, ticket médio e pós-venda para fidelização de clientes",
      "Manter vitrines, seções e mercadorias organizadas e corretamente precificadas",
      "Apoiar trocas, devoluções e registro de pedidos no sistema da loja",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-vendedor/cover-horizontal.webp`,
      coverAlt: "Ambiente de atendimento e exposição de produtos no comércio varejista",
      photographer: "Andrevruas",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Varejo.JPG",
    },
  },
  "513205": {
    cbo: "513205",
    slug: "cozinheiro-geral",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Preparar pratos quentes, molhos, carnes, guarnições e refeições conforme o cardápio",
      "Planejar o pré-preparo (mise en place) e coordenar o ritmo com auxiliares de cozinha",
      "Controlar porcionamento, tempero, ponto de cocção e apresentação dos pratos",
      "Gerenciar o aproveitamento de insumos para evitar desperdícios na cozinha",
      "Garantir higiene, controle de temperatura e validade segundo normas sanitárias",
      "Solicitar reposição de ingredientes e zelar pela conservação dos equipamentos",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-cozinheira/cover-horizontal.webp`,
      coverAlt: "Cozinheiros preparando refeições em cozinha comercial",
      photographer: "David Monniaux",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Cooks_050918_154402.jpg",
    },
  },
  "517410": {
    cbo: "517410",
    slug: "porteiro-de-edificios",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Controlar entrada e saída de moradores, visitantes e prestadores de serviço",
      "Registrar dados de acesso em livro de ocorrências ou sistema eletrônico de portaria",
      "Receber, conferir e protocolar encomendas, correspondências e entregas",
      "Atender interfone, telefone e orientar visitantes com cordialidade",
      "Monitorar câmeras internas e acionar síndico ou segurança em situações atípicas",
      "Zelar pela organização da guarita e pelo cumprimento do regimento interno",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-porteiro/cover-horizontal.webp`,
      coverAlt: "Balcão de portaria e controle de acesso em edifício",
      photographer: "Averette",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Grand_Doubletree_concierge.jpg",
    },
  },
  "421125": {
    cbo: "421125",
    slug: "operador-de-caixa",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Registrar produtos no leitor de código de barras ou PDV e emitir cupom fiscal",
      "Receber pagamentos em dinheiro, Pix, cartões de débito, crédito e vales",
      "Realizar abertura, sangria e fechamento de caixa conferindo valores recebidos",
      "Atender clientes com cordialidade, agilidade e clareza na conferência do troco",
      "Apoiar cancelamentos, trocas ou consulta de preços junto à fiscalização de caixa",
      "Manter o posto de atendimento organizado e abastecido com bobinas e sacolas",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-operador-de-caixa/cover-horizontal.webp`,
      coverAlt: "Atendimento de pagamentos e operação de caixa no comércio",
      photographer: "Senado Federal",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Senado_Federal_do_Brasil_Fotos_produzidas_pelo_Senado_(15714453119).jpg",
    },
  },
  "521140": {
    cbo: "521140",
    slug: "atendente-de-lojas-e-mercados",
    ferramentaPrincipalSlug: "consulta-cbo",
    atividadesCuradas: [
      "Recepcionar clientes, tirar dúvidas sobre produtos e indicar localização nos corredores",
      "Atender em balcões de frios, padaria, atendimento ao cliente ou área de vendas",
      "Apoiar a reposição de mercadorias, organização de prateleiras e conferência de etiquetas",
      "Embalar compras, auxiliar em trocas e encaminhar solicitações à gerência",
      "Manter a área de atendimento limpa, abastecida e dentro dos padrões da loja",
      "Apoiar a equipe em horários de pico e campanhas promocionais",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-vendedor/cover-horizontal.webp`,
      coverAlt: "Atendimento ao público em loja e comércio varejista",
      photographer: "Andrevruas",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Varejo.JPG",
    },
  },
  "517330": {
    cbo: "517330",
    slug: "vigilante-patrimonial",
    ferramentaPrincipalSlug: "calculadora-salario-liquido-clt",
    atividadesCuradas: [
      "Realizar rondas preventivas internas e perimetrais para proteção do patrimônio e pessoas",
      "Controlar acessos de pedestres, veículos e cargas em portarias empresariais ou comerciais",
      "Monitorar sistemas de CFTV, alarmes e sensores registrando eventos em livro de plantão",
      "Aplicar protocolos de segurança patrimonial e acionar autoridades em emergências",
      "Executar passagem de turno com conferência de equipamentos e ocorrências",
      "Manter reciclagem obrigatória (CNV / Polícia Federal) e postura preventiva em dia",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-vigilante/cover-horizontal.webp`,
      coverAlt: "Equipe de segurança patrimonial em posto de vigilância",
      photographer: "Shahir Chundra",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Security_Team.jpg",
    },
  },
  "411010": {
    cbo: "411010",
    slug: "assistente-administrativo",
    ferramentaPrincipalSlug: "gerador-objetivo-curriculo",
    atividadesCuradas: [
      "Organizar documentos, contratos, cadastros e arquivos físicos e digitais",
      "Alimentar planilhas (Excel/Google Sheets) e sistemas internos (ERP) com dados operacionais",
      "Apoiar rotinas de contas a pagar e receber, emissão de notas fiscais e compras",
      "Atender clientes, fornecedores e equipes por e-mail, telefone e WhatsApp corporativo",
      "Elaborar relatórios simples, atas, agendamentos e controles de prazos",
      "Dar suporte administrativo ao RH, financeiro ou diretoria conforme a demanda do setor",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-auxiliar-administrativo/cover-horizontal.webp`,
      coverAlt: "Profissional em estação de trabalho administrativo com computador e documentos",
      photographer: "Senado Federal",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Senado_Federal_do_Brasil_Fotos_produzidas_pelo_Senado_(15030307982).jpg",
    },
  },
  "514225": {
    cbo: "514225",
    slug: "trabalhador-de-servicos-de-limpeza-e-conservacao-de-areas-publicas",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Realizar varrição manual de vias, praças, calçadas e áreas de circulação pública",
      "Recolher resíduos sólidos, folhas e entulhos leves acondicionando-os para coleta",
      "Executar capina, roçagem leve e limpeza de bueiros e sarjetas",
      "Lavar espaços públicos e apoiar mutirões de conservação urbana",
      "Utilizar uniformes de alta visibilidade, luvas, botinas e demais EPIs obrigatórios",
      "Zelar pelas ferramentas e equipamentos de limpeza fornecidos pela equipe",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-servicos-gerais/cover-horizontal.webp`,
      coverAlt: "Equipe de conservação e limpeza urbana atuando em área pública no Brasil",
      photographer: "Julio Ferreira / PMPA",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:IBPA_136544_-_Porto_Alegre,_RS,_Brasil_04-06-_2024-_A_for%C3%A7a-tarefa_-_2024-06-04_-_Julio_Ferreira-PMPA.jpeg",
    },
  },
  "411005": {
    cbo: "411005",
    slug: "auxiliar-de-escritorio",
    ferramentaPrincipalSlug: "gerador-objetivo-curriculo",
    atividadesCuradas: [
      "Protocolar, digitalizar, classificar e arquivar documentos administrativos",
      "Preencher planilhas, formulários e cadastros de clientes ou fornecedores",
      "Atender telefone, recepcionar recados e encaminhar correspondências internas",
      "Controlar estoque de material de escritório e apoiar solicitações de compra",
      "Auxiliar na conferência de boletos, recibos e lançamentos básicos do setor",
      "Manter rotinas de organização documental e prazos de entrega internos",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-transicao-de-carreira/cover-horizontal.webp`,
      coverAlt: "Rotina de escritório com computador, caderno e organização de documentos",
      photographer: "Pixel.la Free Stock Photos",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Hands-desk-office-working_(24326654535).jpg",
    },
  },
  "621005": {
    cbo: "621005",
    slug: "trabalhador-agropecuario-em-geral",
    ferramentaPrincipalSlug: "consulta-cbo",
    atividadesCuradas: [
      "Preparar o solo, realizar plantio, adubação e tratos culturais em lavouras",
      "Apoiar a colheita, seleção e armazenamento inicial da produção agrícola",
      "Realizar manejo básico, alimentação e cuidados diários com animais da propriedade",
      "Executar manutenção de cercas, pastagens, currais e instalações rurais",
      "Operar ferramentas manuais e apoiar atividades com implementos agrícolas",
      "Seguir orientações de segurança rural e uso correto de EPIs no campo",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/primeira-fabrica-tratores-agricultura-familiar-marica/cover-horizontal.webp`,
      coverAlt: "Atividade agropecuária e apoio mecanizado na agricultura brasileira",
      photographer: "Agência Brasil (EBC) — Economia",
      provider: "Agência Brasil",
      sourcePageUrl: "https://agenciabrasil.ebc.com.br/",
    },
  },
  "322205": {
    cbo: "322205",
    slug: "tecnico-de-enfermagem",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Aferir sinais vitais (pressão arterial, temperatura, pulso e saturação) e registrar em prontuário",
      "Preparar e administrar medicamentos conforme prescrição médica e supervisão do enfermeiro",
      "Realizar curativos, coletas simples, cuidados de higiene e conforto ao paciente",
      "Auxiliar em procedimentos ambulatoriais, vacinação e preparo de materiais estéreis",
      "Observar alterações clínicas do paciente e comunicar imediatamente à equipe de saúde",
      "Cumprir protocolos de biossegurança, higienização e registro ativo no COREN",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-tecnico-de-enfermagem/cover-horizontal.webp`,
      coverAlt: "Profissional de enfermagem realizando atendimento e vacinação em unidade de saúde",
      photographer: "Petra Mafalda (Prefeitura de Florianópolis)",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Vacina%C3%A7%C3%A3o.jpg",
    },
  },
  "622020": {
    cbo: "622020",
    slug: "trabalhador-volante-da-agricultura",
    ferramentaPrincipalSlug: "consulta-cbo",
    atividadesCuradas: [
      "Executar plantio manual, replantio e desbaste em safras sazonais",
      "Realizar capina, poda, amarrio e limpeza de áreas cultivadas",
      "Efetuar colheita manual e seleção de grãos, frutas ou hortaliças no campo",
      "Acondicionar a produção colhida em caixas, sacarias ou recipientes adequados",
      "Apoiar o carregamento de produtos colhidos para transporte interno na fazenda",
      "Cumprir normas de segurança e saúde no trabalho rural (NR-31)",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/primeira-fabrica-tratores-agricultura-familiar-marica/cover-horizontal.webp`,
      coverAlt: "Trabalho agrícola e manejo produtivo no campo brasileiro",
      photographer: "Agência Brasil (EBC) — Economia",
      provider: "Agência Brasil",
      sourcePageUrl: "https://agenciabrasil.ebc.com.br/",
    },
  },
  "514325": {
    cbo: "514325",
    slug: "trabalhador-da-manutencao-de-edificacoes-514325",
    ferramentaPrincipalSlug: "gerador-mensagem-whatsapp",
    atividadesCuradas: [
      "Executar pequenos reparos hidráulicos (torneiras, registros, sifões e vazamentos simples)",
      "Realizar manutenções elétricas básicas (troca de lâmpadas, tomadas e interruptores)",
      "Efetuar reparos de alvenaria, pintura, fechaduras, portas e acabamentos prediais",
      "Inspecionar periodicamente bombas, caixas d'água, iluminação e áreas comuns",
      "Acompanhar serviços técnicos terceirizados e registrar chamados de manutenção",
      "Utilizar ferramentas e EPIs conforme normas de segurança predial",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-auxiliar-de-manutencao-predial/cover-horizontal.webp`,
      coverAlt: "Profissionais em rotina de manutenção elétrica e predial",
      photographer: "Andrevruas",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Eletricistas.JPG",
    },
  },
  "517420": {
    cbo: "517420",
    slug: "vigia",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Observar entradas, estacionamentos, obras e instalações durante o turno diurno ou noturno",
      "Realizar rondas visuais periódicas verificando portas, portões e iluminação",
      "Registrar entradas, saídas e anormalidades em caderno ou relatório de plantão",
      "Acionar imediatamente responsáveis, polícia ou bombeiros diante de emergências",
      "Orientar visitantes e manter comunicação ativa na troca de turno",
      "Zelar pela organização do posto de observação e integridade do local",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-vigilante/cover-horizontal.webp`,
      coverAlt: "Profissional atuando em monitoramento e vigilância de acesso",
      photographer: "Shahir Chundra",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Security_Team.jpg",
    },
  },
  "514120": {
    cbo: "514120",
    slug: "zelador-de-edificio",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Inspecionar diariamente áreas comuns, elevadores, garagens, bombas e iluminação do condomínio",
      "Coordenar e acompanhar a rotina de limpeza, portaria e manutenção preventiva",
      "Receber prestadores de serviço e fiscalizar a execução de reparos no edifício",
      "Controlar estoque de materiais de limpeza e manutenção solicitando compras ao síndico",
      "Atender solicitações de moradores e orientar sobre regras do regimento interno",
      "Registrar ocorrências e apoiar vistorias de segurança e conservação predial",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-zelador/cover-horizontal.webp`,
      coverAlt: "Rotina de conservação e cuidados prediais realizada por zelador",
      photographer: "Teofranca",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Casa_do_Eletricista.jpg",
    },
  },
  "422105": {
    cbo: "422105",
    slug: "recepcionista-em-geral",
    ferramentaPrincipalSlug: "gerador-objetivo-curriculo",
    atividadesCuradas: [
      "Recepcionar clientes, pacientes ou visitantes presencialmente com postura acolhedora",
      "Atender ligações telefônicas, mensagens de WhatsApp e e-mails direcionando demandas",
      "Realizar agendamentos, confirmações de horários e cadastro em sistemas informatizados",
      "Controlar entrada de visitantes, entrega de crachás e recebimento de correspondências",
      "Prestar informações claras sobre serviços, documentos necessários e fluxos de atendimento",
      "Manter a recepção organizada e apoiar rotinas administrativas básicas",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-recepcionista/cover-horizontal.webp`,
      coverAlt: "Balcão de recepção e atendimento organizado ao público",
      photographer: "Opera Cadet",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Reception,_front_desk_1_-_Paris_Opera_Cadet_Hotel.jpg",
    },
  },
  "782310": {
    cbo: "782310",
    slug: "motorista-de-furgao-ou-veiculo-similar",
    ferramentaPrincipalSlug: "comparador-profissoes",
    atividadesCuradas: [
      "Conduzir furgões, vans ou utilitários em rotas urbanas e metropolitanas de entrega",
      "Conferir pacotes, notas fiscais e roteiros antes da saída do centro de distribuição",
      "Realizar entregas e coletas registrando comprovantes em aplicativo ou romaneio",
      "Organizar a carga no compartimento do veículo para evitar avarias no trajeto",
      "Acompanhar revisões, abastecimento e checklist diário de segurança do veículo",
      "Atender clientes com pontualidade e seguir rigorosamente as leis de trânsito",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-motoboy-entregador/cover-horizontal.webp`,
      coverAlt: "Profissional de entregas urbanas durante rota de distribuição",
      photographer: "Beatriz Foiadelli",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Mundo_de_entrega_-_Beatriz_Foiadelli_-_Entregador_de_aplicativo.jpg",
    },
  },
  "848510": {
    cbo: "848510",
    slug: "acougueiro",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Realizar cortes, desossa, limpeza e porcionamento de carnes bovinas, suínas e aves",
      "Atender clientes no balcão preparando cortes sob encomenda com higiene e precisão",
      "Organizar balcões refrigerados, bandejas de autosserviço e precificação dos produtos",
      "Controlar temperatura das câmaras frias, validade e rastreabilidade das peças",
      "Higienizar facas, serras, moedores e bancadas seguindo normas da Vigilância Sanitária",
      "Reduzir perdas por aparas e sinalizar necessidade de reposição de cortes ao setor",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/como-colocar-trabalho-autonomo-no-curriculo/cover-horizontal.webp`,
      coverAlt: "Mercado tradicional de alimentos e balcões de atendimento comercial no Brasil",
      photographer: "Wilfredor",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Municipal_Market_of_S%C3%A3o_Paulo_city.jpg",
    },
  },
  "521135": {
    cbo: "521135",
    slug: "frentista",
    ferramentaPrincipalSlug: "calculadora-salario-liquido-clt",
    atividadesCuradas: [
      "Abastecer veículos com etanol, gasolina, diesel ou GNV seguindo normas de segurança",
      "Conferir níveis de óleo, água do radiador e calibragem de pneus quando solicitado",
      "Receber pagamentos em dinheiro, Pix ou cartão e emitir cupom fiscal",
      "Oferecer produtos da pista (lubrificantes, aditivos) de forma transparente",
      "Cumprir protocolos de segurança contra inflamáveis (NR-20) e prevenção de vazamentos",
      "Manter a pista limpa, organizada e prestar atendimento ágil e cordial",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-frentista/cover-horizontal.webp`,
      coverAlt: "Frentista uniformizado em atendimento junto à bomba de combustível",
      photographer: "Crea Crea",
      provider: "Pexels",
      sourcePageUrl: "https://www.pexels.com/photo/smiling-gas-station-attendant-at-fuel-pump-32060575/",
    },
  },
  "710205": {
    cbo: "710205",
    slug: "mestre-construcao-civil",
    ferramentaPrincipalSlug: "comparador-profissoes",
    atividadesCuradas: [
      "Coordenar equipes de pedreiros, serventes, carpinteiros e armadores no canteiro",
      "Interpretar plantas, projetos arquitetônicos e cronogramas físicos da obra",
      "Fiscalizar qualidade de execução, prumo, nivelamento e acabamento das etapas",
      "Controlar requisições de materiais, evitar desperdícios e acompanhar entregas",
      "Garantir cumprimento das normas de segurança do trabalho (NR-18 e NR-35) na equipe",
      "Reportar avanços diários e alinhar soluções técnicas com engenheiros e arquitetos",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-servente-de-obras/cover-horizontal.webp`,
      coverAlt: "Coordenação e trabalho de equipe em canteiro de construção civil",
      photographer: "wal_ 172619",
      provider: "Pexels",
      sourcePageUrl: "https://www.pexels.com/photo/black-and-white-construction-workers-on-site-38867950/",
    },
  },
  "782410": {
    cbo: "782410",
    slug: "motorista-de-onibus-urbano",
    ferramentaPrincipalSlug: "gerador-curriculo-ats",
    atividadesCuradas: [
      "Conduzir ônibus urbanos cumprindo itinerários, horários e pontos de parada da linha",
      "Garantir embarque e desembarque seguro de passageiros, idosos e pessoas com deficiência",
      "Aplicar direção defensiva no trânsito urbano e zelar pelo conforto da viagem",
      "Realizar inspeção inicial do veículo (freios, portas, elevador de acessibilidade e luzes)",
      "Comunicar desvios de trajeto, congestionamentos ou panes mecânicas à central",
      "Manter CNH categoria D/E e curso obrigatório de transporte coletivo atualizados",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/curriculo-para-motorista/cover-horizontal.webp`,
      coverAlt: "Motorista profissional em serviço de transporte de passageiros",
      photographer: "Feliciano Guimarães",
      provider: "Wikimedia Commons",
      sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Taxi_driver_(1438884409).jpg",
    },
  },
  "724315": {
    cbo: "724315",
    slug: "soldador",
    ferramentaPrincipalSlug: "comparador-profissoes",
    atividadesCuradas: [
      "Unir e cortar peças metálicas utilizando processos como MIG/MAG, TIG ou eletrodo revestido",
      "Preparar superfícies, chanfros e peças conforme desenhos técnicos e especificações",
      "Regular corrente, gás de proteção e equipamentos de soldagem para cada tipo de metal",
      "Inspecionar visualmente o cordão de solda e realizar acabamento com esmerilhadeira",
      "Utilizar máscara de solda, avental, luvas de raspa e EPIs exigidos na oficina ou obra",
      "Zelar pela manutenção básica das máquinas e organização do posto de trabalho",
    ],
    media: {
      coverHorizontal: `${CDN_ARTICLES}/industria-qualificar-20-milhoes-trabalhadores-2030/cover-horizontal.webp`,
      coverAlt: "Ambiente industrial e trabalho técnico especializado de produção e metalurgia",
      photographer: "Agência Brasil (EBC) — Economia",
      provider: "Agência Brasil",
      sourcePageUrl: "https://agenciabrasil.ebc.com.br/",
    },
  },
};

export function getProfissaoCuradoria(cbo: string): ProfissaoCuradoriaEntry | null {
  const digits = String(cbo || "").replace(/\D/g, "");
  return PROFISSOES_CURADORIA_30[digits] ?? null;
}

/**
 * Retorna as atividades limpas e específicas da ocupação:
 * 1) Prioriza a curadoria tipada (`PROFISSOES_CURADORIA_30`).
 * 2) Para ocupações futuras fora do mapa, aplica filtro defensivo contra vazamentos de família CBO.
 */
export function resolveAtividadesProfissao(detalhe: ProfissaoDetalhe): readonly string[] {
  const curadoria = getProfissaoCuradoria(detalhe.cbo);
  if (curadoria && curadoria.atividadesCuradas.length > 0) {
    return curadoria.atividadesCuradas;
  }

  return (detalhe.qualificacao_qbq.atividades_cbo ?? []).filter(
    (ativ) => !GLOBAL_FAMILY_NOISE_PATTERNS.some((pattern) => pattern.test(ativ)),
  );
}

/**
 * Retorna a mídia editorial verificada (WebP 16:9 + crédito E-E-A-T) para renderizar em BlogArticleCover.
 */
export function resolveMediaProfissao(detalhe: ProfissaoDetalhe): BlogArticleMedia | undefined {
  return getProfissaoCuradoria(detalhe.cbo)?.media;
}

const DEFAULT_FALLBACK_TOOL_SLUGS = [
  "gerador-curriculo-ats",
  "comparador-profissoes",
  "consulta-cbo",
] as const;

/**
 * Resolve 3 ferramentas gratuitas para a ficha da profissão, colocando sempre
 * a ferramenta principal da Matriz v2.0 (Coluna H) em primeiro lugar.
 */
export function resolveFerramentasProfissao(
  detalhe: ProfissaoDetalhe,
  limit = 3,
): readonly EditorialTool[] {
  const activeTools = EDITORIAL_TOOLS.filter((tool) => tool.status === "active");
  const bySlug = new Map(activeTools.map((tool) => [tool.slug, tool]));

  const primarySlug = getProfissaoCuradoria(detalhe.cbo)?.ferramentaPrincipalSlug;
  const orderedSlugs = [
    ...(primarySlug ? [primarySlug] : []),
    ...DEFAULT_FALLBACK_TOOL_SLUGS,
  ];

  const selected: EditorialTool[] = [];
  const seen = new Set<string>();
  for (const slug of orderedSlugs) {
    if (selected.length >= limit) break;
    const found = bySlug.get(slug);
    if (found && !seen.has(found.slug)) {
      seen.add(found.slug);
      selected.push(found);
    }
  }
  return selected;
}
