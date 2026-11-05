# An Honest Job — Diseño general y arquitectura

> Documento base: **raíces del género** (investigación de *The Traitors* / *El pueblo duerme*),
> **traducción a producto online**, **arquitectura técnica** y **alcance del MVP**.
>
> ⚠️ **Nota de vigencia:** el juego evolucionó a un universo propio, **"An Honest Job"**
> (temática heist). Las **§1–§5** describen el **género genérico** del que partimos (traidores/fieles,
> asesinato, Mesa Redonda, escudo…); para el **diseño actual** usa `Tematica-An-Honest-Job.md`,
> `Mecanica-Huella-Confidente.md`, `Balance-Economia-Recompensa.md` y `Reglas-del-Juego.md`, con la
> **fuente de verdad** de decisiones en `Decisiones.md`. La **§6 (arquitectura)** y la
> **§8 (MVP)** sí están actualizadas a "An Honest Job".
>
> Fecha: 2026-10-25

---

## 1. Resumen ejecutivo

*The Traitors* ("Traidores") es un juego de **deducción social** en el que un grupo oculto
de **Traidores** intenta sobrevivir y eliminar en secreto al resto, mientras los
**Fieles** (mayoría) intentan desenmascarar y expulsar a los traidores mediante votación.
Es la evolución televisiva y "de alto presupuesto" de juegos de salón clásicos como
*El pueblo duerme*, *Mafia* y *Los hombres lobo de Castronegro*.

El objetivo de este documento es triple:

1. **Investigar** el juego y sus raíces tradicionales.
2. **Aprender la dinámica**: roles, fases, ciclo día/noche y condiciones de victoria.
3. **Imaginar su versión online**, con un sitio web actuando como "narrador" e
   intermediario neutral que automatiza la lógica, reparte información secreta y modera
   las votaciones y el chat.

---

## 2. Orígenes: de la hoguera al plató

| Juego | Año / origen | Aportación clave |
|-------|--------------|------------------|
| **Mafia** | 1986, Dimitri Davidoff (URSS) | El núcleo: grupo informado (mafia) vs. grupo desinformado (ciudadanos); ciclo noche/día. |
| **Los hombres lobo de Castronegro** (*El pueblo duerme*) | 2001, des Pallières & Marly | Tematización "pueblo vs. lobos", roles especiales (vidente, bruja, cazador…), 8–18 jugadores, figura del **Narrador**. |
| **The Traitors** | 2021, formato TV (NL → UK, US, AU…) | Capa de **misiones** que construyen un **bote de premio**, **escudos** de inmunidad, **Mesa Redonda** de expulsión, **reclutamiento** de traidores y un **final** con voto de "terminar o seguir". |

**Idea común a todos:** información asimétrica. Un bando sabe quién es quién; el otro debe
inferirlo a partir del comportamiento, las contradicciones y la presión social. Todo el
"motor" del juego es la gestión de esa información oculta — exactamente lo que un sitio
web puede automatizar de forma perfecta e imparcial.

---

## 3. Dinámica del juego (reglas aprendidas)

### 3.1 Roles

- **Traidores (Traitors):** minoría oculta (típicamente 3–4 al inicio). Se conocen entre
  sí. Cada noche "asesinan" a un Fiel. Ganan si llegan al final sin ser descubiertos.
- **Fieles (Faithful):** mayoría. No saben quién es traidor. Ganan si expulsan a todos los
  traidores (o si no queda ninguno al final).
- **Narrador / Máster:** en la versión de salón, dirige las fases, da y pide información,
  y hace cumplir las reglas. **En la versión online, este rol lo asume el sistema.**

### 3.2 El ciclo principal

```
   ┌──────────────────────────────────────────────┐
   │                   DÍA                          │
   │  1. Desayuno: se revela quién fue "asesinado"  │
   │  2. Misión: prueba en grupo → suma al bote     │
   │     (opción de ganar un ESCUDO de inmunidad)   │
   │  3. Mesa Redonda: debate + votación →          │
   │     el más votado es EXPULSADO y revela su rol  │
   └──────────────────────────────────────────────┘
                        ↓
   ┌──────────────────────────────────────────────┐
   │                  NOCHE                          │
   │  4. Los Traidores se reúnen en secreto y        │
   │     eligen a un Fiel para "asesinar"            │
   │  5. (Si solo quedan 2 traidores) opción de      │
   │     RECLUTAR a un Fiel en vez de asesinar       │
   └──────────────────────────────────────────────┘
                        ↓  (se repite)
```

### 3.3 Mecánicas clave

- **Asesinato (noche):** los traidores eligen una víctima que queda eliminada al instante.
  El resto no lo sabe hasta el "desayuno".
- **Escudo / inmunidad:** quien posee un escudo no puede ser asesinado esa noche (pero
  **sí** puede ser expulsado en la Mesa Redonda). Si los traidores atacan a alguien con
  escudo, no muere nadie esa noche.
- **Mesa Redonda (expulsión):** debate abierto y luego **voto individual y secreto**. Los
  votos se revelan en orden y el más votado es expulsado, revelando públicamente si era
  Fiel o Traidor. (Momento de máxima tensión y "giro".)
- **Reclutamiento / seducción:** cuando quedan pocos traidores (p. ej. 2), pueden ofrecer
  a un Fiel unirse a ellos en lugar de asesinar. El Fiel puede aceptar o rechazar (y
  rechazar puede implicar ser asesinado).
