import type { Metadata } from "next";

import { CodeNightLanding } from "@/components/code-night/landing";
import { getCodeNight } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  const codeNight = getCodeNight();
  return buildMetadata({
    title: codeNight.title,
    description: codeNight.description,
    path: codeNight.url,
  });
}

export default function CodeNightPage() {
  return (
    <main>
      <CodeNightLanding codeNight={getCodeNight()} />
    </main>
  );
}
