/**
 * Gerador de Feed RSS Universal do podcast "Applin Lê".
 * Compatível com Apple Podcasts (iTunes DTD), Spotify for Creators, Amazon Music/Alexa e Google Podcasts.
 * 
 * Preserva estritamente os GUIDs legados dos episódios originais do Anchor.
 */

export interface PodcastChannelMetadata {
  title: string;
  description: string;
  link: string;
  feedUrl: string;
  author: string;
  ownerName: string;
  ownerEmail: string;
  language: string;
  copyright: string;
  imageUrl: string;
  category: string;
  subCategory?: string;
  explicit: boolean;
  type?: "episodic" | "serial";
}

export interface PodcastEpisodeEnclosure {
  url: string;
  length: number;
  type: string;
}

export interface PodcastFeedEpisode {
  guid: string;
  title: string;
  descriptionHtml: string;
  summaryText?: string;
  link: string;
  pubDate: string; // ISO string ou RFC 822
  enclosure: PodcastEpisodeEnclosure;
  duration: string; // "HH:MM:SS" ou "MM:SS"
  explicit?: boolean;
  episodeType?: "full" | "trailer" | "bonus";
  imageUrl?: string;
  author?: string;
}

export const MANDATORY_LEGACY_GUIDS = {
  EP01_WHATSAPP: "1321812a-3cb6-4f5f-b2f5-5bf0a88df9fa",
  EP02_50MAIS: "0b88be48-8df3-4ca9-8898-28a345e92265",
  EP03_AUTONOMO: "23adaebf-a6a5-4fe1-85d1-3526343d852c",
} as const;

export const DEFAULT_APPLIN_LE_CHANNEL: PodcastChannelMetadata = {
  title: "Applin Lê — Carreiras, Currículo e Emprego",
  description:
    "O Applin Lê é o podcast oficial do Applin Carreiras, criado para descomplicar a busca por emprego do trabalhador brasileiro. Com narração acolhedora de Dora Ramos, trazemos ensaios práticos e diretos sobre como montar currículos aprovados para WhatsApp e sistemas de seleção, superar o etarismo após os 50 anos e transformar bicos e trabalhos autônomos em experiência profissional comprovada. Conteúdo gratuito e modelos de currículo prontos para download em https://applin.com.br.",
  link: "https://applin.com.br/",
  feedUrl: "https://cdn.applin.com.br/podcast/feed.xml",
  author: "Applin Carreiras",
  ownerName: "Applin Carreiras",
  ownerEmail: "redacao@applin.com.br",
  language: "pt-br",
  copyright: "Applin Carreiras",
  imageUrl: "https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png",
  category: "Business",
  subCategory: "Careers",
  explicit: false,
  type: "episodic",
};

/**
 * Catálogo canônico inicial de episódios do podcast "Applin Lê"
 * com Show Notes ricas estruturadas e preservação dos 3 GUIDs legados do Anchor.
 */
