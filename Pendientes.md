# An Honest Job — Pendientes y tareas

> **Archivo de estado para retomar el proyecto.** Reúne lo que queda **ABIERTO**: decisiones por cerrar (§2),
> parámetros a calibrar (§3), próximos pasos (§4), temas a vigilar (§5) y frentes antes de construir (§6),
> con mi recomendación y dónde se discute cada cosa. Incluye el **índice maestro de documentos (§0)**.
> **Empezar siempre por aquí.**
>
> **Decisiones ya CERRADAS** (log histórico con fecha + porqué) → `Decisiones.md §1`.
>
> Numeración de secciones **estable entre los dos archivos**: §0 y §2–§6 aquí; **§1 en `Decisiones.md`**.
> Última actualización: 2026-10-30

## 0. Índice de documentos del proyecto

> **Estructura:** este archivo (raíz) es la **fuente de verdad** de las decisiones; el **diseño del juego**
> vive en `ideation/` y las **decisiones técnicas** en `tecnico/`. Cada carpeta tiene su `CLAUDE.md`.

**Diseño del juego** (`ideation/`) — se actualiza con cada decisión:

| Documento | Contenido |
|-----------|-----------|
| `ideation/Reglas-del-Juego.md` | **Manual del jugador** (estilo reglamento de mesa): mecánica y normas, por temas. |
| `ideation/Guia-Rapida-Como-Se-Juega.md` | **Manual del jugador, cronológico**: el juego desde cero en el orden en que ocurre (reconocimiento → golpe → resultado → voto). |
| `ideation/Tematica-An-Honest-Job.md` | Temática: pitch, glosario mecánica→tema, ciclo, roles, tono. |
| `ideation/Mecanica-Huella-Confidente.md` | La Bóveda, tajada, huellas, confidente, coartada (núcleo mecánico). |
| `ideation/Balance-Economia-Recompensa.md` | Matemática del balance: economía por ronda, alijo, reparto base+mérito. |
| `ideation/Configuracion-Equilibrio-MVP.md` | Nº de buitres/roles por tamaño de sala + spec JSON. |
| `ideation/Recon-El-Plano-Generacion.md` | Recon = **briefing procedural** (dossier ficticio + preguntas por operadores): esquema de datos, operadores MVP/post-MVP, anti-repetición, coste ~0. |
| `ideation/Contenido-Recon-Packs.md` | **Contenido del recon:** 22 contextos del golpe, pools (universales + temáticos) y plantillas de pregunta por operador; pack #1 completo. |
| `ideation/Deduccion-Sabotaje-Minijuegos-Ideacion.md` | Ideación: fuentes de deducción, tablón, motores de minijuego. |

**Decisiones técnicas** (`tecnico/`):

| Documento | Contenido |
|-----------|-----------|
| `tecnico/Traidores-Online-Diseno.md` | Diseño técnico: arquitectura/stack, máquina de estados, modelo de datos, filtrado de info oculta, cuentas. |

**Investigación** (`ideation/investigacion/`) — archivada; fundamenta decisiones pero no cambia con ellas:

| Documento | Contenido |
|-----------|-----------|
| `ideation/investigacion/Equilibrio-Deduccion-Social-Investigacion.md` | Estudios académicos: quién gana y cómo equilibrar. |
| `ideation/investigacion/Competidores-Analisis.md` | Competidores, lecciones y hueco de mercado. |

---

## 2. Decisiones ABIERTAS (pendientes de cerrar)

### Para el MVP
1. ✅ **CERRADA (2026-10-29) — Nombre internacional + metáfora de los traidores.** Resuelta con el renombrado
   a **_An Honest Job_** → **opción (b)**: se mantienen los **Buitres** y se elige un nombre **sin rata**, así
   que el acoplamiento buitre↔rata queda **descartado** (el nombre no usa ningún animal). Ver §1 "Renombrado
   de marca → *An Honest Job*".

7. ✅ **CERRADA (2026-11-08) — Recon alternativo «La Combinación».** Integrado en el juego (opción de sala
   Mezcla / Solo El Plano / Solo La Combinación) junto con la coartada por papeletas. Ver §1 "La Combinación
   entra en el juego". *A calibrar en playtest:* tasa de fallo honrado con 60 s / 8 intentos (§3).

8. ✅ **CERRADA (2026-11-10) — Recon alternativo «La Huida» (carrera).** Integrada en el juego (opción
   Solo La Huida; Mezcla sortea los tres a partes iguales). Ver §1 "La Huida entra en el juego" y
   `ideation/Recon-El-Plano-Generacion.md §11`. *A calibrar en playtest:* `GETAWAY_ROW_GAP_END_MS` (§3).

9. 🟡 **EN PRUEBA (2026-11-11) — Explicar el juego (guía + interfaz que se explica sola).** Decidida e
   implementada la fase 1 (§1 "Explicar el juego: prioridades"; detalle en `diseno/Explicar-El-Juego.md`).
   **Falta:** validarla en el próximo playtest con las 3 preguntas de su §7 y decidir si hacen falta las
   piezas de su §6 (briefing en tarjetas, menos jerga, partida de práctica con bots).
   **Abierto aparte:** `config.vulturesCount` viaja al cliente en `RoomView` pese a estar marcado 🙈 y a la
   decisión de no mostrar el nº de buitres (la UI no lo pinta) → revisar con `serializeFor`.

