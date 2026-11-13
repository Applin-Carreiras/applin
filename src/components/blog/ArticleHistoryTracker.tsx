"use client";

import { useEffect } from "react";
import { recordArticleRead } from "@/lib/editorial/readingHistory";

interface ArticleHistoryTrackerProps {
  slug: string;
  title: string;
}

/**
 * Componente silencioso de telemetria local para registrar a leitura no histórico do aparelho.
 */
export default function ArticleHistoryTracker({ slug, title }: ArticleHistoryTrackerProps) {
  useEffect(() => {
    recordArticleRead(slug, title);
  }, [slug, title]);

  return null;
}
