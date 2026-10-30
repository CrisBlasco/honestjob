# Convenciones de desarrollo — "An Honest Job"

> **Objetivo:** que cualquier **sesión** o **subagente** trabaje de forma coherente, sin reinventar
> patrones ni contradecir decisiones. Este documento es de **lectura obligatoria antes de tocar código**.
> Decisiones de producto/diseño → `../Decisiones.md`. Arquitectura → `Traidores-Online-Diseno.md`.

---

## 0. Coherencia entre sesiones y subagentes (lo primero)

1. **Antes de empezar, leer:** `../CLAUDE.md` (raíz), el `CLAUDE.md` de la carpeta en la que trabajes,
   `../Pendientes.md` y `../Decisiones.md` (fuente de verdad) y **este documento**.
2. **Dónde va cada cosa:** decisiones → `Decisiones.md`; convenciones → aquí; diseño del juego → `../ideation/`;
   diseño técnico → `Traidores-Online-Diseno.md`. No duplicar ni contradecir; actualizar el doc canónico.
3. **No cambiar el stack ni añadir dependencias/patrones nuevos** sin registrarlo en `Decisiones.md` (stack
   cerrado = todo Cloudflare; ver §6.2 del doc de diseño).
4. **Vocabulario del glosario, siempre** (trazabilidad código ↔ diseño).
5. **Un subagente**: respeta este doc; devuelve un **resumen de qué cambió y por qué**; **no despliega,
   no borra ni migra producción sin confirmación**.
6. **Definición de HECHO** (§8) antes de dar algo por terminado.

---

## 1. Idioma y nombres

- **camelCase** en identificadores; **PascalCase** en tipos/clases; **UPPER_SNAKE** solo para constantes de verdad.
- **TODO en inglés** (dominio y técnico), decidido 2026-10-27. **Dominio** (glosario EN, ver `../CLAUDE.md`):
  `cut`/`skim`, `stash`, `loot`, `vault`, `alibi`, `vulture`, `loyal`, `recruitment`, `crew`, `recon`,
  `informant`, `lookout`, `dossier`, `tipOff`, `reckoning`, `heat`, `band`, `perista`. *(El jugador se
  identifica con su `nickname`; no hay `alias` de ladrón — ver `Decisiones.md §1` "Identidad: solo NICK".)*
- **Genérico → inglés**: `score`, `total`, `count`, `status`, `deadline`, `threshold`, `weight`, `handler`,
  `repository`, `service`, `isX`, `hasX`, `byX`, `current`, `number`…
- **Composición natural:** dominio + calificador, ambos en inglés. Ej.: `stashTotal`, `skimByPlayer`,
  `cutByPlayer`, `vaultBlind`, `reconTeamScore`, `informantProbability`, `hasAlibiTonight`, `recruitmentStatus`.
- **NUNCA abreviaturas ni símbolos matemáticos como nombre** (`R`, `U=m·T/N`, `c(s)`, `V_ronda`). Mapa:

  | Símbolo (en `ideation/`) | Nombre en código |
  |---|---|
  | `R` | `reconTeamScore` |
  | `U = m·T/N` | `skimVisibilityThreshold` |
  | `f` | `confiscatedFraction` |
  | `μ` | `meritFraction` · `β` → `reconMeritWeight` · `k` → `meritSmoothing` |
  | `V_ronda = c·N_vivos` | `lootPerRound = lootPerAlivePlayer * alivePlayers` |

  Las fórmulas de balance usan símbolos en `ideation/` por brevedad; al pasar a código se traducen y se deja
  el símbolo en un comentario que enlace al doc de balance. **Un concepto = un nombre** en todo el repo.

---

## 2. Estructura del repositorio (propuesta; se fija en el scaffolding)

```
app/
  shared/           ← PURO, sin dependencias de infra (portable y testeable)
    domain/         ← entidades y tipos; separa la VERDAD del servidor de la VISTA del jugador
    rules/          ← funciones puras: bóveda, tajada, confidente, reparto por mérito, transiciones
    validation/     ← esquemas de validación de entradas (zod)
  worker/           ← Cloudflare Worker (API) + Durable Object de la sala + serializeFor + D1
  web/              ← front React + Tailwind (PWA)
content/            ← DATOS editables sin tocar código: banco de trivia, textos, diales de balance
migrations/         ← migraciones D1 versionadas
wrangler.toml       ← IaC de Cloudflare
```

**Regla de carpetas:** la información se organiza en carpetas temáticas y **cada carpeta lleva su propio
`CLAUDE.md`** corto (qué contiene + reglas locales si las hay). No duplicar la raíz ni crear carpetas o
`CLAUDE.md` para cosas triviales.

---

## 3. Reglas de oro (seguridad — no negociables)

1. **Los secretos nunca cruzan la red.** Cada respuesta se construye con `serializeFor(player)`; los campos
   🙈 no se serializan (no "ocultos en el cliente": ausentes de los bytes). Ver `Traidores-Online-Diseno.md §6.6`.
2. **Tipos separados:** `SalaVerdad` (solo servidor) vs `VistaJugador` (serializable). Prohibido enviar la verdad.
3. **El Durable Object es la única autoridad.** El cliente solo *propone* acciones; el servidor **valida
   todo** (fase correcta, jugador vivo, acción permitida) con esquemas antes de aplicar.
4. **Nunca** exponer en tablero público un déficit de un grupo **< 2 personas** (destaparía quién picoteó).

---

## 4. Arquitectura del código (buenas prácticas)

- **Motor de reglas PURO**, sin I/O ni API de Cloudflare → testeable y portable (mitiga el lock-in). La capa
  DO/infra solo orquesta: lee estado, llama a funciones puras, persiste, serializa.