- **Bote de premio:** las misiones diarias acumulan dinero/puntos. Es el incentivo
  compartido que mantiene a todos jugando y cooperando… aunque desconfíen.

### 3.4 El final (endgame)

Tras la última Mesa Redonda, los supervivientes votan: **"terminar el juego" o "seguir"**.

- Para terminar se requiere **unanimidad**.
- Si no hay unanimidad, se hace **otra expulsión** y se vuelve a votar.
- Cuando se termina (o quedan solo 2 jugadores) se revelan los roles:
  - **Solo quedan Fieles →** reparten el bote.
  - **Queda algún Traidor →** el/los traidor(es) se lleva(n) **todo** el bote.

> ⚠️ **En "An Honest Job" el endgame cambió:** no hay voto de "terminar/seguir". La partida acaba
> cuando **no queda ningún Buitre** (ganan Honrados), cuando **todos los vivos son Buitres** (ganan Buitres)
> o cuando **quedan solo 2 jugadores** (ganan Buitres). **No** se corta por paridad: mientras quede algún
> honrado y haya >2 vivos, sigue (los buitres engordan su alijo/ranking). El reparto es por ronda y los
> alijos ya están cobrados (ver `Balance §3`, `Reglas §11`, `Decisiones.md §1`).

### 3.5 Condiciones de victoria (resumen)

| Bando | Gana si… |
|-------|----------|
| **Fieles** | Al cierre del juego no queda ningún traidor vivo. |
| **Traidores** | Al menos un traidor sobrevive hasta el final. |

---

## 4. Traducción a un producto online

### 4.1 Principio de diseño: "el sitio web es el Narrador perfecto"

En la mesa física, el Narrador es la única fuente de verdad: conoce todos los roles, da
las instrucciones, y evita trampas. Online, el servidor hace ese papel **mejor**:

- Reparte roles de forma secreta y verificable.
- Envía a cada jugador **solo la información que le corresponde** (vista filtrada por rol).
- Gestiona temporizadores, el **registro público de votos** y el cálculo de resultados sin errores
  ni favoritismos.
- Permite jugar **en remoto y asíncrono** (no hace falta estar en la misma sala).

### 4.2 Modos de juego

**Decisión cerrada: el MVP es ASÍNCRONO / "por días"** (`Decisiones.md §1`). Cada fase dura lo que fije
el host (**~30 min ↔ 1 día**); los jugadores entran cuando pueden. Es nuestro mayor diferenciador y
evita la complejidad de coordinar a todos en vivo.

Los otros modos quedan para más adelante: **síncrono / tiempo real** (replica fiel del programa,
~45–90 min) e **híbrido** (debate asíncrono + ventana en vivo para el ajuste de cuentas).

### 4.3 Experiencia por tipo de usuario

- **Anfitrión (host):** crea la sala, configura nº de traidores, duración de fases,
  misiones activas y tamaño del bote. Comparte un **código / enlace** de sala.
- **Jugador:** entra con el código, recibe su rol en privado, participa en misiones, chat,
  votaciones y (si es traidor) en el "cónclave" nocturno secreto.
- **Espectador** (opcional): quien ha sido eliminado pasa a un chat de "fantasmas" y puede
  ver la partida sin influir — mantiene el enganche de los eliminados.

---

## 5. Flujos funcionales online

### 5.1 Creación y lobby

1. El host crea la sala → el sistema genera un **código corto** y un enlace.
2. Los jugadores entran (sin necesidad de cuenta: basta un nick; cuenta opcional para
   historial y ranking).
3. Al llegar al mínimo de jugadores, el host inicia → el sistema **asigna roles en
   secreto** y notifica a cada uno individualmente.

### 5.2 Fase de noche (traidores)

- El sistema abre un **canal privado solo para traidores** (los Fieles ni lo ven).
- Los traidores debaten y seleccionan víctima; se requiere acuerdo (o voto mayoritario
   entre ellos). Temporizador para evitar bloqueos.
- El sistema registra la víctima pero **no la anuncia** hasta el desayuno.
- Si procede, ofrece el flujo de **reclutamiento** en vez de asesinato.

### 5.3 Fase de día

