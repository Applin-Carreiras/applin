import pt from '@/i18n/locales/pt.json';
import { MICRO_SAAS_PRICE_LABEL } from '@/lib/billing';

type TranslationOptions = Record<string, unknown> & { defaultValue?: unknown; returnObjects?: boolean };

function replacePlaceholders(val: unknown): unknown {
  if (typeof val === 'string') {
    return val.replaceAll('__PRICE_BRL_COMMA__', MICRO_SAAS_PRICE_LABEL);
  }
  if (Array.isArray(val)) {
    return val.map(replacePlaceholders);
  }
  if (val && typeof val === 'object') {
    const res: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      res[k] = replacePlaceholders(v);
    }
    return res;
  }
  return val;
}

function lookup(key: string): unknown {
  const result = key.split('.').reduce<unknown>((value, part) => {
    if (value && typeof value === 'object' && part in value) return (value as Record<string, unknown>)[part];
    return undefined;
  }, pt);
  return replacePlaceholders(result);
}

function translate(key: string, options: TranslationOptions & { returnObjects: true }): unknown;
function translate(key: string, defaultValue: string): string;
function translate(key: string, options?: TranslationOptions): string;
function translate(key: string, options?: TranslationOptions | string): string | unknown {
  if (typeof options === 'string') options = { defaultValue: options };
  const value = lookup(key);
  if (options?.returnObjects) return value ?? replacePlaceholders(options?.defaultValue) ?? key;
  if (typeof value !== 'string') return String(replacePlaceholders(options?.defaultValue) ?? key);
  return value.replace(/{{\s*([^}]+)\s*}}/g, (_, name: string) => String(options?.[name.trim()] ?? ''));
}

export function useSafeTranslation() {
  return { t: translate, i18n: { language: 'pt', getFixedT: (_locale?: string) => translate } };
}
