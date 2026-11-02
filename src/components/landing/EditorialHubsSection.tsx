import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DEFAULT_BLUR_DATA_URL } from "@/lib/editorial/media";

interface HubCardData {
  id: string;
  href: string;
  title: string;
  badge: string;
  description: string;
  topics: string[];
  coverImage: string;
  coverAlt: string;
}

const HUBS_DATA: readonly HubCardData[] = [
  {
    id: "curriculo",
    href: "/blog?categoria=curriculo",
    title: "Currículo & ATS",
    badge: "Essencial",
    description: "Modelos, estruturas de tópicos e formatações testadas para passar nos robôs de triagem como a Gupy.",
    topics: ["Formatos ATS", "Palavras-chave", "Modelos prontos"],
    coverImage: "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-horizontal.webp",
    coverAlt: "Guias de formatação e compatibilidade para currículo ATS",
  },
  {
    id: "carreira",
    href: "/blog?categoria=carreira",
    title: "Carreira & Evolução",
    badge: "Desenvolvimento",
    description: "Transição profissional, primeiro emprego, estágio e estratégias para crescer na sua área de atuação.",
    topics: ["Primeiro emprego", "Transição", "Plano de carreira"],
    coverImage: "https://cdn.applin.com.br/blog/articles/career-change-resume/cover-horizontal.webp",
    coverAlt: "Estratégias de planejamento de carreira e transição profissional",
  },
  {
    id: "emprego",
    href: "/blog?categoria=emprego",
    title: "Processos Seletivos",
    badge: "Prática",
    description: "Preparação para entrevistas presenciais e online, método STAR, testes práticos e dinâmicas de RH.",
    topics: ["Método STAR", "Entrevistas", "Dinâmicas"],
    coverImage: "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-horizontal.webp",
    coverAlt: "Dicas para aprovação em plataformas de emprego e entrevistas",
  },
  {
    id: "profissoes",
    href: "/blog?categoria=profissoes",
    title: "Guias de Profissões",
    badge: "Carreiras",
    description: "Guias completos sobre cargos em alta, funções detalhadas, faixas salariais e exigências de mercado.",
    topics: ["Faixas salariais", "CBO", "Rotinas reais"],
    coverImage: "https://cdn.applin.com.br/blog/articles/administrative-assistant-resume/cover-horizontal.webp",
    coverAlt: "Rotinas, habilidades e salários por profissão",
  },
  {
    id: "mercado-de-trabalho",
    href: "/blog?categoria=mercado-de-trabalho",
    title: "Mercado & Dados",
    badge: "Tendências",
    description: "Análises de contratação, impacto da inteligência artificial, dados de vagas e direitos trabalhistas.",
    topics: ["Impacto da IA", "Direitos CLT", "Tendências"],
    coverImage: "https://cdn.applin.com.br/blog/articles/ai-resume-writing/cover-horizontal.webp",
    coverAlt: "Tendências e transformações no mercado de trabalho brasileiro",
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
          {HUBS_DATA.map((hub) => (
            <Link
              key={hub.id}
              href={hub.href}
              className="group flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
            >
              <div>
                {/* Capa Visual da Categoria */}
                <div className="relative overflow-hidden bg-muted/40">
                  <Image
                    src={hub.coverImage}
                    alt={hub.coverAlt}
                    width={640}
                    height={336}
                    placeholder="blur"
                    blurDataURL={DEFAULT_BLUR_DATA_URL}
                    className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                  <div className="absolute right-3 top-3">
                    <span className="rounded-full bg-background/85 px-2.5 py-0.5 text-xs font-semibold text-foreground shadow-xs backdrop-blur-xs">
                      {hub.badge}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold tracking-tight text-foreground group-hover:text-primary transition-colors">
                    {hub.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {hub.description}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0">
                <div className="flex flex-wrap gap-1.5 mb-4">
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
          ))}
        </div>
      </div>
    </section>
  );
}
