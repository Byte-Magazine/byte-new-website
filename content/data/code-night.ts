import type { CodeNightMeta } from "@/lib/content/schema";

/**
 * Code Night's title, blurb and parts, in reading order. The notes are MDX
 * files in content/code-night/<slug>/index.mdx and name their part in
 * frontmatter `section`; the build fails on a name that is not listed here.
 */
export const CODE_NIGHT: CodeNightMeta = {
  title: "کدنایت",
  description:
    "کمی علوم کامپیوتر قبل از خواب؛ یادداشت‌های کوتاه برای شما ورودی‌ها.",
  sections: [
    {
      title: "مبانی",
      description:
        "اولین قدم‌ها با زبان C: از چرایی تا اولین برنامه و اولین متغیرها.",
    },
    {
      title: "سواد عمومی علوم کامپیوتر",
      description: "کدی که می‌نویسیم چطور به برنامه‌ای قابل اجرا تبدیل می‌شود.",
    },
  ],
};
