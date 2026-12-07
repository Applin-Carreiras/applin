import {
  WEB_STORY_BRAND_OVERLAY_LOGO_URL,
  WEB_STORY_PUBLISHER_LOGO_URL,
  WEB_STORY_PUBLISHER_NAME,
  WEB_STORY_SITE_URL,
  getWebStoryUrl,
  type WebStoryRecord,
} from "./webStories.ts";
import { resolveWikidataEntity } from "../seo/wikidataTaxonomy";
import { getBlogAuthorUrl } from "../seo/blog";
import { formatEditorialDate } from "./formatDate";

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeJsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

const AMP_BOILERPLATE =
  "<style amp-boilerplate>body{-webkit-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-moz-animation:-amp-start 8s steps(1,end) 0s 1 normal both;-ms-animation:-amp-start 8s steps(1,end) 0s 1 normal both;animation:-amp-start 8s steps(1,end) 0s 1 normal both}@-webkit-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-moz-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-ms-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@-o-keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}@keyframes -amp-start{from{visibility:hidden}to{visibility:visible}}</style><noscript><style amp-boilerplate>body{-webkit-animation:none;-moz-animation:none;-ms-animation:none;animation:none}</style></noscript>";

const AMP_CUSTOM_CSS = `
  amp-story {
    font-family: 'Source Sans 3', system-ui, -apple-system, sans-serif;
    color: #ffffff;
  }
  .applin-scrim {
    background: linear-gradient(
      to top,
      rgba(6, 21, 38, 0.95) 0%,
      rgba(10, 37, 64, 0.78) 52%,
      rgba(6, 21, 38, 0.42) 100%
    );
  }
  .applin-scrim-center {
    background: linear-gradient(
      to bottom,
      rgba(6, 21, 38, 0.76) 0%,
      rgba(10, 37, 64, 0.84) 50%,
      rgba(6, 21, 38, 0.90) 100%
    );
  }
  .applin-brand-layer {
    align-content: start;
    justify-items: end;
    padding: 50px 18px 0;
    pointer-events: none;
  }
  .applin-brand-logo {
    opacity: 0.94;
  }
  .applin-layer {
    align-content: end;
    padding: 28px 24px 44px;
    gap: 12px;
  }
  .applin-layer-center {
    align-content: center;
    justify-items: center;
    text-align: center;
    padding: 72px 28px 56px;
    gap: 14px;
  }
  .applin-kicker {
    display: inline-block;
    width: fit-content;
    background: #BA2221;
    color: #ffffff;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 5px 12px;
    border-radius: 4px;
  }
  .applin-step-pill {
    display: inline-block;
    width: fit-content;
    border: 1px solid rgba(250, 204, 21, 0.55);
    background: rgba(10, 37, 64, 0.75);
    color: #FACC15;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding: 4px 12px;
    border-radius: 999px;
  }
  .applin-title {
    font-family: 'Source Serif 4', Georgia, serif;
    font-size: 24px;
    line-height: 1.22;
    font-weight: 700;
    color: #ffffff;
    margin: 0;
  }
  .applin-layer-center .applin-title {
    font-size: 22px;
    line-height: 1.25;
  }
  .applin-text {
    font-size: 15px;
    line-height: 1.48;
    color: #f1f5f9;
    margin: 0;
  }
  .applin-layer-center .applin-text {
    font-size: 16px;
    line-height: 1.48;
    max-width: 290px;
  }
  .applin-meta {
    font-size: 12px;
    color: #cbd5e1;
    margin-top: 4px;
  }
`;

function buildStoryAboutEntities(
  category: string,
  tags?: readonly string[],
): Array<{ "@type": "Thing"; name: string; sameAs: string }> {
  const candidates = [category, ...(tags ?? [])].filter((item) => Boolean(item?.trim()));
  const seenSameAs = new Set<string>();
  const entities: Array<{ "@type": "Thing"; name: string; sameAs: string }> = [];

  for (const candidate of candidates) {
    const wikiEntity = resolveWikidataEntity(candidate);
    if (!wikiEntity || seenSameAs.has(wikiEntity.url)) continue;
    seenSameAs.add(wikiEntity.url);
    entities.push({
      "@type": "Thing",
      name: wikiEntity.name,
      sameAs: wikiEntity.url,
    });
  }

  return entities;
}

/**
 * Renderiza um documento AMP HTML estrito (<html amp>) pronto para validação
 * via `amphtml-validator` e elegível ao Google Search / Google Discover.
 */
