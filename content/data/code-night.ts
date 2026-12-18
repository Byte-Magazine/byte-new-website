import type { CodeNightMeta } from "@/lib/content/schema";

/**
 * Code Night's title, blurb and parts. The notes are MDX files in
 * content/code-night/<slug>/index.mdx and name their part in frontmatter
 * `section`, in any release order; the build fails on a name that is not
 * listed here. The order of this list is the order of the part filters.
 */
export const CODE_NIGHT: CodeNightMeta = {
  title: "کدنایت",
  description:
  "هر شب، کشف گوشه‌ای تازه از دنیای کامپیوتر",
  sections: [
    {
      title: "مبانی",
      description:
        "اولین قدم‌ها با زبان C: از چرایی تا اولین برنامه و اولین متغیرها.",
    },
    {
      title: "سواد عمومی علوم کامپیوتر",
      description: "تو رشته مهندسی کامپیوتر قراره چه چیزهایی رو یاد بگیریم؟",
    },
  ],
};
