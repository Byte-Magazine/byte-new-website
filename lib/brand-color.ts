/**
 * Pure brand colour helpers — safe for client components.
 *
 * Do not import `./content` here; that pulls `node:fs` into the browser bundle
 * and Turbopack panics on App Router client chunks.
 */

/** sRGB channel (0-255) to linear light. */
function toLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/**
 * Converts an sRGB colour to OKLCH.
 *
 * The design tokens are written in OKLCH so lightness can be adjusted without
 * shifting hue — which is what makes an arbitrary issue colour usable as an
 * accent in both a light and a dark theme.
 */
function rgbToOklch(
  r: number,
  g: number,
  b: number,
): {
  l: number;
  c: number;
  h: number;
} {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);

  const l = Math.cbrt(
    0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb,
  );
  const m = Math.cbrt(
    0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb,
  );
  const s = Math.cbrt(
    0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb,
  );

  const okL = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const okA = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const okB = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const chroma = Math.sqrt(okA * okA + okB * okB);
  let hue = (Math.atan2(okB, okA) * 180) / Math.PI;
  if (hue < 0) hue += 360;

  return { l: okL, c: chroma, h: hue };
}

/** Parses the `rgb()` / `rgba()` strings the issue data stores. */
function parseRgb(value: string): [number, number, number] | null {
  const match = value.match(/rgba?\(([^)]+)\)/i);
  if (!match) return null;
  const parts = match[1].split(",").map((part) => Number(part.trim()));
  if (parts.length < 3 || parts.slice(0, 3).some(Number.isNaN)) return null;
  return [parts[0], parts[1], parts[2]];
}

/** OKLCH back to sRGB, for APIs that only accept hex. */
function oklchToHex(l: number, c: number, hDeg: number): string {
  const h = (hDeg * Math.PI) / 180;
  const a = c * Math.cos(h);
  const bb = c * Math.sin(h);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * bb;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * bb;
  const s_ = l - 0.0894841775 * a - 1.291485548 * bb;

  const lr = l_ * l_ * l_;
  const mr = m_ * m_ * m_;
  const sr = s_ * s_ * s_;

  const toSrgb = (v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    const gamma =
      clamped <= 0.0031308
        ? clamped * 12.92
        : 1.055 * clamped ** (1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(1, gamma)) * 255);
  };

  const r = toSrgb(4.0767416621 * lr - 3.3077115913 * mr + 0.2309699292 * sr);
  const g = toSrgb(-1.2684380046 * lr + 2.6097574011 * mr - 0.3413193965 * sr);
  const b = toSrgb(-0.0041960863 * lr - 0.7034186147 * mr + 1.707614701 * sr);

  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

export interface BrandAccent {
  /** Accent for the light theme: dark enough to read on a white ground. */
  light: string;
  /** Accent for the dark theme: light enough to read on a dark ground. */
  dark: string;
  /** Tinted surface behind selections, one per theme. */
  softLight: string;
  softDark: string;
  /** Foreground to place on top of the accent. */
  onLight: string;
  onDark: string;
}

export const BRAND_ACCENT_FALLBACK: BrandAccent = {
  light: "oklch(0.36 0.09 264)",
  dark: "oklch(0.83 0.11 250)",
  softLight: "oklch(0.94 0.03 264)",
  softDark: "oklch(0.3 0.05 258)",
  onLight: "oklch(0.99 0.003 265)",
  onDark: "oklch(0.18 0.03 265)",
};

/**
 * Derives a readable accent pair from an arbitrary issue colour.
 *
 * The issue colours are stored as low-alpha rgba intended for glows, so only
 * the hue is trusted. Lightness and chroma are clamped to values that keep
 * text legible on each theme's background, which a raw brand colour would not
 * guarantee.
 */
export function accentFromColor(color: string): BrandAccent {
  const rgb = parseRgb(color);
  if (!rgb) return BRAND_ACCENT_FALLBACK;

  const { c, h } = rgbToOklch(rgb[0], rgb[1], rgb[2]);
  // Very desaturated source colours would produce a grey accent; give them a
  // floor so the identity still reads.
  const chroma = Math.min(0.16, Math.max(0.07, c));
  const hue = h.toFixed(1);

  return {
    light: `oklch(0.45 ${chroma.toFixed(3)} ${hue})`,
    dark: `oklch(0.78 ${chroma.toFixed(3)} ${hue})`,
    softLight: `oklch(0.94 ${(chroma * 0.35).toFixed(3)} ${hue})`,
    softDark: `oklch(0.32 ${(chroma * 0.5).toFixed(3)} ${hue})`,
    onLight: "oklch(0.99 0.005 " + hue + ")",
    onDark: "oklch(0.17 0.02 " + hue + ")",
  };
}

