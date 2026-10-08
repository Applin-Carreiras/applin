"use client";

import Link from "next/link";
import type { BlogNavigationSection } from "@/lib/editorial/navigation";

export default function BlogMegaMenu({
  sections,
  activeHref,
}: {
  sections: readonly BlogNavigationSection[];
  activeHref: string;
}) {
  const links = [
    { label: "Início", href: "/" },
    { label: "Notícias", href: "/noticias" },
    { label: "Blog", href: "/blog" },
    ...sections,
  ];

  return (
    <div className="hidden border-t border-white/10 md:block">
      <nav
        aria-label="Categorias do portal editorial"
        className="mx-auto flex h-11 max-w-7xl items-center justify-start gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {links.map((link) => {
          const isActive = activeHref === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex h-full shrink-0 items-center px-3.5 text-[13px] font-medium tracking-normal transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
                isActive
                  ? "text-white font-semibold"
                  : "text-white/75 hover:text-white hover:bg-white/5"
              }`}
            >
              <span>{link.label}</span>
              {isActive && (
                <span
                  className="absolute bottom-0 left-3.5 right-3.5 h-[2.5px] rounded-t-sm"
                  style={{ backgroundColor: "var(--cta-bg)" }}
                  aria-hidden="true"
                />
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
