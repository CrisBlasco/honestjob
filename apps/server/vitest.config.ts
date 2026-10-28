import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

// Los tests del servidor corren en workerd REAL (no un mock): así se pueden probar
// de verdad el Worker, el Durable Object, las alarms y el storage (Convenciones §5).
export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        // Sin storage aislado por test: esta versión del pool no cierra bien el frame cuando el DO
        // escribe en storage. Cada test usa un CÓDIGO de sala distinto → sin contaminación cruzada.
        isolatedStorage: false,
        wrangler: { configPath: "./wrangler.toml" },
      },
    },
  },
});
