/**
 * Shiki theme for the Code Night workshop, built from the series' syntax
 * palette (code-night-kit/palette.json). It is registered as a third theme
 * next to light/dark, so every code token also carries `--shiki-codenight`;
 * only pages inside `[data-code-night]` read it.
 */
const KEYWORD = "#B5A4F5";
const STRING = "#A8D8B9";
const NUMBER = "#F4D99F";
const FUNCTION = "#90C8F6";
const COMMENT = "#8792AC";
const DEFAULT = "#F5F3FF";

export const codeNightTheme = {
  name: "code-night",
  type: "dark",
  colors: {
    "editor.background": "#171E34",
    "editor.foreground": DEFAULT,
  },
  tokenColors: [
    { settings: { foreground: DEFAULT } },
    {
      scope: ["comment", "punctuation.definition.comment"],
      settings: { foreground: COMMENT, fontStyle: "italic" },
    },
    {
      scope: [
        "string",
        "punctuation.definition.string",
        "constant.character",
        "constant.character.escape",
      ],
      settings: { foreground: STRING },
    },
    {
      scope: ["constant.numeric", "constant.language"],
      settings: { foreground: NUMBER },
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
      settings: { foreground: KEYWORD, fontStyle: "bold" },
    },
    {
      scope: ["keyword.operator", "punctuation"],
      settings: { foreground: DEFAULT },
    },
    {
      scope: ["entity.name.function", "support.function", "meta.function-call"],
      settings: { foreground: FUNCTION },
    },
    {
      // Prompt and command in ```console blocks.
      scope: ["punctuation.definition.prompt", "comment.prompt"],
      settings: { foreground: NUMBER },
    },
  ],
};
