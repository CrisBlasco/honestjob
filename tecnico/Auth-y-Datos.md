# Auth sin contraseña y capa de datos (D1)

> Implementación del acceso **sin contraseña (magic link)** y de la persistencia duradera en **D1**.
> Decisión en `Decisiones.md §1` "Auth magic link + capa D1 (2026-10-28)". Modelo de datos en
> `Traidores-Online-Diseno §6.4`; flujo de pantallas en `diseno/Flujo… S0–S7`.

## Principios
- **Verificación ANTES de entrar** (host e invitado igual): nadie juega sin validar su correo.
- **El servidor es la autoridad de identidad:** el cliente nunca manda su `userId`; se resuelve por sesión.
- **Secretos fuera de la red y del repo:** tokens siempre **hasheados** en D1; `RESEND_API_KEY` por
  `wrangler secret`; nunca tokens en logs (Convenciones §3/§5).

## Tokens (formato — cierra `Pendientes.md §6.5`)
- **Opacos y aleatorios:** 32 bytes (`crypto.getRandomValues`) en base64url.
- **Guardados hasheados** (SHA-256) en D1 → una fuga de la base no entrega tokens usables.
- **Magic link:** de **un solo uso**, caducidad **24 h**. Se consume de forma atómica (`UPDATE … WHERE
  usedAt IS NULL AND expiresAt > now`).
- **Sesión:** caducidad **~2 semanas**, entregada como **cookie `HttpOnly` + `Secure` + `SameSite=Lax`**
  (el JS del cliente no la lee → inmune a robo por XSS).

## Esquema D1 (`apps/server/migrations/0001_init.sql`)
- **`User`**: `id`, `email`🔒 (único), `emailVerified`, `nickname`🌐, `createdAt`, `notificationPrefs`🔒,
  `consentedTermsAt`, `emailOptIn`.
- **`RoomIndex`**: `code`, `durableObjectId`, `hostUserId`, `status` (lobby/active/finished), `createdAt`.
- **`MagicLinkToken`**: `tokenHash`, `userId`, `email`, `roomCode?`, `expiresAt`, `usedAt?`.
- **`Session`**: `tokenHash`, `userId`, `expiresAt`, `createdAt`.

## Onboarding «email primero» (decisión 2026-10-30)
Un **único primer paso** para los tres puntos de entrada (crear sala · unirse por código · login): se pide
**solo el email** y se manda el magic link. La bifurcación alta/login ocurre **al volver por el enlace**, no al
teclear el email (anti-enumeración intacta):
- **Cuenta existente** → al verificar, **sesión directa** y a la sala (no se re-piden nick ni términos).
- **Cuenta nueva** → `verify` responde `needsProfile` (sin cookie, **sin consumir** el enlace); el cliente
  reusa el token en `complete-profile` con **nick + T&C** → se crea el `User` y se abre sesión.

El consentimiento de **T&C/edad** se recaba **antes de crear la cuenta** (en el paso post-enlace) → cumple
RGPD/LOPDGDD. **Sin migración de D1:** `request-link` **pre-genera el `userId`** (prospectivo) y lo guarda en
el magic link (`MagicLinkToken.userId` es `NOT NULL`); la cuenta se crea con **ese mismo id** al completar el
perfil. La identidad real sigue siendo `User.email` (único). *Pendiente:* rate-limit del envío (email-bombing).

## Endpoints (Worker, antes de `/room/*`)
| Método · ruta | Qué hace |
|---|---|
| `POST /auth/request-link` | Primer paso de todo (crear/unirse/login): email (+ `roomCode?`). `findUserByEmail` → id existente o `userId` prospectivo → magic link (24 h). Anti-enumeración: responde `ok` exista o no. **No** crea `User`. |
| `GET /auth/verify?token=` | **Peek** del token (sin consumir). Si el email **tiene** cuenta → consume + `emailVerified` + `Session` + `Set-Cookie` → `{userId, nickname, roomCode}`. Si **no** → `{needsProfile:true, roomCode}` (sin cookie, token intacto). |
| `POST /auth/complete-profile` | Alta de cuenta nueva: `{token, nickname, consentTerms}`. **Consume** el token (atómico) → crea `User` (con el `userId` prospectivo + `consentedTermsAt`) → `emailVerified` → `Session` → `Set-Cookie`. Carrera (dos enlaces): si el email ya existe, inicia sesión e ignora el nick nuevo. |
| `POST /auth/logout` | Borra la sesión y expira la cookie. |
| `GET /auth/me` | Resuelve la cookie → `{ userId, nickname }` o 401. |

