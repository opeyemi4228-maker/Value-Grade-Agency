import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  ...nextVitals,
  {
    rules: {
      // Advisory React Compiler rules. The flagged code reads browser-only state (localStorage,
      // sessionStorage, consent, the clock) after hydration or closes menus on navigation, which
      // is intentional and hydration-safe. Kept visible as warnings rather than failing CI.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/refs": "warn",
      "react-hooks/purity": "warn",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "data/**", "next-env.d.ts"]),
]);
