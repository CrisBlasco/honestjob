# Entornos y despliegue — "An Honest Job"

> Runbook para tener la aplicación funcional en **desarrollo** y, después, en **producción (pro)**.
> Pensado para retomar en otra sesión: marca qué es automatizable (agente/Wrangler) y qué es manual
> (cuenta de Cloudflare / decisiones de la dueña). Fuente de las decisiones: `../PENDIENTES-y-Decisiones.md`.
>
> Creado 2026-10-29. Verificado contra `apps/server/wrangler.toml`, `apps/web/vite.config.ts` y
> `apps/web/src/lib/api.ts` en esa fecha.

---

## ⚠️ Hallazgo que condiciona TODO el despliegue remoto: mismo origen

El front asume que la API está en el **mismo origen** que la SPA (`apps/web/src/lib/api.ts:3` →
`BASE_URL` relativa por defecto; comentario de `apps/web/vite.config.ts`). La cookie de sesión `hsid`
es **`HttpOnly` + `Secure` + `SameSite=Lax`**, así que **Pages y el Worker NO pueden vivir en dominios
distintos** sin tocar código. Hay que elegir, antes de desplegar, cómo se consigue ese mismo origen:

- **(Recomendada) Un dominio por entorno** — p. ej. `dev.anhonestjob.com` (dev) y `anhonestjob.com` (pro):
  Pages sirve la SPA y se enrutan `/auth/*` y `/room/*` al Worker bajo el mismo dominio. Es lo que asume el
  código hoy. **Requiere el dominio registrado** (tarea pendiente de la dueña).
- **(Sin dominio, rápido para dev) Un solo Worker con Static Assets** — el Worker sirve la SPA **y** la API,
  todo en `honor-server-dev.<subdominio>.workers.dev`, mismo origen gratis. **Montado desde 2026-10-29:** el
  `fetch` de `apps/server/src/index.ts` sirve la SPA vía el binding `ASSETS` cuando el entorno declara
  `[assets]` (navegación HTML → `index.html`; lo demás → API); en local/test `ASSETS` queda sin montar y el
  Worker se comporta igual que antes. Solo falta declarar `[env.dev]` con `[assets]` (abajo) y desplegar.
- **(Desaconsejada) Pages y Worker en dominios separados** (`.pages.dev` / `.workers.dev`) → cross-origin →
  obliga a cambiar la cookie a `SameSite=None; Secure` + CORS. Cambio de código y peor seguridad.

**Recomendación:** dominio para **pro**; para **dev**, el Worker único (así se prueba remoto sin esperar al
dominio). Alternativa: montar ambos sobre subdominios del dominio una vez registrado.

---

## A. Desarrollo LOCAL (hoy, sin cuenta de Cloudflare) — empezar por aquí

Coste cero, no requiere registro. Da el juego **completo y funcional** en el navegador.

1. Requisitos: Node 20+ y pnpm 9+ (`corepack enable`).
2. En la raíz: `pnpm install`.
3. Levantar todo con la skill **`/test-local`** — arranca Worker + Durable Object + D1 sobre Miniflare en
   `:8787` y el front Vite en `:5173`, y aplica las migraciones D1 en local. Apagar con **`/stop-local`**.
4. El magic link **no envía email**: el enlace vuelve en la respuesta (`devLink`) y por consola, así que se
   pueden verificar cuentas sin Resend.

> El entorno remoto (B) solo hace falta para una **URL compartible** (probar desde el móvil o con otras
> personas). Para programar y testear, con LOCAL basta.

---

## B. Entorno de DESARROLLO remoto en Cloudflare

### B.1 — Alta y autenticación (una sola vez)
1. **Crear cuenta:** `https://dash.cloudflare.com/sign-up`, registrar email y verificarlo.
2. **Plan:** el **gratuito de Workers** basta para empezar. El juego usa Durable Objects con almacenamiento
   **SQLite** (`new_sqlite_classes` en `wrangler.toml`), elegible para free-tier. *(Precios 2026 a verificar.)*
