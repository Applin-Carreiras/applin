export const COPY_GENERATORS = {
  resume: { href: "/ferramentas/gerador-curriculo-ats", label: "Montar currículo no gerador gratuito" },
  whatsapp: { href: "/ferramentas/gerador-mensagem-whatsapp", label: "Personalizar mensagem no gerador de WhatsApp" },
} as const;

export type GeneratorResource = keyof typeof COPY_GENERATORS;
export type CopyResource = GeneratorResource | "example";

export function getGeneratorResource(href: string): GeneratorResource | undefined {
  const path = href
    .replace(/^https?:\/\/(?:www\.)?applin\.com\.br(?=\/)/i, "")
    .split(/[?#]/, 1)[0]
    .replace(/\/+$/, "");

  if (path === COPY_GENERATORS.resume.href) return "resume";
  if (path === COPY_GENERATORS.whatsapp.href) return "whatsapp";
}
