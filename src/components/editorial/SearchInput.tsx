"use client";

import { useEffect, useState } from "react";

interface SearchInputProps {
  onQueryChange: (query: string) => void;
  onClose: () => void;
}

export default function SearchInput({ onQueryChange, onClose }: SearchInputProps) {
  const [value, setValue] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => onQueryChange(value), 300);
    return () => window.clearTimeout(timer);
  }, [onQueryChange, value]);

  return (
    <input
      autoFocus
      type="search"
      name="q"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          if (value) setValue("");
          else onClose();
        }
      }}
      aria-label="Pesquisar artigos"
      placeholder="Busque por currículo, notícias, carreira, artigos, emprego e outros"
      className="w-full min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-4 py-3 text-base sm:text-lg text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white shadow-xs"
    />
  );
}
