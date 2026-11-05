# Entornos y despliegue — "An Honest Job"

> Runbook para tener la aplicación funcional en **desarrollo** y, después, en **producción (pro)**.
> Pensado para retomar en otra sesión: marca qué es automatizable (agente/Wrangler) y qué es manual
> (cuenta de Cloudflare / decisiones de la dueña). Fuente de las decisiones: `../Decisiones.md`.
>
> Creado 2026-10-29. Verificado contra `apps/server/wrangler.toml`, `apps/web/vite.config.ts` y
> `apps/web/src/lib/api.ts` en esa fecha.

---

## ⚠️ Hallazgo que condiciona TODO el despliegue remoto: mismo origen

El front asume que la API está en el **mismo origen** que la SPA (`apps/web/src/lib/api.ts:3` →
`BASE_URL` relativa por defecto; comentario de `apps/web/vite.config.ts`). La cookie de sesión `hsid`
es **`HttpOnly` + `Secure` + `SameSite=Lax`**, así que **Pages y el Worker NO pueden vivir en dominios
distintos** sin tocar código. Hay que elegir, antes de desplegar, cómo se consigue ese mismo origen:

- **(Elegida, el camino del repo) Un solo Worker con Static Assets** — el **mismo** Worker sirve la SPA **y**
  la API, en el mismo origen. **Montado desde 2026-10-29:** el `fetch` de `apps/server/src/index.ts` sirve la
  SPA vía el binding `ASSETS` cuando el entorno declara `[assets]` (navegación HTML → `index.html`; lo demás →
  API); en local/test `ASSETS` queda sin montar y el Worker se comporta igual que antes. En **staging** (entorno
  `dev`) se le adjunta `staging.honestjob.app` como **Custom Domain**; en **pro**, `honestjob.app` (apex entero →
  Worker), ambos sin Pages ni rutas sueltas.
- **(Alternativa, no usada) Pages para la SPA + rutas del Worker** bajo el mismo dominio (`/auth/*`, `/room/*`
  al Worker). Más piezas que mover; el repo prefiere el Worker único por simplicidad.
- **(Desaconsejada) Pages y Worker en dominios separados** (`.pages.dev` / `.workers.dev`) → cross-origin →
  obliga a cambiar la cookie a `SameSite=None; Secure` + CORS. Cambio de código y peor seguridad.

**Recomendación:** Worker único en ambos entornos; en pro, Custom Domain `honestjob.app` sobre el Worker de
producción. Dominio registrado en **Cloudflare Registrar** → la zona ya está en la cuenta, **sin cambiar
nameservers**. Nota: `.app` está en la lista HSTS preload → HTTPS siempre (Cloudflare lo cumple de serie).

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
   # Custom Domain de staging (la zona honestjob.app está en la cuenta; `wrangler deploy --env dev` lo crea).
   [[env.dev.routes]]
   pattern = "staging.honestjob.app"
   custom_domain = true
   # Static Assets: el propio Worker sirve la SPA (mismo origen). La carpeta es relativa a apps/server;
   # `pnpm build` la genera ANTES de desplegar. not_found_handling lo decide el Worker.
   [env.dev.assets]
   directory = "../web/dist"
   binding = "ASSETS"
   [env.dev.vars]
   APP_URL = "https://staging.honestjob.app"
   EMAIL_FROM = "An Honest Job <login@honestjob.app>"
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

### B.3 — Desplegar el backend + la SPA (un solo Worker) — ✅ HECHO (2026-10-29)
9. **Construir el front primero** (genera `apps/web/dist`, que el Worker empaqueta como assets): `pnpm build`.
10. `wrangler deploy --env dev` → sube SPA + API y adjunta el Custom Domain **`https://staging.honestjob.app`**
    (verificado: raíz 200 HTML con cert válido, `/auth/me` 401). La URL `.workers.dev` queda desactivada.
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
    `/auth/*` y `/room/*` (Worker → Settings → Triggers → Routes, p. ej. `dev.honestjob.app/auth/*`).

