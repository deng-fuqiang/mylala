import js from "@eslint/js";
import globals from "globals";
import { defineConfig } from "eslint/config";

export default defineConfig([
  { 
    files: ["**/*.{js,mjs,cjs}"], 
    plugins: { js }, 
    extends: ["js/recommended"], 
    languageOptions: { 
      globals: globals.node, // 使用Node.js全局变量
      sourceType: "commonjs" // 支持CommonJS模块语法
    },
    rules: {
      "no-unused-vars": ["error", {
        "varsIgnorePattern": "^_", // 忽略以_开头的变量
        "argsIgnorePattern": "^_" // 忽略以_开头的参数
      }]
    } 
  },
]);