> El **reclutamiento** (lo último de mecánica que quedaba) quedó **cerrado** el 2026-10-25 → ver §1.
> Siguiente paso de build: arquitectura/modelo de datos (§4).

### Post-MVP (se cierran más adelante / con datos)
2. **Índice de "ventaja de los Buitres" (2ª curva del confidente):** qué señales y con qué peso. *(Mecanica §5.1)*
3. **Soplo de rebalanceo: frecuencia y ambigüedad** (acotar a 2/3, con/sin motivo, cada cuánto). *(Mecanica §5.2)*
4. ✅ **CERRADA (2026-11-05) — Ranking general + ficha de estadísticas por jugador.** Implementado:
   **ranking público sin login** (top 10 por **ingresos acumulados**, umbral ≥3 partidas, con "línea del
   jugador") + **ficha de stats** (ingresos, partidas, media, % picoteado como buitre, % victorias leal/buitre,
   % acierto recon). Modelo híbrido en D1 (`GameResult` + `PlayerStats`, preparado para temporadas). Ver §1
   "Ranking general persistente".

### Mejoras posibles (anotadas, sin planificar)
5. **Rasgos de jugador ligeros** (El Cerebro / El Músculo) — color sin complejidad. *(Tematica §6)*
6. **Rangos difusos del umbral de recon** (el MVP es binario). *(Mecanica §2.1)*

> *(El "reparto por mérito entre honrados" ascendió al MVP el 2026-10-25 → §1.)*

---

## 3. Parámetros a CALIBRAR con datos (no decidir a ojo)

> El Perista (servidor) registra cada partida; estos valores se afinan con el histórico.
>
> **Valores de arranque consolidados** (puntos de partida, fijados 2026-10-27) en
> `ideation/Diales-Motor-Arranque.md`; este §3 es la referencia de **qué** se calibra y **por qué**.

- **`a` = ratio de tajada** (alijo medio / botín). Punto de partida: **≈ 0,2** → objetivo de
  victoria de los Buitres ≈ **40 %**. *(Balance §3, §5)*
- **`f` = fracción confiscada** al detenido: **≈ 0,4–0,5**. *(Mecanica §4)*
- **Curva de captura** `c(s) = s/(wW + fs)` (= la **tirada** de cada noche) y **tope de tajada**
  `s_máx = wW/(1−f)`: usar como punto de partida y ajustar. *(Mecanica §3)*
- **Nº de buitres por tamaño de sala** (tabla ≈ √N): *(Configuracion-Equilibrio-MVP.md)*
- **Pendiente de la curva de captura** (cuánto sube `c(s)` por unidad de tajada) y nitidez de las
  pistas blandas por nivel de calor.
- **Velocidad de enfriamiento del calor** (confidente). Punto de partida: **−50 % por noche sin robar**
  (vida media ~1 noche → una tajada normal "fría" en ~2 noches; un pelotazo tarda más). Enfriar más lento
  endurece; más rápido, más indulgente. Se recalibra junto con `c(s)` para sostener la diana ~40 %.
  *(Mecanica §2.3)*
- **Índice de ventaja de los Buitres (2ª curva)** y su umbral de disparo del soplo: señales y pesos
  (honrados delatados, tajada total, buitres detenidos, rondas). *(Mecanica §5.1)*
- **Frecuencia máx. y ambigüedad del soplo de rebalanceo** (acotar a 2/3, con/sin motivo). *(Mecanica §5.2)*
- **`c` = puntos de botín por jugador vivo y RONDA** (`V_ronda = c·N_vivos`). *(Balance §3)*
- **`ρ` = fracción del botín de ronda que aporta el recon** (`ρ = 1/5` de partida). *(Balance §3)*
- **`m` = multiplicador del umbral de recon** (`U = m·T/N`). Punto de partida: `m = 1,5`; subirlo da
  más margen al despiste honrado en trivia difícil. *(Mecanica §2.1)*
- **Cronómetro + dificultad del recon = suelo de ruido.** El objetivo **no** es la comodidad sino una
  **tasa de fallo/incompletado de los honrados ≈ 20–30 %** (ventana ~17–37 % para N=8/T=2 que hace la bóveda
  *a ciegas* **alcanzable con sabotaje pero no por defecto**; derivación en Recon §9.1). Punto de partida
  **~10 s/pregunta** (bajado desde 20) + esqueleto con más inferenciales; **medir la tasa de fallo real** y
  ajustar timer/dificultad hasta la ventana. Co-calibra con `m` (umbral recon). La **pregunta
  especial de la coartada se elige TOTALMENTE AL AZAR** (uniforme, sin sesgo de dificultad): con el acierto
  en ~70–80 % quedan candidatos de sobra para el sorteo. Fijar también el **nº de atributos activos** por
  dossier (≫5). *(Recon §8–§9.1)*
- **`primaFuga` = prima del bono de golpe limpio.** Punto de partida: **0,30 (30 %)**. Además, dos
  supuestos de la proyección a validar con datos: **1 eliminación/ronda** (define cuántas rondas se
  "ahorran") y si la **ronda extra por no-reclutamiento** se valora al roster actual (elegido) o al más
  bajo. **La ronda extra solo aplica si el reclutamiento era posible** (partida de ≥2 buitres); en partidas
  de 1 buitre no se añade (ver §1 "Reclutamiento = comeback-only"). Como el bono sube `E_hon`, afinar junto con `a`/`p_T`. *(§1, Balance §7)*