### B.5 — Secretos (OPCIONALES en dev)
15. **Resend (email):** opcional — sin `RESEND_API_KEY` el magic link vuelve en `devLink`. Real → requiere
    dominio verificado (ver pro).
16. **Web Push (VAPID):** opcional — sin las 3 claves el push se desactiva y los avisos caen a email. Activar:
    `npx web-push generate-vapid-keys` + `wrangler secret put VAPID_PUBLIC_KEY --env dev` (idem
    `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`).

---

## C. Entorno PRO (producción) — Worker único + dominio `honestjob.app`

Mismo camino que dev (**un solo Worker** sirve SPA + API), pero sobre el dominio propio **`honestjob.app`**
como **Custom Domain** del Worker de producción — **sin Cloudflare Pages ni rutas sueltas**. El bloque
`[env.production]` de `wrangler.toml` ya trae `[assets]`, la migración del DO y el binding D1 listo para pegar
el id (2026-10-29). Lo que en dev era opcional, aquí es obligatorio. Pasos:

1. **Dominio** `honestjob.app` — registrado en **Cloudflare Registrar** (2026-10-29), así que la zona ya está
   en la cuenta y **NO hay que tocar nameservers**. `.app` fuerza HTTPS (HSTS preload); el SSL universal de
   Cloudflare lo cubre solo.
2. ✅ **D1 de producción HECHA (2026-10-29):** `wrangler d1 create honor-db-production --location weur` → región
   **WEUR** (residencia UE, RGPD); `database_id = 548a6562-3b19-4fa3-9f03-4495b8098289` ya pegado en
   `[[env.production.d1_databases]]`. Migraciones `0001_init` + `0002_push` aplicadas (`--remote --env production`).
3. ✅ **Desplegado (2026-10-29):** `pnpm build` → `wrangler deploy --env production`. Worker vivo; URL
   `.workers.dev` desactivada a propósito (una sola URL canónica).
4. ✅ **Custom Domain HECHO por CLI (2026-10-29):** en vez del dashboard, se declaró en `wrangler.toml`
   `[[env.production.routes]]` con `pattern = "honestjob.app"` + `custom_domain = true`; `wrangler deploy` crea el
   registro DNS y el certificado. **`https://honestjob.app` sirve SPA + API** (verificado: raíz 200 HTML con cert
   válido, `/auth/me` 401). `APP_URL` ya apunta ahí. *(Para añadir `www`, otro bloque `[[routes]]` con
   `pattern = "www.honestjob.app"`.)*
5. **Correo ENTRANTE — Cloudflare Email Routing (reenvío a la cuenta de la dueña).** ✅ **Configurado
   (2026-10-29):** dashboard → zona `honestjob.app` → **Email → Email Routing** (Enable; añade MX + SPF al DNS
   con un clic) → **Destination address** = cuenta privada de la dueña (verificada por email) → reglas de
   **Custom address** activas para **`privacidad@honestjob.app`** (contacto RGPD de las páginas legales) y
   **`ops@honestjob.app`** (`VAPID_SUBJECT`), ambas **reenviando a la cuenta privada**. *(Email Routing es solo
   recepción/reenvío; enviar "desde" esas direcciones exigiría "Enviar como" vía SMTP, no necesario para el
   juego.)*
6. ✅ **Correo SALIENTE — Resend HECHO (2026-10-29):** dominio `honestjob.app` verificado en Resend (DKIM/SPF en
   el subdominio `send.honestjob.app`, sin choque con Email Routing de la raíz; **DMARC** `p=none` opcional en
   `_dmarc` con `rua=mailto:ops@honestjob.app`). `RESEND_API_KEY` cargada como secreto `--env production`.
   **Verificado end-to-end:** `POST /auth/register` en producción devuelve `{"ok":true}` **sin `devLink`** → el
   magic link se envía por email (code path `index.ts:205`). El enlace ya **no** vuelve al cliente.
