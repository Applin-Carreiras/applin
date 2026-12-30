"use client";

import Link from "next/link";
import { Rss } from "lucide-react";

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";
import { EDITORIAL_SECTIONS, getEditorialSectionPath } from "@/lib/editorial/taxonomy";

/* ─── Color Tokens ─── */
const COLORS = {
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
  footerMuted: "var(--footer-muted)",
  footerBorder: "var(--footer-border)",
} as const;

/* ─── Social Icons ─── */
const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.496 17.306c-.216.353-.674.466-1.026.25-2.812-1.718-6.353-2.106-10.523-1.153-.404.092-.81-.16-.902-.564-.092-.404.16-.81.564-.902 4.568-1.044 8.487-.604 11.637 1.343.353.216.466.674.25 1.026zm1.468-3.262c-.272.443-.85.584-1.293.312-3.22-1.979-8.129-2.551-11.938-1.394-.499.151-1.03-.135-1.182-.634-.151-.499.135-1.03.634-1.182 4.356-1.322 9.774-.683 13.467 1.587.443.272.584.85.312 1.311zm.126-3.41c-3.86-2.292-10.228-2.503-13.896-1.39-.59.179-1.218-.16-1.398-.75-.179-.59.16-1.218.75-1.398 4.218-1.28 11.253-1.037 15.688 1.595.53.315.702 1.002.387 1.532-.315.53-1.002.702-1.531.387z"/>
  </svg>
);

/* ─── Footer Column Type ─── */
interface FooterColumn {
  title: string;
  links: { label: string; href: string; external?: boolean }[];
}

export interface FooterProps {
  hideCTA?: boolean;
  hideEditorialLinks?: boolean;
}