export const APPLIN_LE_FEED_EPISODES: PodcastFeedEpisode[] = [
  {
    guid: MANDATORY_LEGACY_GUIDS.EP03_AUTONOMO,
    title: "Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir | Applin Lê",
    descriptionHtml: `<p>Passar meses ou anos trabalhando como autônomo, diarista, motorista de aplicativo ou fazendo reparos por conta própria não é &quot;tempo perdido&quot;. O maior erro é deixar um buraco em branco na linha do tempo, fazendo o RH achar que você ficou parado.</p><p><br></p><p>No Applin Lê de hoje, Dora Ramos ensina a transformar bicos e serviços informais em experiências de alta relevância prática. Aprenda a formalizar a nomenclatura do cargo, os 3 verbos de ação essenciais para descrever suas tarefas e por que você não precisa de CNPJ para comprovar sua competência em vagas operacionais.</p><p><br></p><p>📥 5 EXEMPLOS PRONTOS DE AUTÔNOMO NO CURRÍCULO:</p><p>Veja o guia prático com exemplos para obras, vendas, serviços gerais e transportes:</p><p>https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep03_autonomo</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - O ofício sem carimbo: trabalho informal tem valor real</p><p>01:30 - Por que você nunca deve escrever a palavra &quot;bico&quot; no currículo</p><p>03:00 - Como formalizar: Prestador de Serviços e Comerciante Autônomo</p><p>04:20 - Os 3 tópicos obrigatórios: clientes, rotina e responsabilidade</p><p>05:30 - O que responder na entrevista se perguntarem sobre a carteira</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/como-colocar-trabalho-autonomo-no-curriculo?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep03_autonomo",
    pubDate: "Thu, 19 Nov 2026 17:15:19 GMT",
    enclosure: {
      url: "https://anchor.fm/s/11a5c8968/podcast/play/129761335/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437158070-44100-2-0226753240f07.m4a",
      length: 6066224,
      type: "audio/x-m4a",
    },
    duration: "00:06:15",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: MANDATORY_LEGACY_GUIDS.EP02_50MAIS,
    title: "Passou dos 50 Anos? Como Superar o Etarismo no Currículo | Applin Lê",
    descriptionHtml: `<p>O etarismo no mercado de trabalho é uma barreira real, mas muitos profissionais experientes acabam se auto-sabotando logo na primeira página do currículo. Colocar a carreira inteira de 30 anos no papel costuma assustar o recrutador em vez de valorizar a sua história.</p><p><br></p><p>Neste episódio do Applin Lê, Dora Ramos detalha a estratégia exata para trabalhadores com mais de 45 e 50 anos: as datas que você deve apagar hoje mesmo do documento, a regra dos últimos 10 a 15 anos e por que o formato de 1 página é a sua melhor arma para ser chamado para entrevistas.</p><p><br></p><p>📥 MODELO DE 1 PÁGINA PARA BAIXAR GRATUITAMENTE:</p><p>Baixe o modelo funcional pronto em Word e PDF para profissionais maduros:</p><p>https://applin.com.br/blog/curriculo-para-profissionais-acima-de-50-anos?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep02_50mais</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - O valor da maturidade e a barreira invisível do etarismo</p><p>01:50 - Apague esta data: o detalhe que entrega sua idade de bandeja</p><p>03:40 - A regra dos 15 anos: como resumir 3 décadas de experiência</p><p>05:15 - Estabilidade e pontualidade: suas maiores vantagens operacionais</p><p>07:00 - Estrutura do currículo de 1 página para celular</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-para-profissionais-acima-de-50-anos?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep02_50mais",
    pubDate: "Thu, 19 Nov 2026 17:14:38 GMT",
    enclosure: {
      url: "https://anchor.fm/s/11a5c8968/podcast/play/129761306/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437158014-44100-2-eb880465bd2e7.m4a",
      length: 7692290,
      type: "audio/x-m4a",
    },
    duration: "00:07:55",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: MANDATORY_LEGACY_GUIDS.EP01_WHATSAPP,
    title: "Como Mandar Currículo por WhatsApp sem Ser Ignorado | Applin Lê",
    descriptionHtml: `<p>Enviar o currículo no WhatsApp e ficar no vácuo é uma das maiores frustrações de quem busca emprego. Mas você sabia que 90% dos candidatos são descartados nos primeiros 5 segundos simplesmente por cometerem 3 erros básicos na mensagem?</p><p><br></p><p>Neste ensaio narrado do Applin Lê, a jornalista Dora Ramos explica a regra de ouro das 4 linhas para falar com recrutadores no aplicativo, como nomear o seu arquivo PDF para nunca ser perdido e o que jamais fazer ao mandar mensagem para um comércio ou empresa.</p><p><br></p><p>📥 BAIXE OS 7 MODELOS DE MENSAGEM PRONTOS:</p><p>Acesse o guia completo com modelos prontos para copiar e colar no seu celular:</p><p>https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep01_whatsapp</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - O silêncio do outro lado: por que o recrutador não responde?</p><p>02:15 - Os 3 erros fatais ao mandar mensagem no WhatsApp</p><p>04:30 - A fórmula de 4 linhas: o que escrever de forma profissional</p><p>06:45 - PDF, Word ou Foto? Como enviar o arquivo correto</p><p>08:10 - O fechamento educado e quando cobrar um retorno</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep01_whatsapp",
    pubDate: "Thu, 19 Nov 2026 17:13:16 GMT",
    enclosure: {
      url: "https://anchor.fm/s/11a5c8968/podcast/play/129761196/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437157867-44100-2-c1f65824acb9c.m4a",
      length: 8866883,
      type: "audio/x-m4a",
    },
    duration: "00:09:08",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "c83d5a42-89b1-4f1b-87b6-17b5f25a1e04",
    title: "Currículo para Serviços Gerais e Limpeza: O Que Colocar no Objetivo | Applin Lê",
    descriptionHtml: `<p>Candidatar-se a vagas de serviços gerais, limpeza ou conservação com um currículo genérico faz o candidato parecer sem compromisso. O objetivo profissional precisa ser cirúrgico e adaptado à rotina operacional.</p><p><br></p><p>No Applin Lê de hoje, Dora Ramos ensina o que colocar no objetivo, como listar atribuições de higienização hospitalar, predial e comercial e como valorizar a pontualidade e referências anteriores sem complicações.</p><p><br></p><p>📥 MODELO PRONTO PARA SERVIÇOS GERAIS:</p><p>Baixe o modelo estruturado para copiar no celular:</p><p>https://applin.com.br/blog/curriculo-para-servicos-gerais?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep04_servicos_gerais</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - A dignidade do trabalho operacional e os erros no objetivo</p><p>01:40 - O que escrever no objetivo para limpeza, portaria e conservação</p><p>03:20 - Como descrever produtos, maquinários e áreas atendidas</p><p>05:00 - A importância das referências de chefias anteriores</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-para-servicos-gerais?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep04_servicos_gerais",
    pubDate: "Wed, 25 Nov 2026 14:30:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-servicos-gerais.m4a",
      length: 6492329,
      type: "audio/x-m4a",
    },
    duration: "00:05:45",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "9a7b2e35-51f4-4df6-a6b1-38c2e91b5e05",
    title: "Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga | Applin Lê",
    descriptionHtml: `<p>Colocar a carteira de habilitação no lugar errado do currículo ou expor números confidenciais de trânsito pode custar a vaga antes da entrevista e ferir a sua segurança de dados.</p><p><br></p><p>Dora Ramos explica as regras de ouro para categorias A, B, C, D e E, como informar a sigla EAR (Exerce Atividade Remunerada) para motoristas profissionais e motoboys e o que diz a LGPD sobre nunca divulgar o número da CNH no currículo.</p><p><br></p><p>📥 GUIA COMPLETO DE CNH NO CURRÍCULO:</p><p>Acesse o passo a passo com exemplos práticos:</p><p>https://applin.com.br/blog/como-colocar-cnh-no-curriculo?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep05_cnh</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - CNH como requisito técnico: quando destacar no topo</p><p>01:50 - As categorias A, B, C, D e E e a sigla EAR</p><p>03:30 - LGPD e segurança: nunca coloque o número da CNH nem Renach</p><p>05:10 - O que fazer quando a vaga pede veículo próprio</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/como-colocar-cnh-no-curriculo?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep05_cnh",
    pubDate: "Wed, 25 Nov 2026 14:30:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/como-colocar-cnh-no-curriculo.m4a",
      length: 10100254,
      type: "audio/x-m4a",
    },
    duration: "00:08:57",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "4b8e21a0-8f92-41ce-98a4-569d1f73b006",
    title: "Foto no Currículo: É Obrigatório? O Que Diz a Lei e as 3 Regras | Applin Lê",
    descriptionHtml: `<p>Precisa colocar foto no currículo? No Brasil, milhares de pessoas gastam tempo e dinheiro tentando tirar a foto perfeita ou deixam de enviar currículo por vergonha da aparência. Veja o que diz a lei e o mercado.</p><p><br></p><p>Neste ensaio do Applin Lê, Dora Ramos investiga a engrenagem da triagem profissional, o que determina a CLT, a Lei 9.029/95 e a LGPD sobre discriminação estética, e por que a omissão da imagem protege o seu histórico profissional.</p><p><br></p><p>📥 GUIA COMPLETO SOBRE FOTO NO CURRÍCULO:</p><p>Acesse o artigo detalhado e modelos gratuitos:</p><p>https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep06_foto</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - Abertura Applin Lê &amp; A Angústia da Imagem</p><p>01:20 - O Que Diz a Lei: CLT, Estatuto do Idoso e Discriminação</p><p>02:45 - O Viés Inconsciente na Triagem de 6 Segundos</p><p>04:15 - A Regra de Ouro: Por Que a Norma é Não Colocar Foto</p><p>05:30 - As Raras Exceções: Quando a Imagem é Exigida</p><p>06:50 - Como Fazer uma Foto Correta sem Gastar com Estúdio</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/foto-no-curriculo-e-obrigatorio?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep06_foto",
    pubDate: "Thu, 26 Nov 2026 12:00:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/foto-no-curriculo-e-obrigatorio.m4a",
      length: 7474133,
      type: "audio/x-m4a",
    },
    duration: "00:06:23",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "7c19f503-4e3a-49bd-831d-b873a24d5007",
    title: "Currículo para Porteiro: O Que Colocar no Objetivo e CBO | Applin Lê",
    descriptionHtml: `<p>Quem busca vaga de porteiro ou controlador de acesso sabe que a profissão mudou: hoje os condomínios exigem sistemas de CFTV, interfonia e livro de ocorrências. Veja como montar seu currículo.</p><p><br></p><p>Neste ensaio do Applin Lê, Dora Ramos investiga a rotina das portarias modernas, a distinção legal do CBO 5174 em relação à vigilância armada, a disponibilidade para escalas 12x36 e como transmitir confiança imediata para síndicos e administradoras.</p><p><br></p><p>📥 3 MODELOS PRONTOS DE CURRÍCULO PARA PORTEIRO:</p><p>Baixe os modelos gratuitos em Word e PDF:</p><p>https://applin.com.br/blog/curriculo-para-porteiro?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep07_porteiro</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - Abertura Applin Lê &amp; A Sentinela da Confiança</p><p>01:15 - A Grande Mudança: Da Portaria Antiga ao Sistema Digital</p><p>02:30 - CBO 5174: Porteiro não é Vigilante Armado</p><p>03:50 - O Objetivo Profissional em 2 Linhas Claras</p><p>05:10 - Como Descrever a Rotina: CFTV, Interfonia e Encomendas</p><p>06:30 - A Disponibilidade para Escalas 12x36 e Noturno</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-para-porteiro?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep07_porteiro",
    pubDate: "Thu, 26 Nov 2026 13:00:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-porteiro.m4a",
      length: 7877175,
      type: "audio/x-m4a",
    },
    duration: "00:06:44",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "1f83c072-a9b5-4a6c-9154-e024b81c6008",
    title: "Currículo para Operador de Caixa: O Que Colocar no Objetivo | Applin Lê",
    descriptionHtml: `<p>Disputar vaga de operador de caixa em supermercados ou farmácias gera dúvidas: o que colocar no objetivo e como falar de fechamento de caixa sem medo? Veja o passo a passo.</p><p><br></p><p>Neste ensaio do Applin Lê, Dora Ramos investiga a rotina da frente de caixa (CBO 4211), manuseio seguro de valores (dinheiro, cartões e Pix), sangria e fechamento, e como quem busca o primeiro emprego pode comprovar precisão e honestidade.</p><p><br></p><p>📥 MODELO PRONTO DE OPERADOR DE CAIXA:</p><p>Baixe o modelo formatado para copiar no celular:</p><p>https://applin.com.br/blog/curriculo-operador-de-caixa?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep08_caixa</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - Abertura Applin Lê &amp; A Linha de Frente do Comércio</p><p>01:15 - A Responsabilidade Real: Sangria, Troco e Fechamento</p><p>02:30 - CBO 4211: O Que o Varejo Realmente Procura</p><p>03:45 - O Objetivo Profissional em 2 Linhas Claras</p><p>05:00 - Como Descrever Sistemas de Frente de Caixa (PDV)</p><p>06:15 - Primeiro Emprego ou Transição: Valorizando Habilidades</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-operador-de-caixa?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep08_caixa",
    pubDate: "Thu, 26 Nov 2026 14:00:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/curriculo-operador-de-caixa.m4a",
      length: 6860263,
      type: "audio/x-m4a",
    },
    duration: "00:05:54",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "5d40a1b8-3e91-4c75-802e-c751e9487009",
    title: "Currículo para Eletricista: O Que Colocar no Objetivo e NR-10 | Applin Lê",
    descriptionHtml: `<p>Quem disputa vagas de eletricista predial, residencial ou industrial sabe que a segurança vem antes de tudo. Veja como montar um currículo técnico sem erros.</p><p><br></p><p>Neste ensaio do Applin Lê, Dora Ramos investiga o que os encarregados de obras e gestores de manutenção procuram, como comprovar a NR-10 e NR-35, a correta classificação no CBO 7156 e como autônomos podem comprovar experiência prática.</p><p><br></p><p>📥 3 MODELOS DE CURRÍCULO DE ELETRICISTA:</p><p>Baixe gratuitamente os modelos prontos:</p><p>https://applin.com.br/blog/curriculo-para-eletricista?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep09_eletricista</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - Abertura Applin Lê &amp; A Responsabilidade do Eletricista</p><p>01:20 - O Requisito Inegociável: NR-10 Básica e Reciclagem</p><p>02:45 - CBO 7156: Eletricista Predial vs Eletricista Industrial</p><p>04:00 - O Objetivo Profissional em 2 Linhas Técnicas</p><p>05:15 - Ferramental e Instrumentos de Medição (Multímetro e Alicate)</p><p>06:30 - Como Autônomos Podem Comprovar Instalações Residenciais</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-para-eletricista?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep09_eletricista",
    pubDate: "Thu, 26 Nov 2026 15:00:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-eletricista.m4a",
      length: 6640744,
      type: "audio/x-m4a",
    },
    duration: "00:05:42",
    explicit: false,
    episodeType: "full",
  },
  {
    guid: "8a6c4b29-19d4-4f82-a735-d812f4095010",
    title: "Currículo para Cuidador de Idosos: O Que Colocar no Objetivo | Applin Lê",
    descriptionHtml: `<p>Cuidar de uma pessoa idosa exige paciência e responsabilidade. Mas o que colocar no currículo para transmitir segurança para famílias e clínicas geriátricas? Veja o passo a passo.</p><p><br></p><p>Neste ensaio do Applin Lê, Dora Ramos investiga a rotina do CBO 5162, a fronteira legal inegociável com a enfermagem, como descrever apoio à higiene, prevenção de quedas e administração de remédios por via oral, e o valor das referências de famílias anteriores.</p><p><br></p><p>📥 MODELO PRONTO PARA CUIDADOR DE IDOSOS:</p><p>Acesse o modelo completo para copiar no seu celular:</p><p>https://applin.com.br/blog/curriculo-cuidador-de-idosos?utm_source=spotify&amp;utm_medium=podcast&amp;utm_campaign=applin_le&amp;utm_content=ep10_cuidador</p><p><br></p><p>⏱️ CAPÍTULOS DO ENSAIO:</p><p>00:00 - Abertura Applin Lê &amp; A Nobreza do Cuidado</p><p>01:20 - O Que o Cuidador Faz: Higiene, Remédios e Mobilidade</p><p>02:40 - A Fronteira Legal com a Enfermagem (O Que Nunca Colocar)</p><p>04:00 - CBO 5162 e o Objetivo Profissional em 2 Linhas</p><p>05:25 - Escalas de Trabalho: Plantão Domiciliar 12x36 e 24h</p><p>06:45 - A Força das Cartas de Referência de Famílias Anteriores</p><p><br></p><p>FICHA TÉCNICA:</p><p>Narrado por: Dora Ramos</p><p>Pesquisa e Redação: Equipe Editorial Applin Carreiras</p><p>Portal Oficial: https://applin.com.br</p>`,
    link: "https://applin.com.br/blog/curriculo-cuidador-de-idosos?utm_source=spotify&utm_medium=podcast&utm_campaign=applin_le&utm_content=ep10_cuidador",
    pubDate: "Thu, 26 Nov 2026 16:00:00 GMT",
    enclosure: {
      url: "https://cdn.applin.com.br/podcast/episodes/curriculo-cuidador-de-idosos.m4a",
      length: 7201995,
      type: "audio/x-m4a",
    },
    duration: "00:06:11",
    explicit: false,
    episodeType: "full",
  },
];

