import type { Metadata } from "next";
import AjudaClient from "./AjudaClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("ajuda", "pt");

export default function AjudaPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <AjudaClient />
    </div>
  );
}
