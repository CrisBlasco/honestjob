# CLAUDE.md — An Honest Job

**An Honest Job** es un juego web de **deducción social** (versión propia de *The Traitors* /
"el pueblo duerme"), temática **heist**: una cuadrilla de ladrones da golpes cada noche por un
**botín común**; unos **Buitres** ocultos **picotean** del botín y **delatan** a los **Honrados**. IP
propia (no usar la marca "The Traitors").

**Estado:** fin de la fase de **diseño** (el conceptual está cerrado; sin código aún). El diseño del juego vive en `ideation/`, las decisiones técnicas en `tecnico/`, las **decisiones ya cerradas** en `Decisiones.md` (raíz) y lo que queda **pendiente** (con el índice maestro de documentos) en `Pendientes.md` (raíz).

---

## Restricciones permanentes del proyecto

Enmarcan toda decisión; si algo las rompe, hay que replantearlo:
- **Coste de mantenimiento bajo** (juego gratis; publicidad probable a futuro) → escala a cero, free-tier.
- **Gestionable por agente / dueña no técnica** → plataformas operables por CLI/API (Wrangler); nada que exija operar servidores a mano.
- **IP propia** (no usar la marca "The Traitors").
- **Solo puntos, nada de dinero real** por ahora (evita terreno de apuestas/regulación).

## Anti-objetivos (qué NO hacer)

- **No filtrar secretos al cliente** jamás (vista `serializeFor` por rol; ver convenciones).
- **No WebSockets** salvo el chat en vivo del **ajuste de cuentas** y el **conclave secreto**; el resto, polling.
- **No cuadrillas en el MVP** (diseñar el modelo preparado, pero desactivadas).
- **No introducir stack/dependencias** fuera de lo decidido sin registrarlo en `Decisiones.md`.
- **No inflar este CLAUDE.md** con cosas que cambian a menudo (eso va a `Pendientes.md`/`Decisiones.md` o a los docs).

---

## Estructura del proyecto

```
/ (raíz)
  CLAUDE.md                     ← este archivo: estructura, cómo trabajar y reglas del proyecto
  Pendientes.md                 ← PENDIENTES abiertos + índice maestro de documentos (§0) · EMPEZAR AQUÍ
  Decisiones.md                 ← log histórico de decisiones CERRADAS (§1) con fecha + porqué
  ideation/                     ← diseño del juego: ambientación, reglas, mecánica, balance → ideation/CLAUDE.md
    investigacion/              ← evidencia que fundamenta el diseño (no cambia)
  tecnico/                      ← decisiones e implementación técnica → tecnico/CLAUDE.md
```

- **Las decisiones están separadas de los pendientes (raíz), con numeración de secciones compartida:**
  - **`Pendientes.md`** — **empezar aquí**: índice de documentos (§0), decisiones abiertas (§2), parámetros a
    calibrar (§3), próximos pasos (§4), temas a vigilar (§5) y frentes antes de construir (§6).
  - **`Decisiones.md`** — **el log histórico de decisiones CERRADAS (§1)**, con fecha + porqué + docs afectados.
    Crece y no se borra; es grande. Cubre decisiones de *diseño* **y** *técnicas*.
  - Regla de referencias: **`§1` siempre vive en `Decisiones.md`**; `§0` y `§2–§6`, en `Pendientes.md`.
- **`ideation/`** — todo lo que define el juego (ambientación, modo de juego, reglas, mecánica, balance,
  configuración, investigación). Contenido de cada archivo en **`ideation/CLAUDE.md`**.
- **`tecnico/`** — arquitectura, stack, modelo de datos, máquina de estados y demás decisiones de
  implementación. Contenido y objetivo en **`tecnico/CLAUDE.md`**.

---

## Cómo trabajar en este repo

- **Antes de nada, leer `Pendientes.md`** (índice de documentos y estado abierto) y consultar `Decisiones.md` (§1) para lo ya cerrado.
- **Revisar el diseño ANTES de planificar o tocar código (regla — obligatoria):** antes de empezar
  **cualquier** tarea de desarrollo (plan incluido), **leer los documentos de diseño y las decisiones que
  afecten a esa tarea** — `Decisiones.md §1` (decisiones cerradas) + los `.md` canónicos de `ideation/`,
  `diseno/` y `tecnico/` relevantes (p. ej. tabla de buitres, wireframe de la pantalla, modelo de datos).
  **No planificar ni implementar de memoria ni "a ojo":** si el plan toca un parámetro, pantalla o mecánica,
  citar el doc que lo fija. *(Casi todas las incoherencias han venido de saltarse este paso.)*
