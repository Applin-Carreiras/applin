export interface PostOpeningBannerConfig {
  id: "curriculo" | "clt";
  desktopSrc: string;
  mobileSrc: string;
  alt: string;
  eyebrow: string;
  headline: string;
  ctaLabel: string;
  href: string;
}

export interface InlineActionCardConfig {
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
}

export interface InlineCalloutConfig {
  label: string;
  linkText: string;
  href: string;
}

export interface ArticleFunnelKit {
  openingBanner: PostOpeningBannerConfig;
  inlineAction: InlineActionCardConfig | null;
  inlineCallout: InlineCalloutConfig;
}

function isResumeRelatedTopic(slug: string, cluster?: string): boolean {
  const s = slug.toLowerCase();
  const c = (cluster ?? "").toLowerCase();
  if (c.includes("oficios")) return true;
  return /(curriculo|entrevista|vaga|ats|gupy|kenoby|whatsapp|trabalho-autonomo)/.test(
    s
  );
}

function isCltRightsArticle(slug: string, cluster?: string): boolean {
  const s = slug.toLowerCase();
  const c = (cluster ?? "").toLowerCase();
  if (
    c.includes("direito") ||
    c.includes("dinheiro") ||
    c.includes("negocio") ||
    c.includes("mei")
  ) {
    return true;
  }
  return /(inss|rescisao|demissao|seguro-desemprego|clt|salario|pis|pasep|fgts|ferias|13-salario|mei|escala-6x1)/.test(
    s
  );
}

function resolveCltToolTarget(slug: string): {
  href: string;
  title: string;
  description: string;
  ctaLabel: string;
} {
  const s = slug.toLowerCase();
  if (s.includes("seguro-desemprego")) {
    return {
      href: "/ferramentas/calculadora-seguro-desemprego",
      title: "Calculadora de Seguro-Desemprego Grátis",
      description:
        "Simule em segundos quantas parcelas e qual valor você pode receber sem precisar de cadastro.",
      ctaLabel: "Simular agora",
    };
  }
  if (s.includes("inss") || s.includes("salario")) {
    return {
      href: "/ferramentas/calculadora-salario-liquido-clt",
      title: "Calculadora de Salário Líquido e INSS",
      description:
        "Confira os descontos atualizados de INSS e IRPF direto no navegador, sem custo.",
      ctaLabel: "Calcular grátis",
    };
  }
  if (s.includes("mei")) {
    return {
      href: "/ferramentas/simulador-clt-x-mei",
      title: "Simulador CLT x MEI",
      description:
        "Compare quanto sobra no bolso em cada regime antes de aceitar uma proposta.",
      ctaLabel: "Comparar regimes",
    };
  }
  return {
    href: "/ferramentas/calculadora-rescisao-clt",
    title: "Calculadora de Rescisão CLT Grátis",
    description:
      "Estime saldo de salário, aviso prévio, férias, 13º e multa do FGTS sem cadastro.",
    ctaLabel: "Calcular rescisão",
  };
}

/**
 * Resolve o kit de topo de funil estilo RD Station para um artigo editorial.
 * Conecta cada cluster à ferramenta gratuita correspondente e à análise de currículo.
 */
export function resolveArticleFunnelKit(input: {
  slug: string;
  cluster?: string;
  type?: "article" | "guide" | "news";
}): ArticleFunnelKit {
  const utm = `utm_source=artigo&utm_campaign=${encodeURIComponent(input.slug)}`;

  if (isCltRightsArticle(input.slug, input.cluster)) {
    const tool = resolveCltToolTarget(input.slug);
    return {
      openingBanner: {
        id: "clt",
        desktopSrc: "/banners/banner-clt-desktop.webp",
        mobileSrc: "/banners/banner-clt-mobile.webp",
        alt: "Simule seus direitos trabalhistas gratuitamente nas calculadoras do Applin",
        eyebrow: "Ferramenta gratuita Applin",
        headline: tool.title,
        ctaLabel: tool.ctaLabel,
        href: `${tool.href}?${utm}&utm_medium=banner_pos_abertura`,
      },
      inlineAction: {
        title: `${tool.title}:`,
        description: tool.description,
        ctaLabel: tool.ctaLabel,
        href: `${tool.href}?${utm}&utm_medium=card_inline`,
      },
      inlineCallout: {
        label: "Quer atualizar seu currículo durante a transição?",
        linkText:
          "Monte seu currículo em 1 coluna grátis em PDF e Word no navegador.",
        href: `/ferramentas/gerador-curriculo-ats?${utm}&utm_medium=callout_inline`,
      },
    };
  }

  if (input.type === "news" && !isResumeRelatedTopic(input.slug, input.cluster)) {
    return {
      openingBanner: {
        id: "clt",
        desktopSrc: "/banners/banner-clt-desktop.webp",
        mobileSrc: "/banners/banner-clt-mobile.webp",
        alt: "Explore as ferramentas gratuitas de carreira e trabalho do Applin",
        eyebrow: "Ferramentas gratuitas Applin",
        headline: "Calculadoras trabalhistas, consulta CBO e currículo grátis",
        ctaLabel: "Explorar ferramentas",
        href: `/ferramentas?${utm}&utm_medium=banner_pos_abertura`,
      },
      inlineAction: null,
      inlineCallout: {
        label: "Acompanhe os números do mercado de trabalho:",
        linkText:
          "Veja salário mínimo, desemprego e indicadores atualizados do Brasil.",
        href: `/indicadores?${utm}&utm_medium=callout_inline`,
      },
    };
  }

  return {
    openingBanner: {
      id: "curriculo",
      desktopSrc: "/banners/banner-curriculo-desktop.webp",
      mobileSrc: "/banners/banner-curriculo-mobile.webp",
      alt: "Crie seu currículo em PDF e Word grátis no Gerador ATS do Applin",
      eyebrow: "Ferramenta gratuita sem cadastro",
      headline: "Gerador de Currículo ATS em PDF e Word",
      ctaLabel: "Criar currículo grátis",
      href: `/ferramentas/gerador-curriculo-ats?${utm}&utm_medium=banner_pos_abertura`,
    },
    inlineAction: {
      title: "Já tem um currículo pronto?",
      description:
        "Confira grátis se o arquivo está legível e veja 3 ajustes prioritários por R$ 9,90 no Pix.",
      ctaLabel: "Verificar currículo",
      href: `/servicos/analisar-curriculo?${utm}&utm_medium=card_inline`,
    },
    inlineCallout: {
      label: "Vai enviar o currículo pelo celular?",
      linkText:
        "Use nosso gerador de mensagens prontas para WhatsApp e copie em 1 clique.",
      href: `/ferramentas/gerador-mensagem-whatsapp?${utm}&utm_medium=callout_inline`,
    },
  };
}
