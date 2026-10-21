import Link from "next/link";
import { FileText, Compass, Briefcase, GraduationCap, TrendingUp, ArrowRight } from "lucide-react";
import type { ElementType } from "react";

interface HubCardData {
  id: string;
  href: string;
  title: string;
  badge: string;
  description: string;
  topics: string[];
  icon: ElementType;
}

const HUBS_DATA: readonly HubCardData[] = [
  {
    id: "curriculo",
    href: "/blog/curriculo",
    title: "Currículo & ATS",
    badge: "Essencial",
    description: "Modelos, estruturas de tópicos e formatações testadas para passar nos robôs de triagem como a Gupy.",
    topics: ["Formatos ATS", "Palavras-chave", "Modelos prontos"],
    icon: FileText,
  },
  {
    id: "carreira",
    href: "/blog/carreira",
    title: "Carreira & Evolução",
    badge: "Desenvolvimento",
    description: "Transição profissional, primeiro emprego, estágio e estratégias para crescer na sua área de atuação.",
    topics: ["Primeiro emprego", "Transição", "Plano de carreira"],
    icon: Compass,
  },
  {
    id: "emprego",
    href: "/blog/emprego",
    title: "Processos Seletivos",
    badge: "Prática",
    description: "Preparação para entrevistas presenciais e online, método STAR, testes práticos e dinâmicas de RH.",
    topics: ["Método STAR", "Entrevistas", "Dinâmicas"],
    icon: Briefcase,
  },
  {
    id: "profissoes",
    href: "/blog/profissoes",
    title: "Guias de Profissões",
    badge: "Carreiras",
    description: "Guias completos sobre cargos em alta, funções detalhadas, faixas salariais e exigências de mercado.",
    topics: ["Faixas salariais", "CBO", "Rotinas reais"],
    icon: GraduationCap,
  },
  {
    id: "mercado-de-trabalho",
    href: "/blog/mercado-de-trabalho",
    title: "Mercado & Dados",
    badge: "Tendências",
    description: "Análises de contratação, impacto da inteligência artificial, dados de vagas e direitos trabalhistas.",
    topics: ["Impacto da IA", "Direitos CLT", "Tendências"],
    icon: TrendingUp,
  },
];

export default function EditorialHubsSection() {
  return (
    <section
      id="categorias"
      className="border-b border-border/60 bg-muted/20 py-16 md:py-24"
      aria-labelledby="editorial-hubs-title"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">
            Navegação por temas
          </p>
          <h2
            id="editorial-hubs-title"
            className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl"
          >
            Explore nossos centros de conhecimento
          </h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Guias aprofundados, apurados com rigor editorial e orientações práticas para cada momento da sua vida profissional.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {HUBS_DATA.map((hub) => {
            const Icon = hub.icon;
            return (
              <Link
                key={hub.id}
                href={hub.href}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                      {hub.badge}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                    {hub.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {hub.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border/60">
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {hub.topics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded bg-muted/60 px-2 py-0.5 text-[11px] font-medium text-foreground/75"
                      >
                        {topic}
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary group-hover:translate-x-1 transition-transform">
                    Ver todos os guias
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
