# Notificaciones — "An Honest Job"

> Avisos "te toca" para el juego **asíncrono**: cuando se abre una ventana (noche/día), cuando te llega
> una propuesta de reclutamiento o cuando termina la partida, el jugador recibe un aviso con un enlace a la
> sala. Backend puro Cloudflare, **sin dependencias nuevas** (WebCrypto + `fetch`). El front (service worker
> + UI de suscripción) es otra tarea; aquí se documenta solo el backend (`apps/server/`).

## Regla de oro (no negociable)

El **cuerpo de las notificaciones NUNCA lleva información oculta**: ni roles, ni tajadas (`cut`/`skim`), ni
alijo (`stash`), ni respuestas del recon (`correctIndex`), ni quién es buitre. Solo mensajes **genéricos**
+ `roomCode` + nº de ronda + enlace a la sala. Esto se garantiza en `buildNotification` y lo cubre un test
("sin secretos en el payload"). El cifrado del push (RFC 8291) protege el transporte, pero la defensa real
es que **no hay nada secreto que proteger en el contenido**.

## Arquitectura

Dos canales, en cascada por usuario:

1. **Web Push (VAPID)** — canal primario. Cifrado extremo a extremo (RFC 8291, `aes128gcm`) y autenticado
   con el push service (VAPID, RFC 8292). Si falla la entrega en un dispositivo (404/410), se **purga** esa
   suscripción obsoleta de D1.
2. **Email de respaldo (Resend)** — si el usuario **no tiene** suscripciones push, o **todas fallaron**, y
   tiene `emailOptIn = 1`, se manda un email genérico (mismo contenido sin secretos). En dev/test (sin
   `RESEND_API_KEY`) cae al stub de consola.

Los **disparadores** viven en el Durable Object de la sala: en cada avance de estado (por acción del
cliente o por `alarm`), se compara el estado **antes/después** (`notifyTransitions`) y se emite **una**
notificación por transición de ventana. Todo con `this.ctx.waitUntil(...)` para **no bloquear** la respuesta.

```
Acción / Alarm ──▶ DO avanza estado ──▶ notifyTransitions(before, after)
                                          │
                                          ├─ noche nueva   → todos los vivos   (kind "night")
                                          ├─ día (amanecer) → todos los vivos   (kind "day")
                                          ├─ oferta recluta → solo el objetivo  (kind "recruitment")
                                          └─ fin de partida → todos             (kind "finished")
                                               │
                                               ▼  por cada userId
                                          notifyUser → push (cifrado) ─▶ si no entrega ─▶ email (si optIn)
```

### Ficheros

- `apps/server/src/notify/push.ts` — cifrado RFC 8291 (`encryptPayload`, expuesta para el round-trip de
  tests), firma VAPID RFC 8292 (`buildVapidJwt`), envío (`sendWebPush`), lectura de secretos
  (`readVapidKeys`) y utilidades base64url. Todo WebCrypto, sin librerías.
- `apps/server/src/notify/index.ts` — `buildNotification` (copy sin secretos), `notifyUser` /
  `notifyUsers` (push + fallback email), y `notifyTransitions` (disparadores por transición).
- `apps/server/src/auth/email.ts` — `EmailSender.sendNotification` (aviso de respaldo; Resend + stub).
- `apps/server/src/auth/repository.ts` — CRUD de `PushSubscription`.
- `apps/server/src/index.ts` — endpoints `/auth/push/*` y el cableado de los disparadores en el DO.
- `apps/server/migrations/0002_push.sql` — tabla `PushSubscription`.

## Esquema D1 (migración `0002_push.sql`)

```sql
CREATE TABLE PushSubscription (
  userId    TEXT NOT NULL,     -- dueño (User.id)
  endpoint  TEXT PRIMARY KEY,  -- URL del push service (única por suscripción)
  p256dh    TEXT NOT NULL,     -- clave pública P-256 del cliente (base64url)
  auth      TEXT NOT NULL,     -- secreto de autenticación del cliente (base64url)
  createdAt INTEGER NOT NULL   -- epoch ms
);
CREATE INDEX idx_pushsubscription_userId ON PushSubscription(userId);
```

`endpoint` es la PK: re-suscribir el mismo navegador actualiza las claves (upsert). No se guarda nada
secreto del juego aquí, solo las claves del transporte push del propio cliente.