3. **Account ID:** dashboard → **Workers & Pages** → barra lateral derecha → **Account ID**. Guardarlo.
4. **Subdominio workers.dev:** **Workers & Pages → Overview** → la primera vez pide crear tu subdominio
   `<algo>.workers.dev` (global para la cuenta).
5. **Autenticar Wrangler** (desde la raíz del repo): `pnpm --filter @repo/server exec wrangler login` → se
   abre el navegador (OAuth) → **Allow**. *(Alternativa sin navegador: **My Profile → API Tokens → Create
   Token → plantilla "Edit Cloudflare Workers"** y exportarlo como `CLOUDFLARE_API_TOKEN`.)*

### B.2 — Base de datos D1 de desarrollo
6. **Crear la D1:** `wrangler d1 create honor-db-dev` → devuelve un `database_id`. Copiarlo.
7. **Declarar el entorno `dev` en `wrangler.toml`** (hoy `staging`/`production` NO llevan binding D1, se omitió
   a propósito por el pool de tests). Bloque a añadir (pegar el `database_id` del paso 6):
   ```toml
   [env.dev]
   name = "honor-server-dev"
   # Static Assets: el propio Worker sirve la SPA (mismo origen, sin dominio). La carpeta es relativa a
   # apps/server; `pnpm build` la genera ANTES de desplegar. not_found_handling lo decide el Worker.
   [env.dev.assets]
   directory = "../web/dist"
   binding = "ASSETS"
   [env.dev.vars]
   APP_URL = "https://honor-server-dev.<tusub>.workers.dev"   # o el dominio dev
   EMAIL_FROM = "An Honest Job <login@anhonestjob.com>"
   [[env.dev.durable_objects.bindings]]
   name = "GAME_ROOM"
   class_name = "GameRoom"
   [[env.dev.migrations]]
   tag = "v1"
   new_sqlite_classes = ["GameRoom"]
   [[env.dev.d1_databases]]
   binding = "DB"
   database_name = "honor-db-dev"
   database_id = "PEGA_AQUI_EL_ID_DEL_PASO_6"
   ```
8. **Aplicar migraciones** a la D1 remota de dev:
   `wrangler d1 migrations apply honor-db-dev --remote --env dev` (aplica `0001_init.sql` y `0002_push.sql`).

### B.3 — Desplegar el backend + la SPA (un solo Worker)
9. **Construir el front primero** (genera `apps/web/dist`, que el Worker empaqueta como assets): `pnpm build`.
10. `wrangler deploy --env dev` → sube SPA + API a `https://honor-server-dev.<tusub>.workers.dev`.
11. Comprobar: abrir la raíz debe mostrar la app; `…/auth/me` (fetch) responde **401** sin sesión = el Worker vive.

> **Nota (camino "un solo Worker", el elegido para dev):** NO se usa Cloudflare Pages — el mismo Worker sirve
> la web y la API en el mismo origen, sin dominio. El bloque B.4 de abajo (Pages) es la **alternativa con
> dominio**, pensada para pro; en dev no hace falta.

### B.4 — (Alternativa con dominio) Desplegar el front en Cloudflare Pages
12. **Workers & Pages → Create → Pages → Connect to Git** y autorizar el repo de GitHub (`insidejob`).
13. **Build settings:** preset None/Vite · **Build command** `pnpm build` · **Build output** `apps/web/dist`
    · **Root** la raíz del monorepo.
14. **Variable de build** (Pages → Settings → Environment variables): `VITE_API_URL` **vacía** para resolver
    relativa (mismo origen). Ver la decisión de origen de arriba.
15. **Enrutado mismo origen:** con dominio dev, apuntar la raíz a Pages y añadir **rutas del Worker** para
    `/auth/*` y `/room/*` (Worker → Settings → Triggers → Routes, p. ej. `dev.anhonestjob.com/auth/*`).

