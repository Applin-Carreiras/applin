import type {
  BlogCluster,
  BlogCommercialTarget,
  BlogContentRole,
  BlogContentType,
  BlogEditorialPriority,
  BlogEditorialSource,
  BlogLocale,
  BlogSearchIntent,
  BlogTargetMarket,
} from "./config";
import type { BlogArticleMedia, BlogArticleSource } from "./types";
import type { EditorialSection } from "./taxonomy";

export type EditorialBlock =
  | {
      type: "heading";
      level: 2 | 3;
      text: string;
      id?: string;
    }
  | {
      type: "paragraph";
      content: string;
    }
  | {
      type: "comparison_table";
      caption?: string;
      rows: Array<{
        label: string;
        recommended: string;
        avoid: string;
      }>;
    }
  | {
      type: "table";
      headers?: string[];
      rows: string[][];
    }
  | {
      type: "example_box";
      title: string;
      paragraphs: string[];
    }
  | {
      type: "checklist";
      items: string[];
    }
  | {
      type: "list";
      ordered?: boolean;
      items: string[];
    }
  | {
      type: "callout";
      variant?: "info" | "warning";
      text?: string;
      content?: string;
      title?: string;
    }
  | {
      type: "image";
      src: string;
      url?: string;
      alt: string;
      caption?: string;
      width?: number;
      height?: number;
      blurDataURL?: string;
    }
  | {
      type: "commercial_cta";
      targetPath: string;
      title: string;
      description: string;
      label: string;
    }
  | {
      type: "whatsapp_message";
      title?: string;
      roleContext?: string;
      messageText: string;
      instructions?: string;
    };

export interface EditorialArticleManifest {
  articleId: string;
  slug: string;
  primaryTopicId: string;
  status: "draft" | "published";
  locale: BlogLocale;
  title: string;
  type?: BlogContentType;
  description: string;
  excerpt: string;
  category: string;
  section?: EditorialSection;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  commercialTarget?: BlogCommercialTarget | null;
  recommendedOn?: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly string[];
  publishedAt?: string;
  updatedAt: string;
  reviewedAt?: string;
  factDate?: string;
  readingTime: string;
  authorName: string;
  reviewerName?: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogArticleSource[];
  faq?: readonly { question: string; answer: string }[];
  editorial: {
    source: BlogEditorialSource;
    priority: BlogEditorialPriority;
    primaryKeyword: string;
    secondaryKeywords: readonly string[];
    contentRole: BlogContentRole;
    parentPillarId?: string;
    targetMarket: BlogTargetMarket;
    serpValidatedAt?: string;
  };
  media?: BlogArticleMedia;
  persona?: string;
}

export interface EditorialArticleDocument {
  manifest: EditorialArticleManifest;
  blocks: EditorialBlock[];
}
