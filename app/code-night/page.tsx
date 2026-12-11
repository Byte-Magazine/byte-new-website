import type { Metadata } from "next";

import { CodeNightLanding } from "@/components/code-night/landing";
import { CodeNightTheme } from "@/components/code-night/theme";
import { getCodeNight } from "@/lib/code-night";
import { breadcrumbJsonLd, buildMetadata, JsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";

export function generateMetadata(): Metadata {
  const codeNight = getCodeNight();
  return buildMetadata({
    title: codeNight.title,
    description: codeNight.description,
    path: codeNight.url,
  });
}

export default function CodeNightPage() {
  const codeNight = getCodeNight();

  return (
    <CodeNightTheme>
      <main>
        <JsonLd
          data={breadcrumbJsonLd([
            { name: SITE.shortName, url: "/" },
            { name: codeNight.title, url: codeNight.url },
          ])}
        />
        <CodeNightLanding codeNight={codeNight} />
      </main>
    </CodeNightTheme>
  );
}