export interface GrainientPalette {
  /** The site accent, as hex. */
  accent: string;
  /** A near-neutral of the same hue, so the blend never looks muddy. */
  neutralDark: string;
  neutralLight: string;
}

/**
 * Hex palette for a grainient backdrop from an optional issue colour.
 * When `color` is omitted, falls back to the site's default blue hue.
 */
export function grainientPalette(color?: string): GrainientPalette {
  const rgb = color ? parseRgb(color) : null;

  const hue = rgb ? rgbToOklch(rgb[0], rgb[1], rgb[2]).h : 264;
  const chroma = rgb
    ? Math.min(0.17, Math.max(0.09, rgbToOklch(rgb[0], rgb[1], rgb[2]).c))
    : 0.11;

  return {
    accent: oklchToHex(0.62, chroma, hue),
    // Barely-there chroma keeps the neutral from fighting the accent.
    neutralDark: oklchToHex(0.22, 0.02, hue),
    neutralLight: oklchToHex(0.9, 0.015, hue),
  };
}

/**
 * Readable CSS colour for issue-scoped UI (hovers, borders, primary button).
 *
 * Never pass the raw low-alpha `themeColor` into text styles — those values
 * are for cover glows and read as muddy dark reds/blues on hover.
 */
export function issueAccentValue(themeColor: string): string {
  const accent = accentFromColor(themeColor);
  return `light-dark(${accent.light}, ${accent.dark})`;
}

/**
 * Inline CSS variables that tint a subtree with one accent in both themes.
 * `light-dark()` follows the page's `color-scheme`, so a single inline style
 * serves light, dark and "system" alike.
 */
export function accentVars(accent: BrandAccent): Record<string, string> {
  const readable = `light-dark(${accent.light}, ${accent.dark})`;
  const on = `light-dark(${accent.onLight}, ${accent.onDark})`;
  return {
    "--accent": readable,
    "--accent-foreground": on,
    "--accent-soft": `light-dark(${accent.softLight}, ${accent.softDark})`,
    "--primary": readable,
    "--primary-foreground": on,
    "--ring": readable,
  };
}

/**
 * Inline CSS variables that retint a subtree to one issue's colour.
 *
 * `--issue-accent` matches `--primary` / the PDF button.
 */
export function issueAccentVars(themeColor: string): Record<string, string> {
  return {
    "--issue-accent": issueAccentValue(themeColor),
    ...accentVars(accentFromColor(themeColor)),
  };
}

/** Design-token overrides, one map per theme. */
export interface ThemeTokens {
  dark: Record<string, string>;
  light: Record<string, string>;
}

function declarations(tokens: Record<string, string>): string {
  return Object.entries(tokens)
    .map(([name, value]) => `  ${name}: ${value};`)
    .join("\n");
}

/**
 * A stylesheet that overrides design tokens page-wide, following the same
 * theme resolution as app/globals.css: dark by default, a light OS when the
 * choice is "system", and an explicit `.dark` / `.light` on <html>.
 *
 * The selectors match globals.css one for one, so the override wins by
 * coming later in the document. Render it from a route's layout and it is
 * removed again when the visitor leaves that route.
 */
export function tokenStyleTag({ dark, light }: ThemeTokens): string {
  return `
:root {
${declarations(dark)}
}
@media (prefers-color-scheme: light) {
  :root:not(.dark) {
${declarations(light)}
  }
}
.dark {
${declarations(dark)}
}
.light {
${declarations(light)}
}
`.trim();
}

function accentTokens(
  color: string,
  on: string,
  soft: string,
): Record<string, string> {
  return {
    "--accent": color,
    "--accent-foreground": on,
    "--accent-soft": soft,
    "--primary": color,
    "--primary-foreground": on,
    "--ring": color,
  };
}

/** CSS custom properties that override the static accent tokens. */
export function accentStyleTag(accent: BrandAccent): string {
  return tokenStyleTag({
    dark: accentTokens(accent.dark, accent.onDark, accent.softDark),
    light: accentTokens(accent.light, accent.onLight, accent.softLight),
  });
}
