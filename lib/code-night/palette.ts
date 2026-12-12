/**
 * Code Night's colours, defined once (code-night-kit/BRAND_BRIEF.md).
 *
 * Pure data, so it is safe in client components: the header reads the accent
 * for the nav pill, the Code Night layout turns the tokens into a page-wide
 * stylesheet, and the Shiki theme reads the syntax colours. Values stay in
 * the brief's hex rather than OKLCH so they can be checked against it.
 */
import type { BrandAccent, ThemeTokens } from "@/lib/brand-color";

const NAVY = "#0d1224"; // Midnight Navy
const SURFACE = "#171e34"; // Surface Navy
const MOONLIGHT = "#f5f3ff"; // Moonlight White
const LAVENDER = "#b5a4f5"; // Moon Lavender
const GOLD = "#f4d99f"; // Starlight Gold
const BLUE_GRAY = "#9da6bf"; // Muted Blue Gray

const LAVENDER_LIGHT = "#6350ad";
const GOLD_LIGHT = "#c89536";

export const CODE_NIGHT_ACCENT: BrandAccent = {
  light: LAVENDER_LIGHT,
  dark: LAVENDER,
  softLight: "#ddd5f6",
  softDark: `color-mix(in oklab, ${LAVENDER} 28%, ${NAVY})`,
  onLight: "#ffffff",
  onDark: NAVY,
};

/** The mark's two brand colours, for use outside the Code Night pages. */
export const CODE_NIGHT_MARK = {
  moon: `light-dark(${LAVENDER_LIGHT}, ${LAVENDER})`,
  star: `light-dark(${GOLD_LIGHT}, ${GOLD})`,
};

/**
 * Code is always set on a dark card, in both themes, so its accents keep the
 * dark palette's values too.
 */
const CODE_TOKENS = {
  "--cn-code-bg": SURFACE,
  "--cn-code-lavender": LAVENDER,
  "--cn-code-gold": GOLD,
  "--cn-code-bar": "#121830",
  "--cn-code-line": "#262f4c",
  "--cn-code-fg": MOONLIGHT,
  "--cn-code-muted": BLUE_GRAY,
  "--cn-code-dim": "#4a5372",
  "--cn-code-console": NAVY,
};

export const CODE_NIGHT_TOKENS: ThemeTokens = {
  dark: {
    "--cn-lavender": LAVENDER,
    "--cn-gold": GOLD,
    ...CODE_TOKENS,
    "--background": NAVY,
    "--foreground": MOONLIGHT,
    "--card": SURFACE,
    "--card-foreground": MOONLIGHT,
    "--popover": SURFACE,
    "--popover-foreground": MOONLIGHT,
    "--primary": LAVENDER,
    "--primary-foreground": NAVY,
    "--secondary": "#1d2541",
    "--secondary-foreground": MOONLIGHT,
    "--muted": SURFACE,
    "--muted-foreground": BLUE_GRAY,
    "--accent": LAVENDER,
    "--accent-foreground": NAVY,
    "--accent-soft": CODE_NIGHT_ACCENT.softDark,
    // Only for "common mistake".
    "--destructive": "#f2a7b8",
    "--destructive-foreground": NAVY,
    "--success": "#a8d8b9",
    "--warning": GOLD,
    "--info": "#90c8f6",
    "--border": "#262f4c",
    "--input": "#262f4c",
    "--ring": LAVENDER,
    "--issue-accent": LAVENDER,
  },
  light: {
    "--cn-lavender": LAVENDER_LIGHT,
    "--cn-gold": GOLD_LIGHT,
    ...CODE_TOKENS,
    "--background": "#f3f0fa",
    "--foreground": "#30234f",
    "--card": "#ffffff",
    "--card-foreground": "#30234f",
    "--popover": "#ffffff",
    "--popover-foreground": "#30234f",
    "--primary": LAVENDER_LIGHT,
    "--primary-foreground": "#ffffff",
    "--secondary": "#ece7fa",
    "--secondary-foreground": "#30234f",
    "--muted": "#ece7fa",
    "--muted-foreground": "#6e6890",
    "--accent": LAVENDER_LIGHT,
    "--accent-foreground": "#ffffff",
    "--accent-soft": CODE_NIGHT_ACCENT.softLight,
    "--destructive": "#b24a6a",
    "--destructive-foreground": "#ffffff",
    "--success": "#3f7f5a",
    "--warning": GOLD_LIGHT,
    "--info": "#2f6fa6",
    "--border": "#dcd4f0",
    "--input": "#dcd4f0",
    "--ring": LAVENDER_LIGHT,
    "--issue-accent": LAVENDER_LIGHT,
  },
};

/** Syntax colours (code-night-kit/palette.json). */
export const CODE_NIGHT_SYNTAX = {
  background: SURFACE,
  text: MOONLIGHT,
  keyword: LAVENDER,
  string: "#a8d8b9",
  number: GOLD,
  function: "#90c8f6",
  comment: "#8792ac",
};
