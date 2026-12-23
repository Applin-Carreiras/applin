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
 * Custo R$ 0 de IA — executada antes do pedido de e-mail e do Pix.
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
    /\b(\d+\s?%|\+\s?\d+|r\$\s?\d+|\d+\s?(clientes|vendas|anos|pessoas|equipe|unidades|entregas|projetos|chamados))\b/i.test(
      lower
    );
  const hasVagueClichés =
    /\b(proativo|dinamico|dedicado|facilidade de aprendizado|trabalho em equipe|em busca de oportunidade|crescer junto)\b/.test(
      lower
    );
  const hasDates = /\b(19|20)\d{2}\b/.test(lower);
  const hasActionVerbs =
    /\b(gerenciei|coordenei|reduzi|aumentei|implantei|atendi|controlei|operei|organizei|liderando|responsavel por|desenvolvi|vendi|negociei)\b/.test(
      lower
    );

  const detectedSectionsCount = [
    hasExperienceSection,
    hasEducationSection,
    hasSkillsSection,
  ].filter(Boolean).length;

  // Cálculo determinístico dos 4 pilares
  let atsScore = 54;
  if (wordCount >= 140 && wordCount <= 900) atsScore += 14;
  else if (wordCount >= 80) atsScore += 6;
  if (hasExperienceSection) atsScore += 10;
  if (hasEducationSection) atsScore += 6;
  if (hasDates) atsScore += 6;
  if (!hasEmail || !hasPhone) atsScore -= 10;
  atsScore = clamp(atsScore, 38, 86);

  let keywordsScore = 52;
  if (hasSkillsSection) keywordsScore += 14;
  if (wordCount >= 220) keywordsScore += 8;
  if (targetJobHint && targetJobHint.trim().length >= 3) {
    const tokens = targetJobHint
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\W+/)
      .filter((t) => t.length >= 4);
    const matched = tokens.filter((t) => lower.includes(t)).length;
    if (tokens.length > 0) {
      keywordsScore += Math.round((matched / tokens.length) * 18) - 6;
    }
  }
  keywordsScore = clamp(keywordsScore, 40, 84);

  let impactScore = 48;
  if (hasMetrics) impactScore += 20;
  if (hasActionVerbs) impactScore += 10;
  if (hasVagueClichés) impactScore -= 8;
  impactScore = clamp(impactScore, 36, 84);

  let clarityScore = 58;
  if (hasEmail && hasPhone) clarityScore += 18;
  else if (hasEmail || hasPhone) clarityScore += 8;
  if (estimatedPages <= 2) clarityScore += 10;
  if (hasDates) clarityScore += 4;
  clarityScore = clamp(clarityScore, 42, 92);

  const estimatedScore = clamp(
    atsScore * 0.3 + keywordsScore * 0.25 + impactScore * 0.25 + clarityScore * 0.2,
    42,
    84
  );

  const scoreTier: LocalScoreTier =
    estimatedScore >= 85 ? "forte" : estimatedScore >= 70 ? "bom" : "risco";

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
          ? "Há blocos que sistemas de triagem podem ler fora de ordem."
          : "Estrutura base legível, com pontos de organização a conferir.",
      lockedHint: "Mapeamento completo no relatório pago",
    },
    {
      id: "keywords",
      title: "2. Palavras-chave e contexto",
      score: keywordsScore,
      status: kwMeta.status,
      statusLabel: kwMeta.label,
      freeSummary: targetJobHint?.trim()
        ? `Comparação com "${targetJobHint.trim().slice(0, 40)}" disponível no relatório completo.`
        : "Informe uma vaga ou cargo desejado para comparar os termos do seu currículo.",
      lockedHint: "Termos e lacunas para a vaga no relatório pago",
    },
    {
      id: "impact",
      title: "3. Descrição das experiências",
      score: impactScore,
      status: impMeta.status,
      statusLabel: impMeta.label,
      freeSummary: hasMetrics
        ? "O texto cita alguns números, mas há espaço para deixar os resultados mais claros."
        : "As atividades estão descritas de forma geral, com poucos dados concretos.",
      lockedHint: "Orientações práticas de ajuste no relatório pago",
    },
    {
      id: "clarity",
      title: "4. Organização e dados de contato",
      score: clarityScore,
      status: clrMeta.status,
      statusLabel: clrMeta.label,
      freeSummary:
        hasEmail && hasPhone
          ? "Tamanho do arquivo e dados de contato principais identificados."
          : "Falta padronizar telefone, e-mail ou blocos principais de leitura.",
      lockedHint: "Ajustes de clareza e estrutura no relatório pago",
    },
  ];

  // Sinal técnico objetivo sem entregar fórmula de reescrita
  let freeFix: LocalFreeFix;
  if (!hasEmail || !hasPhone) {
    freeFix = {
      problem:
        "Seus dados de contato (telefone/WhatsApp ou e-mail) não foram detectados com clareza no texto.",
      howToFix:
        "O relatório completo indica exatamente o que ajustar no cabeçalho para evitar falhas de leitura.",
    };
  } else if (hasVagueClichés || !hasMetrics) {
    freeFix = {
      problem:
        "As experiências trazem poucos números ou resultados concretos verificáveis.",
      howToFix:
        "O relatório completo mostra os 3 ajustes prioritários para deixar suas realizações mais objetivas.",
    };
  } else if (!hasSkillsSection) {
    freeFix = {
      problem:
        "Não foi identificado um bloco separado de Habilidades ou Ferramentas no arquivo.",
      howToFix:
        "O relatório completo orienta onde e como organizar suas habilidades sem inventar informações.",
    };
  } else {
    freeFix = {
      problem:
        "O texto do arquivo foi extraído com sucesso e possui os blocos principais identificados.",
      howToFix:
        "O relatório completo avalia a clareza de cada trecho e a aderência à vaga desejada.",
    };
  }

  const lockedIssues: LocalLockedIssue[] = [
    {
      title: "Nota Applin de leitura (0 a 100)",
      subtitle: "Pontuação geral e diagnóstico individual do seu currículo",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "Pontos fortes identificados no histórico",
      subtitle: "O que já funciona bem e deve ser mantido no seu arquivo",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "3 ajustes prioritários acionáveis",
      subtitle: "O que mudar primeiro e como adaptar os trechos reais",
      ctaLabel: "Incluído no relatório",
    },
    {
      title: "Comparação com a vaga desejada",
      subtitle: "Requisitos atendidos e lacunas honestas para o cargo",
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

  const attentionPoints: string[] = [];
  if (!hasEmail || !hasPhone) {
    attentionPoints.push(
      "Dados de contato incompletos ou fora do padrão de leitura"
    );
  }
  if (!hasExperienceSection) {
    attentionPoints.push(
      "Bloco de experiência profissional pouco explícito para triagem"
    );
  }
  if (!hasSkillsSection) {
    attentionPoints.push(
      "Falta seção clara de habilidades/ferramentas para palavras-chave"
    );
  }
  if (wordCount < 140) {
    attentionPoints.push(
      "Currículo curto, com pouco detalhamento de atividades"
    );
  } else if (wordCount > 900) {
    attentionPoints.push(
      "Currículo extenso, acima do padrão mais objetivo"
    );
  }
  if (attentionPoints.length === 0) {
    attentionPoints.push(
      "Falta medir a nota Applin e o alinhamento com os requisitos da vaga"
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
