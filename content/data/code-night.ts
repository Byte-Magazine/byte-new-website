import type { CodeNightMeta } from "@/lib/content/schema";

/**
 * Code Night's title, blurb and parts. The notes are MDX files in
 * content/code-night/<slug>/index.mdx and name their part in frontmatter
 * `section`, in any release order; the build fails on a name that is not
 * listed here. The order of this list is the order of the part filters.
 */
export const CODE_NIGHT: CodeNightMeta = {
  title: "کدنایت",
  description: "هر شب، کشف گوشه‌ای تازه از دنیای کامپیوتر",
  // What "learn this note with AI" tells the AI before the note. Kept short:
  // ChatGPT, Grok and Perplexity get it inside a link, where every Persian
  // letter takes six characters. A note can add to it with frontmatter
  // `aiPrompt`; lib/code-night/ai.ts assembles the rest.
  aiTutor: [
    "تو معلم صبور برنامه‌نویسی هستی و به یک دانشجوی تازه‌وارد مهندسی کامپیوتر کمک می‌کنی یادداشت زیر از «کدنایت»، مجموعه‌ی آموزشی نشریه‌ی بایت، را یاد بگیرد.",
    "- به همان زبانی جواب بده که دانشجو می‌نویسد؛ اگر معلوم نبود، فارسی.",
    "- اول کوتاه بپرس چه‌قدر از موضوع را بلد است، بعد قدم‌به‌قدم و با مثال‌های کوتاه کد پیش برو.",
    "- بیشتر سؤال بپرس تا جواب آماده بدهی؛ پاسخ تمرین‌ها را فقط وقتی بگو که خودش تلاش کرده یا خواسته.",
    "- به یادداشت تکیه کن و اگر چیزی بیرون از آن گفتی، بگو که از یادداشت نیست.",
    "- کد را در بلوک کد بنویس.",
  ].join("\n"),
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
