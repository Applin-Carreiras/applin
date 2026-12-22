import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const PRUNED_ARTICLE_SLUGS: ReadonlySet<string> = new Set([
  // 1. Anti-Persona Jovens Tech / Devs / Estágios
  "curriculo-para-programador-junior",
  "curriculo-programador-junior",
  "curriculo-estagio-tecnologia",
  "curriculo-para-estagio-como-fazer",
  "curriculo-para-estagio",
  "como-fazer-curriculo-para-jovem-aprendiz-sem-experiencia",
  "curriculo-primeiro-emprego-sem-experiencia",
  "curriculo-primeiro-emprego",
  "como-fazer-curriculo-em-ingles",
  "curriculo-em-ingles",
  "jovens-profissionais-carreiras-ia-prova",

  // 2. Notícias Frias & Ensaios Corporativos Abstratos
  "inteligencia-de-ensaio-como-gemeos-digitais-e-ia-estao-redefinindo-a-resiliencia",
  "vagas-ia-disparam-contratacao",
  "ilusao-de-competencia-ia-erosao-de-habilidades",
  "gerentes-nivel-medio-cortados-ia-dados",
  "fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir",
  "gestores-saude-mental-equipe-52-por-cento",
  "felicidade-no-trabalho-nao-e-premio-e-combustivel-o-que-a-ciencia-diz-sobre-bem-estar-gestores-e-desempenho-na-sua-carreira",
  "fim-da-geracao-workaholic",
  "confianca-no-trabalho-menor-nivel-historia",
  "alcolumbre-inicia-discussao-pec-fim-escala-6x1-senado",
  "trabalhar-feriado-12-de-outubro-direitos-emenda",
  "superou-a-carreira-ou-precisa-de-ajustes",
  "golpe-do-falso-recrutador-fraudes-caras-envolvendo-curriculo-miram-profissionais",

  // 3. Pautas Fora da Realidade do Trabalhador Maduro Operacional
  "como-negociar-aumento-de-salario-usando-o-chatgpt-veja-dicas-e-estrategias",
  "como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego",
  "candidatos-ia-fraudam-processos-seletivos-saiba-identificar",
  "guerra-algoritmos-ia-recrutamento",
  "linkedin-atualiza-bot-contratacao-ia",
  "skills-first-contratacao-habilidades",
  "nova-lei-de-afastamento-do-trabalho-mudancas-e-como-adequar-sua-empresa",
  "inss-vai-pagar-afastamento-para-vitimas-de-violencia-domestica-veja-quem-tem-direito-e-como-pedir",

  // 4. Poda Estratégica Fase 1 (Redução 46 -> 34 Artigos - HTTP 410 Gone)
  "perguntas-comportamentais-entrevista-metodo-star",
  "perguntas-comportamentais-mais-dificeis-na-entrevista-e-como-responder-com-metod",
  "curriculo-auxiliar-manutencao-predial",
  "curriculo-para-zelador-predial",
  "curriculo-recepcionista-hospitalar-clinica",
  "entrevistas-video-ia-processos-seletivos",
  "palavras-chave-mais-buscadas-para-curriculo-administrativo",
  "curriculo-vendedor-de-loja",
  "curriculo-para-vigilante-seguranca-patrimonial",

  // 5. Saneamento em lote GSC (17/12/2026): notícias antigas fora do ICP e antigos 301->404
  "coach-de-ia-da-corporate-america-diz-a-ia-nao-tem-visao-lideres-tem-voce-esta-pr",
  "responsible-ai-means-knowing-the-limits-of-agent-autonomy",
  "ghost-jobs-fake-applicants-hiring-trust-gap",
  "christian-worker-fired-religious-social-media-posts-20k",
  "california-revamps-ai-protections-workers-bill-signings",
  "lideres-renunciam-cultura-organizacional-metas",
  "principais-conferencias-rh-2027-hr-dive",
  "ia-fim-do-ingles-barreira-mercado-global",
  "executivos-usam-mais-ia-que-funcionarios",
  "confianca-trabalho-despenca-patamares-historicos",
  "google-limita-gemini-gratuito-a-partir-de-sexta",
  "calouros-analistas-tese-ex-eletrobras-desafio-investimentos",
  "ibge-reune-corporacoes-tecnologia-servicos",
  "colegas-trabalho-desconfianca-recorde-pesquisa",
  "enamed-candidatos-checar-reaplicacao-aprovada",
  "nr-1-capacitacao-liderancas-maior-desafio-aplicacao-norma",
  "diretora-suzano-escola-caos-board",
  "lideres-rh-despreparados-mudancas-ia-trabalho",
  "narrador-demitido-horas-apos-contratacao-posts-ofensivos",
  "82-das-empresas-usam-ia-sem-aprovacao-somente-18-integram",
  "selecao-simplificada-recife-60-vagas-professores",
  "adocao-de-ia-pode-travar-crescimento-e-redefinir-carreiras",
  "ceo-sap-empresa-autonoma-caminho-sem-volta",
]);