/**
 * Normaliza datas para o padrão RFC 822 (GMT).
 */
export function formatRfc822Date(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) {
    throw new Error(`Data inválida para formato RFC 822: ${dateInput}`);
  }
  return d.toUTCString();
}

/**
 * Validador de integridade dos episódios antes de gerar o XML.
 */
export function validateEpisodes(episodes: PodcastFeedEpisode[]): void {
  if (!episodes || episodes.length === 0) {
    throw new Error("A lista de episódios para o feed RSS não pode estar vazia.");
  }

  const seenGuids = new Set<string>();
  for (const ep of episodes) {
    if (!ep.guid || typeof ep.guid !== "string") {
      throw new Error(`Episódio "${ep.title}" não possui GUID válido.`);
    }
    if (seenGuids.has(ep.guid)) {
      throw new Error(`GUID duplicado detectado no feed: ${ep.guid}`);
    }
    seenGuids.add(ep.guid);

    if (!ep.title || ep.title.trim().length === 0) {
      throw new Error(`Episódio com GUID ${ep.guid} possui título vazio.`);
    }

    if (!ep.enclosure || !ep.enclosure.url) {
      throw new Error(`Episódio "${ep.title}" não possui URL de enclosure válida.`);
    }

    if (typeof ep.enclosure.length !== "number" || ep.enclosure.length <= 0) {
      throw new Error(`Episódio "${ep.title}" possui enclosure length inválido (${ep.enclosure.length}).`);
    }

    if (!ep.duration || !ep.duration.includes(":")) {
      throw new Error(`Episódio "${ep.title}" possui duração em formato inválido (${ep.duration}).`);
    }
  }

  // Verifica presença obrigatória dos 3 GUIDs legados
  const legacyValues = Object.values(MANDATORY_LEGACY_GUIDS);
  for (const legacyGuid of legacyValues) {
    if (!seenGuids.has(legacyGuid)) {
      throw new Error(`GUID legado obrigatório ausente no feed: ${legacyGuid}`);
    }
  }
}

