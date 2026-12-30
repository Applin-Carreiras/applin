import { normalizeText, resumeSignals } from "./resumeSignals";

const ignored = new Set(
  "para pelo pela pelos pelas como mais seus suas voce entre sobre nossa nosso esta essa sera fazer atuar vaga vagas empresa trabalho experiencia profissional desejavel necessario requisitos atividades buscamos conhecimento conhecimentos candidato ensino medio completo com das dos que uma".split(
    " ",
  ),
);

function compareJob(text: string, job: string) {
  // Retira e-mails e números de contato. Compara palavras inteiras, preservando C++ e C#.
  const tokens = (value: string) =>
    value.replace(/\S+/g, (word) => word.includes("@") ? "" : word).match(/\p{L}[\p{L}\d]*(?:\+\+|#)?/gu) ?? [];
  const resume = new Set(tokens(text));
  const terms = new Map<string, string>();
  for (const term of tokens(job)) {
    const key = normalizeText(term);
    if ((key.length >= 3 || ["rh", "ti", "c#"].includes(key)) && !ignored.has(key)) {
      terms.set(key, term);
    }
  }
  const matched: string[] = [];
  const unmatched: string[] = [];
  for (const [key, label] of terms) {
    (resume.has(key) ? matched : unmatched).push(label);
  }
  return { matched, unmatched };
}

type Check = [passed: boolean, observation: string, suggestion: string];

function dimension(title: string, weight: number, checks: Check[]) {
  const observations = checks.filter(([pass]) => pass).map(([, label]) => label);
  const suggestions = checks.filter(([pass]) => !pass).map(([, , tip]) => tip);
  return {
    title,
    weight,
    observations,
    suggestions,
    fraction: observations.length / checks.length,
  };
}

export function analyzeResume(text: string, job = "") {
  if (text.length > 100_000) {
    throw new Error("O texto ultrapassa 100 mil caracteres. Use somente o conteúdo do currículo.");
  }
  const s = resumeSignals(text);
  const { lower } = s;
  const words = lower.match(/[a-z]{2,}/g) ?? [];
  if (words.length < 20 || new Set(words).size < 12) {
    throw new Error(
      "O texto é curto demais para uma avaliação. Cole o currículo completo, com pelo menos 20 palavras.",
    );
  }
  const beginner =
    /\b(primeir[oa] (emprego|oportunidade|experiencia)|sem experiencia|nunca trabalhei)\b/.test(
      lower,
    );
  const selfEmployed = /\b(?:trabalho|atuo) por conta propria\b/.test(lower);
  const careerGoal = /\b(?:gostaria de trabalhar|busco (?:emprego|uma vaga)|procuro emprego)\b/.test(lower);
  const experience =
    selfEmployed ||
    s.hasExperienceSection ||
    /\b(autonom[oa]|freelancer|informal|estagio|voluntari[oa]|projetos?|mei)\b/.test(lower);
  const period =
    s.hasDates &&
    /\b(?:19|20)\d{2}\s*(?:[-–—/]|a(?:te)?\b)|\b(?:desde|em|ate|entre)\s+(?:19|20)\d{2}\b|\b(?:19|20)\d{2}\s+(?:e|atual)\b/.test(
      lower,
    );
  const objective = /\b(objetivo|perfil|resumo|curriculo|curriculum vitae)\b/.test(lower);
  const contact = s.hasEmail || s.hasPhone;
  const profile = experience || beginner || objective;
  const sections = [profile, s.hasEducationSection, s.hasSkillsSection].filter(Boolean).length;
  const isLetter = /\b(prezad[oa]s?|atenciosamente|carta de apresentacao)\b/.test(lower);
  const isVacancy =
    /\b(beneficios|requisitos)\b/.test(lower) &&
    /\b(candidatar|salario|candidatos|contrata|oferecemos)\b/.test(lower);
  const informalProfile = selfEmployed && careerGoal && !isLetter && !isVacancy;
  if (sections === 0 || (!contact && sections < 2 && !informalProfile) || ((isLetter || isVacancy) && !objective)) {
    throw new Error(
      "Não encontramos informações suficientes para reconhecer um currículo. Confira o texto e inclua seções como Formação, Objetivo ou Experiência.",
    );
  }

  const dimensions = [
    dimension("Leitura do texto", 20, [
      [
        !text.includes("\uFFFD") && !text.includes("\0"),
        "Texto sem sinais comuns de falha na extração.",
        "Encontramos caracteres ilegíveis. Exporte um PDF com texto selecionável ou cole o conteúdo e confira a leitura.",
      ],
      [
        !words.some((w) => w.length > 28),
        "Palavras com separação aparentemente regular.",
        "Encontramos sequências muito longas de letras. Confira se as palavras ficaram unidas ao exportar o arquivo.",
      ],
    ]),
    dimension("Contato", 15, [
      [
        s.hasEmail,
        "E-mail identificado.",
        "Não identificamos um e-mail. Confira a grafia e deixe o endereço junto ao nome para facilitar o contato.",
      ],
      [
        s.hasPhone,
        "Telefone identificado.",
        "Não identificamos um telefone. Se quiser receber ligações, informe o número com DDD no início.",
      ],
    ]),
    dimension("Organização", 20, [
      [
        objective || experience || beginner,
        "Referência a perfil, objetivo ou atuação.",
        "Não localizamos uma indicação de perfil ou atuação. Use um título curto, como “Objetivo profissional”, para orientar a leitura.",
      ],
      [
        s.hasEducationSection || s.hasSkillsSection,
        "Referência a estudos ou competências.",
        "Não reconhecemos títulos para estudos ou competências. Separe esses dados em blocos com nomes simples.",
      ],
    ]),
    ...(beginner
      ? []
      : [
          dimension("Experiência e atividades", 20, [
            [
              experience,
              "Referência a experiência, projeto ou trabalho por conta própria.",
              "Não reconhecemos um histórico de atividades. Indique o tipo de trabalho, mesmo informal, sob um título como “Experiência”.",
            ],
            [
              period,
              "Indicação de período no texto.",
              "Não identificamos um período. Informe os períodos de atuação para situar sua trajetória, por exemplo “2022 a 2024”.",
            ],
            [
              s.hasActionVerbs ||
                s.hasMetrics ||
                /\b(atendimento|manutencao|limpeza|reposicao|organizacao|controle|operacao|preparo|instalacao|transporte) de\b/.test(
                  lower,
                ),
              "Indício de ação ou volume de trabalho.",
              "Não reconhecemos ações concretas. Descreva uma tarefa real, por exemplo “Organizei pedidos e conferi entregas”, se isso fizer parte da sua rotina.",
            ],
          ]),
        ]),
    dimension("Formação e habilidades", 15, [
      [
        s.hasEducationSection,
        "Referência a formação ou cursos.",
        "Não identificamos a formação. Informe sua escolaridade ou cursos concluídos ou em andamento.",
      ],
      [
        s.hasSkillsSection,
        "Referência a habilidades ou ferramentas.",
        "Não reconhecemos habilidades. Liste em “Conhecimentos” os equipamentos, técnicas ou programas que você domina.",
      ],
    ]),
    dimension("Clareza", 10, [
      [
        s.wordCount <= 900,
        "Texto com até 900 palavras.",
        "O texto passa de 900 palavras. Dê prioridade às experiências relacionadas à vaga para facilitar a leitura.",
      ],
      [
        !s.hasVagueCliches,
        "Nenhuma das expressões genéricas verificadas foi encontrada.",
        "Encontramos uma expressão genérica. Mostre como você trabalha com um exemplo real, em vez de usar apenas adjetivos.",
      ],
    ]),
  ];
  const weight = dimensions.reduce((sum, d) => sum + d.weight, 0);
  const score = Math.round(
    (100 * dimensions.reduce((sum, d) => sum + d.weight * d.fraction, 0)) / weight,
  );
  return {
    score,
    dimensions,
    beginner,
    wordCount: s.wordCount,
    label:
      score >= 85
        ? "Muito bem estruturado"
        : score >= 70
          ? "Boa estrutura"
          : score >= 50
            ? "Pode melhorar"
            : "Precisa de revisão",
    comparison: job.trim() ? compareJob(lower, job) : null,
  };
}
