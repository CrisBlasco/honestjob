// Aplica las migraciones D1 a la base local del pool antes de los tests (idempotente).
import { applyD1Migrations, env } from "cloudflare:test";

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
