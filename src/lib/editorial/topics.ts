import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import {
  getPublishedBlogPosts,
  type BlogPost,
  type BlogLocale,
} from "@/lib/seo/blog";

const blogPosts = blogPostsFromRegistry as readonly BlogPost[];

export interface TopicInfo {
  slug: string;
  name: string;
  count: number;
}

/**
 * Normaliza qualquer string de tag/tópico em slug URL-friendly
 */
export function normalizeTopicSlug(rawTopic: string): string {
  if (!rawTopic) return "";
  return rawTopic
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Retorna o caminho canônico da rota de tópico
 */
export function getTopicUrl(topic: string): string {
  return `/topico/${normalizeTopicSlug(topic)}`;
}

/**
 * Coleta e agrega todos os tópicos de artigos publicados com respectiva contagem
 */
export function getPublishedTopics(
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts
): TopicInfo[] {
  const publishedPosts = getPublishedBlogPosts(locale, posts);
  const topicsMap = new Map<string, { name: string; count: number }>();

  for (const post of publishedPosts) {
    if (!post.tags || !Array.isArray(post.tags)) continue;
    for (const rawTag of post.tags) {
      const trimmed = rawTag.trim();
      const slug = normalizeTopicSlug(trimmed);
      if (!slug) continue;

      const existing = topicsMap.get(slug);
      if (existing) {
        existing.count += 1;
      } else {
        topicsMap.set(slug, {
          name: trimmed,
          count: 1,
        });
      }
    }
  }

  return Array.from(topicsMap.entries())
    .map(([slug, { name, count }]) => ({ slug, name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "pt-BR"));
}

/**
 * Resolve o nome de exibição mais amigável para um determinado slug de tópico
 */
export function resolveTopicDisplayName(
  topicSlug: string,
  posts: readonly BlogPost[] = blogPosts
): string {
  const normalized = normalizeTopicSlug(topicSlug);
  const topics = getPublishedTopics("pt-BR", posts);
  const found = topics.find((t) => t.slug === normalized);
  if (found) {
    return found.name;
  }

  // Fallback humanizado: troca hífens por espaços e capitaliza
  return topicSlug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

/**
 * Retorna todos os artigos publicados associados a um determinado slug de tópico
 */
export function getBlogPostsByTopic(
  topicSlug: string,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts
): BlogPost[] {
  const normalized = normalizeTopicSlug(topicSlug);
  if (!normalized) return [];

  const published = getPublishedBlogPosts(locale, posts);
  return published.filter((post) => {
    if (!post.tags || !Array.isArray(post.tags)) return false;
    return post.tags.some((tag) => normalizeTopicSlug(tag) === normalized);
  });
}
