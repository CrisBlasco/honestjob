# Auth sin contraseña y capa de datos (D1)

> Implementación del acceso **sin contraseña (magic link)** y de la persistencia duradera en **D1**.
> Decisión en `PENDIENTES §1` "Auth magic link + capa D1 (2026-10-28)". Modelo de datos en
> `Traidores-Online-Diseno §6.4`; flujo de pantallas en `diseno/Flujo… S0–S7`.

## Principios
- **Verificación ANTES de entrar** (host e invitado igual): nadie juega sin validar su correo.
- **El servidor es la autoridad de identidad:** el cliente nunca manda su `userId`; se resuelve por sesión.
- **Secretos fuera de la red y del repo:** tokens siempre **hasheados** en D1; `RESEND_API_KEY` por
  `wrangler secret`; nunca tokens en logs (Convenciones §3/§5).

## Tokens (formato — cierra `PENDIENTES §6.5`)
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

## Endpoints (Worker, antes de `/room/*`)
| Método · ruta | Qué hace |
|---|---|
| `POST /auth/register` | Alta (email, nickname, consentimiento) → crea `User` no verificado → magic link (24 h). |
| `POST /auth/login` | Cuenta existente → magic link (anti-enumeración: responde ok exista o no). |
| `GET /auth/verify?token=` | Valida y **consume** el token → `emailVerified` → crea `Session` → `Set-Cookie`. |
| `POST /auth/logout` | Borra la sesión y expira la cookie. |
| `GET /auth/me` | Resuelve la cookie → `{ userId, nickname }` o 401. |

En **dev** (sin `RESEND_API_KEY`) el enlace vuelve en la respuesta (`devLink`) y se registra por consola
(stub de email) para poder testear; con Resend el enlace **nunca** vuelve al cliente.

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
Front (S0–S7), Resend/D1 reales y **residencia UE**, borrado de cuenta/retención, Web Push, política de
privacidad/términos/age-gate 14+ → frente `legal-privacidad`.
