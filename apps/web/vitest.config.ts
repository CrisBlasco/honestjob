import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// No usamos @vitejs/plugin-react aqui: vitest/esbuild transpila TSX con el runtime jsx-automatic
// (configurado abajo), y mezclarlo con el plugin provoca choque de versiones de Vite (6 vs 5).
export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "text-summary"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: ["src/main.tsx", "src/**/*.test.{ts,tsx}", "src/components/ui/**", "src/**/*.d.ts"],
    },
  },
});