- **Reparto honrados base/mérito.** Puntos de partida: **50 % base / 50 % mérito**; dentro del mérito,
  **50 % recon / 50 % voto**; **suavizado** `k ≈ 3` pseudo-cuentas hacia la media. Afinar con datos para que
  premie al buen detective sin frustrar a quien cayó pronto ni permitir inflar la tasa jugando poco. *(§1, Balance §6)*
- **Objetivo global:** `E[recompensa | buitre] ≈ E[recompensa | honrado]`.
- **La diana (~40 % victoria de los Buitres) es fija; el punto de partida NO.** Sin ayuda los ladrones
  ganan más (~65 %, estudios), así que se **empuja** con confidente/Vigía/nº de buitres y se
  **calibra por tramo de nivel / lobby** (casual vs. experto). *(Balance §4)*

### 3.1 Analítica de testing — métricas por partida (`GameStats`)

> Para mirar métricas agregadas desde el primer día de testing se escribe **una fila plana por partida** en D1
> al terminar (entidad **`GameStats`**, derivada del Expediente), consultable con `GROUP BY` vía
> `wrangler d1 execute`. Server-side puro, **nunca se serializa al cliente**. *(Decisión 2026-10-30 en
> `Decisiones.md §1 "Analítica de testing"`; esquema en `tecnico/Traidores-Online-Diseno.md §6.4`.)*

- **Dimensiones de agrupación:** `playerCount` (N) · `lookoutActive` (Vigía sí/no) · `winningSide` (bando
  ganador) · `victoryCondition` (= `endReason`: `vulturesEliminated`/`vulturesMajority`/`twoLeft`/`massAbandon`).
- **% acierto de recon — global, de honrados y de buitres:** Σ`reconMerit.hits`/Σ`reconMerit.asked`, partido
  por bando con los `roles` finales. *(Señal de balance clave: destapa buitres que fallan el recon a propósito
  para sabotear.)*
- **Ratio de abandono:** `abandonCount/playerCount` (eventos `abandon` del `eventLog`). *(Reglas §10)*
- **% por tiempo vs. acciones completadas — dos niveles (ambos):** por **ventana/fase** se guarda
  `advancedBy: "timeout"|"allActed"` en el `eventLog`; el **agregado por partida**
  (`windowsByTimeout`/`windowsByAction`) va en `GameStats`.
- *Dato nuevo a capturar:* el `advancedBy` de cada cierre de ventana en `advanceStep` (lo demás ya se registra).

#### 3.1.b Propuesta de analíticas (partida + uso) — 🟡 PENDIENTE de que la dueña decida (2026-11-07)

> Notas de la propuesta discutida el 2026-11-06. **Nada decidido ni implementado aún**: al cerrarla, registrar
> en `Decisiones.md §1`, corregir la entrada "Analítica de testing" (ver desajustes) y quitar de aquí.

**Desajustes encontrados en el código (2026-11-06)** — la decisión del 2026-10-30 decía que casi todo "ya se
capturaba", pero:
- **`GameStats` y `advancedBy` NO están implementados.** Al terminar solo se escriben `GameResult` +
  `PlayerStats` (ranking; `persistIfFinished` en `apps/server/src/index.ts`).
- **No existe `eventLog`** y el **Expediente no se persiste en D1** → el detalle por ventana no tiene dónde vivir.
- **Abandono:** solo se abandona en el lobby; nada marca `status = "abandoned"` en partida → el ratio daría siempre 0.
- **`endReason` real** (`packages/rules/src/dossier.ts`): `vulturesEliminated` / `loyalsEliminated` /
  `vulturesOutnumber` / `unknown`. **No existen** `massAbandon` ni `twoLeft` (los docs están desfasados).
- **`RoomIndex.status`** solo pasa a `active`/`closed`; nunca a `finished`.
- **Cada partida que acaba sin `GameStats` pierde sus datos de balance** (el estado del DO es efímero) → prioridad.

**Propuesta (sin herramientas externas de analítica ni cookies):**

| Pregunta | Fuente | Trabajo |
|---|---|---|
| ¿Está equilibrado? (bando ganador, recon por bando, N, Vigía) | `GameStats` (1 fila/partida) | nuevo |
| ¿Las fases cierran por tiempo o porque todos actuaron? | `advancedBy` + **detalle por ventana en una columna JSON** de `GameStats` | nuevo |
| ¿Se desengancha gente a media partida? | **vivos que no actuaron al cerrar cada ventana** (proxy del abandono; sale del mismo detalle) | nuevo |
| Salas creadas → empezadas → terminadas | `RoomIndex` + `GameStats` (añadir `startedAt`) | consulta + campo |
| Altas, jugadores activos, repetición | `User.createdAt` + `GameResult` | solo consultas |
| Visitas a la web, dispositivo, país | **Cloudflare Web Analytics** (sin cookies, gratis) | activarlo |

- **`GameStats` también llevaría** `realPlayerCount`/`botCount` (para excluir partidas de prueba con bots) y la
  duración de fase (para comparar ritmos). **Sin `userId`** y nunca se serializa al cliente.
