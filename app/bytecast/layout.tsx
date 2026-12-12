import type { ReactNode } from "react";

import { accentStyleTag } from "@/lib/brand-color";
import { BYTECAST_ACCENT } from "@/lib/section-accents";

/**
 * ByteCast wears its own accent, the site's base blue. The root layout tints
 * everything with the newest issue's colour; this later rule puts ByteCast's
 * back for the podcast pages (it is removed again when leaving them). Its
 * header pill carries the same accent on every page.
 */
export default function BytecastLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: accentStyleTag(BYTECAST_ACCENT),
        }}
      />
      {children}
    </>
  );
}
