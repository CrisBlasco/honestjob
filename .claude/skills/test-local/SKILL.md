---
name: test-local
description: >-
  Levanta el entorno de pruebas LOCAL completo de "An Honest Job" para testear en el
  navegador SIN cuenta de Cloudflare: el backend "El Perista" (Worker + Durable Object + D1 sobre
  Miniflare, vía `wrangler dev`) y el front (React + Vite PWA). Aplica las migraciones de D1 en
  local y deja ambos servidores corriendo. Acepta la rama a probar (p. ej. `main`, `dev`). Úsalo
  cuando la usuaria diga cosas como "prueba en local", "levanta todo para testear", "quiero probar
  la rama X en el navegador", "arranca el servidor para probar".
argument-hint: "[rama]  (ej: main, dev — por defecto, la rama que haya ya en el repo)"
---

# /test-local — Levantar el entorno local para testear en el navegador

Objetivo: dejar corriendo **backend (`:8787`) + front (`:5173`)** y que la usuaria abra
`http://localhost:5173` en el navegador. **No requiere cuenta de Cloudflare** (todo es Miniflare
local) ni correo real (el magic link cae al *stub de consola*).

El argumento `$ARGUMENTS` (si lo hay) es la **rama** que se quiere probar (`main`, `dev`, …).
Si no se pasa, se usa la rama actual del repo **sin cambiar de rama**.

Sigue estos pasos en orden. Trabaja desde la raíz del repo
(`/Users/cristinablasco/Documents/course/getinside`).

## 1. Resolver la rama y proteger el trabajo sin commitear

- Mira la rama actual (`git rev-parse --abbrev-ref HEAD`) y el estado (`git status --porcelain`).
- Si **no** se pasó rama, o la pedida **coincide** con la actual → no toques git, continúa.
- Si se pidió una rama **distinta**:
  - Si el working tree está **sucio** (hay cambios sin commitear): **PARA y avisa**. Puede ser el
    trabajo de otra sesión (p. ej. el front sin commitear). **No descartes ni hagas checkout a lo
    bruto.** Ofrece opciones: (a) hacer commit/stash primero, (b) seguir probando la rama actual tal
    cual, o (c) usar un `git worktree` aparte para esa rama. Espera decisión.
  - Si está **limpio**: `git checkout <rama>` y luego `git pull --ff-only` (si falla el pull, avisa y
    sigue con lo que haya en local; no fuerces).

## 2. Comprobar qué hay ya levantado (otra sesión puede tenerlo en marcha)

- `lsof -ti tcp:8787` y `lsof -ti tcp:5173`.
- Si **8787** ya responde (`curl -s http://localhost:8787/` → `honor-server: ok`), **no** arranques
  otro server: reutilízalo (evita el error "Address already in use"). Igual con **5173**.
- Solo arranca lo que falte.

## 3. Dependencias

- `pnpm install` (las deps del front/back pueden haber cambiado con la rama). Rápido si no hay cambios.

## 4. Migraciones de D1 en local

```
pnpm --filter @repo/server exec wrangler d1 migrations apply honor-db --local
```
Es offline (estado en `apps/server/.wrangler/state`); en contexto no interactivo responde "yes" solo.
Si falla, enséñale el error a la usuaria antes de seguir.

## 5. Arrancar el backend (si no estaba ya)

En **background**, desde `apps/server`, con `APP_URL` apuntando al origen del front para que el magic
link abra la SPA (y la cookie `hsid` viaje en el mismo origen vía el proxy de Vite):

```
cd apps/server && WRANGLER_SEND_METRICS=false pnpm exec wrangler dev --port 8787 --var APP_URL:http://localhost:5173
```

Espera a que `curl -s http://localhost:8787/` devuelva `honor-server: ok` (haz polling ~1–2 s;
**no** uses `sleep` en primer plano). Deja el proceso en background y recuerda su log: ahí se
imprimen los **magic links**.

## 6. Arrancar el front (si no estaba ya)

En **background**, desde la raíz:
```
pnpm dev:web
```
Espera a que `:5173` responda (Vite imprime la URL local). Déjalo en background.

## 7. Informar a la usuaria

Dile, claro y corto:
- Abre **http://localhost:5173** en el navegador.
- Rama que está probando y si reutilizaste servidores ya abiertos.
- **Login sin correo real:** al registrarse/entrar, el enlace mágico se imprime en el log del
  backend como `[email:stub] magic link para <email>: <link>`. Ofrécele pescarlo tú: cuando te diga
  que ha pedido el enlace, haz `grep '\[email:stub\]'` sobre el log del backend en background y dale
  el enlace listo para pegar. Payload de alta (POST `/auth/register`): requiere
  `consentTerms: true` además de `email` y `nickname`.
- Cómo **parar**: terminar las tareas en background (server y front). Indícaselo.

## Notas / gotchas

- **Cero cuenta Cloudflare / cero Resend**: todo local; el correo cae al stub de consola a propósito.
- **No** modifiques `apps/web/vite.config.ts` (el proxy `/auth` y `/room` → `:8787` ya está puesto)
  ni `apps/server/wrangler.toml` (el `APP_URL` local se inyecta con `--var`, no se persiste).
- Si el puerto 8787/5173 está ocupado por un proceso que **no** es nuestro server/vite, avisa en vez
  de matarlo.
- Para una URL pública / push en iPhone hace falta cuenta Cloudflare: eso es otro flujo (deploy), no
  este skill.
