import type { Metadata } from "next";
import InstitutionalLandingClient from "../InstitutionalLandingClient";

const title = "Serviços de Currículo Profissional | Applin";
const description =
  "Envie seu currículo ou informações de trabalho e receba uma versão clara, organizada e pronta para a vaga. Entrega rápida em PDF e Word.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: "https://applin.com.br/servicos" },
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/servicos",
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

export default function ServicesPage() {
  return <InstitutionalLandingClient />;
}
