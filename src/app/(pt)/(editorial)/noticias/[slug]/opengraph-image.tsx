import { blogArticleOpenGraphImageSize, renderBlogArticleOpenGraphImage } from "@/components/blog/BlogArticleOpenGraphImage";

export const metadataBase = new URL("https://applin.com.br");

export const alt = "Applin Notícias";
export const size = blogArticleOpenGraphImageSize;
export const contentType = "image/png";

interface NewsArticleOpenGraphImageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function NewsArticleOpenGraphImage({ params }: NewsArticleOpenGraphImageProps) {
  const { slug } = await params;
  return renderBlogArticleOpenGraphImage({ locale: "pt-BR", slug });
}
