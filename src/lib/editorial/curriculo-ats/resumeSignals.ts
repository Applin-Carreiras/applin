export function normalizeText(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

// Sinais comuns à leitura local e à prévia preservada do antigo serviço.
export function resumeSignals(extractedText: string) {
  const normalized = extractedText.replace(/\s+/g, " ").trim();
  const wordCount = normalized ? normalized.split(/\s+/).length : 0;
  const estimatedPages = Math.max(1, Math.min(6, Math.ceil(wordCount / 380)));

  const hasEmail = /[a-z0-9._%+-]{1,64}@[a-z0-9.-]+\.[a-z]{2,}/i.test(normalized);
  const hasPhone =
    /(?<!\d)(?:\+?55\s?)?(?:\(?\d{2}\)?\s?)?(?:9\s?)?(?!(?:19|20)\d{2}[-\s](?:19|20)\d{2}\b)\d{4}[-.\s]?\d{4}(?!\d)/.test(
      normalized,
    );

  const lower = normalizeText(normalized);

  const hasExperienceSection =
    /\b(experiencia|historico profissional|trajetoria|atuacao|cargos|empregos?)\b/.test(lower);
  const hasEducationSection =
    /\b(formacao|escolaridade|ensino medio|ensino superior|graduacao|tecnico|cursos?)\b/.test(
      lower,
    );
  const hasSkillsSection =
    /\b(habilidades|competencias|conhecimentos|ferramentas|sistemas|cnh|certificacoes)\b/.test(
      lower,
    );

  const hasMetrics =
    /\b(?:\d+\s?%|r\$\s?\d+|\d+\s?(?:clientes|vendas|pessoas|equipe|unidades|entregas|projetos|chamados|atendimentos|pedidos|pacientes|alunos|processos)\b)/i.test(
      lower,
    );
  const hasVagueCliches =
    /\b(proativo|dinamico|dedicado|facilidade de aprendizado|trabalho em equipe|em busca de oportunidade|crescer junto)\b/.test(
      lower,
    );
  const hasDates = /\b(19|20)\d{2}\b/.test(lower);
  const hasActionVerbs =
    /\b(gerenciei|coordenei|reduzi|aumentei|implantei|atendi|controlei|operei|organizei|liderando|responsavel por|desenvolvi|vendi|negociei|realizei|executei|administrei|conduzi|preparei|reparei|limpei|montei|entreguei|cuidei|abasteci|instalei|produzi)\b/.test(
      lower,
    );

  return {
    wordCount,
    estimatedPages,
    lower,
    hasEmail,
    hasPhone,
    hasExperienceSection,
    hasEducationSection,
    hasSkillsSection,
    hasMetrics,
    hasVagueCliches,
    hasDates,
    hasActionVerbs,
  };
}
