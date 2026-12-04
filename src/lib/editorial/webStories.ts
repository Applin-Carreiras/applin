/**
 * Contratos, tipos e validações para Google Web Stories no Applin.
 * Segue estritamente as diretrizes de elegibilidade do Google Search / Discover:
 * - 4 a 30 slides (ideal 6 a 15)
 * - Título <= 60 caracteres
 * - Texto curto por slide (<= 240 caracteres)
 * - Poster retrato 3:4 obrigatório (mín. 640x853)
 * - Logo 1:1 do publicador
 * - Auto-canonical em https://applin.com.br/web-stories/<slug>
 */

export const WEB_STORY_SITE_URL = "https://applin.com.br";
export const WEB_STORY_PUBLISHER_NAME = "Applin";
export const WEB_STORY_PUBLISHER_LOGO_URL =
  "https://applin.com.br/apple-touch-icon.png";
export const WEB_STORY_BRAND_OVERLAY_LOGO_URL =
  "https://cdn.applin.com.br/brand/applin-story-logo-white.png";

export const WEB_STORY_LIMITS = {
  minSlides: 4,
  maxSlides: 30,
  maxTitleChars: 60,
  maxSlideTitleChars: 50,
  maxSlideTextChars: 125,
  maxSlideTotalChars: 175,
} as const;

export interface WebStorySlide {
  id: string;
  kicker?: string;
  title: string;
  text: string;
  imageUrl: string;
  imageAlt: string;
  /** Posição visual do texto na camada vertical */
  layout?: "bottom" | "center";
}

export interface WebStoryRecord {
  slug: string;
  title: string;
  description: string;
  status: "draft" | "published" | "archived";
  locale: "pt-BR";
  category: string;
  tags?: readonly string[];
  authorName: string;
  sourceSlug?: string;
  sourceType?: "article" | "news";
  posterPortraitUrl: string;
  posterSquareUrl?: string;
  posterLandscapeUrl?: string;
  publisherLogoUrl?: string;
  outlinkUrl: string;
  outlinkLabel: string;
  sourceContentHash?: string;
  queuedAt?: string;
  slides: WebStorySlide[];
  publishedAt: string;
  updatedAt: string;
}

export function getWebStoryUrl(slug: string): string {
  const cleanSlug = slug.trim().toLowerCase();
  return `${WEB_STORY_SITE_URL}/web-stories/${cleanSlug}`;
}

export function validateWebStoryPayload(
  story: Partial<WebStoryRecord>,
): string[] {
  const errors: string[] = [];

  if (!story.slug || !/^[a-z0-9-]+$/.test(story.slug.trim())) {
    errors.push("slug inválido (apenas letras minúsculas, números e hífens).");
  }

  const title = story.title?.trim() ?? "";
  if (!title) {
    errors.push("title é obrigatório.");
  } else if (title.length > WEB_STORY_LIMITS.maxTitleChars) {
    errors.push(
      `title excede ${WEB_STORY_LIMITS.maxTitleChars} caracteres (${title.length}).`,
    );
  }

  if (!story.posterPortraitUrl?.startsWith("https://")) {
    errors.push(
      "posterPortraitUrl obrigatório e deve ser URL absoluta HTTPS (proporção 3:4).",
    );
  }

  if (!story.outlinkUrl?.startsWith("https://")) {
    errors.push("outlinkUrl obrigatório apontando para URL HTTPS canônica.");
  }

  const slides = Array.isArray(story.slides) ? story.slides : [];
  if (slides.length < WEB_STORY_LIMITS.minSlides) {
    errors.push(
      `Web Story precisa de pelo menos ${WEB_STORY_LIMITS.minSlides} slides (atual: ${slides.length}).`,
    );
  } else if (slides.length > WEB_STORY_LIMITS.maxSlides) {
    errors.push(
      `Web Story excede o limite de ${WEB_STORY_LIMITS.maxSlides} slides (atual: ${slides.length}).`,
    );
  }

  slides.forEach((slide, index) => {
    const pos = index + 1;
    if (!slide.imageUrl?.startsWith("https://")) {
      errors.push(`Slide ${pos}: imageUrl deve ser HTTPS absoluto.`);
    }
    const slideTitle = slide.title?.trim() ?? "";
    const slideText = slide.text?.trim() ?? "";

    if (!slideTitle) {
      errors.push(`Slide ${pos}: title é obrigatório.`);
    } else if (slideTitle.length > WEB_STORY_LIMITS.maxSlideTitleChars) {
      errors.push(
        `Slide ${pos}: title excede ${WEB_STORY_LIMITS.maxSlideTitleChars} caracteres.`,
      );
    }
    if (slideText.length > WEB_STORY_LIMITS.maxSlideTextChars) {
      errors.push(
        `Slide ${pos}: text excede ${WEB_STORY_LIMITS.maxSlideTextChars} caracteres (${slideText.length}).`,
      );
    }
    if (slideTitle.length + slideText.length > WEB_STORY_LIMITS.maxSlideTotalChars) {
      errors.push(
        `Slide ${pos}: soma title + text excede ${WEB_STORY_LIMITS.maxSlideTotalChars} caracteres (${slideTitle.length + slideText.length}).`,
      );
    }
    if (/(?:\.\.\.|…)$/.test(slideTitle) || /(?:\.\.\.|…)$/.test(slideText)) {
      errors.push(
        `Slide ${pos}: texto não deve terminar truncado com reticências ('…' ou '...').`,
      );
    }
  });

  return errors;
}
