import Link from "next/link";
import { Database, UserCheck, ShieldCheck, History, ArrowRight } from "lucide-react";

interface MethodologyPillar {
  title: string;
  description: string;
  icon: typeof Database;
}

const PILLARS: readonly MethodologyPillar[] = [
  {
    title: "Fontes Primárias Oficiais",
    description:
      "Nossos guias salariais e de ocupações baseiam-se em dados do Ministério do Trabalho e Emprego (MTE), CBO e IBGE, além de manuais técnicos de sistemas ATS como Gupy e Kenoby.",
    icon: Database,
  },
  {
    title: "Supervisão Humana e Autoria Nominal",
    description:
      "Toda publicação é assinada nominalmente por especialistas e passa por checagem factual. Ferramentas de IA são utilizadas estritamente como suporte técnico de pesquisa, nunca sem curadoria.",
    icon: UserCheck,
  },
  {
    title: "Independência Editorial Total",
    description:
      "O Applin não vende serviços de elaboração de currículos nem cobra por destaque de vagas. Nossos testes com plataformas e avaliações de ferramentas são 100% autônomos e isentos.",
    icon: ShieldCheck,
  },
  {
    title: "Cultura de Retificação Pública",
    description:
      "Qualquer apontamento de erro factual ou desatualização normativa enviado pela comunidade é auditado com celeridade e corrigido publicamente com nota de rodapé.",
    icon: History,
  },
];

export default function HowWeReportSection() {
  return (
    <section
      id="como-apuramos"
      aria-labelledby="como-apuramos-title"
      className="border-t border-border/70 bg-card py-14 sm:py-20"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">
            Rigor & Transparência
          </p>
          <h2
            id="como-apuramos-title"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl"
          >
            Como apuramos e produzimos nossos guias
          </h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Conheça nossos compromissos de governança jornalística, integridade de dados e conformidade com diretrizes E-E-A-T.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-xl border border-border/80 bg-background p-6 shadow-xs"
              >
                <div>
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-foreground">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-primary/20 bg-primary/5 p-6 sm:flex-row sm:px-8">
          <div>
            <h3 className="text-base font-bold text-foreground">
              Diretrizes editoriais e canais de contato
            </h3>
            <p className="text-sm text-muted-foreground">
              Consulte nossas normas de checagem ou envie uma sugestão para os editores.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/politica-editorial"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Política Editorial
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="text-muted-foreground/40" aria-hidden="true">•</span>
            <Link
              href="/politica-de-correcoes"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Política de Correções
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="text-muted-foreground/40" aria-hidden="true">•</span>
            <Link
              href="/contato-redacao"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              Contato da Redação
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
