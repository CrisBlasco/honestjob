import { fileURLToPath } from "node:url";
import { defineWorkersConfig, readD1Migrations } from "@cloudflare/vitest-pool-workers/config";

// Los tests del servidor corren en workerd REAL (no un mock): así se pueden probar de verdad el Worker,
// el Durable Object, las alarms, el storage (Convenciones §5) y ahora D1 (cuentas, sesiones, salas).
export default defineWorkersConfig(async () => {
  const migrationsDir = fileURLToPath(new URL("./migrations", import.meta.url));
  const migrations = await readD1Migrations(migrationsDir);

  return {
    test: {
      // WebSocket + Durable Object sobre Miniflare son lentos en CI (runner compartido): el upgrade y la
      // reconexión del chat-ws superan a veces los 5 s por defecto. Timeout holgado para evitar flakiness.
      testTimeout: 20000,
      hookTimeout: 20000,
      // Aplica el esquema D1 a la base local antes de cada archivo de test.
      setupFiles: ["./test/apply-migrations.ts"],
      poolOptions: {
        workers: {
          // `singleWorker`: todos los archivos de test comparten UN worker → la base D1 se registra
          // una sola vez (evita "inserted row already exists" al cargar varios archivos).
          singleWorker: true,
          // Sin storage aislado por test: esta versión del pool no cierra bien el frame cuando el DO
          // escribe en storage. Por eso cada test usa identificadores (email/código de sala) distintos.
          isolatedStorage: false,
          wrangler: { configPath: "./wrangler.toml" },
          miniflare: {
            // Las migraciones viajan al runtime como binding para aplicarlas en el setup.
            bindings: { TEST_MIGRATIONS: migrations },
          },
        },
      },
    },
  };
});
