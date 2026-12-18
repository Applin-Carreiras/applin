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
}

/**
 * Leitura técnica local e determinística do texto já extraído no navegador.
 * Custo R$ 0 de IA — executada antes do pedido de e-mail e do Pix.
 */
export function buildLocalTechnicalPreview(
  extractedText: string,
  filename: string
): LocalTechnicalPreview {
  const normalized = extractedText.replace(/\s+/g, " ").trim();
  const words = normalized ? normalized.split(/\s+/) : [];
  const wordCount = words.length;
  const estimatedPages = Math.max(1, Math.min(6, Math.ceil(wordCount / 380)));

  const hasEmail = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized);
  const hasPhone = /(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9\s?)?\d{4}[-.\s]?\d{4}/.test(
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

  const detectedSectionsCount = [
    hasExperienceSection,
    hasEducationSection,
    hasSkillsSection,
  ].filter(Boolean).length;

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
    attentionPoints.push("Dados de contato incompletos ou fora do padrão de leitura");
  }
  if (!hasExperienceSection) {
    attentionPoints.push("Bloco de experiência profissional pouco explícito para triagem");
  }
  if (!hasSkillsSection) {
    attentionPoints.push("Falta seção clara de habilidades/ferramentas para palavras-chave");
  }
  if (wordCount < 140) {
    attentionPoints.push("Currículo curto — pode estar faltando detalhamento de atividades");
  } else if (wordCount > 900) {
    attentionPoints.push("Currículo extenso — sistemas ATS priorizam objetividade");
  }

  if (attentionPoints.length === 0) {
    attentionPoints.push(
      "Falta medir a nota ATS real e o alinhamento com os requisitos da sua vaga"
    );
  }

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
  };
}
