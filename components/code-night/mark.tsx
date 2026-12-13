import type { SVGProps } from "react";

import { CODE_NIGHT_MARK } from "@/lib/code-night/palette";

/**
 * The approved Code Night mark: lavender moon, braces in the text colour,
 * gold star. Its colours come from the palette, not from the page, so it
 * keeps them in the header on every page.
 *
 * Set `--mark-moon: currentColor` to draw the moon in the text colour, for
 * when the mark sits on a lavender fill (the active nav pill).
 */
export function CodeNightMark({
  className,
  ...props
}: SVGProps<SVGSVGElement>) {
  const moon = `var(--mark-moon, ${CODE_NIGHT_MARK.moon})`;

  return (
    <svg
      viewBox="94 14 146 150"
      overflow="visible"
      aria-hidden
      className={className}
      {...props}
    >
      <path
        d="M189 36 A64 64 0 1 0 189 156 A55 55 0 0 1 189 36Z"
        style={{ fill: moon }}
      />
      <path
        d="M168 72 C154 72 159 94 149 96 C159 98 154 120 168 120 M184 72 C198 72 193 94 203 96 C193 98 198 120 184 120"
        fill="none"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M215 43 Q216 54 226 56 Q216 58 215 69 Q213 58 203 56 Q213 54 215 43Z"
        style={{ fill: CODE_NIGHT_MARK.star }}
      />
      <circle cx="229" cy="89" r="2.5" style={{ fill: moon }} />
      <circle cx="199" cy="25" r="2" style={{ fill: moon }} opacity=".7" />
    </svg>
  );
}
