import HomePage, { metadata } from "@/app/(pt)/(institutional)/page";
export { matchArticleCategory } from "@/lib/editorial/categories";

export const revalidate = 86400;
export { metadata };

export const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

export default HomePage;
