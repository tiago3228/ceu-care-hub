import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Toaster } from "@/components/ui/sonner";
import { supabase } from "@/integrations/supabase/client";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { InstallAppPrompt } from "@/components/InstallAppPrompt";
import { AppUpdatePrompt } from "@/components/AppUpdatePrompt";
import { OfflineBanner } from "@/components/OfflineBanner";

// Após uma nova publicação, abas abertas podem pedir arquivos antigos que não
// existem mais. Recarrega a página uma vez (com trava) para buscar a versão nova.
function recarregarSeVersaoAntiga(mensagem: string): boolean {
  if (typeof window === "undefined") return false;
  const ehChunk =
    /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS/i.test(
      mensagem,
    );
  if (!ehChunk) return false;
  const chave = "ceu-reload-chunk";
  const ultimo = Number(sessionStorage.getItem(chave) ?? 0);
  if (Date.now() - ultimo < 10000) return false;
  sessionStorage.setItem(chave, String(Date.now()));
  window.location.reload();
  return true;
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  const detalhe =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` — ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);
  useEffect(() => {
    if (recarregarSeVersaoAntiga(detalhe)) return;
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error, detalhe]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <details className="mt-4 rounded-md border border-border bg-muted/40 p-3 text-left text-xs text-muted-foreground">
          <summary className="cursor-pointer font-medium text-foreground">
            Detalhes técnicos
          </summary>
          <p className="mt-2 break-words">
            Rota: {typeof window !== "undefined" ? window.location.pathname : "—"}
          </p>
          <p className="mt-1 break-words">Erro: {detalhe || "Erro sem mensagem"}</p>
        </details>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Gestão de Sistemas | Clínica CEU" },
      {
        name: "description",
        content:
          "Sistema de gestão da Clínica CEU: escala semanal, estoque com validade e enfermagem.",
      },
      { name: "author", content: "Clínica CEU" },
      { property: "og:title", content: "Gestão de Sistemas | Clínica CEU" },
      {
        property: "og:description",
        content: "Escala semanal, estoque FEFO e enfermagem da Clínica CEU.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "theme-color", content: "#00AEEF" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
      { name: "apple-mobile-web-app-title", content: "Escala CEU" },
      { name: "application-name", content: "Escala CEU" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "icon", href: "/favicon.ico", type: "image/x-icon" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700&family=Manrope:wght@400;500;600&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as never,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("tema")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const router = useRouter();

  useEffect(() => {
    const onPreloadError = (e: Event) => {
      const err = (e as Event & { payload?: unknown }).payload;
      if (recarregarSeVersaoAntiga(err instanceof Error ? err.message : "Failed to fetch dynamically imported module")) {
        e.preventDefault();
      }
    };
    window.addEventListener("vite:preloadError", onPreloadError);
    return () => window.removeEventListener("vite:preloadError", onPreloadError);
  }, []);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      // A rota já é carregada pelo redirecionamento do login. Invalidá-la no
      // mesmo instante do SIGNED_IN cria uma corrida com o beforeLoad e pode
      // exibir a tela global de erro antes da sessão estabilizar.
      if (event === "SIGNED_OUT") {
        router.invalidate();
        queryClient.clear();
      } else {
        queryClient.invalidateQueries();
      }
    });
    return () => data.subscription.unsubscribe();
  }, [router, queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {/* Required: nested routes render here. Removing <Outlet /> breaks all child routes. */}
      <Outlet />
      <OfflineBanner />
      <InstallAppPrompt />
      <AppUpdatePrompt />
      <Toaster richColors position="bottom-right" offset="24px" closeButton />
    </QueryClientProvider>
  );
}
