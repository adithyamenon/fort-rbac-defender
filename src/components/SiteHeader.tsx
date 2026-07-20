import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="border-b-4 border-[var(--color-border)] bg-[var(--color-parchment)]">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-4 flex-wrap">
        <Link to="/" className="font-display text-sm uppercase">
          <span className="text-[var(--color-knight)]">RBAC</span> Fort
        </Link>
        <nav className="flex gap-4 font-display text-[10px] uppercase">
          <Link
            to="/learn"
            className="hover:text-[var(--color-knight)] [&.active]:text-[var(--color-knight)]"
          >
            Learn
          </Link>
          <Link
            to="/sandbox"
            className="hover:text-[var(--color-knight)] [&.active]:text-[var(--color-knight)]"
          >
            Sandbox
          </Link>
          <Link
            to="/about"
            className="hover:text-[var(--color-knight)] [&.active]:text-[var(--color-knight)]"
          >
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t-4 border-[var(--color-border)] bg-[var(--color-parchment)] mt-12">
      <div className="max-w-6xl mx-auto px-4 py-6 text-xs text-[var(--color-muted-foreground)] flex justify-between flex-wrap gap-2">
        <span>RBAC Fort — learn Kubernetes permissions by defending a castle.</span>
        <span className="font-mono">kubectl apply -f manifest.yaml</span>
      </div>
    </footer>
  );
}
