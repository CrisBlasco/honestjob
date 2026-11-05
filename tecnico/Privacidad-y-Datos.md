# Privacidad y datos personales (RGPD / LOPDGDD)

> Frente **legal-privacidad** del MVP. Cubre el cumplimiento de protección de datos para España/UE:
> inventario de datos personales y su ubicación, bases legales, encargados del tratamiento, residencia,
> retención y el flujo de **borrado de cuenta real**. Complementa `Auth-y-Datos.md` (implementación del
> auth) y `Notificaciones.md` (Web Push/email).
>
> **AVISO:** los textos legales de cara al usuario (`apps/web/src/lib/legalContent.ts`) son una
> **plantilla específica del proyecto**, NO asesoramiento jurídico. Antes de producción deben
> **revisarse por un profesional** y rellenarse los placeholders (ver "Pendientes de la dueña").

## Responsable del tratamiento (a fijar)

A decidir por la dueña: persona física o entidad. Se expone como placeholder en las páginas legales
(`LEGAL_PLACEHOLDERS.controllerName`) junto a un **correo de contacto de privacidad**
(`privacidad@honestjob.app`, placeholder). Mientras no se rellene, las páginas lo muestran
visiblemente entre `[[corchetes]]` para que sea evidente que falta completarlo.

## Inventario de datos personales y su ubicación

Todo lo **duradero** vive en **D1** (SQLite, Cloudflare); el estado de juego vivo es **efímero** en el
Durable Object (DO) de la sala.

| Dato | Ubicación | Visibilidad | Base legal |
|---|---|---|---|
| `email` | D1 `User` | 🔒 privado (nunca se serializa a otros) | Ejecución del servicio (acceso); consentimiento (avisos por email) |
| `nickname` | D1 `User` | 🌐 público en partida | Ejecución del servicio |
| `emailVerified`, `createdAt` | D1 `User` | interno | Ejecución del servicio |
| `consentedTermsAt` | D1 `User` | interno | Prueba del consentimiento (art. 7 RGPD) |
| `emailOptIn`, `notificationPrefs` | D1 `User` | interno | Consentimiento |
| Suscripción Web Push (`endpoint`, `p256dh`, `auth`) | D1 `PushSubscription` | interno | Consentimiento |
| Token de sesión (hasheado) | D1 `Session` | interno (hash) | Ejecución del servicio |
| Token de magic link (hasheado) | D1 `MagicLinkToken` | interno (hash) | Ejecución del servicio |
| Índice de salas (`code`, `hostUserId`, `status`) | D1 `RoomIndex` | interno | Ejecución del servicio |
| Resultado por partida (rol, victoria, ingresos, picoteo, recon) | D1 `GameResult` | interno (auditable); se expone solo **agregado** vía `PlayerStats` | Ejecución del servicio |
| Agregado por jugador (ingresos, partidas, ratios) | D1 `PlayerStats` | 🌐 público (ranking/stats) | Ejecución del servicio |
| Estado de juego (roles, botín, votos, chat ~50) | DO Storage (efímero) | filtrado por `serializeFor` | Ejecución del servicio |

**Nota de seguridad:** los tokens se guardan siempre **hasheados** (SHA-256), nunca en claro; los
avisos push/email **nunca** incluyen secretos de la partida (roles, tajada, alijo, respuestas del recon).

## Bases legales (RGPD art. 6)

- **Ejecución del servicio (6.1.b):** email + nickname (crear cuenta, acceder, jugar).
- **Consentimiento (6.1.a):** avisos por email (`emailOptIn`) y Web Push; revocables en cualquier momento.
- **Interés legítimo (6.1.f):** seguridad y registros técnicos mínimos.

## Encargados del tratamiento (subprocesadores) y residencia

- **Cloudflare, Inc.** — hosting (Pages), backend (Workers + Durable Objects), base de datos (**D1**).
  **Objetivo:** residencia de datos de **D1 en la UE** (a configurar/confirmar; puede requerir add-on →
  verificar). Requiere **DPA** firmado.
- **Resend** — envío de email (enlace de acceso + avisos opcionales). Requiere **DPA** firmado.
- Si hubiera transferencia fuera del EEE, se ampararía en **Cláusulas Contractuales Tipo (SCC)**.

## Retención

| Dato | Conservación |
|---|---|
| Magic link | **24 h**, un solo uso (se consume atómicamente; ver `Auth-y-Datos.md`) |
| Sesión | **~2 semanas** |
| Datos de cuenta (email, nickname, consentimiento) | hasta **borrado de cuenta** |
| Ranking y estadísticas (`GameResult`, `PlayerStats`) | hasta **borrado de cuenta** |
| Estado de partida (DO) | **efímero**: se purga al terminar/expirar la sala |
| Historial del chat en vivo | recortado a los **~50** últimos mensajes por canal |

