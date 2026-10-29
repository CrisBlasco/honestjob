# tecnico/ — Decisiones e implementación técnica

**Objetivo:** reunir todo lo relativo a **cómo se construye** "An Honest Job" — arquitectura,
stack, modelo de datos, máquina de estados, seguridad, notificaciones y, más adelante, el propio código.
El **qué** del juego vive en `../ideation/`; aquí está el **cómo**.

La **fuente de verdad de las decisiones** sigue siendo `../PENDIENTES-y-Decisiones.md` (raíz): las
decisiones técnicas se registran allí (p. ej. §1 "Stack del MVP") y se desarrollan en detalle aquí.

## Documentos

| Documento | Qué contiene |
|-----------|--------------|
| `Convenciones-Desarrollo.md` | **Convenciones de desarrollo — LECTURA OBLIGATORIA antes de tocar código.** Coherencia entre sesiones/subagentes, idioma de nombres, estructura del repo, reglas de oro de seguridad, arquitectura, **testing y cobertura**, Git/CI, y la **Definición de HECHO**. |
| `Traidores-Online-Diseno.md` | **Documento de diseño técnico.** Arquitectura y stack (§6.2 — todo Cloudflare), máquina de estados de la sala (§6.3), modelo de datos/entidades (§6.4), filtrado de info oculta (§6.6) y cuentas de usuario. (§1–5 describen el género genérico, bannereado; §6+ es lo vigente.) |
| `Auth-y-Datos.md` | **Auth sin contraseña (magic link) + capa D1.** Formato de tokens, esquema D1 (`User`/`RoomIndex`/tokens/sesión), endpoints `/auth/*`, sesión por cookie HttpOnly y cómo la sala usa el `userId` verificado. |
| `Notificaciones.md` | **Notificaciones "te toca" (backend).** Web Push (VAPID, RFC 8291/8292) con email de respaldo (Resend); esquema D1 (`PushSubscription`), endpoints `/auth/push/*`, kinds de aviso (sin secretos), disparadores en el Durable Object y el runbook de claves VAPID (`wrangler secret`). |
| `Privacidad-y-Datos.md` | **Privacidad y datos personales (RGPD/LOPDGDD).** Responsable del tratamiento, inventario de datos y ubicación (D1 + estado efímero del DO), bases legales, encargados (Cloudflare/Resend) y residencia UE, retención, age gate 14+, flujo de **borrado de cuenta real** (`POST /auth/account/delete`), páginas legales del front y pendientes de la dueña (datos del responsable, revisión jurídica, DPA, región UE de D1). |
| `Entornos-y-Despliegue.md` | **Runbook de entornos y despliegue.** Cómo tener la app funcional en **desarrollo** (local vía `/test-local` y remoto en Cloudflare) y en **producción**: alta en Cloudflare, `wrangler login`, D1 por entorno + migraciones, deploy del Worker, Pages para el front, secretos (Resend/VAPID) y el requisito de **mismo origen** (cookie `SameSite=Lax`). Marca qué es automatizable y qué es manual de la dueña. |
| `Tutorial-Conceptos-Para-No-Tecnicos.md` | **Documento vivo de aprendizaje** para la dueña no técnica: explica en lenguaje llano y con analogías los conceptos (cliente/servidor, Durable Objects, Wrangler, git/ramas/PR, entornos, CI/CD, monorepo, TypeScript) y mapea curso-Vercel ↔ nuestro Cloudflare. Se amplía a demanda. |

## Stack (resumen — detalle en el doc de diseño §6.2)
Todo **Cloudflare**: Pages (front React+TS+Tailwind, PWA) · Workers + **1 Durable Object por sala** ("El Perista", máquina de estados + autoridad) · **DO Alarms** para transiciones de fase · **D1 (SQLite)** para índice y Expediente · Web Push + email (Resend) · chat en vivo (WebSocket+Hibernation) en ajuste y conclave. Gestión por **Wrangler CLI** (operable por agente).

## Reglas técnicas (ver `../CLAUDE.md`)
- **Nombres descriptivos, NUNCA abreviaturas** (`R`, `U=m·T/N`, `c(s)`…): traducir a nombres completos (`puntuacionReconEquipo`, `umbralVisibilidadTajada`…).
- **Los secretos nunca cruzan la red:** cada respuesta es la vista `serializeFor(jugador)` filtrada por rol; los campos ocultos (roles ajenos, tajada por jugador, coartadas, pregunta especial, vigía) no se serializan al cliente.
- **La Bóveda se modela siempre por cuadrillas** (`{esperado, aportado, integrantes[]}`), aunque en el MVP haya una sola = toda la banda; nunca mostrar déficit de un grupo <2 personas.