- **Privacidad:** actualizar `tecnico/Privacidad-y-Datos.md` (inventario) y la política (`legalContent.ts`, Web
  Analytics); incluirlo en la revisión legal ya pendiente (§6.1).
- **Consulta:** skill **`/metricas`** con SQL fijo y solo lectura (la dueña pide el informe sin escribir SQL).
  Un panel web, cuando haya volumen (mejora futura).
- **Descartados:** GA / PostHog (proveedor nuevo + aviso de consentimiento; contradicen la política actual) y
  Workers Analytics Engine (más stack sin necesidad a este volumen).
- **Limitaciones asumidas:** sin datos retroactivos (cuenta desde el despliegue); altas/activos históricos
  **bajan al borrar cuentas** (si hicieran falta exactos: contadores anónimos semanales); "activo" = terminó
  una partida.

**Orden propuesto:** (1) captura — `advancedBy` + detalle por ventana + `GameStats` + `startedAt` (un PR a
`dev` con tests y migración D1) · (2) lectura — `/metricas` + Web Analytics · (3) docs — decisiones,
corrección de la entrada del 2026-10-30 y textos de privacidad.

**Decisiones abiertas de la dueña:**
1. ¿Encajan las métricas de **uso** de la tabla? ¿Falta alguna (p. ej. invitaciones, permisos de push y su efecto)?
2. ¿Medir el desenganche con **"no actuó en la ventana"** en vez de un abandono real en partida? *(Recomendado:
   no cambia las reglas y mide lo habitual en asíncrono, dejar de actuar sin avisar.)*
3. ¿Puede **`/metricas` leer la D1 de producción** (solo `SELECT`)? Sin ello, los informes solo ven staging.

---

## 4. Próximos pasos sugeridos

> **✅ HECHO (2026-10-27) — wireframes de detalle que faltaban** en `diseno/Wireframes-Pantallas-Clave.md`:
> **Reveal de rol (S8, §E)** ⚡ · **Recon / El Plano (S10, §F)** · **Oferta de reclutamiento (S14, §G)** ⚡ ·
> **Amanecer (S16, §H)** ⚡. Todas con el **mini "cómo se juega" por rol** y la tabla de 🌐/🔒/🙈 por rol.
> Con ellas el frente `diseno/` de wireframes queda cubierto para las pantallas densas (§A–§H).
> *Pendiente menor:* retro-aplicar el dibujo del chip "¿Cómo se juega?" en las §A–§D ya hechas (hoy va
> referenciado por string, no dibujado en su ASCII).

> **Diseño conceptual del MVP cerrado** y **stack decidido** (todo Cloudflare — ver §1 y Diseno §6.2). Toca construir.

1. ~~**Scaffolding del proyecto Cloudflare**~~ ✅ **hecho 2026-10-28** (ver §1 "Andamiaje del monorepo"):
   monorepo pnpm con `apps/web` + `apps/server` (Worker + DO `GameRoom`) + `packages/{rules,contract}`,
   Vitest/Biome/CI, verificado en verde. Rama `scaffold/cloudflare-monorepo` (pendiente merge). *Sigue
   pendiente:* integración git de deploy (Pages/Workers Builds) y D1 real.
