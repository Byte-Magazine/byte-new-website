import type { ReactNode } from "react";

import { tokenStyleTag } from "@/lib/brand-color";
import { CODE_NIGHT_TOKENS } from "@/lib/code-night/palette";

import "./code-night.css";

/**
 * Code Night wears its own palette, like ByteCast keeps its own accent: this
 * later rule re-maps the design tokens page-wide, so the shared header, footer
 * and components take the series' colours, in every theme mode, and lose them
 * again when the visitor leaves. `data-code-night` scopes the few rules in
 * code-night.css that change shape rather than colour.
 */
export default function CodeNightLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style
        dangerouslySetInnerHTML={{ __html: tokenStyleTag(CODE_NIGHT_TOKENS) }}
      />
      <div data-code-night>{children}</div>
    </>
  );
}