function createGoneResponse(): NextResponse {
  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>410 Gone - Conteúdo Descontinuado | Applin</title>
  <meta name="robots" content="noindex, nofollow" />
  <style>
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
      background-color: #0f172a;
      color: #f8fafc;
      display: flex;
      min-height: 100vh;
      align-items: center;
      justify-content: center;
      margin: 0;
      padding: 1rem;
      box-sizing: border-box;
    }
    .card {
      max-width: 32rem;
      text-align: center;
      padding: 2.5rem 2rem;
      background-color: #1e293b;
      border: 1px solid #334155;
      border-radius: 0.75rem;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
    }
    .badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      font-size: 0.875rem;
      font-weight: 600;
      color: #f87171;
      background-color: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: 9999px;
      margin-bottom: 1rem;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin: 0 0 1rem;
      color: #ffffff;
    }
    p {
      color: #94a3b8;
      font-size: 0.95rem;
      line-height: 1.5;
      margin: 0 0 1.5rem;
    }
    a {
      display: inline-block;
      background-color: #2563eb;
      color: #ffffff;
      padding: 0.625rem 1.25rem;
      border-radius: 0.5rem;
      text-decoration: none;
      font-weight: 500;
      font-size: 0.95rem;
      transition: background-color 0.15s ease;
    }
    a:hover {
      background-color: #1d4ed8;
    }
  </style>
</head>
<body>
  <div class="card">
    <div class="badge">HTTP 410 — Gone</div>
    <h1>Publicação Descontinuada</h1>
    <p>Este conteúdo foi arquivado e removido permanentemente do acervo editorial do Applin em conformidade com as diretrizes editoriais do portal.</p>
    <a href="/">Explorar Guias do Applin</a>
  </div>
</body>
</html>`;

  return new NextResponse(html, {
    status: 410,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
    },
  });
}

export function proxy(request: NextRequest) {
  const host = (
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    request.nextUrl.hostname ||
    ""
  ).toLowerCase();
  const isNonProdHost =
    host.startsWith("dev.") ||
    host.endsWith(".vercel.app") ||
    host.endsWith(".workers.dev");

  const pathname = request.nextUrl.pathname.replace(/\/+$/, "") || "/";

  // 1. Rotas residuais em outros idiomas (/en/* e /es/*) e tópicos aposentados sem redirect 301
  if (
    pathname === "/en" ||
    pathname.startsWith("/en/") ||
    pathname === "/es" ||
    pathname.startsWith("/es/") ||
    pathname === "/topico" ||
    pathname.startsWith("/topico/")
  ) {
    return createGoneResponse();
  }

  // 2. Extrai slug para verificar correspondência com os artigos podados
  let slug = "";
  if (pathname.startsWith("/blog/")) {
    slug = pathname.slice("/blog/".length);
  } else if (pathname.startsWith("/noticias/")) {
    slug = pathname.slice("/noticias/".length).split("/").at(-1) || "";
  } else if (pathname.startsWith("/")) {
    slug = pathname.slice(1);
  }

  if (slug && PRUNED_ARTICLE_SLUGS.has(slug)) {
    return createGoneResponse();
  }

  const response = NextResponse.next();
  if (isNonProdHost) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return response;
}

export { proxy as middleware };
export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.*\\.xml|robots\\.txt|.*\\.(?:jpg|jpeg|gif|png|webp|svg|ico)).*)",
  ],
};