- El diseño avanza de forma **conversacional**: se discute una idea y, al decidirse, se **anota** en
  el/los `.md` canónicos **y** en `Decisiones.md §1` (manteniendo referencias cruzadas; sin dejar
  contradicciones entre documentos). Si al cerrarla desaparece un pendiente, quitarlo de `Pendientes.md`.
- Distinguir siempre **MVP · post-MVP · mejora futura · parámetro a calibrar con datos**.
- **Organización en carpetas (regla):** cada área temática en su carpeta, y **cada carpeta tiene un
  `CLAUDE.md`** que explica su contenido (y reglas locales si las hay). Cortos y sin duplicar la raíz; no
  crear carpetas ni `CLAUDE.md` para cosas triviales.
- **Registro de decisiones (regla):** toda decisión se anota en **`Decisiones.md §1` en el momento** de
  tomarla, con **fecha + porqué + docs afectados**. `Decisiones.md` es el log de decisiones; `Pendientes.md`
  recoge lo que queda abierto; este CLAUDE.md solo contiene reglas estables.
- **Maquetas en sync (regla — obligatoria):** si se modifica una pantalla de juego que tiene maqueta
  (`apps/web/src/screens/game/` ↔ `apps/web/src/screens/mockups/`), **se actualiza su maqueta en el mismo
  cambio** (mejor aún: que la maqueta monte el componente real). Mapa pantalla ↔ maqueta en
  `apps/web/src/screens/mockups/CLAUDE.md`; lo fuerza el hook `.githooks/pre-commit`.
- Responder en **español**.

---

## Glosario de dominio (términos canónicos)

Los **docs y el diseño van en español** (estos términos canónicos); el **código va en inglés** con el equivalente EN de la tabla de abajo. Ancla de la convención de nombres:

- **Botín** — caja común; se reparte al final al bando ganador. · **Alijo** — mordida privada del buitre.
- **Tajada** — lo que un buitre se queda del golpe (verbo: **picotear**). · **Bóveda** — el golpe de la noche.
- **Recon** (El Plano) — la trivia que prepara el golpe. · **Coartada** — protege de la delación esa noche (nunca "escudo").
- **Delación** — entregar a un honrado a la policía. · **Ajuste de cuentas** — la votación del día (voto público).
- **Confidente** — tirada del servidor que delata a quien más picotea (no es un jugador). · **Vigía** — rol honrado que ve si alguien picoteó.
- **Cuadrilla** — subgrupo del golpe `{esperado, aportado, integrantes}`; en MVP una sola = toda la banda.
- **Reclutamiento** — con 1 buitre vivo, ofrecer a un honrado unirse. · **Expediente** — informe completo al terminar.
- **El Perista** — el sistema/servidor autoritativo. · **Buitre / Honrado** — los dos bandos.

**Equivalente en código (inglés) — el código va en inglés (decidido 2026-10-27):**

| ES (docs/diseño) | Código (EN) | ES (docs/diseño) | Código (EN) |
|---|---|---|---|
| botín | `loot` | ajuste de cuentas | `reckoning` |
| alijo | `stash` | confidente | `informant` |
| tajada (cantidad) | `cut` | vigía | `lookout` |
| picotear (acto) | `skim` | cuadrilla | `crew` |
| bóveda | `vault` | reclutamiento | `recruitment` |
| recon / El Plano | `recon` | expediente | `dossier` *(no `file`)* |
| coartada | `alibi` | conclave | `conclave` |
| delación / delatar | `tipOff` / `ratOut` | buitre | `vulture` |
| calor (del confidente) | `heat` | honrado | `loyal` |
| banda | `band` | El Perista | `perista` (servidor autoritativo) |

El **copy/UI** puede usar sinónimos con sabor (*The Haul, The Reckoning, The Roost*…); el glosario EN completo y las traducciones están en `diseno/i18n-Strings.md`.

Glosario ampliado en `ideation/Guia-Rapida-Como-Se-Juega.md §10` y `ideation/Tematica-An-Honest-Job.md`.

