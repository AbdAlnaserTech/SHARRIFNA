import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    ignores: [".next/**", "out/**", "node_modules/**"],
  },
  {
    rules: {
      "no-unused-vars": "off",
      "no-undef": "off",
    },
  },
];
