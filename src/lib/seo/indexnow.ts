/**
 * IndexNow Client — Notificação instantânea para motores de busca (Bing, Yandex, Seznam, Naver).
 * Protocolo oficial: https://www.indexnow.org/documentation
 */

export const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY?.trim() ||
  process.env.INDEXNOW_API_KEY?.trim() ||
  "847bb7d147194ce69610a9e54780426d";

export const INDEXNOW_HOST =
  process.env.INDEXNOW_HOST?.trim() || "applin.com.br";

export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/IndexNow";

export function getIndexNowKeyLocation(): string {
  const host = INDEXNOW_HOST.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${host}/${INDEXNOW_KEY}.txt`;
}

export interface IndexNowResult {
  success: boolean;
  status: number;
  urls: string[];
  error?: string;
}

/**
 * Normaliza URLs para o formato absoluto canônico do Applin.
 */
function normalizeUrl(url: string): string {
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const cleanPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const host = INDEXNOW_HOST.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${host}${cleanPath}`;
}

/**
 * Dispara uma notificação para o endpoint IndexNow.
 * Tolerante a falhas: não interrompe o fluxo de publicação se o serviço externo oscilar.
 */
export async function notifyIndexNow(
  urls: string | string[]
): Promise<IndexNowResult> {
  const rawList = Array.isArray(urls) ? urls : [urls];
  const urlList = Array.from(
    new Set(rawList.map(normalizeUrl).filter(Boolean))
  );

  if (urlList.length === 0) {
    return {
      success: false,
      status: 400,
      urls: [],
      error: "Nenhuma URL fornecida para o IndexNow.",
    };
  }

  const payload = {
    host: INDEXNOW_HOST.replace(/^https?:\/\//, "").replace(/\/$/, ""),
    key: INDEXNOW_KEY,
    keyLocation: getIndexNowKeyLocation(),
    urlList,
  };

  try {
    const response = await fetch(INDEXNOW_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
    });

    const isOk = response.status === 200 || response.status === 202;

    if (!isOk) {
      const errorText = await response.text().catch(() => "");
      console.warn(
        `[IndexNow] Resposta não-200 do serviço: HTTP ${response.status} - ${errorText}`
      );
      return {
        success: false,
        status: response.status,
        urls: urlList,
        error: errorText || `HTTP ${response.status}`,
      };
    }

    return {
      success: true,
      status: response.status,
      urls: urlList,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn(`[IndexNow] Falha de rede ao notificar IndexNow:`, message);
    return {
      success: false,
      status: 0,
      urls: urlList,
      error: message,
    };
  }
}