---

## Convenciones de desarrollo

> **Convenciones completas** (estructura del repo, seguridad, testing/cobertura, Git/CI, Definición de HECHO
> y cómo operan los subagentes) en **`tecnico/Convenciones-Desarrollo.md`** — **lectura obligatoria antes de
> tocar código**. Resumen de las reglas destacadas:

- **Idioma de los nombres: TODO en inglés** (dominio y técnico), camelCase (decidido 2026-10-27). El dominio
  usa el **glosario EN** de arriba (`loot`, `stash`, `cut`/`skim`, `vault`, `alibi`, `vulture`, `loyal`,
  `recruitment`, `crew`, `recon`, `informant`, `lookout`, `heat`, `tipOff`, `reckoning`, `dossier`,
  `conclave`…) + genérico (`score`, `total`, `status`, `deadline`, `threshold`…). Composición: `stashTotal`,
  `skimByPlayer`, `vaultBlind`, `reconTeamScore`. La **`cut`** es la **cantidad** que se queda un buitre;
  **`skim`** es el **acto** (p. ej. `skimByNight`). *(Diseño y docs en español; el glosario ES↔EN de arriba y
  `diseno/i18n-Strings.md` son el puente.)*
- **NUNCA abreviaturas ni símbolos como nombre** (`R`, `U=m·T/N`, `c(s)`, `V_ronda`). Traducir:
  `R → reconTeamScore` · `U=m·T/N → skimVisibilityThreshold` · `f → confiscatedFraction` ·
  `μ → meritFraction` · `V_ronda = c·N_vivos → lootPerRound = lootPerAlivePlayer * alivePlayers`.
  Las fórmulas de `ideation/` pueden usar símbolos; en código se traducen dejando el símbolo en un comentario.
- **Seguridad (regla de oro):** los secretos nunca cruzan la red (`serializeFor`); tipos separados verdad/vista.
- **Testing (pragmático equilibrado):** reglas puras ~100 %, **filtrado de secretos obligatorio**, ≥90 % en
  reglas/serializadores, ≥80 % global.

### A tener presente desde el día 1 (para no refactorizar)

- **La Bóveda se modela siempre por cuadrillas**, aunque las **cuadrillas no entren en el primer MVP**. La
  unidad del golpe es una **cuadrilla** = `{esperado, aportado, integrantes[]}` (déficit = `esperado − aportado`).
  **En el MVP hay una sola cuadrilla = toda la banda** (`esperado`/`aportado` = sumatorio); post-MVP habrá varias
  rotatorias de 2–3. Así, activar cuadrillas luego es cambiar cuántas cuadrillas hay, no reescribir la bóveda.
- **Nunca** exponer en el tablero público un déficit de un grupo de **menos de 2 personas**: destaparía quién
  picoteó. La **tajada por jugador** es interna y secreta (alimenta Vigía/confidente/expediente), nunca va al tablero
  de cuadrillas. *(Ver `Decisiones.md §1` "Modelo unificado de La Bóveda".)*

---

## Stack del MVP (decidido — todo Cloudflare)

Elegido tras consultar especialistas independientes de front/back/infra (2026-10-25). Razones: coste casi
nulo con muchas salas dormidas (escala a cero) y **gestión por agente** (una sola CLI, Wrangler).

- **Front:** React + TypeScript + Tailwind (PWA móvil) en **Cloudflare Pages**.
- **Backend "El Perista":** TypeScript en **Cloudflare Workers**; **1 sala = 1 Durable Object** (máquina de estados + autoridad).
- **Transiciones de fase:** **DO Alarms** (cada sala agenda su alarma; escala a cero).
- **Persistencia:** estado vivo en **DO Storage**; **D1 (SQLite)** para índice de salas + Expediente final. Backups: `d1 export` → R2.
- **Tiempo real:** polling de base; **chat en vivo (WebSocket + Hibernation) en el ajuste de cuentas y el conclave secreto**; el resto por polling.
- **Notificaciones:** **Web Push (VAPID)** + **email (Resend)** de respaldo (el push en iOS exige PWA instalada).
- **DevOps:** **Wrangler CLI + API de Cloudflare** → operable por Claude Code (deploy, migraciones, secretos, logs).
- **Coste:** ≈ $0–1/mes a baja escala; ~$5/mes al crecer (Workers Paid). *Precios a verificar (2026).*
- **Regla de oro:** los secretos nunca cruzan la red → cada respuesta es la vista `serializeFor(jugador)` por rol.

