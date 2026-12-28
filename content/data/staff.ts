import type { StaffSection } from "@/lib/content/schema";

/**
 * Editorial staff roster — section order and membership only.
 * Profile fields (name, title, image, socials) live in `authors.ts`
 * and are resolved via `authorId`.
 */
export const STAFF_SECTIONS: StaffSection[] = [
  {
    name: "مدیر مسئول و سردبیر",
    members: [{ authorId: "Moeein" }, { authorId: "SorenaKia" }],
  },
  {
    name: "تحریریه",
    members: [
      // { authorId: "NimaShirzadi" },
      { authorId: "FarzamKoohi" },
      { authorId: "Alinejad" },
      // { authorId: "ArvinTaheri" },
      { authorId: "ArvinBaghal" },
      { authorId: "ArmanTahmasebi" },
      { authorId: "AHMZ" },
      // { authorId: "AmirHosseinShayan" },
    ],
  },
  {
    name: "ویراستاری ادبی",
    members: [
      { authorId: "AmirHosseinSouri" },
      { authorId: "AmirHosseinShahidi" },
      { authorId: "AmirmahdiNamjoo" },
      // { authorId: "MatinGhiasi" },
      { authorId: "SohaibSadeqi" },
    ],
  },
  {
    name: "صفحه‌آرایی و گرافیک",
    members: [
      { authorId: "ArashShahhosseini" },
      { authorId: "AmirrezaInanloo" },
      // { authorId: "SAhmadMousaviAvval" },
      { authorId: "AmirrezaJafari" },
      { authorId: "MohammadParsaArani" },
      { authorId: "FatemehNilforoushan" },
      { authorId: "NargesKari" },
    ],
  },
  {
    name: "پادکست",
    members: [
      { authorId: "nilaKeshavarz" },
      { authorId: "melikaAlizadeh" },
      { authorId: "sepehrKalanaki" },
    ],
  },
  {
    // Members come from CODE_NIGHT_STAFF below.
    name: "کدنایت",
    members: [],
  },
  {
    name: "فنی",
    members: [{ authorId: "Moeein" }, { authorId: "aj" }],
  },
  {
    name: "ارتباط با صنعت",
    members: [{ authorId: "OmidHeydari" }],
  },
];

/**
 * The staff page's Code Night section, in this order. Kept apart from
 * STAFF_SECTIONS because it may name authors this copy of the site has no
 * record for yet; lib/content/graph.ts skips those instead of failing.
 */
export const CODE_NIGHT_STAFF: readonly string[] = [
  "HosseinMirzabeigi",
  "MahdyarEntezami",
  "ShayanSalehe",
  "YousofRahimzadeh",
  "AliEsmatparast",
  "AliAmirabadizadeh",
];
