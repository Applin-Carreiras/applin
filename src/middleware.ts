import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  DRAFT_SESSION_COOKIE_NAME,
  computeSessionSignature,
  getDraftsSecret,
  safeEqual,
} from "./lib/editorial/draftGuard";

export async function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // Intercepta rotas de rascunho
  if (pathname.startsWith("/drafts")) {
    const secret = getDraftsSecret();
    const candidate =
      searchParams.get("key") ||
      searchParams.get("token") ||
      searchParams.get("draft_key") ||
      searchParams.get("secret");

    const expectedSignature = await computeSessionSignature(secret);

    // 1. Se forneceu a chave correta via query param:
    // Grava o cookie e redireciona limpando a query string para não vazar a chave na barra de URL
    if (candidate && safeEqual(candidate.trim(), secret)) {
      const cleanUrl = new URL(pathname, request.url);
      searchParams.forEach((value, key) => {
        if (!["key", "token", "draft_key", "secret"].includes(key)) {
          cleanUrl.searchParams.set(key, value);
        }
      });

      const response = NextResponse.redirect(cleanUrl);
      response.cookies.set(DRAFT_SESSION_COOKIE_NAME, expectedSignature, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 30, // 30 dias
        path: "/",
      });
      return response;
    }

    // 2. Se tem cookie de sessão válido, permite a passagem normal
    const sessionCookie = request.cookies.get(DRAFT_SESSION_COOKIE_NAME)?.value;
    if (sessionCookie && safeEqual(sessionCookie, expectedSignature)) {
      return NextResponse.next();
    }

    // 3. Sem cookie e sem chave: deixa prosseguir para o Server Component da página,
    // onde assertDraftAccess() chamará notFound() renderizando a página padrão 404.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/drafts/:path*"],
};