- **Desayuno:** animación/anuncio de quién fue asesinado (y, en su caso, "el escudo
   salvó a alguien, no hubo víctima").
- **Misión:** minijuego cooperativo que suma al bote. *(En "An Honest Job": el recon "El
   Plano" de día + el golpe "La Bóveda" de noche; la **coartada** se sortea vía una pregunta especial
   del recon, no es un escudo aleatorio suelto — ver `Tematica §4`, `Mecanica §2`.)*
- **Mesa Redonda:** chat de debate con tiempo límite → **votación secreta durante la fase, revelada al
   cerrar** (al vencer el plazo se destapan todos los votos a la vez: se ve a quién votó cada cual de verdad)
   → expulsión del más votado y revelado de su rol. El historial de votos queda registrado y consultable en
   el tablón del detective.
  - Gestión de **empates** (**regla fija, no configurable**): **segunda vuelta** solo entre los empatados;
     si persiste el empate, **azar** entre ellos. Siempre sale alguien. *(Ver `Decisiones.md §1`.)*

### 5.4 Final y cierre

- Al cumplirse la condición de parada (nº de jugadores o voto unánime de "terminar"):
  - El sistema revela todos los roles.
  - Calcula el reparto del bote según el bando superviviente.
  - Muestra un **resumen de la partida** (quién mató a quién, votos, giros) para
     compartir — gran palanca de viralidad.

---

## 6. Arquitectura técnica propuesta

### 6.1 Requisitos no negociables

- **Secreto de la información:** el cliente **nunca** debe recibir datos que su rol no
  pueda ver. Toda la verdad vive en el servidor, que envía vistas filtradas por jugador.
- **Fuente de verdad autoritativa en el servidor:** el cliente solo propone acciones; el
  servidor valida (fase correcta, jugador vivo, voto permitido…) y confirma.
- **Actualización oportuna (no "tiempo real" duro):** como el MVP es **asíncrono**, basta con push
  ligero / SSE / polling para reflejar cambios (voto emitido, fase cambiada, jugador detenido) cuando
  el jugador entra; no hace falta mantener a todos conectados a la vez.

### 6.2 Stack del MVP — DECIDIDO (todo Cloudflare, 2026-10-25)

Elegido tras consultar a especialistas independientes de front/back/infra. El MVP se construye **todo
sobre Cloudflare** (una plataforma, una cuenta, una CLI) por dos razones que pesan en las restricciones
del proyecto: **coste casi nulo con muchas salas dormidas** (escala a cero real) y **gestión por agente**.

| Capa | Decisión | Por qué |
|------|----------|---------|
| Frontend | **React + TypeScript + Tailwind** (PWA móvil) en **Cloudflare Pages** | Un deploy por git; escala a cero; instalable para Web Push. (Next.js vía Pages opcional; SPA si da fricción.) |
| Backend / "El Perista" | **TypeScript en Cloudflare Workers**; **1 sala = 1 Durable Object** (máquina de estados + autoridad) | El DO *es* "El Perista": estado consistente, aislado, hiberna → coste ~0 en reposo. |
| Transiciones de fase | **DO Alarms** (cada sala agenda su propia alarma) | Temporizador por sala sin cron externo; salas dormidas no cuestan CPU. |
| Tiempo real | **Polling** de base + **WebSocket con Hibernation API** para el **chat del ajuste de cuentas y el conclave secreto** | La hibernación mantiene el chat en vivo sin romper el escalado a cero; el resto del juego no necesita más que polling. |
| Persistencia | Estado vivo en **DO Storage**; **D1 (SQLite)** para índice de salas y **Expediente** final | Ambos escalan a cero; D1 integra con Workers y es agent-friendly (SQL). |
| Notificaciones | **Web Push (VAPID)** primario + **email (Resend)** de respaldo | Gratis; email cubre el límite de iOS (push exige PWA instalada). |
| Backups | `d1 export` programado → **R2** | Dump semanal barato desde el día 1. |
| DevOps / gestión | **Wrangler CLI + API de Cloudflare** → operable por **Claude Code** (deploy, migraciones, secretos, logs) | Cumple la restricción de "gestionable por agente / dueña no técnica". |

**Coste:** ≈ $0–1/mes a baja escala (solo el dominio); primer escalón realista ~$5/mes (plan Workers Paid,
probablemente requerido por Durable Objects). *Precios/límites a verificar (2026).*

**Riesgo conocido (producto):** Web Push en iPhone exige instalar la PWA → se mitiga con email + botón de
"compartir enlace". **Regla de oro:** los secretos nunca cruzan la red — cada respuesta es la vista
`serializeFor(jugador)` filtrada por rol (§6.1); el Durable Object encaja con esto y con el modelo unificado
de cuadrilla (§6.4).

*(Supersede el stack genérico anterior —Node/Redis/Postgres/Socket.IO— que describía el patrón general del
género, no esta implementación.)*

### 6.3 Máquina de estados de la sala — "An Honest Job"

Orden canónico del ciclo (coincide con `../ideation/Guia-Rapida-Como-Se-Juega.md`). Hay **dos ventanas con
reloj por ronda** —**NOCHE** y **DÍA**— y el anfitrión temporiza **cada ventana**. Dentro de cada una, las
mecánicas ("pasos") se completan **en orden** antes de que venza el reloj (decidido 2026-10-28; ver
`../Decisiones.md §1` "Modelo de fases: 2 ventanas noche/día").

```
LOBBY → ROLE_ASSIGNMENT → ┌─ NOCHE → DÍA ─┐ → FINISHED
                          └──── (bucle) ───┘

NOCHE = recon → vault → conclave     (planear el plano → dar el golpe → los buitres conspiran)
DÍA   = amanecer → reckoning          (resultado de la noche → voto del ajuste)
```

La **ronda 1 entra directa a la NOCHE** (empieza en `recon`; no hay amanecer previo que mostrar). **Cada
transición de ventana la dispara el servidor** (el Durable Object): o han actuado todos los vivos, o vence la
**DO Alarm** (deadline configurable). El cliente nunca provoca una transición. **Un solo reloj por ventana**;
la única excepción es el `recon`, con **cronómetro interno** (la trivia exige resolverse rápido → suelo de
ruido). **El tablón (lectura) está disponible siempre** salvo en `lobby`/`roleAssignment` (nada que mostrar).

| Ventana / fase | Pasos (en orden) | Acciones permitidas | Resolución al cerrar (servidor) | Sale cuando… |
|---|---|---|---|---|
| **LOBBY** | — | host configura; jugadores se unen por código | registra jugadores; valida mínimo (5) | host pulsa *empezar* y hay mínimo |
| **ROLE_ASSIGNMENT** | — (automático) | — | asigna 🙈 roles (buitres por tabla, vigía) con **RNG sembrado**; buitres se ven | instantáneo |
| **NOCHE** | `recon` → `vault` → `conclave` | `submitRecon` · `chooseWatchTarget` (vigía) · `setCut` (buitre) · `proposeTipOff`/`offerRecruitment`/`respondRecruitment` · `sendChat(conclave)` | **`resolveNight`** (orden abajo) → produce el resultado del amanecer; comprueba fin | todos los vivos actúan **o** deadline |
| **DÍA** | `amanecer` → `reckoning` | `acknowledgeDawn` · `castVote` (**se puede cambiar hasta cerrar**) · `sendChat(general)` | **`resolveDay`**: destapa votos → expulsa al más votado + revela bando 🌐 → desempate (2ª vuelta+azar) → mérito-voto; comprueba fin | todos los vivos votan **o** deadline |
| **FINISHED → Expediente** | — | — | pagos (reparto base+mérito, alijos, confiscación, bono); revela todo 🙈→🌐; vuelca Expediente a D1 | automático |

**Orden de resolución `resolveNight`** (precedencia fija, `../Decisiones.md §1`): 1) **déficit** por cuadrilla
(MVP: banda) · 2) **confidente** (dado por buitre vs prob. de `heatTotal`; caza máx. 1/ronda) · 3)
**reclutamiento** (si queda 1 buitre y disponible) · 4) **resultado del reclutamiento** · 5) **delación**
(solo si no hubo reclutamiento; falla con coartada) · 6) actualizar `heatTotal` (−50 % si ese buitre no robó)
y `stashTotal` · 7) **registra la observación del Vigía** (¿picoteó el vigilado?) para el informe del amanecer.

