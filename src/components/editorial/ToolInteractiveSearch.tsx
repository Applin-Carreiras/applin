"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import ToolIcon from "@/components/editorial/ToolIcon";
import type { EditorialTool } from "@/lib/editorial/tools";

interface ToolInteractiveSearchProps {
  initialTools: readonly EditorialTool[];
}

export default function ToolInteractiveSearch({ initialTools }: ToolInteractiveSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTools = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return initialTools;

    return initialTools.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.shortDescription.toLowerCase().includes(term) ||
        t.categoryLabel.toLowerCase().includes(term)
    );
  }, [searchTerm, initialTools]);

  return (
    <div className="space-y-6">
      {/* ─── Campo de Busca (Estilo InfoMoney) ─── */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar ferramenta"
          aria-label="Buscar ferramenta"
          className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-11 pr-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Grade 4 Colunas de Cards (Estilo InfoMoney) ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredTools.map((tool) => (
          <Link
            key={tool.slug}
            href={`/ferramentas/${tool.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs transition-all cursor-pointer"
          >
            <div>
              {/* Linha Superior: Ícone no canto esquerdo e Badge Novo no canto direito */}
              <div className="flex items-center justify-between mb-3">
                <div className="text-[#0A2540] dark:text-sky-400">
                  <ToolIcon name={tool.iconName} className="h-5 w-5" aria-hidden="true" />
                </div>
                {tool.isNew && (
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300">
                    Novo
                  </span>
                )}
              </div>

              {/* Título */}
              <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#0A2540] dark:group-hover:text-sky-400 transition-colors leading-snug">
                {tool.name}
              </h2>

              {/* Descrição Curta (1 a 2 linhas) */}
              <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                {tool.shortDescription}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {filteredTools.length === 0 && (
        <div className="rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 p-8 text-center text-sm text-zinc-500">
          Nenhuma ferramenta encontrada para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
