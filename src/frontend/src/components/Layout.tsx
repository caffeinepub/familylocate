import { MapPin } from "lucide-react";
import type { ReactNode } from "react";

interface LayoutProps {
  children: ReactNode;
  /** Optional: show a bottom status bar (e.g. sharing indicator) */
  statusBar?: ReactNode;
}

export function Layout({ children, statusBar }: LayoutProps) {
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm sticky top-0 z-50">
        <div className="flex items-center gap-2.5 px-4 py-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-accent/15">
            <MapPin
              className="w-4 h-4 text-accent-foreground"
              strokeWidth={2.5}
            />
          </div>
          <span
            className="text-lg font-display font-bold tracking-tight text-foreground"
            data-ocid="app-logo-title"
          >
            FamilyLocate
          </span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col min-h-0">{children}</main>

      {/* Optional status bar slot */}
      {statusBar && (
        <div className="bg-muted/40 border-t border-border">{statusBar}</div>
      )}

      {/* Footer */}
      <footer className="bg-card border-t border-border px-4 py-3 text-center">
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 hover:text-foreground transition-colors duration-200"
          >
            Built with love using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