- **Aleatoriedad inyectable y sembrada:** asignación de roles, dado del confidente y sorteo de coartada pasan
  por un RNG inyectado; la **semilla se guarda en el Expediente** (reproducible/auditable) y los tests usan semilla fija.
- **Parámetros de balance = config nombrada** (no números mágicos), con comentario que enlaza al doc de balance.
- **Contenido como datos** (trivia, textos, diales): editable sin tocar código (en `content/` o D1).
- **Inmutabilidad y funciones pequeñas**; evitar estado global; errores explícitos (no excepciones silenciosas).

---

## 5. Testing y cobertura (nivel: pragmático equilibrado)

- **Framework:** **Vitest**. Para Worker/Durable Object: **@cloudflare/vitest-pool-workers** (corre en
  `workerd` real; soporta DO, alarms y storage).
- **Niveles:**
  1. **Reglas puras** (`shared/rules/`) — unit exhaustivos. Es el corazón: objetivo **~100 % de ramas**.
  2. **Filtrado de secretos** (`serializeFor`) — **OBLIGATORIO**: para cada rol × fase, afirmar que **ningún
     campo 🙈 aparece** en la vista. No negociable; cada campo secreto nuevo trae su test.
  3. **Máquina de estados** — transiciones por condición y por deadline, y bifurcaciones (confidente salta
     voto, fin de partida, reclutamiento aceptado/rechazado, abandono).
  4. **Integración DO/API** — caminos críticos: crear/unir sala, actuar, transición por alarma, fin → expediente.
  5. **E2E mínimo** — una partida completa (camino feliz) para no romper el ciclo.
- **Cobertura objetivo:** **≥ 90 %** en `rules/` y en los serializadores; **≥ 80 %** global. Calidad sobre el
  número; **el test de secretos y los de reglas no bajan de ahí**.
- **Determinismo:** con semilla fija, una partida es reproducible → tests estables.
- **Config real (lo que *obliga* lo anterior):** los umbrales de cobertura viven en
  `packages/rules/vitest.config.ts` (**gate 90 %**, falla la CI si baja); el servidor corre en **workerd
  real** vía `@cloudflare/vitest-pool-workers` (`apps/server/vitest.config.ts`) para poder testear el DO,
  alarms y storage. El gate de cobertura de **serializadores** se añadirá a `apps/server` cuando exista
  `serializeFor`. *(Requiere `nodejs_compat` en `wrangler.toml`.)*

---

## 6. Validación y errores
- **Validar en los límites** (toda entrada del cliente) con esquemas (zod) compartidos entre front y worker.
- El servidor rechaza acciones fuera de fase/estado; respuestas de error claras, sin filtrar secretos.

## 7. Git / CI/CD / operación
- **Rama por cambio**, PRs pequeños y enfocados; mensajes claros (estilo *Conventional Commits* recomendado).
- **`git push` → preview deploy**; `main` → producción (Cloudflare Pages/Wrangler). **No se despliega en rojo.**
- **CI** antes de desplegar: `lint` + `typecheck` + `test` (+ cobertura) — en `.github/workflows/ci.yml`
  (Node 22, pnpm). **Lint/formato = Biome**, config única en `biome.json` (fuente de verdad: 2 espacios,
  ancho 100, comillas dobles, `;` siempre, comas finales, `recommended` + `noExplicitAny`). *(La convención
  de **nombres** de §1 no la fuerza el linter —choca con los bindings `MAYÚSCULAS` de Cloudflare—; se cuida
  en revisión de PR.)*
- **Migraciones D1 versionadas** por Wrangler; nunca cambios manuales en producción.
- **Secretos** por `wrangler secret` / variables de entorno; **jamás en el repo** ni en logs.
- **Observabilidad:** logs estructurados **sin secretos**; errores a Sentry (free); `wrangler tail` para depurar.
- **Fecha de los documentos legales (regla + automatización).** Al modificar el contenido de la **Política de
  Privacidad** o los **Términos de Uso** (ambos en `apps/web/src/lib/legalContent.ts`), su **fecha de última
  actualización** (`LEGAL_PLACEHOLDERS.lastUpdated`, formato ISO `YYYY-MM-DD`) debe reflejar el cambio. Está
  **automatizado** con un hook `PostToolUse` (matcher `Write|Edit`) en `.claude/settings.json`: cada vez que se
  edita ese archivo, pone `lastUpdated` a la fecha de hoy. Si se edita a mano fuera de Claude Code, actualizarla
  manualmente.

---

## 8. Definición de HECHO (checklist antes de cerrar una tarea)
- [ ] Nombres según convención (**todo el código en inglés** —dominio y técnico—; **sin abreviaturas**).
- [ ] Lógica de reglas en funciones **puras** con tests (**≥ 90 %**).
- [ ] **Test de filtrado de secretos** para cualquier dato 🙈 nuevo o modificado.
- [ ] Entrada **validada en servidor**; acción comprobada contra fase/estado.
- [ ] `typecheck` + `lint` + `test` en **verde**; cobertura en objetivo.
- [ ] **Sin secretos** en logs ni en el repo.
- [ ] Aleatoriedad **inyectable y sembrada**.
- [ ] **Maquetas en sync (regla):** si el cambio toca la UI de una pantalla de juego (layout, copy, un
  elemento nuevo como la tira de pasos del HUD…), actualizar **también** su maqueta en
  `apps/web/src/screens/mockups/` para que `/mockups/` no se desincronice del front real. Detalle y mapa
  pantalla↔maqueta en `apps/web/src/screens/mockups/CLAUDE.md`.
- [ ] Docs/`Decisiones.md` actualizados si cambió una decisión; glosario respetado.
