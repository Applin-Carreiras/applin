import type { Metadata } from "next";
import PrivacidadeClient from "./PrivacidadeClient";
import { buildInstitutionalMetadata } from "@/lib/seo/institutional-metadata";

export const metadata: Metadata = buildInstitutionalMetadata("privacidade", "pt");

export default function PrivacidadePage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
      <PrivacidadeClient />
    </div>
  );
}
