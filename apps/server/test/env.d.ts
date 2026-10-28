// Tipado del entorno de test del pool de Workers: añade el binding de migraciones D1 a `env`.
import type { D1Migration } from "@cloudflare/vitest-pool-workers/config";
import type { Env } from "../src/index";

declare module "cloudflare:test" {
  interface ProvidedEnv extends Env {
    TEST_MIGRATIONS: D1Migration[];
  }
}
