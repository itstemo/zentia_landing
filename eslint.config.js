import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";

export default defineConfig(
  { ignores: ["dist", ".astro"] },
  tseslint.configs.recommended,
  { files: ["**/*.tsx"], ...reactHooks.configs.flat.recommended },
);