export default function Footer({ hideEditorialLinks: _hideEditorialLinks }: FooterProps = {}) {
  const { t } = useSafeTranslation();
  const routeLocale = "pt" as const;

  const helpHref = getInstitutionalRoutePath("ajuda", routeLocale);
  const termsHref = getInstitutionalRoutePath("termos", routeLocale);
  const privacyHref = getInstitutionalRoutePath("privacidade", routeLocale);

  const columns: FooterColumn[] = [
    {
      title: "Editorial",
      links: [
        { label: "Início", href: "/" },
        { label: "Últimas Notícias", href: "/noticias" },
        { label: "Guias & Artigos", href: "/#feed-artigos" },
        { label: "Indicadores do Trabalho", href: "/indicadores" },
        ...EDITORIAL_SECTIONS.map((section) => ({
          label: section.label,
          href: getEditorialSectionPath(section.slug),
        })),
      ],
    },
    {
      title: "Aprenda & Explore",
      links: [
        { label: "Profissões e Salários (CBO)", href: "/profissoes" },
        { label: "Ferramentas Gratuitas", href: "/ferramentas" },
        { label: "Consulta CBO 2002", href: "/ferramentas/consulta-cbo" },
        { label: "Comparador de Profissões", href: "/ferramentas/comparador-profissoes" },
        { label: "Guias Recentes", href: "/blog/recentes" },
        { label: "Quem Somos", href: "/quem-somos" },
      ],
    },
    {
      title: "Canais & Multimídia",
      links: [
        { label: "Vídeos", href: "/videos" },
        { label: "Web Stories", href: "/web-stories" },
        { label: "Podcast Applin Lê", href: "/podcasts" },
        { label: "Canal no YouTube", href: "https://www.youtube.com/@ApplinCarreiras", external: true },
        { label: "Feed RSS", href: "/feed.xml", external: true },
      ],
    },
    {
      title: "Transparência & Suporte",
      links: [
        { label: "Política Editorial", href: "/politica-editorial" },
        { label: "Política de Correções", href: "/politica-de-correcoes" },
        { label: "Diretrizes de IA", href: "/politica-editorial#inteligencia-artificial" },
        { label: "Termos de Uso", href: termsHref },
        { label: "Política de Privacidade", href: privacyHref },
        { label: "Central de Ajuda", href: helpHref },
        { label: "Contato da Redação", href: "/contato-redacao" },
        { label: "redacao@applin.com.br", href: "mailto:redacao@applin.com.br", external: true },
      ],
    },
  ];

  const socialLinks = [
    { icon: SpotifyIcon, href: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR", label: "Spotify (Podcast Applin Lê)" },
    { icon: YoutubeIcon, href: "https://www.youtube.com/@ApplinCarreiras", label: "YouTube" },
    { icon: LinkedinIcon, href: "https://www.linkedin.com/company/applin-com-br", label: "LinkedIn" },
    { icon: Rss, href: "/feed.xml", label: "Feed RSS do Applin Carreiras" },
    { icon: GithubIcon, href: "https://github.com/Applin-Carreiras", label: "GitHub do Applin Carreiras" },
  ];

  return (
    <footer className="bg-[#0A2540] text-white border-t border-white/10" style={{ backgroundColor: COLORS.footerBg, color: COLORS.footerText }}>
      {/* ─── Main Footer Content: 4 Distributed Columns on Desktop, 2x2 on Mobile ─── */}
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Editorial Mission Column */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <Link href="/" aria-label="Applin Carreiras - Página inicial" className="inline-flex items-center">
                <Logo
                  variant="stacked"
                  theme="dark"
                  locale={routeLocale}
                  className="h-11 w-auto sm:h-12"
                  style={{ color: COLORS.footerText }}
                />
              </Link>
              <p
                className="text-sm leading-relaxed max-w-sm sm:max-w-md font-normal"
                style={{ color: COLORS.footerMuted }}
              >
                O portal editorial e blog do Applin Carreiras é mantido pelo <strong>Applin Carreiras</strong>, publicação independente dedicada à análise de carreira, empregabilidade e formatação de currículo para sistemas de triagem automatizada (ATS).
              </p>
            </div>

            {/* Social Icons with accessible touch targets (>=44px) */}
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wider mb-2.5 text-white/70">
                Acompanhe o Applin Carreiras
              </p>
              <div className="flex items-center gap-1.5 -ml-2">
                {socialLinks.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2.5 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 cursor-pointer"
                    style={{ color: COLORS.footerMuted }}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation Columns (Grid on right side) */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 [overflow-wrap:anywhere]">
            {columns.map((col) => (
              <div key={col.title} className="space-y-3.5">
                <h2
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: COLORS.footerText }}
                >
                  {col.title}
                </h2>
                <ul className="space-y-2">
                  {col.links.map((link) => {
                    const linkProps = link.external
                      ? { target: "_blank" as const, rel: "noopener noreferrer" }
                      : {};
                    return (
                      <li key={link.label}>
                        {link.external ? (
                          <a
                            href={link.href}
                            {...linkProps}
                            className="inline-flex min-h-[36px] items-center text-sm transition-colors hover:underline hover:text-white"
                            style={{ color: COLORS.footerMuted }}
                          >
                            {link.label}
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            className="inline-flex min-h-[36px] items-center text-sm transition-colors hover:underline hover:text-white"
                            style={{ color: COLORS.footerMuted }}
                          >
                            {link.label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Bottom Bar: Copyright & Editorial Transparency Note ─── */}
      <div
        className="border-t"
        style={{ borderColor: COLORS.footerBorder }}
      >
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 pb-24 sm:pb-8">
          <div className="flex flex-col items-center justify-center gap-2 text-center">
            <p className="text-xs" style={{ color: COLORS.footerMuted }}>
              {t("footer.rights", { year: new Date().getFullYear() })}
            </p>
          </div>

          {/* AI Disclosure Note */}
          <p
            className="mt-4 text-center text-[11px] sm:text-xs leading-relaxed max-w-4xl mx-auto"
            style={{ color: COLORS.footerMuted }}
          >
            Nossos conteúdos utilizam inteligência artificial exclusivamente como ferramenta auxiliar de pesquisa e passam por rigorosa apuração e revisão humana antes da publicação.
          </p>
        </div>
      </div>
    </footer>
  );
}
