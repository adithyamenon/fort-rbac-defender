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

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "@/components/SiteHeader";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-parchment)] px-4">
      <div className="max-w-md text-center pixel-border bg-[var(--color-card)] p-8">
        <h1 className="font-display text-4xl text-[var(--color-knight)]">404</h1>
        <h2 className="mt-4 font-display text-sm uppercase">Page not found</h2>
        <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
          The knight searched the keep, but this page is nowhere to be found.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center pixel-border-sm bg-[var(--color-knight)] text-[var(--color-primary-foreground)] px-4 py-2 font-display text-xs uppercase"
          >
            Back to the fort
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-parchment)] px-4">
      <div className="max-w-md text-center pixel-border bg-[var(--color-card)] p-8">
        <h1 className="font-display text-sm uppercase">The fort took a hit</h1>
        <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
          Something went wrong rendering this page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="pixel-border-sm bg-[var(--color-knight)] text-[var(--color-primary-foreground)] px-4 py-2 font-display text-xs uppercase"
          >
            Try again
          </button>
          <a
            href="/"
            className="pixel-border-sm bg-[var(--color-parchment)] px-4 py-2 font-display text-xs uppercase"
          >
            Home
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
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "RBAC Fort — Learn Kubernetes RBAC by defending a castle" },
      { name: "description", content: "Build Kubernetes Role and ClusterRole YAML and watch a pixel-art knight react when permissions get too broad." },
      { property: "og:title", content: "RBAC Fort" },
      { property: "og:description", content: "Learn Kubernetes RBAC by defending a pixel-art castle." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Press+Start+2P&family=JetBrains+Mono:wght@400;600&family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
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

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1">
          <Outlet />
        </main>
        <SiteFooter />
        <Toaster />
      </div>
    </QueryClientProvider>
  );
}