**El Vigía (misma ronda):** elige objetivo en `recon` (`chooseWatchTarget`) → el vigilado pica o no en
`vault` → recibe el **informe 🔒** en el `amanecer` siguiente (beat privado del amanecer, no pantalla aparte).

**El veredicto del voto** se revela al cerrar el DÍA (todos votaron o deadline): expulsado + bando, con
notificación a todos; ocurre **antes** de que empiece el `recon` de la noche siguiente.

**Notificaciones** (sin secretos): "la sala va a empezar" · "eres Honrado/Buitre" (privado) · "es la hora del
golpe" · "te han ofrecido unirte" · "resultados del golpe" / "te han detenido" · "hora de votar" · "expulsado:
era X" · "partida terminada".

**Bifurcaciones:** (a) si el confidente caza a alguien en la noche, el paso `reckoning` **se salta** (el día
solo muestra el amanecer y vuelve a la noche; el día elimina máx. 1); (b) el **fin de partida** se comprueba
tras `resolveNight` (mostrado en el amanecer) **y** tras `resolveDay`; (c) **reclutamiento** aceptado = sin
baja (alarga la partida); (d) **abandono** (inactivo una ronda entera) lo resuelve el servidor en la
transición. (El antiguo `ENDGAME_VOTE` de "terminar/seguir" queda descartado.)

**Telemetría del cierre de ventana:** cada transición registra **cómo** avanzó —
**`advancedBy: "timeout" | "allActed"`** (venció la DO Alarm vs. actuaron todos los vivos)— en el `eventLog[]`
del Expediente; el agregado por partida (`windowsByTimeout`/`windowsByAction`) alimenta `GameStats` (§6.4). Es
la base de la métrica «% que acaban por tiempo vs. acciones completadas». *(Decisión 2026-10-30, ver
`../Decisiones.md §1 "Analítica de testing"`.)*

### 6.4 Entidades y propiedades — "An Honest Job"

Leyenda de visibilidad: 🌐 **público** · 🔒 **privado** (solo su dueño) · 🙈 **secreto de servidor** (no se
serializa a ningún cliente hasta el Expediente final). Nombres según convención **todo el código en inglés**
(dominio y técnico), sin abreviaturas (decidido 2026-10-27; ver `Convenciones-Desarrollo.md §1`).

#### Duraderas → D1 (SQLite): sobreviven a la partida

- **`User` (cuenta):** `id`; `email` 🔒 (único; login + aviso de respaldo); `emailVerified` 🔒;
  `nickname` 🌐 (nombre **público** del jugador, elegido al registrarse; visible desde el inicio en todas las
  salas — **no** hay alias por partida ni identidad oculta que se revele al final); `createdAt`; `notificationPrefs` 🔒.
  Acceso **sin contraseña** (magic link; **verificación ANTES de entrar**: token válido → entra directo,
  token caducado o sin cuenta → recibe el mail y verifica **antes** de acceder — nadie juega sin validar).
- **`PushSubscription`:** `id`, `userId`, `endpoint`, `keys`, `createdAt` 🔒 (1..n por dispositivo).
- **`RoomIndex`:** `code` (único para unirse), `durableObjectId`, `hostUserId`,
  `status` (lobby/active/finished), `createdAt` — fila ligera para encontrar/listar salas.
- **`Season`:** `id`, `label`, `startsAt`, `endsAt` — temporadas del ranking. MVP: solo el centinela
  `'all-time'` (histórico acumulado). Esquema listo para temporadas sin migrar (`seasonId` ya en las PK).
