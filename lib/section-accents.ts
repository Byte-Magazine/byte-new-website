/**
 * Sections with an identity of their own. Their pages wear this accent
 * (applied from the section's layout), and so does their pill in the header on
 * every page, instead of following the newest issue's colour.
 *
 * Pure data: the header is a client component.
 */
import { BRAND_ACCENT_FALLBACK, type BrandAccent } from "./brand-color";
import { CODE_NIGHT_ACCENT } from "./code-night/palette";

/** ByteCast keeps the site's base blue. */
export const BYTECAST_ACCENT: BrandAccent = BRAND_ACCENT_FALLBACK;

export { CODE_NIGHT_ACCENT };

/** Accent per top-level route, for the header's nav links. */
export const SECTION_ACCENTS: Record<string, BrandAccent> = {
  "/bytecast": BYTECAST_ACCENT,
  "/code-night": CODE_NIGHT_ACCENT,
};