## Age gate (menores)

**Edad mínima 14 años** (LOPDGDD España, art. 7 — edad de consentimiento digital). Con el onboarding «email
primero» (2026-10-30), el consentimiento se recaba en el **paso de alta post-enlace** (`ProfileSetup.tsx`),
**solo para cuentas nuevas** y **antes de crear la cuenta**: una casilla **obligatoria** que acepta los
términos (incluyen la autoconfirmación de edad 14+); el contrato lo exige con `completeProfileInput.consentTerms
= z.literal(true)` (front + Worker validan con el mismo zod) y se sella en `User.consentedTermsAt`. Quien ya
tiene cuenta no lo reconfirma (ya consintió). Sin verificación documental: proporcionalidad para un juego
gratuito sin datos sensibles ni dinero real.

## Borrado de cuenta (RGPD art. 17 — derecho de supresión)

**Borrado REAL**, no marcado. Endpoint autenticado por sesión `POST /auth/account/delete`
(`apps/server/src/index.ts`, función `deleteAccount`). Cascada manual en D1 (D1 no fuerza FKs entre
estas tablas), dependientes primero:

1. `deletePushSubscriptionsByUser` → `PushSubscription`
2. `deleteGameResultsByUser` → `GameResult`
3. `deletePlayerStatsByUser` → `PlayerStats` (sale del ranking y de las estadísticas)
4. `deleteMagicLinksByUser` → `MagicLinkToken`
5. `deleteSessionsByUser` → `Session`
6. `deleteUser` → `User`

> El `nickname` del ranking no se duplica: vive solo en `User` y el ranking lo resuelve por `JOIN`, así que
> al borrar el `User` la persona desaparece del ranking aunque la cascada fallara a medias (doble garantía).

Tras borrar, el Worker **limpia la cookie de sesión** (`clearSessionCookie`). El **estado de juego vivo
en los DO es efímero** y se purga al terminar/expirar la sala (no se alcanza desde el borrado en el MVP;
no contiene datos personales duraderos — roles/botín, no PII). Tests en
`apps/server/test/account-delete.test.ts` (pool workerd + D1): tras el borrado, `User`, `Session`,
`MagicLinkToken`, `PushSubscription`, `GameResult` y `PlayerStats` del usuario quedan sin filas y la sesión
queda invalidada (401).

**Frontend:** pantalla **Mi cuenta** (`apps/web/src/screens/Account.tsx`, rutas `/cuenta`·`/account`,
enlazada desde el footer cuando hay sesión) → botón "Borrar mi cuenta" → diálogo de confirmación
(shadcn `dialog`) → `AuthProvider.deleteAccount()` (cancela push + llama a `api.deleteAccount()` + limpia
la sesión en memoria) → vuelve a la landing.

## Páginas legales (front)

- **Política de Privacidad** y **Términos de Uso** como pantallas React (`apps/web/src/screens/legal/`),
  contenido bilingüe ES/EN como datos (`apps/web/src/lib/legalContent.ts`).
- Rutas localizadas: `/privacidad`·`/privacy` y `/terminos`·`/terms` (ambas resuelven a la misma página
  por locale, coherente con `slug()`). Enlazadas desde el footer (`Screen.tsx`) y el consentimiento del
  alta (`ProfileSetup.tsx`).
- Cada página muestra un **aviso visible de "plantilla a revisar por un profesional"** y los placeholders
  entre `[[corchetes]]`.

## Publicidad (post-MVP)

El MVP **no** tiene publicidad ni cookies de seguimiento (solo la cookie técnica de sesión). Si se
incorpora publicidad personalizada a futuro, se exigirá **consentimiento previo mediante CMP** (consent
management platform), separado del aviso de privacidad.

## Pendientes de la dueña (no automatizables)

1. **Datos del responsable del tratamiento:** rellenar `LEGAL_PLACEHOLDERS` en
   `apps/web/src/lib/legalContent.ts` (nombre/entidad, correo de privacidad, fecha de actualización).
2. **Revisión jurídica profesional** de la política de privacidad y los términos antes de producción.
3. **Firmar el DPA** con **Cloudflare** y con **Resend** (contrato de encargado del tratamiento).
4. **Confirmar la región UE de D1** (residencia de datos); verificar si requiere add-on y su coste.
5. (Post-MVP) **CMP de cookies/anuncios** antes de activar publicidad personalizada.