7. ✅ **VAPID HECHO por CLI (2026-10-29):** claves generadas (`npx web-push generate-vapid-keys`) y cargadas como
   secretos `--env production` (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT = mailto:ops@honestjob.app`).
   Verificado: `GET https://honestjob.app/auth/push/key` devuelve la clave pública → push activo.
8. **Renombrado de infra pendiente:** hoy los recursos se llaman `honor-server`/`honor-db`; decidir si se
   alinean a `honestjob-*` **antes** de crear los de producción (renombrar ya desplegado no es gratis).
   Anotado en `Pendientes.md §6.5`.

---

## D. CI/CD por ramas (GitHub Actions) — `dev` → staging · `main` → producción

Modelo de trabajo (reglas en `CLAUDE.md` "Ramas y despliegue"): se trabaja en **`dev`** (entorno de **staging**,
`staging.honestjob.app`) y, cuando todo está OK, se promociona a **`main`** (producción, `honestjob.app`) con un
PR `dev → main`. El despliegue es **automático**.

> **Estrategia de fusión (importante):** el PR `dev → main` se mergea SIEMPRE con **"Create a merge commit"**,
> **nunca con squash ni rebase**. `dev` es de larga vida: squash/rebase reescriben la historia y hacen que
> `main` diverja de `dev`, provocando **conflictos** en la siguiente promoción (ocurrió el 2026-11-05 y hubo
> que resolverlo con `git merge -s ours origin/main` en `dev`). Las ramas de feature → `dev` sí van con
> **squash** (efímeras). Detalle en `CLAUDE.md` "Estrategia de fusión".

**Workflow:** `.github/workflows/deploy.yml`. En cada push/PR a `dev` o `main` corre la **puerta de calidad**
(`pnpm lint + typecheck + test`); en cada **push** (no en PR) despliega: `dev` → `wrangler deploy --env dev`
(→ `staging.honestjob.app`), `main` → `wrangler deploy --env production` (→ `honestjob.app`). El `pnpm build`
genera la SPA que el Worker sirve como assets. Las **migraciones de esquema D1 NO se aplican en CI** (se hacen a
mano por entorno, §B.2/§C); `wrangler deploy` sí aplica la migración de la clase del Durable Object.

### Configuración (una sola vez)
1. ✅ **Secretos en GitHub HECHO (2026-10-29):** `CLOUDFLARE_API_TOKEN` (plantilla "Edit Cloudflare Workers") y
   `CLOUDFLARE_ACCOUNT_ID` (`72d9a4c1907a1b2a086c90fd24d8a563`) ya están en el repo (Settings → Secrets and
   variables → Actions). El auto-deploy está **operativo**.
2. ✅ **Rama por defecto = `dev`** (ya configurada).
3. **Protección de `main`:** la protección de ramas / rulesets por API **requiere GitHub Pro en repos privados**
   (no disponible en el plan gratuito, 2026-10-29). Decisión: **enforcement "soft"** — el deploy ya está
   protegido por el gate de tests (`deploy` depende de `check`), y se refuerza con **dos git hooks locales** en
   `.githooks/`: **`pre-commit`** bloquea commits directos en `main` y **`pre-push`** bloquea el push a `main`
   (regla dura del repo: desde este entorno solo se envía a `dev`/pre; a pro solo por PR `dev → main`). Activación
   por clon: `git config core.hooksPath .githooks` (excepción puntual: `--no-verify`). Si algún día se pasa a Pro
   o repo público, crear el ruleset (PR obligatorio + status check *Calidad*).

> El despliegue por CLI (`wrangler deploy --env …`) sigue disponible como respaldo/manual.

---

## Reparto de tareas: agente (automatizable) vs. dueña (manual)

| Puede hacerlo el agente (código/CLI) | Solo la dueña (cuenta/decisiones) |
|---|---|
| Añadir `[env.dev]`/`[env.production]` + bindings D1 a `wrangler.toml` | Alta en Cloudflare y `wrangler login` (OAuth) |
| Montar el camino "Worker único con Static Assets" (dev y pro) | ~~Registrar dominio~~ ✓ `honestjob.app` ya en Cloudflare Registrar |
| Ejecutar migraciones/deploy (una vez autenticada la CLI) | Adjuntar Custom Domain `honestjob.app` al Worker (dashboard) |
| Dejar SPA + API en el mismo origen (binding `ASSETS`) | Verificar dominio en Resend (DKIM/SPF) + `RESEND_API_KEY`; claves VAPID |

---

## Estado / próxima sesión

- **Hecho:** este runbook; el entorno LOCAL (A) ya funciona vía `/test-local`; **el camino "un solo Worker"
  para dev ya está montado en código** (binding `ASSETS` en `apps/server/src/index.ts`, 2026-10-29; typecheck
  + 84 tests + build verificados, sin cambios en local/test).
- **Decisión tomada (2026-10-29):** mismo origen vía **Worker único** en dev y pro. **Dominio canónico =
  `honestjob.app`** (comprado en Cloudflare Registrar); todo el código y docs migrados de `anhonestjob.com`.
  En pro, `honestjob.app` se adjunta como **Custom Domain** del Worker de producción (sin Pages).
- **Hecho (2026-10-29):** `[env.production]` en `wrangler.toml` con `[assets]` + migración DO + binding D1
  listo para pegar id; dominio `honestjob.app` sustituido en `wrangler.toml`, `email.ts`, `legalContent.ts`
  y tests (email test 5/5 verde).
- **Hecho por la dueña (2026-10-29):** **Cloudflare Email Routing** activo — `privacidad@honestjob.app` y
  `ops@honestjob.app` **reenvían a su cuenta privada** (§C paso 5).
- ✅ **PRODUCCIÓN DESPLEGADA Y VIVA (2026-10-29):** `https://honestjob.app` sirve SPA + API (Worker único,
  Custom Domain por CLI, cert válido). Hecho por el agente tras `wrangler login`: D1 `honor-db-production` (WEUR)
  + migraciones, `pnpm build`, `wrangler deploy --env production`, Custom Domain `honestjob.app` vía `[[routes]]`
  `custom_domain=true`, y secretos VAPID (push activo). *Verificado:* raíz 200 HTML, `/auth/me` 401,
  `/auth/push/key` devuelve clave.
- ✅ **Resend HECHO (2026-10-29):** dominio verificado + `RESEND_API_KEY` como secreto de pro; magic link se
  envía por email (verificado end-to-end, `{"ok":true}` sin `devLink`). **PRODUCCIÓN 100% OPERATIVA.**
- **Pendiente legal (dueña, antes de abrir al público):** rellenar placeholders en `apps/web/src/lib/
  legalContent.ts` — `controllerName` (nombre/entidad responsable) y `lastUpdated`; `privacyEmail` ya es
  `privacidad@honestjob.app` (quitar los `[[corchetes]]` al confirmar). Ver `tecnico/Privacidad-y-Datos.md`.
- **Pendiente DEV (requiere cuenta de la dueña):** `wrangler login` → `wrangler d1 create honor-db-dev` →
  pegar el `database_id` en `[env.dev]` → `migrations apply --remote --env dev` → `pnpm build` →
  `wrangler deploy --env dev`.
- **Pendiente PRO (requiere cuenta de la dueña):** pasos §C: `wrangler d1 create honor-db-production --location
  weur` → pegar id → `migrations apply --remote --env production` → `pnpm build` → `wrangler deploy --env
  production` → adjuntar Custom Domain `honestjob.app` → secretos Resend + VAPID.
