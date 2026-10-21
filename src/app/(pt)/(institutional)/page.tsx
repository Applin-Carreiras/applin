import type { Metadata } from "next";
import InstitutionalLandingClient from "./InstitutionalLandingClient";
import StructuredData, { buildInstitutionalHomeStructuredData } from "@/components/seo/StructuredData";

const title = "Applin — Guias Práticos de Currículo e Emprego";
const description =
  "Guias práticos, tutoriais de currículo para ATS, análises de mercado de trabalho e dicas reais para você conquistar seu próximo emprego.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: "https://applin.com.br/" },
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

export default function HomePage() {
  return (
    <>
      <StructuredData data={buildInstitutionalHomeStructuredData()} />
      <InstitutionalLandingClient />
    </>
  );
}
