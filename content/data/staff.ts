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
    // Filled in lib/content/graph.ts with everyone who wrote a Code Night
    // note, in series order, so new note authors show up by themselves.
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
