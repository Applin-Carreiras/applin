import type { Metadata } from "next";
import TermosClient from "./TermosClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";
import StructuredData from "@/components/seo/StructuredData";

export const metadata: Metadata = buildInstitutionalMetadata("termos", "pt");

const pageUrl = "https://applin.com.br/termos";

export default function TermosPage() {
  return (
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Termos de Uso | Applin",
          description: "Termos de Uso do Applin. Diretrizes para consulta e uso pessoal e educativo do acervo de guias, modelos e artigos editoriais do portal.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <TermosClient />
      </div>
    </>
  );
}
