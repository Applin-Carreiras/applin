import Link from "next/link";
import { Shield, Sparkles, Zap, MessageSquare, Briefcase, UserCheck } from "lucide-react";
import type { ElementType } from "react";

interface ShortcutItem {
  id: string;
  label: string;
  detail: string;
  href: string;
  icon: ElementType;
}

const SHORTCUTS: readonly ShortcutItem[] = [
  {
    id: "porteiro",
    label: "Porteiro",
    detail: "Controle de acesso",
    href: "/blog/curriculo-para-porteiro",
    icon: Shield,
  },
  {
    id: "servicos-gerais",
    label: "Serviços Gerais",
    detail: "Limpeza e conservação",
    href: "/blog/curriculo-para-servicos-gerais",
    icon: Sparkles,
  },
  {
    id: "eletricista",
    label: "Eletricista",
    detail: "NR10 e instalações",
    href: "/blog/curriculo-para-eletricista",
    icon: Zap,
  },
  {
    id: "whatsapp",
    label: "Currículo via WhatsApp",
    detail: "Como enviar certo",
    href: "/blog/como-enviar-curriculo-pelo-whatsapp",
    icon: MessageSquare,
  },
  {
    id: "trabalho-autonomo",
    label: "Bicos & Autônomo",
    detail: "Experiência sem carteira",
    href: "/blog/como-colocar-trabalho-autonomo-no-curriculo",
    icon: Briefcase,
  },
  {
    id: "50-mais",
    label: "Profissionais 50+",
    detail: "Carreira sênior",
    href: "/blog/curriculo-para-profissionais-acima-de-50-anos",
    icon: UserCheck,
  },
];

export default function QuickShortcutsBar() {
  return (
    <section
      id="atalhos-rapidos"
      aria-labelledby="atalhos-rapidos-title"
      className="border-y border-border/70 bg-muted/40 py-8"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Acesso Direto
            </p>
            <h2
              id="atalhos-rapidos-title"
              className="text-lg font-bold tracking-tight text-foreground sm:text-xl"
            >
              Modelos e guias rápidos por ocupação e situação
            </h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Instruções passo a passo para preenchimento imediato
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group flex min-h-[52px] items-center gap-3 rounded-lg border border-border bg-card p-3 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-card hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {item.label}
                  </span>
                  <span className="block truncate text-[11px] text-muted-foreground">
                    {item.detail}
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
