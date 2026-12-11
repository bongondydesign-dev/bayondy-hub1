import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";
import firebaseRulesPlugin from "@firebase/eslint-plugin-security-rules";

const eslintConfig = [
  {
    ignores: ["node_modules/**", ".next/**", "out/**", "dist/**", "next-env.d.ts", "storage.rules"],
  },
  ...coreWebVitals,
  ...typescript,
  firebaseRulesPlugin.configs["flat/recommended"],
];

export default eslintConfig;
