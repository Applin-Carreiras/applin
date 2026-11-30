import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const dynamicParams = true;

export function generateStaticParams(): Array<{ topic: string }> {
  return [];
}

export function generateMetadata(_args?: { params: Promise<{ topic: string }> }): Metadata {
  return { robots: { index: false, follow: true } };
}

/** Public topic pages were retired; exact historical 301s live in redirects.ts. */
export default function RetiredTopicPage(): never {
  notFound();
}
