import type { WorkshopMeta } from "@/lib/content/schema";

/** Workshop titles and summaries; lessons come from content/workshops/. */
export const WORKSHOPS: WorkshopMeta[] = [
  {
    slug: "git",
    title: "کارگاه گیت",
    description:
      "آشنایی با گیت از صفر: ساخت مخزن، انشعاب و ادغام، اصلاح خطاها و کار تیمی.",
  },
  {
    slug: "laptop",
    title: "کارگاه انتخاب و خرید لپ‌تاپ",
    description:
      "کارگاه سبو و بایت برای ورودی‌های مهندسی کامپیوتر: مشخصات فنی در ۲۰۲۶، مک و لپ‌تاپ لمسی، ویندوز و لینوکس، خرید در ایران و چک‌لیست تست قبل از پرداخت.",
  },
];
