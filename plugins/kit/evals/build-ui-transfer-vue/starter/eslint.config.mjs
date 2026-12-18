import typescript from "@typescript-eslint/parser";
import vue from "eslint-plugin-vue";

export default [
  ...vue.configs["flat/essential"],
  { files: ["**/*.ts"], languageOptions: { parser: typescript } },
  {
    files: ["**/*.vue"],
    languageOptions: { parserOptions: { parser: typescript } },
    rules: { "vue/multi-word-component-names": ["error", { ignores: ["Board", "Button"] }] },
  },
];
