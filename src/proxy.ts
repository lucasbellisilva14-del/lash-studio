/**
 * Proxy (ex-middleware, Next 16): barreira leve de autenticação.
 * A checagem real acontece em requireProfessional() em cada página/ação —
 * aqui só redirecionamos cedo quem não tem cookie de sessão.
 */
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/login",
  "/api/auth",
  "/api/cron",
  "/api/health",
  "/api/calendario", // feed .ics (protegido por token secreto próprio)
  "/api/webhooks", // webhooks de provedores (autenticidade validada na rota)
  "/api/mp/callback", // retorno do OAuth do MP (autenticado pelo state assinado)
  "/manifest.webmanifest",
  "/sw.js",
  "/icons",
  "/icon.png",
  "/agendar", // link público de agendamento (/agendar/[slug])
  "/convite", // convite da equipe: a funcionária cria a senha (/convite/[token])
  "/comecar", // cadastro pela própria cliente (teste grátis)
  "/teste-gratis", // página de conversão dos anúncios (cadastro na própria página)
  "/termos",
  "/privacidade",
  "/inicio", // landing page de vendas
  "/para", // páginas de venda por público (/para/autonoma, /para/estudio)
  "/i", // link curto de indicação (/i/CODIGO → /comecar?v=CODIGO)
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const hasSession =
    request.cookies.has("authjs.session-token") ||
    request.cookies.has("__Secure-authjs.session-token");

  // Visitante no endereço principal vê a landing; quem tem login segue para o app.
  if (!hasSession && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/inicio";
    return NextResponse.rewrite(url);
  }

  if (!hasSession) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2?)$).*)"],
};
