import { blogArticleOpenGraphImageSize, renderBlogArticleOpenGraphImage } from "@/components/blog/BlogArticleOpenGraphImage";

export const metadataBase = new URL("https://applin.com.br");
export const alt = "Applin Notícias";
export const size = blogArticleOpenGraphImageSize;
export const contentType = "image/png";

export default async function NewsArticleBySectionOpenGraphImage({
  params,
}: {
  params: Promise<{ section: string; slug: string }>;
}) {
  const { slug } = await params;
  return renderBlogArticleOpenGraphImage({ locale: "pt-BR", slug });
}
