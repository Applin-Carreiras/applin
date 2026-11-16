"use client";

import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";
import { getInstitutionalRoutePath } from "@/lib/seo/institutional-routes";

/* ─── Color Tokens ─── */
const COLORS = {
  footerBg: "var(--footer-bg)",
  footerText: "var(--footer-text)",
  footerMuted: "var(--footer-muted)",
  footerBorder: "var(--footer-border)",
} as const;

/* ─── Social Icons ─── */
const InstagramIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const LinkedinIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const TikTokIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
  </svg>
);

const YoutubeIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17z" />
    <polygon points="10 15 15 12 10 9" />
  </svg>
);

const FacebookIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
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
        { label: "Guias & Artigos", href: "/#feed-artigos" },
        { label: "Artigos Salvos", href: "/salvos" },
        { label: "Política Editorial", href: "/politica-editorial" },
      ],
    },
    {
      title: "Redação & Suporte",
      links: [
        { label: "Contato da Redação", href: "/contato-redacao" },
        { label: "Central de Ajuda", href: helpHref },
        { label: "Política de Correções", href: "/politica-de-correcoes" },
        { label: "gnldburgos@gmail.com", href: "mailto:gnldburgos@gmail.com", external: true },
      ],
    },
    {
      title: "Transparência",
      links: [
        { label: "Termos de Uso", href: termsHref },
        { label: "Política de Privacidade", href: privacyHref },
        { label: "Diretrizes de IA", href: "/politica-editorial#inteligencia-artificial" },
      ],
    },
  ];

  const socialLinks = [
    { icon: InstagramIcon, href: "https://www.instagram.com/applin.ia/", label: "Instagram" },
    { icon: FacebookIcon, href: "https://www.facebook.com/applin.ia/", label: "Facebook" },
    { icon: LinkedinIcon, href: "https://www.linkedin.com/in/genildoburgos/", label: "LinkedIn" },
    { icon: TikTokIcon, href: "https://www.tiktok.com/@applin.ia", label: "TikTok" },
    { icon: YoutubeIcon, href: "https://www.youtube.com/@applin_carreiras", label: "YouTube" },
  ];

  return (
    <footer style={{ backgroundColor: COLORS.footerBg, color: COLORS.footerText }}>
      {/* ─── Main Footer Content: 4 Distributed Columns on Desktop, 2x2 on Mobile ─── */}
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand & Editorial Mission Column */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <Link href="/" aria-label="Applin Carreiras - Página inicial" className="inline-flex items-center">
                <Logo
                  variant="applin"
                  locale={routeLocale}
                  className="h-8 w-auto sm:h-9"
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
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-8">
            {columns.map((col) => (
              <div key={col.title} className="space-y-3.5">
                <h3
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: COLORS.footerText }}
                >
                  {col.title}
                </h3>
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
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
            <p className="text-xs" style={{ color: COLORS.footerMuted }}>
              {t("footer.rights", { year: new Date().getFullYear() })}
            </p>

            <div className="flex flex-wrap justify-center gap-4 text-xs" style={{ color: COLORS.footerMuted }}>
              <Link href={termsHref} className="hover:underline hover:text-white">
                Termos de Uso
              </Link>
              <span aria-hidden="true">·</span>
              <Link href={privacyHref} className="hover:underline hover:text-white">
                Política de Privacidade
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/politica-editorial" className="hover:underline hover:text-white">
                Política Editorial
              </Link>
              <span aria-hidden="true">·</span>
              <Link href="/politica-de-correcoes" className="hover:underline hover:text-white">
                Política de Correções
              </Link>
            </div>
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
