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
  return <input
    autoFocus
    type="search"
    name="q"
    value={value}
    onChange={(event) => setValue(event.target.value)}
    onKeyDown={(event) => {
      if (event.key === "Escape") {
        if (value) setValue(""); else onClose();
      }
    }}
    aria-label="Pesquisar artigos"
    placeholder="Busque por currículo, notícias, carreira, artigos, emprego e outros"
    className="w-full rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-white px-4 py-3 text-base text-[var(--editorial-body-text)] outline-offset-2"
  />;
}