En **dev** (sin `RESEND_API_KEY`) el enlace vuelve en la respuesta (`devLink`) y se registra por consola
(stub de email) para poder testear; con Resend el enlace **nunca** vuelve al cliente.

## Envío de correo (Resend) en producción
El código ya está listo: `selectEmailSender(RESEND_API_KEY, EMAIL_FROM)` usa Resend por `fetch` si existe
la clave, y cae al **stub de consola** si no (dev/test). Para activarlo en real (pasos de la dueña, por
Wrangler/panel; el agente no puede registrar dominios ni crear la clave):
1. **Dominio + DKIM/SPF.** El dominio de marca `honestjob.app` ya está **comprado** (Cloudflare Registrar);
   **verificarlo en Resend**: añadir en el DNS (Cloudflare) los registros **DKIM** y **SPF** (y DMARC
   recomendado) que Resend indica. Sin dominio verificado, Resend rechaza el envío (el error se propaga con su
   cuerpo → fácil de diagnosticar).
2. **Remitente.** `EMAIL_FROM` (en `wrangler.toml [vars]`, hoy `An Honest Job <login@honestjob.app>`) debe
   ser una dirección **de ese dominio verificado**. Se puede cambiar por entorno sin tocar código.
3. **Clave como secreto** (NUNCA en el repo): `wrangler secret put RESEND_API_KEY --env production`
   (y `--env staging`). En cuanto exista, el Worker envía por Resend y el enlace **deja de volver** en
   `devLink`.
4. **Comprobar.** Alta de prueba → debe llegar el correo; si falla, el log del Worker trae el status + cuerpo
   de Resend.

Pruebas: `apps/server/test/email.test.ts` cubre selección de emisor, remitente por defecto/por `EMAIL_FROM`,
cabecera `Authorization` y propagación del error de Resend (sin tocar la red: `fetch` mockeado).

## Sala con identidad verificada
El Worker resuelve la cookie → `userId` y lo **inyecta** al Durable Object por cabecera interna
(`X-User-Id`, `X-User-Nickname`); el DO ya **no** confía en el cuerpo. `create` inserta la fila en
`RoomIndex`; `join` la valida (código inexistente / partida ya empezada → errores secos); `start` marca
`active`. El `nickname` del jugador es el de la cuenta (ignora el que mande el cliente).

## Código
`apps/server/src/auth/`: `tokens.ts` (generar/hashear/caducidad), `cookies.ts` (cookie de sesión),
`email.ts` (`EmailSender`: stub de consola / Resend por `fetch`), `repository.ts` (acceso D1).
Esquemas de entrada compartidos en `packages/contract/src/auth.ts` (zod).

## Tests y tooling
Tests en el pool de Workers con D1 (`readD1Migrations` + `applyD1Migrations` en el setup). El pool corre con
**`singleWorker: true`** e `isolatedStorage: false`: así la base D1 se registra una sola vez (si no, al cargar
varios archivos colisiona el binding `DB`) y el DO puede escribir en storage. Por lo mismo, el binding D1 de
**staging/production** se añadirá al provisionar las bases reales (`wrangler d1 create …`).

## Pendiente (no en este backend)
D1 real y **residencia UE**, borrado de cuenta/retención, Web Push, política de privacidad/términos/
age-gate 14+ → frente `legal-privacidad`. **Resend**: el código está listo; queda el **alta operativa**
(dominio verificado + DKIM/SPF + `wrangler secret put RESEND_API_KEY`), ver "Envío de correo" arriba.