- **`GameResult`** (hecho de ranking): una fila por **jugador real × partida**, escrita al `finishGame`
  desde el DO. `roomCode`, `userId`, `seasonId`, `role`, `won`, `income` (= `DossierPayout.total`), `stash`,
  `reconHits`, `reconAsked`, `finishedAt`. PK `(roomCode, userId, seasonId)` → **idempotente** (reintento no
  duplica). **Append-only y auditable**: base para recomputar agregados o abrir temporadas. **Los bots no se
  insertan** (solo `userId` que exista en `User`). 🌐 solo **agregado** (vía `PlayerStats`), nunca por fila.
- **`PlayerStats`** (agregado de ranking): una fila por **`(userId, seasonId)`**, por **UPSERT incremental**
  al terminar cada partida (solo si el `GameResult` era nuevo). `gamesPlayed`, `income` (Σ, clave del ranking),
  `loyalGames`/`loyalWins`, `vultureGames`/`vultureWins`, `vultureStash`, `reconHits`/`reconAsked`,
  `lastPlayedAt`. 🌐 Sirve el **ranking público sin login** en una sola lectura (`ORDER BY income DESC`) y la
  **ficha de estadísticas** (ratios derivados en el endpoint). El `nickname` NO se duplica (JOIN `User`) → al
  borrar la cuenta desaparece del ranking. *(Decisión 2026-11-05, ver `Decisiones.md §1 "Ranking general"`.)*
- **`ReconQuestion` (banco de trivia):** `id`, `text`, `options[]`, `correctAnswer` 🙈,
  `category`, `difficulty` — contenido reskineable.
- **`Dossier`** (expediente): snapshot al terminar → `roomId`, `roles`, `alibisByNight`, `recruitments[]`
  (incluidos los **intentos rechazados**), `lookout {who, watched[], skimByNight}`, `payoutsAndRanking[]`,
  `eventLog[]`. 🌐 **solo tras terminar**.
- **`GameStats`** (analítica de testing): **una fila plana por partida**, escrita al `finishGame`, derivada
  del `Dossier` para poder **agrupar métricas con un `GROUP BY`** sin parsear el JSON del Expediente. Campos:
  `roomId`, `finishedAt`, `rounds`, `playerCount`, `vultureCount`, `lookoutActive`, `winningSide`,
  `victoryCondition` (= `endReason`), `reconAccuracyOverall`/`reconAccuracyLoyal`/`reconAccuracyVulture`
  (Σ`reconMerit.hits`/Σ`reconMerit.asked`, global y por bando según `roles` finales), `abandonCount`,
  `abandonRatio`, `windowsTotal`/`windowsByTimeout`/`windowsByAction` (% tiempo vs. acción, agregado por
  partida). **Server-side puro: NUNCA se serializa al cliente** (no pasa por `serializeFor`). *(Decisión
  2026-10-30, ver `Decisiones.md §1 "Analítica de testing"`; lista de métricas en `Pendientes.md §3`.)*

#### Estado vivo → Durable Object de la sala (la verdad autoritativa)

- **`Room`:** `code`, `hostUserId`, `config` { `vulturesCount`, `phaseDuration`, `crewsEnabled`
  (MVP: false), `lookoutEnabled`, y los diales de balance con nombre descriptivo — `lootPerAlivePlayer`,
  `reconLootFraction`, `skimVisibilityThresholdMultiplier`, `confiscatedFraction`, `meritFraction`,
  `reconMeritWeight`, `meritSmoothing` }, `currentPhase`, `roundNumber`, `status`.
- **`PlayerInGame`:** `id`, `roomId`, `userId`; `displayNickname` 🌐 (copia del `nickname` del `User` al
  unirse, por si luego lo cambia; **no** hay alias de ladrón);
  `role` (loyal/vulture) 🙈; `isLookout` 🙈; `status` (alive/detained/expelled/abandoned) 🌐;
  `stashTotal` 🔒 (nunca decae); `heatTotal` 🔒 (**decae −50 % por noche sin robar**, separado del alijo → `Mecanica §2.3`); `informantProbability` 🔒 (ves la tuya; `heat(heatTotal)`);
  `hasAlibiTonight` 🙈; `lastActiveRound`, `connected`;
  `reconMerit {hits, asked}` 🔒; `voteMerit {onVulture, cast}` 🔒 (se cierra al final).
- **`Round`:** `number`, `phase`, `phaseDeadline` (timestamp → DO Alarm).
- **`Heist` (bóveda, por ronda):** `reconTeamScore` 🌐; `vaultBlind` 🌐 (de `skimVisibilityThreshold`);
  `potentialLoot` 🌐; `contributionsByPlayer` 🙈; `cutByPlayer` 🙈 (interno — alimenta
  vigía/confidente/expediente); **`crews[]` = `{expected, contributed, members[]}`** 🌐 (**MVP: una
  sola = toda la banda**; nunca un grupo <2 personas); `totalDeficit` 🌐 (magnitud = suma).
- **`Vote`:** `roundNumber`, `voterId`, `targetId` — **🔒 durante la fase de ajuste (secreto), 🌐 al cerrar**
  (`serializeFor` no revela `targetId` ajeno hasta que vence el plazo; entonces se destapan todos a la vez).
- **Delación / Confidente:** `TipOffEvent` { `roundNumber`, `targetId`, `blockedByAlibi`, `result` }
  (objetivo/resultado 🌐 en amanecer; autores 🙈); `InformantCatch` { `roundNumber`, `caughtId` } 🌐
  (revela buitre). **El confidente no es un jugador**: es la tirada que hace el servidor.
