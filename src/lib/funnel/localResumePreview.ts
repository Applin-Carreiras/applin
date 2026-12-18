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
  if (score >= 80) return { status: "good", label: "Bom" };
  if (score >= 58) return { status: "warning", label: "Médio" };
  return { status: "critical", label: "Crítico" };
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
      title: "1. Leitura por Robôs (ATS)",
      score: atsScore,
      status: atsMeta.status,
      statusLabel: atsMeta.label,
      freeSummary:
        atsScore < 65
          ? "Detectamos trechos de estrutura que portais como Gupy e Kenoby podem embaralhar."
          : "Estrutura base legível, mas há blocos que podem perder pontos na triagem automática.",
      lockedHint: "Posição exata do erro e como reorganizar o layout",
    },
    {
      id: "keywords",
      title: "2. Palavras-Chave da Área",
      score: keywordsScore,
      status: kwMeta.status,
      statusLabel: kwMeta.label,
      freeSummary: targetJobHint?.trim()
        ? `Faltam termos essenciais buscados por recrutadores para "${targetJobHint.trim().slice(0, 40)}".`
        : "Faltam termos técnicos e palavras-chave buscados por recrutadores na sua função.",
      lockedHint: "Lista completa das palavras-chave ausentes",
    },
    {
      id: "impact",
      title: "3. Impacto e Resultados",
      score: impactScore,
      status: impMeta.status,
      statusLabel: impMeta.label,
      freeSummary: hasMetrics
        ? "Você citou alguns números, mas suas experiências ainda podem destacar mais resultado."
        : "Suas experiências estão descritas como tarefas genéricas, sem números ou impacto claro.",
      lockedHint: "Sugestão de reescrita Antes → Depois pronta para copiar",
    },
    {
      id: "clarity",
      title: "4. Clareza e Erros de RH",
      score: clarityScore,
      status: clrMeta.status,
      statusLabel: clrMeta.label,
      freeSummary:
        hasEmail && hasPhone
          ? "Tamanho do arquivo e dados de contato principais estão adequados."
          : "Falta padronizar telefone/e-mail ou ordem das seções para leitura em 6 segundos.",
      lockedHint: "Ajustes finos de verbos de ação, datas e resumo",
    },
  ];

  // 1 ajuste real liberado gratuitamente
  let freeFix: LocalFreeFix;
  if (!hasEmail || !hasPhone) {
    freeFix = {
      problem:
        "Seus dados de contato (telefone/WhatsApp ou e-mail) não foram detectados com clareza no topo do texto.",
      howToFix:
        'Coloque na primeira linha abaixo do seu nome, em texto simples (sem tabela ou caixa de texto): "Cidade - UF | (DDD) 9XXXX-XXXX | seuemail@dominio.com".',
    };
  } else if (hasVagueClichés || !hasMetrics) {
    freeFix = {
      problem:
        'Seu currículo usa descrições genéricas ou sem números de volume/resultado (ex.: tarefas soltas sem mostrar escala).',
      howToFix:
        'Substitua frases vagas por uma fórmula direta: "[Cargo/Ação] em [Área/Ferramenta], atendendo [volume/rotina] com foco em [resultado entregue]".',
    };
  } else if (!hasSkillsSection) {
    freeFix = {
      problem:
        "Não encontramos uma seção explícita de Habilidades / Ferramentas para o robô indexar suas palavras-chave.",
      howToFix:
        'Crie um bloco curto chamado "Habilidades e Ferramentas" logo após as experiências listando sistemas, equipamentos, CNH ou rotinas da sua área.',
    };
  } else {
    freeFix = {
      problem:
        "Alguns títulos de seção e verbos iniciais podem ficar mais diretos para a triagem em 6 segundos do recrutador.",
      howToFix:
        'Use títulos padrão ("Resumo Profissional", "Experiência Profissional", "Formação") e inicie cada tópico com verbos de ação concretos.',
    };
  }

  const lockedIssues: LocalLockedIssue[] = [
    {
      title: "Erro Crítico #2: Estrutura e leitura ATS na Gupy/Kenoby",
      subtitle:
        "Mapeamento dos blocos e formatações que reduzem sua nota na triagem automática",
      ctaLabel: "Desbloquear correção",
    },
    {
      title: "Erro Crítico #3: Palavras-chave de alta busca ausentes",
      subtitle:
        "Lista dos termos exatos que os filtros das empresas procuram para o seu perfil",
      ctaLabel: "Ver lista completa",
    },
    {
      title: "Melhoria de Impacto #4: Reescrita Antes → Depois",
      subtitle:
        "Exemplos práticos prontos para copiar e destacar resultados reais nas suas experiências",
      ctaLabel: "Ver textos prontos",
    },
    {
      title: "Alerta de RH #5: Ordem das seções, datas e leitura em 6 segundos",
      subtitle:
        "Checklist final passo a passo para deixar seu PDF pronto para envio hoje",
      ctaLabel: "Ver passo a passo",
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
      "Currículo curto — pode estar faltando detalhamento de atividades"
    );
  } else if (wordCount > 900) {
    attentionPoints.push(
      "Currículo extenso — sistemas ATS priorizam objetividade"
    );
  }
  if (attentionPoints.length === 0) {
    attentionPoints.push(
      "Falta medir a nota ATS real e o alinhamento com os requisitos da sua vaga"
    );
  }

  const criticalCount = Math.max(5, Math.min(8, lockedIssues.length + attentionPoints.length));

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
