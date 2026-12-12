import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { adjacent, DocPage } from "@/components/content/doc-page";
import { DocSidebar } from "@/components/content/doc-sidebar";
import { getAllWorkshops, getWorkshop, getWorkshopDoc } from "@/lib/content";
import { metaDescription } from "@/lib/description";
import { buildMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllWorkshops().flatMap((workshop) =>
    workshop.docs.map((doc) => ({
      workshop: workshop.slug,
      slug: [doc.slug],
    })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ workshop: string; slug: string[] }>;
}): Promise<Metadata> {
  const { workshop, slug } = await params;
  const doc = getWorkshopDoc(workshop, slug.join("/"));
  if (!doc) return {};

  return buildMetadata({
    title: doc.title,
    description: metaDescription(doc.description, doc.body),
    path: doc.url,
  });
}

export default async function WorkshopDocPage({
  params,
}: {
  params: Promise<{ workshop: string; slug: string[] }>;
}) {
  const { workshop: workshopSlug, slug } = await params;
  const workshop = getWorkshop(workshopSlug);
  const doc = getWorkshopDoc(workshopSlug, slug.join("/"));
  if (!workshop || !doc) notFound();

  const { prev, next } = adjacent(workshop.docs, doc);

  return (
    <DocPage
      doc={doc}
      crumbs={[
        { name: "کارگاه‌ها", url: "/workshops" },
        { name: workshop.title, url: workshop.url },
      ]}
      kicker={workshop.title}
      sidebarLabel={`درس‌های ${workshop.title}`}
      sidebar={
        <DocSidebar
          title={workshop.title}
          ariaLabel={`درس‌های ${workshop.title}`}
          items={workshop.docs.map((item) => ({
            url: item.url,
            title: item.title,
          }))}
        />
      }
      prev={prev}
      next={next}
      pager={{ prev: "درس قبل", next: "درس بعد", ariaLabel: "درس‌های کارگاه" }}
      baseUrl={`/content/workshops/${workshop.slug}/${doc.slug}`}
    />
  );
}
