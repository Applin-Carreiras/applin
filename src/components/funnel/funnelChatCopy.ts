import type { AnalysisStage } from "@/lib/funnel/apiClient";

export const QUICK_AREAS = [
  "Administrativo",
  "Logística e Estoque",
  "Vendas e Atendimento",
  "Produção e Indústria",
  "Portaria e Segurança",
  "Saúde e Cuidados",
  "Motorista e Entregas",
  "Outra área",
] as const;

/**
 * Balão contextual do FunnelFloatingWidget (máx. 2 linhas) conforme a página lida.
 */
export function resolveFloatingCallout(pathname: string | null): string {
  const path = (pathname || "").toLowerCase();

  if (/(gupy|ats|triagem|robo|robô)/.test(path)) {
    return "Mandando currículo sem resposta? Veja se o robô está te bloqueando.";
  }

  if (
    /(modelo|curriculo|currículo|carta-de-apresentacao|objetivo-no-curriculo)/.test(
      path
    )
  ) {
    return "Seu currículo passa nos 6 segundos do recrutador? Faça o Raio-X.";
  }

  if (
    path.startsWith("/profissoes") ||
    /(oficios|vendedor|motorista|porteiro|vigilante|cozinheiro|auxiliar|operador|faxineiro|caseiro)/.test(
      path
    )
  ) {
    return "Quer saber o que falta no seu currículo para essa área? Teste em 1 min.";
  }

  return "Raio-X do seu currículo em 1 min · Diagnóstico ATS (R$ 9,90)";
}

/**
 * Micro-Dividendo imediato exibido logo após a escolha da área (Etapa 2).
 */
export function getAreaMicroDividend(area: string, nome: string): string {
  const normalized = area.trim();
  switch (normalized) {
    case "Administrativo":
      return "Boa escolha. Para Administrativo, os filtros buscam clareza em rotinas de escritório, planilhas, atendimento e organização de documentos.";
    case "Logística e Estoque":
      return "Anotado. Em Logística, os sistemas filtram pesado por palavras de operação (expedição, conferência, inventário, carga e descarga) e costumam travar com tabelas.";
    case "Vendas e Atendimento":
      return "Perfeito. Em Vendas e Atendimento, recrutadores e robôs procuram foco em metas, atendimento ao cliente, caixa ou pós-venda logo no topo.";
    case "Produção e Indústria":
      return "Certo. Na Indústria, o filtro valoriza segurança, operação de máquinas, linha de produção e turnos — desde que o formato do arquivo esteja limpo.";
    case "Portaria e Segurança":
      return "Entendido. Para Portaria e Segurança, o sistema verifica controle de acesso, CFTV, ronda e cursos/reciclagens atualizados.";
    case "Saúde e Cuidados":
      return "Ótima área. Em Saúde e Cuidados, clareza nos registros, vivência prática com pacientes e disponibilidade de horário pesam muito na triagem.";
    case "Motorista e Entregas":
      return "Boa. Para Motorista e Entregas, a triagem busca categoria da CNH, experiência com rotas, entregas urbanas/rodoviárias e direção defensiva.";
    default:
      return `Perfeito, ${nome || "por aqui"}. Vou calibrar os critérios de leitura e palavras-chave especialmente para ${normalized || "a sua área"}.`;
  }
}

/**
 * Mensagens dinâmicas da fila de processamento pós-Pix (Etapa 8).
 */
export function getStageLabelForUser(
  stage: AnalysisStage | undefined,
  nome: string,
  area: string
): string {
  const safeName = nome || "por aqui";
  const safeArea = area || "sua área";
  switch (stage) {
    case "queued":
      return `Pagamento confirmado, ${safeName}! Colocando seu currículo na fila prioritária...`;
    case "reading_cv":
      return "Lendo cada seção da sua experiência e formação...";
    case "comparing_job":
      return `Cruzando seu perfil com os critérios de triagem de ${safeArea}...`;
    case "writing_analysis":
      return "Preparando sua nota e os 3 ajustes práticos para você aplicar hoje...";
    case "completed":
      return "Raio-X concluído!";
    case "failed":
      return "Tivemos uma instabilidade rápida ao ler seu arquivo agora — mas seu pagamento já está garantido.";
    default:
      return `Pagamento confirmado, ${safeName}! Preparando seu Raio-X...`;
  }
}

export const SCANNED_PDF_HELP_TIP =
  "Como resolver em 1 minuto: abra seu currículo no Word ou Google Docs e salve novamente usando 'Salvar como PDF' (ou envie o próprio arquivo .docx). Se só tiver uma foto no celular, você pode digitar grátis no nosso Gerador de Currículo em /ferramentas e baixar em PDF com texto legível.";