### B.5 — Secretos (OPCIONALES en dev)
15. **Resend (email):** opcional — sin `RESEND_API_KEY` el magic link vuelve en `devLink`. Real → requiere
    dominio verificado (ver pro).
16. **Web Push (VAPID):** opcional — sin las 3 claves el push se desactiva y los avisos caen a email. Activar:
    `npx web-push generate-vapid-keys` + `wrangler secret put VAPID_PUBLIC_KEY --env dev` (idem
    `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`).

---

## C. Entorno PRO (producción) — qué cambia respecto a dev

Mismos pasos B.2–B.4 con `--env production` (ya existe `[env.production]` en `wrangler.toml`; **añadirle el
binding D1**, que hoy no tiene), **más** lo que en dev era opcional y aquí es obligatorio:

1. **Dominio registrado** `anhonestjob.com` (pendiente de la dueña): dashboard **Websites → Add a site** →
   cambiar nameservers. Necesario para email y mismo origen.
2. **D1 de producción:** `wrangler d1 create honor-db-production` + binding en `[env.production]` +
   `wrangler d1 migrations apply honor-db-production --remote --env production`.
3. **Residencia UE de D1** (RGPD): fijar ubicación/`location-hint` a UE al crearla y confirmar región
   (pendiente en `Privacidad-y-Datos.md`).
4. **Resend real:** Resend → **Domains → Add Domain** (`anhonestjob.com`) → copiar **DKIM/SPF (+ DMARC)** al
   DNS de Cloudflare (**DNS → Records → Add record**) → verificar → `wrangler secret put RESEND_API_KEY
   --env production`. En cuanto exista, el enlace deja de volver en `devLink`.
5. **VAPID obligatorio:** las 3 claves como secreto `--env production`.
6. **Pages producción:** rama `main` → despliegue de producción; configurar **dominio personalizado** en Pages
   y las rutas del Worker en el dominio para el mismo origen.
7. **Renombrado de infra pendiente:** hoy los recursos se llaman `honor-server`/`honor-db`; decidir si se
   alinean a `anhonestjob-*` **antes** de crear los de producción (renombrar ya desplegado no es gratis).
   Anotado en `PENDIENTES §6.5`.

---

## Reparto de tareas: agente (automatizable) vs. dueña (manual)

| Puede hacerlo el agente (código/CLI) | Solo la dueña (cuenta/decisiones) |
|---|---|
| Añadir `[env.dev]` + bindings D1 a `wrangler.toml` | Alta en Cloudflare y `wrangler login` (OAuth) |
| Montar el camino "Worker único con Static Assets" para dev | Registrar `anhonestjob.com` y cambiar nameservers |
| Ejecutar migraciones/deploy (una vez autenticada la CLI) | Verificar dominio en Resend (DKIM/SPF) y crear `RESEND_API_KEY` |
| Dejar el front listo para Pages | Generar/cargar claves VAPID; elegir subdominio workers.dev |

---

## Estado / próxima sesión

- **Hecho:** este runbook; el entorno LOCAL (A) ya funciona vía `/test-local`; **el camino "un solo Worker"
  para dev ya está montado en código** (binding `ASSETS` en `apps/server/src/index.ts`, 2026-10-29; typecheck
  + 84 tests + build verificados, sin cambios en local/test).
- **Decisión tomada (2026-10-29):** para **dev**, mismo origen vía **Worker único** (sin dominio). Dominio
  queda para pro.
- **Pendiente (requiere cuenta de la dueña):** `wrangler login` → `wrangler d1 create honor-db-dev` → pegar
  el `database_id` en el bloque `[env.dev]` de `wrangler.toml` → `migrations apply --remote --env dev` →
  `pnpm build` → `wrangler deploy --env dev`. El bloque `[env.dev]` (con `[assets]`) está listo para pegar en B.2.
