export type LocalPillarStatus = "critical" | "warning" | "good";
export type LocalScoreTier = "forte" | "bom" | "risco";

export interface LocalPillarDiagnostic {
  id: "ats" | "keywords" | "impact" | "clarity";
  title: string;
  score: number;
  status: LocalPillarStatus;
  statusLabel: string;
  freeSummary: string;
  lockedHint: string;
}

export interface LocalFreeFix {
  problem: string;
  howToFix: string;
  hasIssue: boolean;
}

export interface LocalLockedIssue {
  title: string;
  subtitle: string;
  ctaLabel: string;
}

export interface LocalTechnicalPreview {
  filename: string;
  wordCount: number;
  estimatedPages: number;
  hasEmail: boolean;
  hasPhone: boolean;
  hasExperienceSection: boolean;
  hasEducationSection: boolean;
  hasSkillsSection: boolean;
  detectedSectionsCount: number;
  detectedBlocks: string[];
  highlights: string[];
  attentionPoints: string[];
  estimatedScore: number;
  scoreTier: LocalScoreTier;
  criticalCount: number;
  pillars: LocalPillarDiagnostic[];
  freeFix: LocalFreeFix;
  lockedIssues: LocalLockedIssue[];
}

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function toStatus(score: number): { status: LocalPillarStatus; label: string } {
  if (score >= 78) return { status: "good", label: "Boa" };
  if (score >= 58) return { status: "warning", label: "Atenção" };
  return { status: "critical", label: "Precisa melhorar" };
}

/**
 * Leitura técnica local e determinística do texto já extraído no navegador.
 * Custo R$ 0 de IA — executada antes do checkout e do Pix.
 *
 * Regras V1:
 * - Permite resultado sem problemas detectados (zero defeitos artificiais).
 * - Não penaliza ausência de vaga.
 * - Sem teto artificial de 84 pontos.
 * - Diferencia explicitamente "não identificado na leitura automática" de "ausente".
 * - Todos os diagnósticos são fundamentados no conteúdo real extraído do currículo.
 */
