"use client";

import { useSavedArticleSlugs } from "@/lib/editorial/savedArticles";

interface HeaderSavedBadgeProps {
  className?: string;
}

export default function HeaderSavedBadge({ className = "" }: HeaderSavedBadgeProps) {
  const savedSlugs = useSavedArticleSlugs();
  const count = savedSlugs.length;

  if (count === 0) return null;

  return (
    <span
      aria-label={`${count} ${count === 1 ? "artigo salvo" : "artigos salvos"}`}
      className={`inline-flex items-center justify-center h-4.5 min-w-[18px] px-1.5 rounded-full bg-emerald-600 font-bold text-white text-[11px] leading-none shadow-xs ${className}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}