- **`Recruitment`:** `roundNumber`, `targetPlayerId`, `status` (offered/accepted/rejected/noResponse)
  🙈 → 🌐 en el Expediente. **De un solo uso:** un flag de sala `recruitmentUsed` (bool) se activa al pasar a
  `offered` → no se crea otro `Recruitment` en toda la partida (`recruitmentAvailable` lo exige).
- **`ChatMessage`:** `channel` (general / conclave-secret), `senderId`, `text`, `timestamp`. General 🌐;
  conclave 🙈 (solo buitres vivos).
- **`EventLog`:** `roundNumber`, `phase`, `type` (skim, tipOff, informant, vote, expulsion,
  recruitment, alibi, abandon…), `payload`, `timestamp`, `visibility` — base del **tablón** (solo lo
  público/revelado) y del **Expediente** (toda la verdad, al final).
- **`NotificationQueue`:** avisos pendientes (`userId`, `type`, `channel`, `status`) → Web Push / email.

### 6.5 Antitrampa y moderación

- Votos y acciones **solo aceptados** del jugador autenticado para esa sala/fase.
- Canal secreto de **buitres** cerrado a los **honrados** por **autorización de rol en el servidor**
  (no por ocultar en el cliente).
- Límite de tiempo y de reconexión; **abandono** (inactivo una ronda entera) = fuera, resuelto por el
  servidor en la transición (buitre que abandona pierde todo; esa ronda **sí se vota**).
- Rate limiting en el chat; filtros básicos de toxicidad.

### 6.6 Filtrado de información oculta (seguridad)

Cómo garantizamos que los datos 🙈 **nunca** llegan al navegador de un honrado, incluso si no se presenta:

1. **El Durable Object es el único que tiene la verdad.** Los campos 🙈 viven solo en el servidor; el cliente es tonto.
2. **Toda respuesta se construye con `serializeFor(jugador)`:** el DO proyecta solo lo que el rol+fase de ese
   jugador puede ver. Los secretos **no se envían ocultos ni cifrados: directamente no están en los bytes**.
3. **Es independiente de la presencia.** La ausencia solo dispara *defaults en el servidor* (honrado
   auto-aporta; no responder a un reclutamiento = rechazo); nunca implica enviar secretos al cliente.
4. **WebSocket filtrado por conexión:** el DO sabe a qué jugador pertenece cada socket; al difundir (chat,
   "cambió la fase", "entró un voto") filtra por destinatario. Un honrado nunca recibe el conclave.
5. **Las notificaciones no llevan secretos** ("te toca votar", no "Ana es Buitre").
6. **Barrera en compilación:** tipos TypeScript separados para la *verdad* (solo servidor) y la *vista del
   jugador* (lo serializable), para que un secreto no se cuele por despiste.

En una frase: **si un dato no debe verse, no sale del Durable Object.**

---

## 7. Diferencias y oportunidades frente a la mesa física

| Reto en vivo | Solución / ventaja online |
|--------------|---------------------------|
| Se necesita un Narrador fiable y presente | El servidor narra, sin errores ni filtraciones. |
| Difícil llevar el registro de quién votó a quién | Voto **público** registrado y consultable ronda a ronda, sin trampas. |
| Hay que estar en la misma sala | Juego remoto, incluso asíncrono por días. |
| Los eliminados se aburren y se van | Chat de "fantasmas" + rol de espectador. |
| Las misiones físicas requieren materiales | Minijuegos digitales infinitos y variados. |
| No queda registro de la partida | Log completo → resumen compartible y ranking. |

