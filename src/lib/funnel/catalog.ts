/**
 * Catálogo comercial mínimo e tipado da V1 no frontend.
 * Fonte única de verdade para UI, SEO/GEO (Service + Offer) e telemetria.
 * O servidor (`applin-api/src/catalog/products.ts`) permanece como autoridade de preço.
 */
export const RESUME_ANALYSIS_OFFER = {
  productId: "diagnostico_ats",
  version: "1.0.0",
  priceCents: 990,
  priceBrl: 9.9,
  priceFormatted: "R$ 9,90",
  priceSchema: "9.90",
  currency: "BRL",
  deliveryType: "ai_report_on_screen_and_email",
  refundWindowDays: 7,
  canonicalPath: "/servicos/analisar-curriculo",
  canonicalUrl: "https://applin.com.br/servicos/analisar-curriculo",
  serviceId: "https://applin.com.br/servicos/analisar-curriculo#service",
  organizationId: "https://applin.com.br/#organization",
  serviceName: "Análise de Currículo Online e ATS",
  serviceDescription:
    "Verificação gratuita de leitura do currículo no navegador e relatório completo opcional (R$ 9,90 no Pix) com até 3 ajustes prioritários com sugestão pronta, 2 pontos fortes, nota Applin e comparação opcional com a vaga.",
} as const;
