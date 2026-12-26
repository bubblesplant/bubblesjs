import antfu from "@antfu/eslint-config";
import { defineConfig, globalIgnores } from "eslint/config";

// ESLint 默认扫描 JS、CJS 和 MJS 文件，需要显式忽略这些扩展名。
export default defineConfig(globalIgnores(["**/*.{js,cjs,mjs}"]), {
  files: ["**/*.vue"],
  extends: await antfu({
    formatters: false,
    lessOpinionated: true,
    stylistic: { quotes: "double", semi: true, braceStyle: "1tbs" },
    typescript: true,
    vue: true,
    ignores: ["**/dist/**", "**/coverage/**", "**/.vitepress/cache/**", "**/.vitepress/dist/**"],
  }),
});