Detalle y alternativas descartadas en `tecnico/Traidores-Online-Diseno.md §6.2` y `Decisiones.md §1`.

---

## Comandos

Monorepo **pnpm** (requiere Node 20+ y pnpm 9+; `corepack enable`). Desde la raíz:
- Instalar dependencias: `pnpm install`
- Desarrollo local: `pnpm dev:web` (cliente, Vite) · `pnpm dev:server` (backend, `wrangler dev`)
- Tests: `pnpm test` (Vitest, recursivo) · Build del front: `pnpm build`
- Typecheck: `pnpm typecheck` · Lint/formato: `pnpm lint` (Biome) · `pnpm format`
- Desplegar (**normalmente automático por rama**, ver abajo). Manual si hace falta:
  `pnpm build && pnpm --filter @repo/server exec wrangler deploy --env dev|production` (el Worker sirve SPA + API).

---

## Ramas y despliegue (reglas — obligatorias)

Dos ramas = dos entornos de Cloudflare, con **despliegue automático** vía GitHub Actions
(`.github/workflows/deploy.yml`). Runbook y configuración en `tecnico/Entornos-y-Despliegue.md §D`.

> 🔴 **REGLA DURA — nunca tocar producción desde este entorno.** Desde local / Claude Code **SOLO** se
> commitea y se hace push a **`dev`** (pre = `staging.honestjob.app`). **NUNCA** se commitea en `main` ni se
> hace push a `main` (pro) desde aquí. El paso a producción es **SIEMPRE** vía **PR `dev → main`** (se *solicita*
> el PR; el merge que despliega pro es una acción deliberada). Esto está **forzado** por dos git hooks en
> `.githooks/` (`pre-commit` bloquea commits en `main`; `pre-push` bloquea push a `main`); activar en cada clon
> con `git config core.hooksPath .githooks`.

- **`dev` = rama de integración.** Todo el trabajo va aquí (commit directo para cambios pequeños, o rama
  de feature → PR a `dev`). **Cada push a `dev` despliega al entorno de STAGING** (`staging.honestjob.app`).
- **`main` = producción.** Solo recibe **promociones desde `dev`** (PR `dev → main`) cuando todo está OK.
  **Cada push a `main` despliega a PRODUCCIÓN** (`honestjob.app`). **Nunca** commitear/mergear a `main` algo
  que no haya pasado antes por `dev` (ver regla dura de arriba).
- **Puerta de calidad:** el workflow corre `lint + typecheck + test` **antes** de desplegar (y en cada PR).
  Si algo falla, no despliega.
- **Estrategia de fusión (regla — evita divergencias):**
  - **`dev → main`: _Create a merge commit_** (NUNCA squash ni rebase). `dev` es una rama **de larga vida**
    (sigue viva tras promocionar); squash/rebase **reescriben** los commits y crean en `main` algo que no
    existe en `dev` → divergencia y **conflictos** en la siguiente promoción. El merge commit conserva `dev`
    como ancestro real: cero divergencia. *(Lección 2026-11-05: una promoción con squash dejó `main`
    divergente; se tuvo que resolver con `git merge -s ours`.)*
  - **rama de feature → `dev`: _Squash and merge_** (la rama es efímera y se borra → sin divergencia, y `dev`
    queda con un commit limpio por feature).
- **Flujo de una mejora:** trabajar en `dev` → probar en el entorno dev → cuando esté OK, **PR `dev → main`**
  (**merge commit**) → se despliega a producción.
- **Migraciones de esquema D1:** NO las aplica el CI; se aplican a mano por entorno (runbook
  `tecnico/Entornos-y-Despliegue.md`). `wrangler deploy` sí aplica la migración de la clase del Durable Object.

---

## Mantenimiento de este archivo

- **Actualizar cuando** cambie algo **estable**: una regla, una restricción, el stack, la estructura de
  carpetas o los comandos. Las **decisiones** NO van aquí (van a `Decisiones.md`; lo abierto, a `Pendientes.md`).
- **Mantenerlo corto** (se carga en cada sesión): reglas y punteros, no detalle.
- **Última revisión:** 2026-10-30.