/**
 * Escapa caracteres reservados do XML (&, <, >) mantendo entidades já escapadas.
 */
export function escapeXml(str: string): string {
  return str
    .replace(/&(?!(amp|lt|gt|quot|apos);)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Converte HTML/texto para sumário limpo (sem tags) se necessário.
 */
function cleanSummaryText(html: string): string {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Gera a string XML completa do Feed RSS 2.0 com suporte nativo às extensões iTunes Podcast.
 */
export function generatePodcastRssFeed(
  episodes: PodcastFeedEpisode[] = APPLIN_LE_FEED_EPISODES,
  channel: PodcastChannelMetadata = DEFAULT_APPLIN_LE_CHANNEL,
  lastBuildDate?: string | Date
): string {
  // Valida integridade e presença dos GUIDs legados
  validateEpisodes(episodes);

  // Ordena os episódios em ordem cronológica decrescente (mais recente primeiro)
  // Padrão obrigatório para agregadores de podcast (Spotify, Apple Podcasts, Amazon Music)
  const sortedEpisodes = [...episodes].sort(
    (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
  );

  const buildDateStr = formatRfc822Date(lastBuildDate || new Date());

  const itemsXml = sortedEpisodes
    .map((ep) => {
      const pubDateRfc822 = formatRfc822Date(ep.pubDate);
      const summaryText = ep.summaryText || cleanSummaryText(ep.descriptionHtml);
      const epImage = escapeXml(ep.imageUrl || channel.imageUrl);
      const epAuthor = ep.author || channel.author;
      const epType = ep.episodeType || "full";
      const isExplicit = ep.explicit ?? channel.explicit;
      const escapedLink = escapeXml(ep.link);
      const escapedEnclosureUrl = escapeXml(ep.enclosure.url);

      return `\t\t<item>
\t\t\t<title><![CDATA[${ep.title}]]></title>
\t\t\t<description><![CDATA[${ep.descriptionHtml}]]></description>
\t\t\t<link>${escapedLink}</link>
\t\t\t<guid isPermaLink="false">${ep.guid}</guid>
\t\t\t<dc:creator><![CDATA[${epAuthor}]]></dc:creator>
\t\t\t<pubDate>${pubDateRfc822}</pubDate>
\t\t\t<enclosure url="${escapedEnclosureUrl}" length="${ep.enclosure.length}" type="${ep.enclosure.type}"/>
\t\t\t<itunes:summary><![CDATA[${summaryText}]]></itunes:summary>
\t\t\t<itunes:explicit>${isExplicit ? "true" : "false"}</itunes:explicit>
\t\t\t<itunes:duration>${ep.duration}</itunes:duration>
\t\t\t<itunes:image href="${epImage}"/>
\t\t\t<itunes:episodeType>${epType}</itunes:episodeType>
\t\t</item>`;
    })
    .join("\n");

  const subCategoryXml = channel.subCategory
    ? `\n\t\t\t<itunes:category text="${channel.subCategory}"/>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom" version="2.0" xmlns:podcast="https://podcastindex.org/namespace/1.0" xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd" xmlns:psc="http://podlove.org/simple-chapters">
\t<channel>
\t\t<title><![CDATA[${channel.title}]]></title>
\t\t<description><![CDATA[${channel.description}]]></description>
\t\t<link>${escapeXml(channel.link)}</link>
\t\t<generator>Applin Podcast Engine</generator>
\t\t<lastBuildDate>${buildDateStr}</lastBuildDate>
\t\t<atom:link href="${escapeXml(channel.feedUrl)}" rel="self" type="application/rss+xml"/>
\t\t<author><![CDATA[${channel.author}]]></author>
\t\t<copyright><![CDATA[${channel.copyright}]]></copyright>
\t\t<language><![CDATA[${channel.language}]]></language>
\t\t<itunes:author>${channel.author}</itunes:author>
\t\t<itunes:summary><![CDATA[${channel.description}]]></itunes:summary>
\t\t<itunes:type>${channel.type || "episodic"}</itunes:type>
\t\t<itunes:owner>
\t\t\t<itunes:name>${channel.ownerName}</itunes:name>
\t\t\t<itunes:email>${channel.ownerEmail}</itunes:email>
\t\t</itunes:owner>
\t\t<itunes:explicit>${channel.explicit ? "true" : "false"}</itunes:explicit>
\t\t<itunes:category text="${channel.category}">${subCategoryXml}
\t\t</itunes:category>
\t\t<itunes:image href="${escapeXml(channel.imageUrl)}"/>
\t\t<podcast:locked owner="${channel.ownerEmail}">no</podcast:locked>
\t\t<podcast:guid>c7a52e90-e51c-4b69-80b6-410a8c2794eb</podcast:guid>
${itemsXml}
\t</channel>
</rss>`;
}
