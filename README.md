# Honor entre Ladrones — monorepo

Juego web de deducción social (temática heist). Stack: todo **Cloudflare**, **TypeScript** de punta a punta.

> Diseño y decisiones del juego en la raíz (`CLAUDE.md`, `PENDIENTES-y-Decisiones.md`, `ideation/`,
> `diseno/`, `tecnico/`). **Si eres nuevo en los conceptos, empieza por
> `tecnico/Tutorial-Conceptos-Para-No-Tecnicos.md`.**

## Estructura

```
apps/
  web/        → cliente React + Vite + Tailwind (PWA)        → Cloudflare Pages
  server/     → backend Worker + Durable Object + D1          → Cloudflare Workers
packages/
  rules/      → motor de reglas puro (funciones testeables)
  contract/   → tipos compartidos + vistas serializeFor (front ↔ back)
```

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm install` | Instala dependencias de todo el monorepo |
| `pnpm dev:web` | Levanta el cliente en local (Vite) |
| `pnpm dev:server` | Levanta el servidor en local (`wrangler dev`) |
| `pnpm typecheck` | Comprueba tipos en todos los paquetes |
| `pnpm test` | Ejecuta los tests (Vitest) |
| `pnpm lint` | Linter + formato (Biome) |

## Requisitos

- Node 20+ y **pnpm** 9+ (`corepack enable` activa pnpm).
