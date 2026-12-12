import { CODE_NIGHT_SYNTAX as C } from "./palette";

/**
 * Shiki theme for Code Night notes. Notes compile with this as their only
 * theme, so tokens carry plain inline colours: the rest of the site's code
 * blocks are not touched and do not grow a third set of theme variables.
 */
export const codeNightShikiTheme = {
  name: "code-night",
  type: "dark",
  colors: {
    "editor.background": C.background,
    "editor.foreground": C.text,
  },
  tokenColors: [
    { settings: { foreground: C.text } },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: C.comment, fontStyle: "italic" },
    },
    {
      scope: [
        "string",
        "punctuation.definition.string",
        "constant.character",
        "constant.character.escape",
      ],
      settings: { foreground: C.string },
    },
    {
      scope: ["constant.numeric", "constant.language"],
      settings: { foreground: C.number },
    },
    {
      // Keywords are bold as well, so colour is never the only cue.
      scope: [
        "keyword",
        "keyword.control",
        "storage",
        "storage.type",
        "storage.modifier",
        "meta.preprocessor",
        "keyword.control.directive",
        "punctuation.definition.directive",
        "entity.name.type",
        "support.type",
      ],
      settings: { foreground: C.keyword, fontStyle: "bold" },
    },
    {
      scope: ["keyword.operator", "punctuation"],
      settings: { foreground: C.text },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: C.function },
    },
    {
      // Prompt and command in ```console blocks.
      scope: ["punctuation.definition.prompt", "comment.prompt"],
      settings: { foreground: C.number },
    },
  ],
};