export function buildLocalTechnicalPreview(
  extractedText: string,
  filename: string,
  targetJobHint?: string
): LocalTechnicalPreview {
  const normalized = extractedText.replace(/\s+/g, " ").trim();
  const words = normalized ? normalized.split(/\s+/) : [];
  const wordCount = words.length;
  const estimatedPages = Math.max(1, Math.min(6, Math.ceil(wordCount / 380)));

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized);
  const hasPhone =
    /(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9\s?)?\d{4}[-.\s]?\d{4}/.test(
      normalized
    );

  const lower = normalized
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  const hasExperienceSection =
    /\b(experiencia|historico profissional|trajetoria|atuacao|cargos|empregos?)\b/.test(
      lower
    );
  const hasEducationSection =
    /\b(formacao|escolaridade|ensino medio|ensino superior|graduacao|tecnico|cursos?)\b/.test(
      lower
    );
  const hasSkillsSection =
    /\b(habilidades|competencias|conhecimentos|ferramentas|sistemas|cnh|certificacoes)\b/.test(
      lower
    );

  const hasMetrics =
    /\b(\d+\s?%|\+\s?\d+|r\$\s?\d+|\d+\s?(clientes|vendas|anos|pessoas|equipe|unidades|entregas|projetos|chamados|atendimentos|pedidos|pacientes|alunos|processos))\b/i.test(
      lower
    );
  const hasVagueCliches =
    /\b(proativo|dinamico|dedicado|facilidade de aprendizado|trabalho em equipe|em busca de oportunidade|crescer junto)\b/.test(
      lower
    );
  const hasDates = /\b(19|20)\d{2}\b/.test(lower);
  const hasActionVerbs =
    /\b(gerenciei|coordenei|reduzi|aumentei|implantei|atendi|controlei|operei|organizei|liderando|responsavel por|desenvolvi|vendi|negociei|realizei|executei|administrei|conduzi)\b/.test(
      lower
    );

  const detectedSectionsCount = [
    hasExperienceSection,
    hasEducationSection,
    hasSkillsSection,
  ].filter(Boolean).length;

  const detectedBlocks: string[] = [];
  if (hasEmail || hasPhone) detectedBlocks.push("Contato");
  if (hasExperienceSection) detectedBlocks.push("Experiência");
  if (hasEducationSection) detectedBlocks.push("Formação");
  if (hasSkillsSection) detectedBlocks.push("Habilidades");

  // Cálculo determinístico sem teto artificial de 84 pontos e sem penalização por falta de vaga
  let atsScore = 60;
  if (wordCount >= 140 && wordCount <= 900) atsScore += 16;
  else if (wordCount >= 80) atsScore += 8;
  if (hasExperienceSection) atsScore += 10;
  if (hasEducationSection) atsScore += 8;
  if (hasDates) atsScore += 6;
  if (!hasEmail && !hasPhone) atsScore -= 16;
  else if (!hasEmail || !hasPhone) atsScore -= 8;
  atsScore = clamp(atsScore, 35, 100);

  let keywordsScore = 64;
  if (hasSkillsSection) keywordsScore += 18;
  if (wordCount >= 200) keywordsScore += 12;
  if (hasExperienceSection) keywordsScore += 6;
  if (targetJobHint && targetJobHint.trim().length >= 3) {
    const tokens = targetJobHint
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\W+/)
      .filter((t) => t.length >= 4);
    const matched = tokens.filter((t) => lower.includes(t)).length;
    if (tokens.length > 0) {
      keywordsScore = clamp(
        58 + Math.round((matched / tokens.length) * 42),
        45,
        100
      );
    }
  }
  keywordsScore = clamp(keywordsScore, 40, 100);

  let impactScore = 54;
  if (hasMetrics) impactScore += 26;
  if (hasActionVerbs) impactScore += 14;
  if (hasDates) impactScore += 6;
  if (hasVagueCliches) impactScore -= 8;
  impactScore = clamp(impactScore, 36, 100);

  let clarityScore = 62;
  if (hasEmail && hasPhone) clarityScore += 20;
  else if (hasEmail || hasPhone) clarityScore += 10;
  if (estimatedPages <= 2 && wordCount >= 120) clarityScore += 12;
  if (hasDates) clarityScore += 6;
  clarityScore = clamp(clarityScore, 40, 100);

  const estimatedScore = clamp(
    atsScore * 0.3 +
      keywordsScore * 0.25 +
      impactScore * 0.25 +
      clarityScore * 0.2,
    38,
    100
  );

  const scoreTier: LocalScoreTier =
    estimatedScore >= 82 ? "forte" : estimatedScore >= 64 ? "bom" : "risco";

  const atsMeta = toStatus(atsScore);
  const kwMeta = toStatus(keywordsScore);
  const impMeta = toStatus(impactScore);
  const clrMeta = toStatus(clarityScore);

  const pillars: LocalPillarDiagnostic[] = [
    {
      id: "ats",
      title: "1. Leitura automática do arquivo",
      score: atsScore,
      status: atsMeta.status,
      statusLabel: atsMeta.label,
      freeSummary:
        atsScore < 65
          ? "Alguns blocos essenciais não foram identificados na leitura automática."
          : "Texto extraído de forma legível, com estrutura base identificada.",
      lockedHint: "Revisão detalhada no relatório completo",
    },
    {
      id: "keywords",
      title: "2. Palavras-chave e contexto",
      score: keywordsScore,
      status: kwMeta.status,
      statusLabel: kwMeta.label,
      freeSummary: targetJobHint?.trim()
        ? `Você poderá comparar com "${targetJobHint.trim().slice(0, 40)}" no relatório completo.`
        : "Você pode incluir um cargo ou vaga opcional para comparar no relatório completo.",
      lockedHint: "Comparação com a vaga no relatório completo",
    },
    {
      id: "impact",
      title: "3. Descrição das experiências",
      score: impactScore,
      status: impMeta.status,
      statusLabel: impMeta.label,
      freeSummary: hasMetrics
        ? "Identificamos dados numéricos ou resultados concretos no texto extraído."
        : "Não identificamos números ou resultados concretos nas descrições das atividades.",
      lockedHint: "Sugestões práticas de melhoria no relatório completo",
    },
    {
      id: "clarity",
      title: "4. Organização e dados de contato",
      score: clarityScore,
      status: clrMeta.status,
      statusLabel: clrMeta.label,
      freeSummary:
        hasEmail && hasPhone
          ? "E-mail e telefone identificados na leitura automática."
          : "Não identificamos todos os dados de contato (e-mail e telefone) na leitura automática.",
      lockedHint: "Ajustes de clareza no relatório completo",
    },
  ];

  // 1 descoberta prática real fundamentada no conteúdo extraído (sem inventar defeito)
  let freeFix: LocalFreeFix;
  if (!hasEmail && !hasPhone) {
    freeFix = {
      hasIssue: true,
      problem:
        "Não identificamos e-mail nem telefone na leitura automática do texto. Eles podem estar ausentes ou dentro de cabeçalhos gráficos/imagens.",
      howToFix:
        "Coloque seu telefone (WhatsApp) e e-mail em texto simples logo no topo do currículo, fora de caixas de texto ou imagens, para facilitar o retorno de quem contrata.",
    };
  } else if (!hasEmail || !hasPhone) {
    const missingLabel = !hasEmail ? "endereço de e-mail" : "número de telefone";
    freeFix = {
      hasIssue: true,
      problem: `Não identificamos um ${missingLabel} na leitura automática do texto.`,
      howToFix: `Confira se o seu ${missingLabel} está escrito em texto simples no topo do documento, sem depender de ícones ou tabelas.`,
    };
  } else if (wordCount < 110) {
    freeFix = {
      hasIssue: true,
      problem: `O texto extraído tem apenas ${wordCount} palavras, o que pode deixar suas experiências resumidas demais para quem avalia.`,
      howToFix:
        "Descreva em 2 ou 3 linhas objetivas o que você fazia em cada função, citando ferramentas, rotina ou tipos de atividade que dominava.",
    };
  } else if (!hasExperienceSection) {
    freeFix = {
      hasIssue: true,
      problem:
        "Não identificamos um título claro de Experiência Profissional na leitura automática.",
      howToFix:
        'Use um título direto como "Experiência Profissional" (mesmo para trabalhos autônomos ou informais) para ajudar o recrutador a localizar seu histórico rapidamente.',
    };
  } else if (!hasMetrics || hasVagueCliches) {
    freeFix = {
      hasIssue: true,
      problem: !hasMetrics
        ? "Suas experiências descrevem atividades, mas não identificamos exemplos de resultados concretos ou volume de trabalho no texto."
        : "Encontramos expressões genéricas (como adjetivos pessoais) que podem ser trocadas por exemplos reais da sua rotina.",
      howToFix:
        "Sempre que souber esses dados reais, inclua ferramentas usadas no dia a dia, tipo de demanda que você resolvia e frequência ou volume aproximado do trabalho.",
    };
  } else if (!hasSkillsSection) {
    freeFix = {
      hasIssue: true,
      problem:
        "Não identificamos um bloco separado de Habilidades ou Conhecimentos na leitura automática.",
      howToFix:
        'Adicione uma seção curta chamada "Habilidades" listando ferramentas, sistemas ou competências práticas que você realmente domina.',
    };
  } else {
    freeFix = {
      hasIssue: false,
      problem:
        "Não detectamos problemas estruturais na leitura automática: o texto está legível, com contato e seções principais identificados.",
      howToFix:
        "Para deixar o currículo ainda mais direcionado, vale revisar se o resumo no topo destaca de forma objetiva o tipo de função que você busca hoje.",
    };
  }

  const lockedIssues: LocalLockedIssue[] = [
    {
      title: "Até 3 ajustes prioritários com sugestão pronta",
      subtitle: "Recomendações práticas fundamentadas no texto real do seu currículo",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "Dois pontos fortes identificados",
      subtitle: "O que já funciona bem no seu histórico e vale manter em destaque",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "Comparação opcional com a vaga",
      subtitle: "Requisitos atendidos e lacunas honestas quando você informa cargo ou vaga",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "Nota Applin (0 a 100) e cópia por e-mail",
      subtitle: "Diagnóstico completo para consultar quando quiser",
      ctaLabel: "Incluído no relatório",
    },
  ];

  // Campos de retrocompatibilidade para o FunnelChat (widget flutuante)
  const highlights: string[] = [
    `Texto legível para sistemas ATS (${wordCount} palavras, ~${estimatedPages} ${
      estimatedPages === 1 ? "página" : "páginas"
    })`,
  ];
  if (hasEmail && hasPhone) {
    highlights.push("E-mail e telefone detectados no arquivo");
  } else if (hasEmail || hasPhone) {
    highlights.push("Contato principal identificado no texto");
  }
  if (detectedSectionsCount >= 2) {
    highlights.push(
      `${detectedSectionsCount} de 3 blocos essenciais identificados (experiência, formação, habilidades)`
    );
  }

  // Permite lista vazia quando nenhum problema real for detectado
  const attentionPoints: string[] = [];
  if (!hasEmail || !hasPhone) {
    attentionPoints.push(
      "Dados de contato não identificados integralmente na leitura automática"
    );
  }
  if (!hasExperienceSection) {
    attentionPoints.push(
      "Bloco de experiência profissional não identificado com clareza na leitura automática"
    );
  }
  if (!hasSkillsSection) {
    attentionPoints.push(
      "Bloco separado de habilidades/ferramentas não identificado na leitura automática"
    );
  }
  if (wordCount < 110) {
    attentionPoints.push(
      "Currículo curto, com pouco detalhamento de atividades"
    );
  } else if (wordCount > 1000) {
    attentionPoints.push(
      "Currículo extenso, acima do padrão mais objetivo"
    );
  }

  const criticalCount = attentionPoints.length;

  return {
    filename,
    wordCount,
    estimatedPages,
    hasEmail,
    hasPhone,
    hasExperienceSection,
    hasEducationSection,
    hasSkillsSection,
    detectedSectionsCount,
    detectedBlocks,
    highlights,
    attentionPoints,
    estimatedScore,
    scoreTier,
    criticalCount,
    pillars,
    freeFix,
    lockedIssues,
  };
}