## Endpoints (autenticados por cookie de sesión, como `/auth/me`)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| `GET` | `/auth/push/key` | — | `{ publicKey: string \| null }` — la pública VAPID (base64url) o `null` si no está configurada (el front oculta la UI). |
| `POST` | `/auth/push/subscribe` | `{ endpoint, keys: { p256dh, auth } }` | `{ ok: true }` — upsert para el usuario de la sesión. 400 si la forma es inválida. |
| `POST` | `/auth/push/unsubscribe` | `{ endpoint }` | `{ ok: true }` — borra esa suscripción. |

La validación de forma es un zod "a mano" local en el server (no se tocó `@repo/contract`).

## Tipos de aviso (kinds) — todos SIN secretos

| kind | Cuándo | A quién | Copy (título / cuerpo) |
|---|---|---|---|
| `night` | Se abre una noche nueva (night/recon) | vivos | "Nueva noche en An Honest Job" / "Te toca preparar el golpe (ronda N)." |
| `day` | Se abre el día (amanecer) | vivos | "Amanece en An Honest Job" / "Entra a ver qué pasó anoche y al ajuste de cuentas (ronda N)." |
| `recruitment` | Aparece una oferta de reclutamiento pendiente | solo el objetivo | "Tienes una propuesta" / "Hay algo esperándote en la sala. Entra para responder." |
| `finished` | La partida pasa a `finished` | todos | "Fin de la partida" / "La partida ha terminado. Entra a ver el expediente." |

`url = ${APP_URL}/room/${roomCode}/play`.

## Secretos (entorno)

`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` son **secretos** (`wrangler secret put`), nunca en
el repo ni en logs. Si **falta alguno**, el push queda **desactivado** y todo cae al email de respaldo (y
`/auth/push/key` devuelve `null`). `RESEND_API_KEY` / `EMAIL_FROM` ya existían para el magic link; el aviso
de respaldo reutiliza el mismo emisor.

## Cifrado y firma (resumen técnico)

- **Cuerpo (RFC 8291, `aes128gcm`):** ECDH P-256 con la pública de la suscripción → HKDF-SHA256 (con el
  `auth` del cliente) → CEK (16 B) + nonce (12 B) → AES-128-GCM. Cabecera binaria
  `salt(16) | rs(4=4096) | idlen(1=65) | serverPublicKey(65) | ciphertext`. Un test cifra y **descifra**
  (round-trip con la privada de la suscripción) y comprueba que el texto coincide: valida el cifrado sin un
  push service real.
- **VAPID (RFC 8292):** JWT **ES256** firmado con `VAPID_PRIVATE_KEY`; claims `aud` = origin del endpoint,
  `exp` ≈ 12 h, `sub` = `VAPID_SUBJECT`. Cabecera `Authorization: vapid t=<jwt>, k=<VAPID_PUBLIC_KEY>`. Un
  test verifica la firma con la pública (WebCrypto `verify`) y la estructura del JWT.

---

## Runbook de la dueña (no automatizable)

Pasos manuales (requieren la cuenta de Cloudflare / decisiones de dueña); no los hace el agente solo:

1. **Generar las claves VAPID** (una sola vez; se reutilizan en todos los entornos o una por entorno):
   ```sh
   npx web-push generate-vapid-keys
   ```
   Da una `Public Key` y una `Private Key` en base64url. Guárdalas en un sitio seguro (no en el repo).

2. **Cargar los secretos** en cada entorno (repetir con `--env staging` y `--env production`):
   ```sh
   wrangler secret put VAPID_PUBLIC_KEY      # pega la Public Key
   wrangler secret put VAPID_PRIVATE_KEY     # pega la Private Key
   wrangler secret put VAPID_SUBJECT         # p. ej. mailto:ops@anhonestjob.com
   ```
   Sin estos tres, el push queda desactivado (el juego sigue avisando por email a quien tenga `emailOptIn`).

3. **Aplicar la migración D1** del esquema de suscripciones (por entorno):
   ```sh
   wrangler d1 migrations apply honor-db --remote           # producción/staging según binding
   ```

4. **iOS:** el Web Push en iPhone/iPad **exige que la PWA esté instalada** en la pantalla de inicio
   ("Añadir a pantalla de inicio"). En navegador normal de iOS no hay push → ese jugador recibirá solo el
   email de respaldo si lo activó. (Android y escritorio soportan push en el navegador.)
