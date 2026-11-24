import Link from "next/link";
import { FileText, MessageSquare, Briefcase, ShieldCheck, ArrowUpRight } from "lucide-react";

interface UtilityItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: typeof FileText;
  badge?: string;
  isExternal?: boolean;
}

const UTILITY_ITEMS: readonly UtilityItem[] = [
  {
    id: "modelos-curriculo",
    title: "Modelos de Currículo",
    description: "Formatados para leitura em ATS e prontos para preencher",
    href: "/blog/modelo-de-curriculo-simples-para-preencher-e-imprimir",
    icon: FileText,
    badge: "Grátis",
  },
  {
    id: "mensagens-whatsapp",
    title: "Mensagens para WhatsApp",
    description: "Modelos em 4 linhas para falar com recrutador",
    href: "#mensagens-prontas-whatsapp",
    icon: MessageSquare,
    badge: "Copiar",
  },
  {
    id: "pisos-salariais",
    title: "Ofícios & Pisos Salariais",
    description: "Portaria, manutenção, cuidadores e motoristas",
    href: "/?categoria=oficios-praticos",
    icon: Briefcase,
  },
  {
    id: "maturidade-direitos",
    title: "Profissionais 45+ & CLT",
    description: "Destaque de estabilidade e transição de carreira",
    href: "/?categoria=maturidade-45",
    icon: ShieldCheck,
  },
];

export default function HomeUtilityBar() {
  return (
    <section
      aria-label="Acesso rápido a ferramentas e modelos práticos"
      className="my-10 sm:my-14 border-y border-zinc-200/80 bg-zinc-50/60 py-6 sm:py-8 dark:border-zinc-800 dark:bg-zinc-900/30"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-block h-3 w-1.5 rounded-xs bg-[#BA2221]" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Acesso Rápido
            </span>
          </div>
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            Ferramentas e Modelos de Mesa
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 max-w-md">
          Acesse arquivos práticos, modelos de mensagem e orientações diretas para o seu dia a dia.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {UTILITY_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className="group relative flex flex-col justify-between rounded-xl border border-zinc-200/90 bg-white p-4 sm:p-5 shadow-2xs transition-all duration-200 hover:border-zinc-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-zinc-700 min-h-[120px]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-800 group-hover:bg-[#0A2540] group-hover:text-white transition-colors dark:bg-zinc-800 dark:text-zinc-200 dark:group-hover:bg-zinc-100 dark:group-hover:text-zinc-950">
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </div>
                  {item.badge && (
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {item.badge}
                    </span>
                  )}
                </div>

                <h3 className="font-sans text-sm sm:text-base font-bold text-zinc-950 dark:text-zinc-50 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors flex items-center justify-between">
                  <span>{item.title}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#BA2221] shrink-0" aria-hidden="true" />
                </h3>

                <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
