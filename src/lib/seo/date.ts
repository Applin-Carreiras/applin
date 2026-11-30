import type { BlogLocale } from "@/lib/seo/blog";

const localeMap: Record<BlogLocale, string> = {
  "pt-BR": "pt-BR",
};

export function formatBlogDate(date: string, locale: BlogLocale): string {
  // Trata tanto 'YYYY-MM-DD' quanto ISO 8601 'YYYY-MM-DDTHH:mm:ss.sssZ'
  const datePart = date.includes("T") ? date.split("T")[0] : date;
  const [year, month, day] = datePart.split("-").map(Number);

  if (isNaN(year) || isNaN(month) || isNaN(day)) {
    const fallbackDate = new Date(date);
    if (!isNaN(fallbackDate.getTime())) {
      return new Intl.DateTimeFormat(localeMap[locale], {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      }).format(fallbackDate);
    }
    return date;
  }

  return new Intl.DateTimeFormat(localeMap[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

export function formatBlogDateTime(date: string, locale: BlogLocale): string {
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat(localeMap[locale], {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(parsedDate).replace(", ", " às ");
}