export function renderAmpStoryHtml(story: WebStoryRecord): string {
  const canonicalUrl = getWebStoryUrl(story.slug);
  const publisherLogoUrl =
    story.publisherLogoUrl || WEB_STORY_PUBLISHER_LOGO_URL;
  const schemaType =
    story.sourceType === "news" ? "NewsArticle" : "Article";
  const authorName = story.authorName || "Applin Editorial";
  const isOrgAuthor = authorName === "Applin Editorial";
  const authorUrl = `${WEB_STORY_SITE_URL}${getBlogAuthorUrl(authorName)}`;
  const images = Array.from(
    new Set(
      [
        story.posterPortraitUrl,
        story.posterSquareUrl,
        story.posterLandscapeUrl,
      ].filter((url): url is string => Boolean(url)),
    ),
  );
  const aboutEntities = buildStoryAboutEntities(story.category, story.tags);
  const storyDateIso = story.publishedAt || story.updatedAt;
  const formattedStoryDate = formatEditorialDate(storyDateIso, "long");
  const slideMetaText = formattedStoryDate
    ? `Por ${authorName} · ${formattedStoryDate}`
    : `Por ${authorName}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": schemaType,
    inLanguage: "pt-BR",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: story.title,
    description: story.description,
    articleSection: story.category || "Carreira",
    image: images,
    datePublished: story.publishedAt,
    dateModified: story.updatedAt || story.publishedAt,
    ...(story.outlinkUrl ? { isBasedOn: story.outlinkUrl } : {}),
    ...(aboutEntities.length > 0 ? { about: aboutEntities } : {}),
    author: {
      "@type": isOrgAuthor ? "Organization" : "Person",
      name: authorName,
      url: authorUrl,
      ...(isOrgAuthor ? { sameAs: "https://www.wikidata.org/wiki/Q142264642" } : {}),
    },
    publisher: {
      "@type": "Organization",
      "@id": `${WEB_STORY_SITE_URL}/#organization`,
      name: WEB_STORY_PUBLISHER_NAME,
      sameAs: "https://www.wikidata.org/wiki/Q142264642",
      logo: {
        "@type": "ImageObject",
        url: publisherLogoUrl,
      },
    },
  };

  const slidesHtml = story.slides
    .map((slide, index) => {
      const isLast = index === story.slides.length - 1;
      const isCenter = slide.layout === "center";
      const scrimClass = isCenter ? "applin-scrim-center" : "applin-scrim";
      const layerClass = isCenter ? "applin-layer-center" : "applin-layer";
      const headingTag = index === 0 ? "h1" : "h2";
      const isStepKicker =
        slide.kicker &&
        (/^\d+\/\d+$/.test(slide.kicker) ||
          slide.kicker.toLowerCase().includes("passo") ||
          slide.kicker.toLowerCase().includes("ponto") ||
          slide.kicker.toLowerCase().includes("regra"));
      const kickerClass = isStepKicker ? "applin-step-pill" : "applin-kicker";

      return `      <amp-story-page id="${escapeHtml(slide.id || `slide-${index + 1}`)}">
        <amp-story-grid-layer template="fill">
          <amp-img
            src="${escapeHtml(slide.imageUrl)}"
            width="1080"
            height="1920"
            layout="responsive"
            alt="${escapeHtml(slide.imageAlt || slide.title)}"
          ></amp-img>
        </amp-story-grid-layer>
        <amp-story-grid-layer template="fill" class="${scrimClass}"></amp-story-grid-layer>
        <amp-story-grid-layer template="vertical" class="applin-brand-layer">
          <amp-img
            src="${escapeHtml(WEB_STORY_BRAND_OVERLAY_LOGO_URL)}"
            width="96"
            height="40"
            layout="fixed"
            alt="Applin Carreiras"
            class="applin-brand-logo"
          ></amp-img>
        </amp-story-grid-layer>
        <amp-story-grid-layer template="vertical" class="${layerClass}">
          ${
            slide.kicker
              ? `<span class="${kickerClass}">${escapeHtml(slide.kicker)}</span>`
              : ""
          }
          <${headingTag} class="applin-title" animate-in="fade-in" animate-in-duration="0.35s">${escapeHtml(slide.title)}</${headingTag}>
          ${
            slide.text
              ? `<p class="applin-text" animate-in="fade-in" animate-in-duration="0.35s">${escapeHtml(slide.text)}</p>`
              : ""
          }
          ${index === 0 ? `<p class="applin-meta">${escapeHtml(slideMetaText)}</p>` : ""}
        </amp-story-grid-layer>
        ${
          isLast
            ? `<amp-story-page-outlink layout="nodisplay">
          <a href="${escapeHtml(story.outlinkUrl)}">${escapeHtml(story.outlinkLabel || "Ler matéria completa")}</a>
        </amp-story-page-outlink>`
            : ""
        }
      </amp-story-page>`;
    })
    .join("\n");

  return `<!doctype html>
<html amp lang="pt-BR">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,minimum-scale=1,initial-scale=1" />
    <title>${escapeHtml(story.title)} | Applin</title>
    <meta name="description" content="${escapeHtml(story.description)}" />
    <meta name="robots" content="max-image-preview:large" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="${escapeHtml(WEB_STORY_PUBLISHER_NAME)}" />
    <meta property="og:locale" content="pt_BR" />
    <meta property="og:title" content="${escapeHtml(story.title)}" />
    <meta property="og:description" content="${escapeHtml(story.description)}" />
    <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtml(story.posterPortraitUrl)}" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600;700&family=Source+Serif+4:wght@700&display=swap"
      rel="stylesheet"
    />
    <script async src="https://cdn.ampproject.org/v0.js"></script>
    <script async custom-element="amp-story" src="https://cdn.ampproject.org/v0/amp-story-1.0.js"></script>
    ${AMP_BOILERPLATE}
    <style amp-custom>${AMP_CUSTOM_CSS}</style>
    <script type="application/ld+json">${escapeJsonLd(jsonLd)}</script>
  </head>
  <body>
    <amp-story
      standalone
      title="${escapeHtml(story.title)}"
      publisher="${escapeHtml(WEB_STORY_PUBLISHER_NAME)}"
      publisher-logo-src="${escapeHtml(publisherLogoUrl)}"
      poster-portrait-src="${escapeHtml(story.posterPortraitUrl)}"${
        story.posterSquareUrl
          ? `\n      poster-square-src="${escapeHtml(story.posterSquareUrl)}"`
          : ""
      }${
        story.posterLandscapeUrl
          ? `\n      poster-landscape-src="${escapeHtml(story.posterLandscapeUrl)}"`
          : ""
      }
    >
${slidesHtml}
    </amp-story>
  </body>
</html>`;
}
