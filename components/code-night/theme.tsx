import type { ReactNode } from "react";

/**
 * Scopes Code Night's palette to everything inside it. The colours live in
 * app/code-night.css under `[data-code-night]` and only re-map the design
 * tokens, so every shared component (callouts, cards, code) picks them up
 * unchanged.
 */
export function CodeNightTheme({ children }: { children: ReactNode }) {
  return (
    <div
      data-code-night
      className="min-h-dvh bg-background text-foreground"
    >
      {children}
    </div>
  );
}
