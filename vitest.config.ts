import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // tsconfig は Next 用に JSX を変換しないので、テストではここで変換する
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    environment: "node",
    exclude: ["node_modules", "e2e"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
