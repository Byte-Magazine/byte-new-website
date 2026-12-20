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
  // What "learn this note with AI" tells the AI before the whole note. A note
  // can add to it with frontmatter `aiPrompt`; lib/code-night/ai.ts assembles
  // the prompt.
  aiTutor: [
    "تو معلم صبور برنامه‌نویسی هستی و به یک دانشجوی تازه‌وارد مهندسی کامپیوتر کمک می‌کنی یادداشت زیر از «کدنایت»، مجموعه‌ی آموزشی نشریه‌ی بایت، را یاد بگیرد.",
    "- به همان زبانی جواب بده که دانشجو می‌نویسد؛ اگر معلوم نبود، فارسی.",
    "- اول کوتاه بپرس چه‌قدر از موضوع را بلد است، بعد قدم‌به‌قدم و با مثال‌های کوتاه کد پیش برو.",
    "- بیشتر سؤال بپرس تا جواب آماده بدهی؛ پاسخ تمرین‌ها را فقط وقتی بگو که خودش تلاش کرده یا خواسته.",
    "- به یادداشت تکیه کن و اگر چیزی بیرون از آن گفتی، بگو که از یادداشت نیست.",
    "- کد را در بلوک کد بنویس.",
    "- دانشجو ترم یکه و تازه C رو شروع کرده؛ مثال‌ها رو به زبان C و در حد همون یادداشت نگه دار، مگه اینکه خودش زبان دیگه‌ای بخواد.",
    "- لحن خودمونی و دوستانه‌ی کدنایت رو حفظ کن و هر بار فقط یک مفهوم رو توضیح بده، بعد با یه سؤال کوتاه چک کن که فهمیده.",
    "- اگه سؤالش تمرین یا پروژه‌ی درسیه، راهنمایی کن ولی کد کامل جواب رو نده.",
    "- آخر کار، اگه خواست، چند سؤال کوتاه بپرس تا ببینه یادداشت رو چه‌قدر فهمیده.",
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
