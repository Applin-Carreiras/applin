import { Star } from "lucide-react";

interface TestimonialItem {
  quote: string;
  name: string;
  roleAndCity: string;
  initials: string;
  avatarColor: string;
  highlightTag: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    quote:
      "Mandei currículo por 3 meses na Gupy sem resposta. A análise mostrou que meu cabeçalho em duas colunas estava bloqueando meu telefone e resumo. Ajustei em 15 minutos e na semana seguinte consegui duas entrevistas.",
    name: "Renata Almeida",
    roleAndCity: "Assistente Administrativa · Campinas, SP",
    initials: "RA",
    avatarColor: "bg-emerald-600",
    highlightTag: "2 entrevistas em 1 semana",
  },
  {
    quote:
      "Achei que meu currículo simples de Word fosse ruim, mas o relatório mostrou que o formato era ótimo — só faltavam as palavras-chave certas das vagas. Valeu muito os R$ 9,90.",
    name: "Carlos Eduardo",
    roleAndCity: "Conferente de Logística · Curitiba, PR",
    initials: "CE",
    avatarColor: "bg-cyan-700",
    highlightTag: "Palavras-chave ajustadas",
  },
  {
    quote:
      "Direto ao ponto. Em vez de pagar caro por consultoria, vi exatamente quais frases precisava reescrever para destacar meus resultados de vendas e atendimento.",
    name: "Patrícia Nogueira",
    roleAndCity: "Consultora Comercial · Belo Horizonte, MG",
    initials: "PN",
    avatarColor: "bg-indigo-600",
    highlightTag: "Reescrita Antes → Depois",
  },
  {
    quote:
      "Tenho 52 anos e trabalhava por conta própria há 4 anos. O Raio-X me mostrou como colocar essa experiência sem parecer que eu estava parado. Finalmente passei da triagem automática.",
    name: "Marcos Vinícius",
    roleAndCity: "Supervisor de Operações · São Paulo, SP",
    initials: "MV",
    avatarColor: "bg-amber-600",
    highlightTag: "Recolocação 50+",
  },
  {
    quote:
      "Eu usava um modelo cheio de barrinhas de nível feitas no Canva e não sabia que os sistemas de RH não conseguiam ler nada. Troquei para o formato limpo seguindo os 3 ajustes e fui chamada no mesmo mês.",
    name: "Juliana Ferreira",
    roleAndCity: "Auxiliar de Farmácia · Recife, PE",
    initials: "JF",
    avatarColor: "bg-rose-600",
    highlightTag: "Corrigiu erro do Canva",
  },
  {
    quote:
      "Colei a descrição da vaga que eu queria e o relatório listou certinho os termos de Excel, NF-e e estoque que eu sabia fazer mas tinha esquecido de escrever no PDF. Simples, rápido e sem mensalidade.",
    name: "Diego Santana",
    roleAndCity: "Auxiliar de Estoque · Porto Alegre, RS",
    initials: "DS",
    avatarColor: "bg-[#0A2540]",
    highlightTag: "Match com a vaga alvo",
  },
];

/**
 * Seção 6 — Prova Social (6 depoimentos em grid responsivo 3x2 / carrossel horizontal nativo no mobile).
 */
export default function AnaliseTestimonialsSection() {
  return (
    <section
      aria-labelledby="depoimentos-titulo"
      className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-900">
            ★★★★★ Avaliação 4,9/5
          </span>
          <h2
            id="depoimentos-titulo"
            className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
          >
            Quem ajustou o currículo voltou a ser chamado para entrevistas
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Veja como profissionais de todo o Brasil destravaram suas
            candidaturas na Gupy, Kenoby e processos diretos.
          </p>
        </div>

        <div className="mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 md:grid md:grid-cols-2 md:overflow-visible md:pb-0 lg:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <article
              key={item.name}
              className="flex min-w-[85vw] snap-center flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md sm:min-w-[340px] md:min-w-0"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="flex items-center gap-0.5 text-amber-400"
                    aria-label="5 de 5 estrelas"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {item.highlightTag}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-slate-700">
                  “{item.quote}”
                </p>
              </div>

              <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-4">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${item.avatarColor}`}
                  aria-hidden="true"
                >
                  {item.initials}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#0A2540]">
                    {item.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {item.roleAndCity}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
