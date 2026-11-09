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
      "Toda publicação é assinada nominalmente por especialistas e submetida a checagem factual rigorosa, validação de diretrizes de RH e curadoria técnica contínua.",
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
      className="border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40 py-12 sm:py-16"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
            Rigor & Transparência
          </p>
          <h2
            id="como-apuramos-title"
            className="text-2xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-3xl md:text-4xl"
          >
            Como apuramos e produzimos nossos guias
          </h2>
          <p className="mt-3 text-base text-zinc-700 dark:text-zinc-300 sm:text-lg leading-relaxed">
            Conheça nossos compromissos de governança editorial, integridade de dados e padrões rigorosos de apuração.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-800/40 p-6 shadow-2xs"
              >
                <div>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-100">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {pillar.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-emerald-600/30 dark:border-emerald-700/40 bg-emerald-50/50 dark:bg-emerald-950/20 p-6 sm:flex-row sm:px-8">
          <div>
            <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-100">
              Diretrizes editoriais e canais de contato
            </h3>
            <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              Consulte nossas normas de checagem ou envie uma sugestão para os editores.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/politica-editorial"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-semibold text-zinc-900 dark:text-zinc-100 shadow-2xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700"
            >
              Política Editorial
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">•</span>
            <Link
              href="/politica-de-correcoes"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-semibold text-zinc-900 dark:text-zinc-100 shadow-2xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700"
            >
              Política de Correções
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">•</span>
            <Link
              href="/contato-redacao"
              className="inline-flex min-h-[44px] items-center gap-1.5 px-3.5 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm font-semibold text-zinc-900 dark:text-zinc-100 shadow-2xs transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-700"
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
