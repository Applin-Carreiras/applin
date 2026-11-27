import Link from "next/link";
import { Newspaper, BarChart3, Headphones, Calculator } from "lucide-react";

interface PortalChannelsStripProps {
  latestNewsTitle?: string;
  latestPodcastTitle?: string;
}

export default function PortalChannelsStrip({
  latestNewsTitle,
  latestPodcastTitle,
}: PortalChannelsStripProps = {}) {
  const channels = [
    {
      title: "Últimas Notícias",
      description: latestNewsTitle
        ? `Agora: ${latestNewsTitle}`
        : "Vagas CLT, decisões trabalhistas, INSS e economia real do dia.",
      href: "/noticias",
      icon: Newspaper,
    },
    {
      title: "Indicadores do Brasil",
      description: "Painel ao vivo de desemprego (IBGE), salário mínimo, Caged e IPCA.",
      href: "/indicadores",
      icon: BarChart3,
    },
    {
      title: "Podcast Applin Lê",
      description: latestPodcastTitle
        ? `Novo episódio: ${latestPodcastTitle}`
        : "Guias narrados em áudio por Dora Ramos para ouvir no caminho.",
      href: "/podcasts",
      icon: Headphones,
    },
    {
      title: "Ferramentas Grátis",
      description: "Simulador de rescisão CLT e modelos práticos sem cadastro.",
      href: "/ferramentas",
      icon: Calculator,
    },
  ] as const;

  return (
    <section
      aria-label="Canais e serviços editoriais do Applin"
      className="border-t border-zinc-200 dark:border-zinc-800 pt-6 pb-2 mb-6"
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="inline-block h-4 w-1 bg-[#0A2540] dark:bg-white rounded-xs" aria-hidden="true" />
        <h2 className="text-xs font-black uppercase tracking-wider text-[#0A2540] dark:text-zinc-200">
          Canais do Portal
        </h2>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 sm:divide-x sm:divide-zinc-200 dark:sm:divide-zinc-800">
        {channels.map((channel, idx) => {
          const Icon = channel.icon;
          return (
            <Link
              key={channel.href}
              href={channel.href}
              className={`group block py-1 ${idx > 0 ? "sm:pl-6" : ""}`}
            >
              <div className="flex items-center gap-2 text-[#0A2540] dark:text-white group-hover:text-[#BA2221] transition-colors">
                <Icon className="h-4 w-4 text-[#BA2221] shrink-0" aria-hidden="true" />
                <h3 className="font-sans text-sm font-bold">{channel.title}</h3>
              </div>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-2">
                {channel.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