2. **Contrato de tipos/API** ✅ **v1 congelado 2026-10-28** (ver §1): `packages/contract` con fases, vistas
   `serializeFor` y acciones zod. **Capa 1 de la máquina de estados ✅ hecha 2026-10-28** (ver §1 "Máquina de
   estados — esqueleto"): estado-verdad + transiciones puras (`lobby→roleAssignment→(night→day)*`) + primer
   `serializeFor` real + DO Alarms, en `packages/rules` y el Durable Object. *Falta (capas siguientes):*
   asignación de roles (RNG sembrado), mecánicas (recon/vault/conclave/voto), `resolveNight`/`resolveDay`,
   fin de partida, **modelo de datos D1** (índice de salas, Expediente) y auth real.
3. Vistas **filtradas por rol** (`serializeFor`) y la separación **registros visibles** / **expediente**.
4. **Chat en vivo** (WebSocket + Hibernation) para el ajuste de cuentas y el conclave; **Web Push + email**; polling para el resto.
5. Primer motor (**La Bóveda**) con su registro de huellas; luego **banco de preguntas** de trivia (El Plano),
   marcando la **pregunta especial** de la coartada — contenido reskineable.

### Plan por capas del backend (máquina de estados) — orden sugerido

Cada capa = **un PR pequeño**, con CI en verde y tests (reglas puras ~100 %, filtrado de secretos obligatorio):

- ~~**Capa 1 — Esqueleto**~~ ✅ **hecha 2026-10-28** (ver §1): transiciones puras + DO Alarms + `serializeFor` real.
- ~~**Capa 2 — Asignación de roles**~~ ✅ **hecha 2026-10-28** (ver §1 "Asignación de roles (capa 2)"): en
  `roleAssignment`, `assignRoles` asigna **buitres por la tabla** (derivados de N + Vigía) + **vigía** (si
  aplica) con **RNG inyectable y sembrado** (semilla guardada → reproducible/auditable; tests con semilla
  fija). Reveal privado por rol vía `serializeFor`, como **paso `reveal`** de la 1ª noche. Config del host en
  asíncrono = solo **duración + Vigía**.
- **Capa 3 — Noche (mecánicas + `resolveNight`):** pasos `recon → vault → conclave`; acciones `submitRecon`,
  `chooseWatchTarget`, `setCut`, `proposeTipOff`, `offerRecruitment`, `respondRecruitment`; resolución **en
  orden** (déficit → confidente → reclutamiento → delación → `heat`/`stash` → observación del vigía). Recon con
  cronómetro interno; generación del dossier (contrato en `ideation/Recon-El-Plano-Generacion §8`).
  Troceada en sub-PRs:
  - ~~**PR1 — Recon**~~ ✅ **hecho 2026-10-28** (ver §1 "Noche · Capa 3 · PR1"): generación del dossier +
    `gradeRecon` + armazón de la noche (`step` guardado, `HeistState`, canal `op:"action"`, `alarm`).
  - ~~**PR2 — Bóveda económica**~~ ✅ **hecho 2026-10-28** (ver §1 "Noche · Capa 3 · PR2"): `setCut`, déficit,
    `stash`, `heat`, `informantProbability` + orquestación por pasos (`recon→vault→conclave`).
  - ~~**PR3 — Confidente**~~ ✅ **hecho 2026-10-28** (ver §1 "Noche · Capa 3 · PR3"): `resolveInformant` —
    tirada `c(s)` por buitre, máx. 1 cazado/ronda, confiscación, aviso privado; compuesto con `resolveVault`.
  - ~~**PR4 — Conclave**~~ ✅ **hecho 2026-10-28** (ver §1 "Noche · Capa 3 · PR4"): delación (mayoría) +
    coartada (sorteo en recon, bloquea delación) + reclutamiento (1 buitre, de un solo uso).
  - ~~**PR5 — Vigía**~~ ✅ **absorbido en Capa 4 · PR6** (el informe se entrega en el amanecer).
- **Capa 4 — El Día + fin de partida.** Troceada en sub-PRs:
  - ~~**PR6 — El Día (mecánicas)**~~ ✅ **hecho 2026-10-29** (ver §1 "Día · Capa 4 · PR6"): amanecer + Vigía +
    ajuste de cuentas (`castVote` secreto/cambiable → expulsión, empates) + orquestación unificada noche/día.
  - ~~**PR7 — El Tablón (`BoardView`)**~~ ✅ **hecho 2026-10-29** (ver §1 "Día · Capa 4 · PR7"): `timeline` de
    eventos + déficit y votos por ronda + `op:"board"`.
  - ~~**PR8 — Fin de partida + Expediente**~~ ✅ **hecho 2026-10-29** (ver §1 "Día · Capa 4 · PR8"): fin (§11)
    + reparto base+mérito + bono de golpe limpio + `DossierView` + `phase:"finished"`.
  - *Pendiente de la capa:* volcado del Expediente a **D1** (resto de la Capa 5) — ver abajo.
- **Capa 5 — Persistencia D1 + auth:** **auth adelantado ✅ (2026-10-28, ver §1 "Auth magic link + capa D1"):**
  D1 + `User`/`RoomIndex`/tokens/sesiones, magic link con verificación antes de entrar, y el DO ya usa el
  `userId` verificado (se eliminó el de confianza del cuerpo). *Falta de esta capa:* volcado del **Expediente**
  a D1 y backups (`d1 export` → R2).
- **Frontend — vertical "login + lobby" 🔨 en marcha (2026-10-28, ver §1 "Frontend — vertical slice"):** cliente
  `apps/web` (React+TS+Tailwind+shadcn, PWA) de la cadena identidad → magic link → crear/unirse → lobby (polling)
  → empezar, contra el backend ya existente. Test vertical de esa parte antes de las capas 3–4.
- **Transversal (cuando encaje):** **chat en vivo** (WebSocket + Hibernation) en conclave/ajuste; **Web Push +
  email**; **integración git de deploy** (Pages/Workers Builds) y entornos reales.

---

## 5. Dudas / temas a vigilar en playtest

- **El "coaster" (jugar a perder)**: comprobar que la confiscación parcial `f` basta para que
  siga temiendo la redada. Ajustar `f` si no.
- **Buitres no alineados**: la tajada de uno roba al otro → la UI del cónclave nocturno necesita
  negociar/declarar tajadas, no solo delatar. Vigilar fricción. *(Balance §4)*
- **Abandonos** en asíncrono: sustituciones / auto-skip desde el día 1. *(Competidores §3.2)*
- **Dinero real = regulación**: mantener solo puntos hasta decidir. *(Diseno §9)*
- **Sensación de dilución** del honrado: validar que el marcador individual + reparto por mérito
  la curan. *(Balance §6)*
- **Incentivos perversos del mérito con voto público:** premiar la puntería de voto podría empujar al
  "piling-on" sobre el buitre obvio, o a votar poco para no ensuciar la tasa. Calibrar el peso y vigilar. *(§1)*
- **Las dos curvas del confidente se retroalimentan:** la delación pública de la curva A
  (buitres detenidos) alimenta la curva B (índice de ventaja). Vigilar que B **no doble-cuente**
  un desequilibrio que A ya está corrigiendo sola → podría sobre-ayudar a los honrados. *(Mecanica §5.1)*
- **Mostrar la probabilidad exacta de que te pillen aplana el juego óptimo:** el buitre listo
  picoteará justo hasta su "máximo seguro" cada noche. Es autorregulación deseada, pero si se vuelve
  demasiado mecánico, aplicar el fallback de **difuminar el medidor**. *(Mecanica §2.2)*
- **Umbral de recon `m = 1,5` puede quedar corto con trivia difícil:** si en grupos casuales la
  bóveda acaba "a ciegas" demasiado a menudo por despiste honrado (no por sabotaje), **subir `m`**
  (1,75–2). *(Mecanica §2.1)*
- **El confidente sustituye al voto ese día = captura aleatoria en vez de deliberación:** validar que
  no frustra (los honrados pierden su votación esa jornada aunque ganan un buitre confirmado). Si
  molesta, estudiar dejar el voto *además* de la caza. *(Mecanica §2.2)*
- **Eliminados que opinan en el chat (decidido 2026-11-05, §1):** ahora los caídos **escriben en el general**
  (sin votar). Vigilar que un eliminado **no distorsione el debate** (p. ej. un honrado detenido "limpiando" su
  nombre o señalando al buitre que sospechaba, o un buitre expulsado enturbiando). Si desequilibra, estudiar
  límites (silenciar a los eliminados durante la ventana de voto, o un sub-hilo aparte). *(§1 "Chat general…")*
- **Abuso de `@all` / notificaciones (decidido 2026-11-05, §1):** en el MVP solo el host emite `@all`; vigilar
  que no sature con notificaciones y afinar el **throttle**; decidir con datos si se abre a todos los jugadores.
- **Cuadrillas (post-MVP, opción del host, 2–3 jug.):** en el MVP (cuadrillas **desactivadas**) o con **pocos
  jugadores**, el déficit **no localiza** (solo magnitud) → la deducción recae en recon + votos +
  delaciones + contradicciones + confidente (+ Vigía). Cuando se implementen, validar que la UX **recomiende
  activarlas** en bandas medianas y que degraden bien al final de partida. *(Deduccion §5, Tematica §4.1)*
  **Confirmado en playtest (2026-11-11):** los jugadores no ven el déficit como pista («alguien robó, pero
  puede ser cualquiera»). La UI deja de venderlo como pista (`diseno/Explicar-El-Juego.md §1`); queda
  abierto si el MVP necesita **más fuentes de deducción** sin esperar a las cuadrillas.

---

## 6. ANTES DE CONSTRUIR — frentes abiertos (checklist)

> Inventariado el 2026-10-25. Etiquetas: 🔴 bloquea un MVP jugable/publicable · 🟡 en paralelo · 🟢 post-MVP.
> El **esqueleto técnico** (repo+git, proyecto Cloudflare, estructura `app/`, tooling, CI, máquina de estados
> vacía) NO depende de estos frentes y puede ir primero o en paralelo. Subagentes definidos en `.claude/agents/`.

### 6.1 Legal y privacidad 🔴 (→ subagente `legal-privacidad`)
- Recogemos datos personales: **email, nickname, IP/logs, endpoints de push** → aplica **RGPD + LOPDGDD** (España).
- Definir **responsable del tratamiento** (¿persona o empresa?). Base legal (consentimiento para email/notificaciones).
- Redactar **política de privacidad** y **términos de uso**; **borrado de cuenta** (borrado real) y **retención**.
- **Encargados** (Cloudflare, Resend): firmar DPA; **ubicar D1 en la UE** (residencia estricta quizá add-on de pago → verificar).
- **Menores:** consentimiento digital a los 14 en España → **age gate** (14+) y enfoque para menores.
- **Anuncios (post-MVP):** CMP/consentimiento de cookies antes de ads personalizados.

### 6.2 Marca, tono y diseño (UX) 🔴 (→ subagentes `diseno-marca` y luego `frontend-pwa`)
- ✅ **Briefing de encargo redactado (2026-10-26):** `diseno/Briefing-Identidad-y-Marca.md` — contexto, posicionamiento, personalidad, universo de inspiración (Heist / Ocean's Eleven / Ahora me ves / El Golpe / neo-noir), tono de "El Perista", pantallas a dirigir, restricciones y naming/dominio. Carpeta **`diseno/`** (sin acento, como `tecnico/`) creada con su `CLAUDE.md`.
- ✅ **Identidad v1 APROBADA (2026-10-27)** (ver §1): **logo** + **favicon/app-icon** y **sistema de diseño**
  (paleta/tokens hex para Tailwind+shadcn, tipografía Big Shoulders Display / Inter / IBM Plex Mono, AA).
  Detalle en **`diseno/Identidad-Visual.md`**; assets en `diseno/assets/`. **Pendiente (no bloquea v1):**
  variantes de logo (horizontal/monocromo) y **nombre internacional**.
- Identidad: nombre en pantalla, **logo, paleta, tipografía**, iconos, avatares de ladrón.
- **Guía de tono** (voz de "El Perista"; jerga heist).
- **Wireframes/flujo** por pantalla (lobby, recon, bóveda, amanecer, voto, tablón, chat, expediente) + home "¿qué me toca AHORA?".
- Sistema de diseño (tokens Tailwind/shadcn); **accesibilidad**; mobile-first.
- **Assets y licencias** (ilustraciones/iconos). · ✅ **i18n decidido (2026-10-27):** **ES + EN** en el MVP por
  **locale del navegador** (`es*`→ES, resto→EN), **sin selector** (ver §1); strings en `diseno/i18n-Strings.md`.
- **Siguiente:** ejecutar el briefing (equipo externo o subagente `diseno-marca`); elegir nombre comercial internacional.

### 6.3 Reglas y números concretos 🔴 (→ subagente `motor-reglas`)
- ✅ **Valores de arranque fijados (2026-10-27)** — todos los diales en `ideation/Diales-Motor-Arranque.md`
  (`lootPerAlivePlayer=10.000`, `a`, `f`, `ρ`, `m`, `μ`, `β`, `k`, `primaFuga`, curva `c(s)`, fase **10 min** por defecto; ver §1/§3). A calibrar con datos.
- ~~Tabla de nº de buitres por tamaño de sala; mín./máx. jugadores~~ ✅ **resuelto 2026-10-27** (ver §1: tabla
  5–20 conservadora, Vigía desde N≥8). ✅ **Duración de fase — v2 (2026-11-05): presets 5 min · 10 min · 15 min · 1 h · 4 h · 8 h, por defecto 10 min** (antes default 8 h / presets hasta 48 h; ver §1). Preset de 2 min solo en dev.
- ~~Empates en el voto~~ ✅ **resuelto 2026-10-27** (ver §1: segunda vuelta + azar). ~~¿El host juega?~~ ✅ **resuelto 2026-10-27** (siempre juega, sin modo árbitro). Sigue abierto: comportamiento en **salas muy pequeñas** (3–4); **poderes de host** si el host abandona (traspaso); reconexión/sustituciones; experiencia del **eliminado** (sigue viendo la partida — ¿chat de fantasmas en MVP?).

### 6.4 Contenido 🟡 (→ subagente `contenido`)
- **Packs de recon (El Plano) — NO un banco de preguntas.** El recon es **briefing generado por procedimiento**
  (ver §1 "Recon 'El Plano' = briefing generado por procedimiento", 2026-10-27), así que `contenido` **no** autora
  preguntas sueltas sino **packs**: contextos del golpe, roles, pools (universales + capa temática) y **plantillas
  de texto por operador**, en `ideation/Contenido-Recon-Packs.md`. *(Capa temática hecha: packs 1, 2, 3, 4, 5, 6,
  8, 9, 10, 16; faltan 7, 11–15, 17–22.)* La lógica de la **"pregunta especial" de la coartada** la marca el
  **generador**, no el contenido. → **El generador del recon (operadores, guardas, anti-repetición, `serializeFor`
  sin `correctAnswer`) es trabajo de `motor-reglas`/`backend-cloudflare`, NO de `contenido`** (contrato en
  `ideation/Recon-El-Plano-Generacion.md §8`). *(Esto reemplaza la antigua idea de "banco de trivia": no hay banco.)*
- **Copys** del juego (con el tono de 6.2). *(El "pool de alias" se eliminó: identidad = nick del usuario; ver §1.)*

### 6.5 Técnicos pendientes 🟡 (→ subagente `backend-cloudflare`)
- **Dominio** (único coste recurrente; necesario para email DKIM/SPF, marca, ads).
  - ✅ **COMPRADO (2026-10-29): `honestjob.app` en Cloudflare Registrar.** Dominio canónico del proyecto; ver §1
    "Dominio canónico = `honestjob.app`" (cómo se despliega pro: Worker único + Custom Domain) y
    `tecnico/Entornos-y-Despliegue.md §C`. El objetivo previo `anhonestjob.com` y los candidatos de abajo
    (`ratcrew`/`ratheist`/`theinsidejob.io`/`getinside`…) quedan **descartados**. **Pendiente:** adjuntar el
    Custom Domain al Worker de producción y verificar `honestjob.app` en Resend (DKIM/SPF); renombrar el **repo
    de GitHub** (`insidejob`) es independiente.
  - **Research de disponibilidad hecho (2026-10-26, vía RDAP; detalle en `diseno/Briefing… §10.1`).** Palabras cortas sueltas en `.com` **agotadas**. Candidatos **libres** (a confirmar precio/marca): `themole.io`, `heistly.io`, `perista.io`, `thefence.io`, `honorthieves.com`+`.io`, `skimorsplit.com`, `loyalorgreedy.com`, `nocleanhands.com`. **Pendiente:** elegir nombre → verificar precio → registrar.
  - **Candidatos favoritos (línea "grupo + traición", verificado por `whois` 2026-10-27):** **`ratcrew`** (*crew* = grupo · *rat* = traidor; dos palabras globales fáciles para no nativos y coherente con el verbo `ratOut` del glosario) — `.io` **libre**, `.com` ocupado, `.gg`/`.game` sin verificar. **`ratheist`** (traición + golpe) — `.com` **y** `.io` **libres**. Alternativa con `.com` exacto: `crewofrats.com`+`.io` (más largo). *(Nota: RDAP resultó NO fiable para `.io`/`.gg` —devuelve 404 hasta para dominios registrados—; usar `whois` para esos TLDs.)* **Tensión a decidir:** los traidores son **Buitres** (`vulture`), no ratas → ver pregunta abierta en §2 (¿migrar la metáfora a ratas?). **Pendiente:** cerrar nombre → verificar precio/`.gg`/`.game` → registrar.
  - **Candidato favorito SIN rata (no toca la identidad buitre; verificado por `whois` 2026-10-27):** **`theinsidejob.io`** (libre) — *inside job* = "el golpe lo da alguien de dentro": dice el juego entero (banda con traidores dentro), término heist universal, clarísimo para no nativos y **no mete animal que choque con los Buitres**. Es el favorito del camino "mantener identidad v1" (opción (b) de §2.1). Otros libres de esa veta: `dirtybirds.io` (ave/buitre, tono ligero), `heistandseek.io` (pun deducción), `themole.io` (el topo/infiltrado), **`getinside.io`** (corto, *"get inside"* = infiltrarse; `getinside.gg`/`getinsidejob.io` también libres; `.com` ocupado; `.app` sin verificar). *(El repo de GitHub se renombró a **`insidejob`** el 2026-10-28; la dueña aún NO ha cerrado el nombre al 100 % — §2.1 sigue abierta.)*
- 🟡 **Alineado del renombrado pendiente (anotado 2026-10-29).** Dos frentes que NO entran en el renombrado de
  marca a *An Honest Job* (ver §1) y se abordan por separado:
  1. **Nombre legacy "Traidores Online":** placeholder anterior y distinto de *Honor entre Ladrones*. Incluye el
     fichero `tecnico/Traidores-Online-Diseno.md` (+ sus refs) y la terminología genérica *traidores/fieles* que
     varios docs usan **a propósito** como "género del que partimos" (= Buitres/Honrados). Decidir si se limpia
     y hasta dónde (el framing genérico de `§1–5` de ese doc es intencional).
  2. **Identificadores internos de infra** (tienen coste de despliegue, no es solo texto): Worker `honor-server`,
     D1 `honor-db`, clave `honor:pendingRoom`, **repo de GitHub** `insidejob` y remoto `…/traidores-online.git`.
     *(El remitente de email ya está alineado: `login@honestjob.app`.)* Decidir si se alinean a `honestjob-*`
     de forma deliberada **antes de crear los recursos de producción** (renombrar Worker/D1 ya desplegados no es
     gratis; las skills `test-local`/`stop-local` referencian `honor-db`/`honor-server`).
- ✅ **Git + GitHub resuelto (2026-10-26):** ya es repo git con remoto `git@github.com:CrisBlasco/traidores-online.git` (SSH) y `gh` autenticado (cuenta `CrisBlasco`, scope `repo`).
- ✅ **Auth resuelto (backend) (2026-10-28):** formato de token **cerrado** (opaco + hasheado SHA-256; magic
  link de un solo uso 24 h; sesión ≈ 2 semanas por cookie HttpOnly) e implementado en D1 — ver §1 "Auth magic
  link + capa D1" y `tecnico/Auth-y-Datos.md`. *Falta en producción:* provisionar D1/Resend reales y residencia
  UE (frente `legal-privacidad`).
- **Chat general siempre accesible + menciones (decidido 2026-11-05, §1) — ✅ (a), (b) y (e) hechos el
  2026-11-08 (botón 💬 + drawer + polling REST; ver §1); quedan (c) y (d):** (a) **relajar
  `canSendToChannel('general')`** para permitir envío de **vivos y eliminados en cualquier fase** (el veto a
  eliminados vive en las acciones, no en el chat); (b) modelo de tiempo real **polling en frío + WS solo en el
  ajuste** (que el general no rompa el "escala a cero"); (c) **parseo de `@nick`/`@all` en el servidor** (campo
  `mentions` en `ServerChatMessage`) con **autorización de `@all` solo al host**; (d) **notificaciones de
  mención** (`chatMention`/`chatMentionAll`) sobre la tubería de `Notificaciones.md`; (e) endpoint REST de chat
  con polling para fuera de la ventana de WS. Detalle en `tecnico/Traidores-Online-Diseno.md §8`.
- **i18n Fase 2 — códigos de error en server/packages (decidido 2026-11-05, §1):** la Fase 1 ya keyeó el
  texto que posee el frontend y añadió una salvaguarda (`i18n-guard.test.ts`). Falta que **server
  (`apps/server/src`, ~37 errores + ~8 notificaciones push/email) y packages (`contract`/`rules`, ~29
  `throw`/zod `.refine`)** dejen de devolver **español crudo** que la UI pinta vía `error.message`. Enfoque:
  contract define un **enum de códigos** estables; rules/server lanzan **códigos** (no prosa); `ApiError`
  lleva `code`; el cliente traduce con `t("ui.error.<code>")`. Incluir las notificaciones (locale del
  destinatario). Hasta entonces, esos mensajes se ven en español.
- **Antiabuso/moderación:** spam de salas, bots, **toxicidad en chat** y contenido de usuario (nicks) → ¿moderación/reporte en MVP?
- **Entornos** (dev/preview/prod) + secretos; **Sentry**; backup/restore.

### 6.6 Orden recomendado
Congelar **contrato (tipos/API) + números (6.3)** → **motor + backend** en paralelo → **frontend** (tras contrato + diseño 6.2) → **contenido** (tras tono) → integrar. Legal (6.1) en paralelo, obligatorio antes de recoger emails en producción.