**Nuevas oportunidades:** estadísticas personales ("% de partidas como traidor
sobrevivido"), ligas y torneos, personalización de roles especiales (vidente, médico…),
integración de **vídeo** para el factor "leer la cara", y partidas públicas con
emparejamiento.

---

## 8. Alcance de un MVP (primera versión)

**Incluir:**
- **Cuentas mínimas** (email + nickname, magic link con **verificación antes de entrar**) para identidad persistente y notificaciones.
- Salas con código, lobby y asignación secreta de roles.
- Ciclo completo **RECON → NOCHE → AMANECER → AJUSTE**: aportación/tajada, delación, dado del confidente,
  **ajuste de cuentas con voto PÚBLICO** y revelado del expulsado.
- Chat general + **canal secreto de buitres (conclave)**, con **chat en vivo** en el ajuste y el conclave.
- Condiciones de victoria y **Expediente** final con revelado de toda la verdad y ranking.
- **Modo asíncrono / por días** (decisión cerrada — ver `../Decisiones.md` §1), 6–12
  jugadores, con la **ventana del ajuste de cuentas** por jornada; 1 misión sencilla (trivia).
- **Notificaciones** de turno/fase (Web Push + email de respaldo).
- **Tablón del detective:** historial consultable de **pistas públicas** (votos, delaciones, déficit
  por ronda, recon **por jugador**, estado de la banda) — hace jugable la deducción en asíncrono.
  Muestra solo huellas reveladas, nunca la verdad oculta (ver §6.6 y
  `../ideation/Deduccion-Sabotaje-Minijuegos-Ideacion.md` §2.3).
- **Reclutamiento** ("comprar a un honrado") y **la coartada** (sorteada vía pregunta especial del
  recon). *(Reclutamiento CERRADO: solo con 1 buitre vivo, opcional, sustituye a la delación; si
  reclutas repartes el botín — ver `Decisiones.md` §1.)*
- **Cuadrillas** (2–3 jug., seleccionables por el host) → **POST-MVP** (el MVP corre siempre sin cuadrillas,
  con el modelo ya preparado — ver §6.4). **Vigía** opcional sí entra en el MVP.

**Dejar para después:**
- Bote con dinero real (empezar con puntos simbólicos).
- Coartadas avanzadas, roles especiales; el **soplo de rebalanceo** del Confidente.
- Modo síncrono en tiempo real, vídeo.
- **Torneos y temporadas** del ranking (el **ranking general + ficha de ladrón** ya está implementado —
  2026-11-05, ver `Decisiones.md §1`; el esquema queda preparado para temporadas, pero el cierre/rotación y
  los torneos se dejan para después).

---

## 9. Riesgos y consideraciones

- **Equilibrio del juego:** la proporción buitres/honrados es crítica. Usamos una **tabla conservadora por
  tramos** (`../ideation/Configuracion-Equilibrio-MVP.md §2`: +1 buitre cada ~4 jugadores, 5–20; √N quedó solo
  de referencia), con el **confidente**, el **Vigía** y la **coartada** como diales, y una diana de
  ~40 % de victoria de los Buitres que **emerge** de la curva de captura (ver `../ideation/Balance-Economia-Recompensa.md`
  y `../ideation/Configuracion-Equilibrio-MVP.md`). Debe medirse y recalibrarse con datos.
- **Colusión fuera de la plataforma:** jugadores que se comunican por otro canal. Mitigable
  en partidas públicas con desconocidos; inevitable entre amigos (y parte de la gracia).
- **Experiencia de los eliminados:** diseñar para que "morir pronto" no sea frustrante.
- **Dinero real = regulación:** si el bote es monetario, entra en terreno de apuestas/
  sorteos con implicaciones legales. Empezar sin dinero real.

---

## 10. Conclusión

*The Traitors* es, en esencia, *El pueblo duerme* con una capa de producción: misiones,
bote, escudos y un final dramático. Su mecánica central — **información asimétrica
gestionada por un árbitro neutral** — encaja de forma natural en una web: el servidor es
el Narrador ideal, capaz de repartir secretos, moderar votaciones imparciales y permitir
jugar en remoto, en vivo o por días.

Un **MVP** centrado en el ciclo noche/día, la Mesa Redonda y el canal secreto de traidores
captura el 90% de la diversión con una complejidad razonable, dejando el bote real, los
roles especiales y lo social/competitivo para iteraciones posteriores.

---

## 8. Chat en vivo (WebSocket + Hibernation)

El chat en vivo es la **única** parte en tiempo real del MVP (el resto es polling). Hay **dos canales**,
cada uno activo en su ventana:

- **`conclave`** (🙈) — de **noche**, en el paso `conclave`: **solo buitres vivos**. Jamás llega a un honrado
  ni a un jugador caído.
- **`general`** (🌐) — **canal persistente, accesible TODA la partida** (decisión de producto 2026-11-05, ver
  `Decisiones.md §1`): **envían todos los jugadores de la sala, vivos y eliminados** (detenidos/expulsados/
  abandonos). Los eliminados **charlan pero no votan ni actúan** (el veto está en las acciones, no en el chat).
  El **voto sigue siendo secreto**. Modelo de tiempo real para no romper el anti-objetivo "WS solo en ajuste/
  conclave": el general va por **polling en frío** la mayor parte de la partida y **solo sube a WebSocket en
  vivo durante el ajuste de cuentas** (el `reckoning`); fuera de esa ventana, los mensajes se leen/escriben por
  el endpoint REST de chat con polling (TanStack Query). Así una sala en `night`/espera sigue **escalando a
  cero** aunque el canal esté "abierto".

Se implementa con la **Hibernation API** nativa de Durable Objects (sin dependencias): el runtime puede
descargar el DO entre mensajes y re-despertarlo al llegar uno, de modo que una sala con el chat abierto pero
inactiva **no consume**. Encaja con "escala a cero".

### Protocolo (contrato en `packages/contract/src/chat.ts`)

- **Cliente → servidor** (`clientChatMessage`, validado con zod): `{ type:"chat", channel, text (1..500) }`
  o `{ type:"ping" }` (keepalive).
- **Servidor → cliente** (`ServerChatEvent`): `{ type:"history", channel, messages }` al conectar ·
  `{ type:"chat", message }` al difundir · `{ type:"pong" }` · `{ type:"error", code, message }` con
  `code ∈ { rate_limited, not_allowed, bad_message }` (dirigido **solo** al socket que lo provocó).
- **`ServerChatMessage`** `{ id, channel, senderId, senderNickname, text, timestamp }` — **sin secretos**:
  `senderNickname` es público; no lleva rol ni ningún campo 🙈.

### Upgrade y resolución de identidad

El Worker expone `GET /room/:code/ws` con cabecera `Upgrade: websocket`. Resuelve la **sesión por cookie**
(401 si no hay), y reenvía el upgrade al DO con `new Request(request, { headers })` (preserva el WebSocket)
**inyectando** `X-User-Id`/`X-User-Nickname` ya verificados —el mismo patrón que el resto de operaciones de
sala—. El DO acepta el socket (`ctx.acceptWebSocket`) y guarda `{ userId, nickname }` en el attachment
(`serializeAttachment`); al conectar envía el `history` de los canales que ese usuario puede ver.

### Filtrado por conexión (la regla de oro — §6.6.4)

El canal secreto se cierra por **autorización de rol en el servidor**, nunca ocultando en el cliente:

- El DO sabe qué `userId` hay detrás de cada socket (attachment) y consulta su **rol/estado reales en el
  estado vivo** (`RoomState`) en cada decisión.
- **Permiso de envío** (`canSendToChannel`): `conclave` solo si **buitre vivo** y la sala en `night/conclave`;
  `general` para **cualquier jugador de la sala, vivo o eliminado, en cualquier fase** (relajado 2026-11-05 —
  antes exigía vivo + `day/reckoning`). El veto a eliminados vive en las **acciones** (`castVote`,
  `proposeTipOff`, etc.), **no** en el chat. Si no procede → `{error:"not_allowed"}` solo a él. *(Los tests de
  permisos deben cubrir: eliminado SÍ envía al general en cualquier fase; eliminado NO al conclave.)*
- **Filtro de destinatarios** (`canReceiveChannel`): al difundir se itera `ctx.getWebSockets()` y se comprueba
  socket a socket; el `conclave` solo se difunde a **buitres vivos**. Es **independiente de la fase**: un
  honrado nunca "recibe" el conclave aunque reconecte más tarde.
- La lógica de permiso es **pura** (`apps/server/src/chat/permissions.ts`), cubierta por tests unitarios
  exhaustivos (buitre vivo/caído, honrado vivo/caído, fase/step correctos e incorrectos).

### Rate-limit

Ventana deslizante **por socket** (máx. **5 mensajes / 10 s**), con los timestamps recientes en el
attachment. Al exceder → `{error:"rate_limited"}` solo a ese socket. Lógica pura en
`apps/server/src/chat/rate-limit.ts` (Antitrampa §6.5).

### Menciones (`@nick` / `@all`) → notificaciones (contrato para backend)

Las menciones en el `general` disparan una **notificación dirigida** (Web Push + email de respaldo), por
encima del canal de chat; reutilizan la tubería de `Notificaciones.md`.

- **Parseo en el servidor (autoridad):** el DO extrae las menciones del `text` recibido **él mismo** (no se
  fía del cliente) resolviendo `@<nick>` contra el roster de la sala. Guarda en `ServerChatMessage` un campo
  público `mentions: userId[]` (sin secretos: son nicks públicos) para que el cliente pinte los chips.
- **`@nick`** → notifica **solo** a ese `userId` (kind nuevo `chatMention`, sin filtrar texto sensible: el
  general es público). Si el nick no resuelve o es una **cuenta borrada**, no hay mención ni notificación
  (queda como texto plano).
- **`@all`** → notifica a **todos** los jugadores de la sala (kind `chatMentionAll`). **Autorización en el
  servidor:** en el **MVP solo el `hostId`** (y los avisos de `perista`) pueden emitir `@all`; de cualquier
  otro emisor se **ignora** la expansión a "all" (se trata como texto). *(Límite de frecuencia/throttle de
  `@all` y posible apertura a todos los jugadores = parámetro a calibrar, `Pendientes.md`.)*
- Las menciones también notifican a **jugadores eliminados** (siguen en el chat). Un mismo mensaje con varias
  menciones **coalesce** en una notificación por destinatario.
- Lógica de parseo/autorización **pura y testeable** (junto a `permissions.ts`); el **envío** lo hace la capa
  de notificaciones ya existente. *(Pendiente de implementación — ver `Pendientes.md §6.5`.)*

### Catch-up por historial

Cada canal mantiene un historial en `ctx.storage` recortado a los **últimos ~50** mensajes. Al (re)conectar,
el jugador recibe el historial de **solo** los canales que su rol/estado actuales le permiten ver (el filtro
de elegibilidad se aplica en el momento de conectar). Así, reconectar no destapa secretos.

### Tests

- **Integración (WS reales en el pool `@cloudflare/vitest-pool-workers`)** — `apps/server/test/chat-ws.test.ts`:
  un honrado NO recibe el conclave, un buitre vivo SÍ, el rate-limit corta, el texto vacío/malformado se
  rechaza, el `ping→pong`, el catch-up por historial y el 401 sin sesión.
- **Unitarios de la lógica pura** — `apps/server/test/chat-permissions.test.ts`: permisos por canal (todas las
  combinaciones rol×estado×fase), rate-limit y recorte del historial.

---

## Fuentes

- [The Traitors — Wikipedia](https://en.wikipedia.org/wiki/The_Traitors)
- [Round Table — The Traitors Fandom](https://thetraitors.fandom.com/wiki/Round_Table)
- [Los hombres lobo de Castronegro — Wikipedia (ES)](https://es.wikipedia.org/wiki/Los_hombres_lobo_de_Castronegro)
- [Reglas y objetivos: Los Hombres Lobo de Castronegro (PDF)](https://www.quejuegosdemesa.com/wp-content/uploads/2019/01/hombres-lobo-de-castronegro.pdf)
- [MRob87/mafia-web — GitHub](https://github.com/MRob87/mafia-web)
- [AlecM33/Werewolf — GitHub](https://github.com/AlecM33/Werewolf)
- [davidchilin/werewolves_game — GitHub](https://github.com/davidchilin/werewolves_game)
- [Developing a Real-time Werewolf Game with React × WebRTC (note.com)](https://note.com/f4samurai/n/n4dc1334208c6?hl=en)
