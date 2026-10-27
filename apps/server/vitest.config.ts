import { defineWorkersConfig } from "@cloudflare/vitest-pool-workers/config";

// Los tests del servidor corren en workerd REAL (no un mock): así se pueden probar
// de verdad el Worker, el Durable Object, las alarms y el storage (Convenciones §5).
export default defineWorkersConfig({
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: "./wrangler.toml" },
      },
    },
  },
});
