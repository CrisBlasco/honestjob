# Recon "El Plano" — generación procedural del briefing (diseño)

> **Qué es:** cómo se construye la fase de **reconocimiento (El Plano)** — en vez de trivia genérica, un
> **briefing/dossier ficticio generado por procedimiento** y preguntas **derivadas** de esos datos.
>
> **Para:** subagentes `contenido` (pools + packs + copys) y `motor-reglas`/`backend-cloudflare`
> (generador + operadores como funciones puras). Fuente de verdad de decisiones: `../Decisiones.md`.
> Complementa el "efecto botín/umbral" del recon en `Balance §3` y `Mecanica-Huella-Confidente.md §2.1`.
>
> **Estado:** formato y enfoque **decididos (2026-10-27)**; esquema y operadores aquí son el **esbozo del
> pack #1** (a refinar por `contenido`). Fecha: 2026-10-27.

---

## 1. Decisión de formato

**El recon NO es trivia de cultura general. Es un briefing del golpe, ficticio y único por partida,
generado por el servidor; las preguntas se derivan de esos datos.** Motivos:

- **Temático** ("El Plano" = el plano del golpe): preguntas sobre plantilla, horarios, claves, tallas…
- **Justo:** no premia saber geografía; todos leen el mismo plano → gana quien lo **procesa** mejor.
- **No googleable:** los datos son inventados → en asíncrono (fases de hasta un día, con navegador al
  lado) **no se puede buscar la respuesta**. Esto, en un juego por días, es casi decisivo.
- **Coste ~0 en partida:** generación **procedural** (código puro), **sin LLM por partida** (ver §7).

**Decisiones de formato (MVP):**
- **Un dossier nuevo por ronda** (cada noche = un golpe nuevo = un plan nuevo → contenido fresco).
- **El Plano queda VISIBLE mientras se responde** (prueba de lectura/comprensión, no de memoria),
  apoyado en **preguntas inferenciales** (que no se resuelven copiando un dato) y un **cronómetro suave**.
  *(Alternativa B — estudiar y ocultar = prueba de memoria — descartada para el MVP: en asíncrono es
  trampeable con notas/capturas. Queda como dial calibrable si el playtest lo pide.)*
- **8 empleados por dossier · 5 preguntas POR JUGADOR** (decidido 2026-10-27). Las tandas son **por
  usuario** (mismo dossier, preguntas distintas) → en asíncrono con chat **evita que se copien las
  respuestas** (compartir *datos del plano* es lícito —es visible—; copiar *respuestas*, no). Ver §8.
- **Cronómetro ajustado a un objetivo de FALLO, no a la comodidad.** El recon debe dejar un **suelo de
  ruido** —que los honrados fallen/no lleguen lo bastante— para que un Buitre pueda **sabotear a cubierto**
  y no cantar en el tablón (recon por jugador). Punto de partida **~10 s/pregunta** (bajado desde 20) +
  esqueleto sesgado a **inferenciales**; se calibra a la **tasa de fallo** (§9/§9.1), no al reloj. El
  *cuándo* se juega sigue siendo asíncrono (deadline en horas); el timer solo corre una vez que empiezas.

---

## 2. De dónde sale la variedad (no es un banco de preguntas)

El error a evitar: pensar que hacen falta **miles de modelos de pregunta**. No. Hace falta:

> **Pocos *operadores* de pregunta genéricos × muchos *atributos* × muchas *entidades*.**
> Lo que se autora es **O(operadores)** (≈ media docena); las preguntas distintas que emergen son
> **O(operadores × atributos × entidades)** = miles, gratis.

Y la clave contra la predecibilidad — distinguir dos cosas:

- **Forma predecible** ("puede caer una comparación de horas"): casi inofensiva; no te dice *qué* memorizar.
- **Objetivo predecible** ("siempre preguntan el color del coche"): **esto sí** rompe el juego.

La palanca que mata el objetivo-predecible es **el ratio**: **exponer muchos hechos y preguntar por un
subconjunto aleatorio**. Si el dossier tiene ~20 datos y se preguntan 5 al azar, "saber en qué fijarse"
no sirve → hay que **absorberlo todo**. Cuantos más atributos frente a preguntas por ronda, menos
cacheable.

---

## 3. Esquema de datos — pack #1 "Oficinas corporativas" (Grupo Vantor)

El dossier es **dato estructurado** (no texto libre): ~6–8 **empleados**, cada uno con atributos tipados,
más relaciones y un par de salas. El **tipo** de cada atributo decide qué operadores aplican.

| Atributo (empleado) | Tipo | Ejemplo | Operadores que admite |
|---|---|---|---|
| `nombre` / `apellido` | identificador | Karen Cuilla | referencia de entidad |
| `departamento` | categórico | Finanzas, IT, Seguridad, RRHH, Dirección, Limpieza | lookup, inverso, filtro, recuento, excepción |
| `horaEntrada` / `horaSalida` | ordenable (hora) | 06:00 / 14:00 | + comparar, superlativo, derivado |
| `planta` | ordenable (entero) | 1–8 | + comparar, superlativo |
| `tallaUniforme` | ordenable (ordinal) | S/M/L/XL | + comparar, recuento |
| `claveOrdenador` | opaco (string) | `vantor22` | lookup, inverso |
| `cocheModelo` / `cocheColor` | categórico | Seat León / gris | lookup, inverso, filtro |
| `matriculaParcial` | opaco | `…7KD` | lookup, inverso |
| `nivelTarjeta` | ordenable | 1–3 | + comparar, superlativo |
| `antiguedadAnios` | ordenable | 1–20 | + comparar, superlativo |

**Relaciones:** `reportaA` / `jefeDe` (jerarquía), `familiar` (hija/hijo/cónyuge → nombre: Karen→hija
Lucía), `compañeroDe` (mismo departamento). **Entidades secundarias (opcional):** `Sala {nombre, planta,
códigoPuerta}`.

> **Reskin:** otros packs (casino, museo, banco, laboratorio…) = **cambiar los pools y las etiquetas de
> atributo**; el esquema de tipos y los operadores se reutilizan tal cual.

---

## 4. Operadores de pregunta

Cada operador es una **consulta genérica** sobre el dossier (función pura), con una **guarda de validez**
que garantiza **una única respuesta correcta**. Los **distractores** se toman del **mismo dossier** (otros
valores del mismo atributo), con **mismo formato** para que no haya "soplo" por la forma.

### 4.1 MVP — arrancar con estos 4

| Operador | Ejemplo | Guarda de validez |
|---|---|---|
| **Lookup** (entidad → atributo) | ¿Cuál es la clave de Carmen? | la entidad tiene ese atributo |
| **Lookup inverso** (atributo → entidad) | ¿Quién conduce el Seat León gris? | **exactamente una** entidad con ese valor |
| **Comparar** (orden entre dos, atributo ordenable) | ¿Quién sale antes, Roberto o Karen? | **sin empate** |
| **Salto relacional** (entidad → relación → valor) | ¿Cómo se llama la hija de Karen? | la relación **existe y es única** |

Con 4 operadores sobre un esquema ancho ya hay cientos de preguntas no repetitivas.

### 4.2 Post-MVP — se añaden SIN tocar lo demás

> **Deja constancia (a petición, 2026-10-27):** el set de operadores es **extensible**. Añadir un operador
> nuevo **no** requiere reescribir contenido ni preguntas: es una función pura más con su guarda, y el
> generador la incorpora al sorteo. Candidatos:

| Operador (post-MVP) | Ejemplo | Guarda |
|---|---|---|
| **Superlativo / recuento** | ¿Quién sale el último? ¿Cuántos van de talla L? | extremo/conteo único e inequívoco |
| **Filtro / conjunción** | ¿Qué empleado de IT conduce un coche gris? | **exactamente un** match |
| **Excepción / negación** | ¿Quién **no** entra a las 06:00? | **exactamente una** excepción |
| **Multi-salto relacional** | ¿Qué coche tiene el jefe de Roberto? | cadena de relaciones válida y única |
| **Derivado / temporal** | ¿Cuántas horas trabaja Carmen? (salida − entrada) | cálculo determinista |
| **Espacial** | ¿En qué planta está la sala de servidores? | entidad `Sala` presente |

Añadir operadores es también una palanca **anti-repetición** a futuro (más formas, menos patrón).

---

## 5. Anti-repetición y dificultad

- **Esqueleto ligero por ronda** (p. ej. 1 lookup + 1 comparar + 1 relacional + 1 filtro/…): da ritmo y
  controla la dificultad…
- …pero con **objetivos sorteados** sobre el abanico ancho de atributos, y **penalizando los pares
  `(operador, atributo)` usados en rondas recientes** → no se repite "siempre el color del coche" ni
  dentro de la partida ni entre partidas.
- **Ratio exponer ≫ preguntar** (§2) como garantía principal de que hay que leerlo todo.
- **Diales de dificultad:** dato titular vs. dato enterrado, nº de distractores, cronómetro, proporción de
  **inferenciales** (comparar/filtro/relacional pesan más que el lookup directo).

---

## 6. Enganches con el resto del juego

El briefing es un **reskin del "motor de trivia"** ya decidido (`Deduccion §4`) — no un motor nuevo. Alimenta
sin cambios:

- **`reconTeamScore`** 🌐 → el umbral de bóveda clara/a ciegas (`tajadaVisibilityThreshold = m·T/N`).
- **El quinto del botín** (`reconBotinFraction`, ρ) proporcional a aciertos (`Balance §3`).
- **La coartada:** **papeletas = aciertos** de cada jugador → sorteo ponderado (`drawAlibi`, `alibi.ts`).
  *(2026-11-07: sustituye a la «pregunta especial»; hasta la integración el código aún marca una `especial`.)*
- **Mérito-recon `R`** por jugador (`reconMerit {hits, asked}` → reparto, `Balance §6`).
- **`correctAnswer` 🙈:** el servidor lo conoce **porque generó el dato** (nunca se serializa al cliente).

---

## 7. Coste y arquitectura (por qué es sostenible)

- **Generación en el Worker / Durable Object:** ensamblar el dossier = muestrear pools con una semilla →
  **microsegundos, sin llamadas externas, escala a cero.** Cumple la restricción de coste casi nulo.
- **Sin LLM en partida.** El LLM, si acaso, es **herramienta de autoría offline** para **engordar los pools
  una sola vez** (revisado) → agent-friendly, coste de runtime = 0.
- **Operadores = funciones puras** con sus guardas → **100 % testeables** (encaja con la convención de
  testing: reglas puras ~100 %). El trabajo real está aquí (guardas robustas), no en escribir preguntas.
- **Moderación:** pools **vetados** evitan el riesgo de un LLM libre soltando nombres reales u ofensivos.
- **i18n:** plantillas de operador = cadenas con huecos, fáciles de localizar (ES en el MVP).
- **Persistencia:** el dossier + su verdad (respuestas) vive en **DO Storage** de la sala (pequeño) o se
  regenera desde la semilla.

---

## 8. Algoritmo de generación (contrato para quien implementa)

> Para `motor-reglas`/`backend`. Todo **función pura** (reproducible con un `seed`), ejecutado en el
> Durable Object de la sala. El cliente **nunca** recibe `correctAnswer` ni el flag `especial` (🙈).

**Entradas:** `pack` {`roles[]` (marcando los **ÚNICOS**: Director, Jefe de Seguridad…), `plantaLabel`,
`plantaRange`, `poolSalas[]`, `poolsTematicos[]`, `objetivoDelGolpe`}; `poolsUniversales` (nombres,
apellidos, horasEntrada/Salida, tallas, vehículos, colores, matrículas, niveles, antigüedad, `codePatterns`,
tiposRelacion); `config` {`numEmpleados = 8`, `preguntasPorJugador = 5`, `opcionesPorPregunta = 4`
(comparar = 2), `timerPorPreguntaSeg = 10`, `esqueleto[]`, `seed`}; `jugadores[]`; `historialReciente`
(pares `(operador, atributo)` de rondas previas).

**Paso 1 — Dossier (verdad de la ronda, ÚNICO y compartido por toda la sala) 🙈**
1. `numEmpleados` empleados con **nombre+apellido únicos**.
2. Asignar roles cubriendo los **roles únicos exactamente una vez**; el resto repartidos.
3. Muestrear atributos: entrada, salida, planta ∈ `plantaRange`, talla, nivel, antigüedad; **clave** con un
   `codePattern` (todas con el **mismo formato** → sin soplo); **vehículo** = modelo+color+matrícula (la
   combinación resulta **única por persona**).
4. Relaciones: ≥1 `familiar` (persona→nombre), jerarquía coherente (`reportaA`/`jefeDe`), ≥1 `compañeroDe`.
5. 3–5 `salas` del `poolSalas`, cada una con su planta.
6. **Registrar la unicidad por atributo** (qué valores aparecen una sola vez) → lo usan las guardas del
   Paso 2. Sembrar **variación** suficiente (p. ej. que las horas de salida no sean todas iguales) para que
   haya objetivos elegibles.

**Paso 2 — Una tanda de `preguntasPorJugador` POR CADA jugador 🙈**
Por jugador, recorrer el `esqueleto` barajado (p. ej. `[lookup, lookup, comparar, relacional, lookupInverso]`):
- **a. Operador** = el del slot.
- **b. Objetivo elegible** = (entidad / atributo / par) cuya **guarda del operador PASA** en este dossier y
  cuyo par `(operador, atributo)` **no se usó ya en esta tanda** (penalizado si está en `historialReciente`);
  elección al azar ponderada. *Guardas:* `lookupInverso` y "¿quién {valor}?" → **valor único**; `comparar`
  → **sin empate**; `relacional` → **relación existe y es única**.
- **c. Respuesta correcta** = leída del dossier.
- **d. Distractores** = `opcionesPorPregunta − 1` valores **distintos del mismo atributo** (mismo formato),
  del dossier (si faltan, del pool universal), todos ≠ correcta. `comparar` = binario (las 2 entidades).
- **e. Validar:** exactamente una correcta; distractores únicos e incorrectos. Si falla → reelegir objetivo
  (reintentos acotados; si el operador no tiene objetivos elegibles, sustituir por otro del set).
- **f. Guardar** `{operador, atributo, texto, opcionesBarajadas, correctAnswer 🙈, dificultad}`.

> **Preguntas por usuario** (mismo dossier, tandas distintas) = defensa anti-copia. Compartir *datos del
> plano* es lícito (es visible); copiar *respuestas* no sirve porque las preguntas difieren.

**Paso 3 — Pregunta especial (coartada) 🙈** — *⚠️ superado (2026-11-07): la coartada pasa a sortearse por
papeletas = aciertos (§6); este paso se retira al integrar. Se conserva como descripción del código actual.*
Marcar **una** pregunta **al azar (uniforme, sin sesgo de dificultad)** de cada tanda como `especial = true` (🙈). Quien **acierte su especial**
entra en el sorteo de la coartada (`Mecanica §2`). *(Consecuencia de que las preguntas sean por usuario: la
"pregunta especial" es un **slot por jugador**, no una compartida — así se realiza con tandas individuales.)*

**Paso 4 — Serialización (`serializeFor`)**
A cada jugador, solo: `texto` + `opcionesBarajadas` + `timerPorPreguntaSeg`. **Nunca** `correctAnswer` ni
`especial`. La corrección y el sorteo de coartada ocurren en el servidor al recibir respuestas o al vencer
el timer/deadline.

**Paso 5 — Corrección y enganches**
- `reconMerit{hits, asked}` por jugador (`asked = preguntasPorJugador`).
- `reconTeamScore` = agregado de aciertos de la sala → umbral bóveda clara/a ciegas (`Balance §3`).
- Quinto del botín proporcional a aciertos del equipo.
- No responder a tiempo (timer) o no entrar (deadline) = **fallo** en esa pregunta.

**Tests obligatorios** (convención `tecnico`): por operador, test de **guarda** (nunca respuesta ambigua),
de **distractores** (todos incorrectos, mismo formato) y de **no-fuga** (la serialización no incluye
`correctAnswer` ni `especial`).

---

## 9. Pendiente / a calibrar

- **✅ Decidido (2026-10-27):** **8 empleados/dossier** y **5 preguntas por jugador**. Falta fijar el
  **nº de atributos activos por dossier** (≫ 5 para que el ratio §2 obligue a leerlo todo).
- **Cronómetro + dificultad = suelo de ruido (clave).** Objetivo real: **tasa de fallo/incompletado de los
  honrados ≈ 20–30 %** — la ventana que hace la bóveda *a ciegas* **alcanzable con sabotaje pero no por
  defecto** (derivación en §9.1). Punto de partida **~10 s/pregunta** (bajado desde 20) + más inferenciales;
  **medir la tasa de fallo real y ajustar timer/dificultad hasta la ventana**, no calibrar al reloj.
  Interactúa con `m` (umbral; `Mecanica §2.1`). **La pregunta especial de la coartada se elige TOTALMENTE AL
  AZAR** entre las de cada jugador (uniforme, **sin sesgo de dificultad**): como la ventana de fallo (tope
  ~37 %) deja el acierto en ~70–80 %, siguen quedando aciertos de sobra para el sorteo → la coartada no se
  vuelve rara por sí sola, sin necesidad de amañar su dificultad.
- **Mezcla del esqueleto** y pesos de dificultad; valor del cronómetro.
- **Confirmar formato A** (plano visible) en playtest vs. la variante B (memoria).
- **Primer pack** = "Oficinas corporativas"; decidir el 2.º reskin cuando toque.
- Cerrar el **conjunto de atributos** final del pack #1 con `contenido`.

### 9.1 — De dónde sale la ventana ~20–30 % de fallo honrado

La bóveda va *a ciegas* si el **fallo del equipo ≥ `U = m·T/N`** (`Mecanica §2.1`, m=1,5). Ejemplo N=8,
T=2 → **U = 37,5 %**. Los Buitres son como mucho el 25 % de las respuestas:

- **Sin saboteo** (fallan como un honrado): fallo de equipo = fallo honrado → *clara* mientras el **fallo
  honrado < 37,5 %**.
- **Saboteo pleno** (fallan todo lo suyo): fallo de equipo = `0,75·falloHonrado + 0,25` → cruza el 37,5 %
  solo si el **fallo honrado > 16,7 %**.

→ **Ventana útil del fallo honrado ≈ 17 %–37 %** (centro ~25 %): por debajo, los Buitres **nunca** se
cubren; por encima, la bóveda está ciega **aunque no saboteen** (se esconden siempre → injusto para los
honrados). Segundo motivo convergente: como el **recon por jugador es público**, para que un Buitre que
falla adrede **no cante** hace falta que los honrados también tengan notas mediocres y **dispersas** →
más dificultad = más dispersión = mejor camuflaje. `U` cambia con la config (T=1 → U=18,75 % → ventana más
baja), así que **dificultad y `m` se co-calibran por tramo**.

---

## 10. Segundo minijuego de recon: «La Combinación» (Mastermind)

> **Estado: integrado en el juego (2026-11-08)** — ver `Decisiones.md §1`. Opción de sala: **Mezcla** (50 %
> por noche, sorteado con la semilla), **Solo El Plano** o **Solo La Combinación**. El reloj lo lleva el
> servidor (`startCodeLock` → `deadlineAt`). La PoC sigue en `/mockups/codelock` para tocar diales.

**Qué es:** en vez del test, cada jugador descifra **su propia combinación** de la alarma (anti-copia, como
las tandas por usuario): **4 dígitos del 0 al 9, sin repetidos en la combinación** (5.040 combinaciones). Los
**intentos sí pueden repetir** dígitos (tantear con «1122» es estrategia clásica). La combinación 🙈 nunca
viaja al cliente.

**Feedback POR POSICIÓN (2026-11-08)** — sustituye a los totales del Mastermind clásico («1 en su sitio, 1
mal colocado»), que confundían en el playtest (p. ej. con intentos repetidos como `5545`). Cada dígito del
intento se marca en su casilla: ✅ **bien colocado** · ↔ **está, en otra posición** · ✗ **no está**. Un dígito
repetido se marca en cada posición por separado (combinación `5123`, intento `5545` → ✅ ↔ ✗ ↔). El teclado
recuerda lo sabido de cada dígito (lo tiñe), sin bloquearlo.

**Enganches (mismo shape que la trivia):** los intentos se traducen a **aciertos sobre 5**, que alimentan sin
cambios `reconMerit`, `reconTeamScore` (bóveda clara/a ciegas) y las **papeletas de coartada**:

| Resuelto en | ≤4 | 5 | 6 | 7 | 8 | no resuelto |
|---|---|---|---|---|---|---|
| Aciertos (/5) = papeletas | 5 | 4 | 3 | 2 | 1 | 0 |

**Diales** (`dials.ts`, todos a calibrar): `CODE_LOCK_LENGTH = 4`, `CODE_LOCK_SYMBOLS = 10` (0–9),
`CODE_LOCK_CODE_ALLOWS_REPEATS = false`, `CODE_LOCK_MAX_GUESSES = 8`, `CODE_LOCK_TIMER_SECONDS = 60`,
`CODE_LOCK_SCORE_BY_GUESSES`. La ventana de fallo honrado (~20–30 %, §9) se busca con el **reloj**.

### 10.1 Equilibrio — re-evaluado con feedback por posición

Simulación con un **jugador lógico** (cada intento es compatible con todo lo visto; es el suelo teórico, un
humano necesitará más):

| Variante (sin repetidos) | Combinaciones | Media | ≤3 | ≤4 | ≤5 | ≤6 |
|---|---|---|---|---|---|---|
| 4 pos · 6 símbolos (la de antes) | 360 | 3,0 | 85 % | 100 % | 100 % | 100 % |
| 4 pos · 8 símbolos | 1.680 | 3,6 | 44 % | 92 % | 100 % | 100 % |
| **4 pos · 10 símbolos (0–9) ← elegida** | 5.040 | 4,3 | 16 % | 65 % | 90 % | 99 % |
| 5 pos · 8 símbolos | 6.720 | 3,6 | 47 % | 94 % | 100 % | 100 % |
| 5 pos · 10 símbolos | 30.240 | 4,2 | 16 % | 72 % | 96 % | 100 % |

*Referencia previa (totales clásicos, 4 de 6 sin repetidos): media 4,1.*

**Lectura:**
- La información por posición **abarata ~1 intento**: 4 de 6 se volvía trivial (todos con ≤4 = 5 papeletas, la
  tabla no discriminaba). **Subir a 10 símbolos** devuelve la mediana lógica a ~4, como el diseño original, y
  encaja con un teclado de alarma real 0–9. Más posiciones apenas endurece (la información crece con ellas).
- **Humanos** (a medir en playtest): estimación **+1–2 intentos** sobre el lógico. Ahora es menos que el
  +1,5–2,5 que estimábamos con los totales, porque el feedback por casilla y el teclado con memoria reducen
  la carga mental. Esperado: mediana humana ~5–6 → 3–4 papeletas típicas, y el rango 5…1 de la tabla
  discrimina.
- **Fallo honrado ~20–30 %:** con 8 intentos casi nadie se queda sin resolver por intentos; el fallo lo
  pondrá el **reloj (60 s; bajado de 180 → 120 → 60 en la prueba de la PoC, 2026-11-08: «muy fácil de deducir»)**, que es el dial a calibrar primero. Si sobra margen: bajar el tope a 7.
- **Sabotaje del buitre:** igual que antes. Fallar adrede (o tardar) cuesta papeletas, y como el resultado
  por jugador es graduado, sabotear a medias pasa desapercibido.

**Código de la PoC:** motor puro `packages/rules/src/codeLock.ts` (`generateCodeLock`, `scoreGuess`,
`recordGuess`, `gradeCodeLock`, `toCodeLockSelfView`) + `alibi.ts`; vista `CodeLockSelfView` y acción
`submitCodeLockGuess` en `@repo/contract`; pantalla `apps/web/src/screens/game/CodeLock.tsx`.

**Pasos de integración (hechos 2026-11-08):**
1. `HeistState`: `reconKind: "trivia" | "codeLock"` + combinaciones e historiales por jugador.
2. `openRecon` sortea el minijuego con la semilla; `resolveRecon` usa `gradeCodeLock` o `gradeRecon` y
   sortea la coartada con `drawAlibi` (papeletas = aciertos, también en trivia; se retira `especial`).
3. `serialize.ts`: `self.codeLock` vía `toCodeLockSelfView` + test de no-fuga.
4. `GameRoom.applyAction`: `case "submitCodeLockGuess"`; `stepComplete` = resuelto o agotado.
5. `Game.tsx`: pintar `<CodeLock>` con `useGameAction`; reloj por deadline del servidor.

## 11. Tercer minijuego de recon: «La Huida» (carrera) — ✅ integrado (2026-11-10)

**Temática:** antes del golpe hay que **conocer la ruta de escape**. El coche corre por una carretera de
**3 carriles** que acelera; se maniobra solo de izquierda a derecha con dos botones (◀ ▶) y se esquivan las
vallas de la pasma. Hay **5 puntos de control** y **cada control alcanzado = 1 acierto (sobre 5) = 1 papeleta**
de coartada. **Un choque termina la carrera** y **no se puede pausar** (el tiempo es el del reloj).

**Decidido con la dueña (2026-11-10):**
- **Condiciones fijas en la v1** (misma carretera, misma hora, mismo tipo de obstáculo); lo que cambia en
  cada partida son los **obstáculos** (una pista por jugador y noche, sembrada → anti-copia por chat).
- **La velocidad tiene TOPE** pensado para la reacción de una persona normal: un obstáculo nunca tarda menos
  de **0,95 s** en llegar desde que asoma (`GETAWAY_MIN_PREVIEW_MS`); a los **18 s** ya no acelera más.
  *(Arranque 1,2 s / 24 s; subido el 2026-11-10 tras el playtest — ver abajo.)*
- **3 carriles** (con 2 sería acertar uno de dos).
- En salas **Mezcla**, los **tres minijuegos con la misma probabilidad** (al integrar).

**Cómo se garantiza que siempre se puede:** la pista se genera en **tiempo**, no en distancia. Nunca se cortan
los 3 carriles, y el hueco hasta la fila siguiente incluye **180 ms por cada carril que haya que cruzar** desde
el peor carril libre de la fila anterior. Test: un conductor de reflejos rápidos (280 ms, sin despistes)
completa **500 de 500** pistas.

**Anti-trampa:** el cliente **no manda el resultado**, manda la **lista de toques** `{t, dir}`. El servidor
re-simula con la misma función pura (`runGetaway`) y valida que los toques caben en el tiempo transcurrido
desde `startGetaway` (+3 s). Un bot programado podría jugar, pero es el mismo riesgo que buscar la trivia en Google.

**Calibración (1000 pistas por fila):**

| Diales | Conductor simulado | 0 | 1 | 2 | 3 | 4 | 5 controles |
|---|---|---|---|---|---|---|---|
| Arranque (aviso 1,2 s · rampa 24 s · hueco final 500 ms) | medio original (reacción 480 ± 110 ms) | 0 | 0,2 | 6 | 11 | 9 | **73 %** |
| Arranque | **realista** (380 ± 90 ms, toque 140 ms) | 0 | 0 | 2 | 5 | 4 | **89 %** |
| **Actuales** (aviso 0,95 s · rampa 18 s · salida 2,0 s · hueco 1150→420 ms · 75 % dobles) | realista | 0 | 4 | 10 | 10 | 7 | **69 %** |

**Playtest 2026-11-10:** «todo el mundo llega a 5 checkpoints fácilmente». El modelo original subestimaba a
las personas (predecía 73 % y en la mesa completaba casi todo el mundo); con reacción 380 ms reproduce lo
observado (89 %). Con ese conductor recalibrado se subió la dificultad hasta **~69 % completa (media 4,3 / 5,
≈ 31 % de fallo honrado)**, sin bajar el aviso mínimo de un tiempo de reacción humano: un conductor rápido
(280 ms) sigue completando 500/500 pistas. Diales en `packages/rules/src/dials.ts` (`GETAWAY_*`); el primero a
tocar en el próximo playtest es el hueco en el tope (`GETAWAY_ROW_GAP_END_MS = 420`). *Sabotaje del buitre:* chocar adrede cuesta papeletas y, como el resultado
es graduado, chocar "a mitad" pasa desapercibido.

**Código de la PoC:** motor puro `packages/rules/src/getaway.ts` (`generateGetaway`, `runGetaway`,
`validateGetawayInputs`, `gradeGetaway`, `toGetawaySelfView`, `simulateDriver`); tipos `GetawayTrack` /
`GetawayInput` / `GetawaySelfView` en `@repo/contract`; pantalla `apps/web/src/screens/game/Getaway.tsx`
(canvas 2D con perspectiva falsa); prueba jugable en **`/mockups/getaway`** con diales y simulación.

**Pasos de integración (hechos 2026-11-10):**
1. `ReconKind` añade `"getaway"`; `HeistState`: pistas, toques y `getawayStartedAt` por jugador.
2. `pickReconKind` en Mezcla reparte **1/3 a cada minijuego**; `openRecon` genera las pistas;
   `resolveRecon` usa `gradeGetaway`.
3. Acciones `startGetaway` / `finishGetaway { inputs }` en `applyAction` (valida con el reloj del servidor).
4. `serialize.ts`: `self.getaway` vía `toGetawaySelfView`.
5. Web: `GetawayRecon.tsx` (intro + carrera), ruta en `Game.tsx`, opción "La Huida" en el selector de sala,
   ayuda en `HowToPlay`; copy en `diseno/i18n-Strings.md`.

**Reloj y recargas (al integrar):** la carrera la cronometra el **móvil** (los relojes de móvil y servidor
pueden diferir segundos). El servidor anota cuándo se pulsó «Arrancar» y, al entregar, exige que los toques
y el final re-simulado quepan en el tiempo real transcurrido (− cuenta atrás de 3 s, + margen de 3 s). Los
toques se guardan en el móvil: si se recarga a mitad, la carrera **sigue donde va el reloj** con los toques
hechos (sin pausa; el coche ha seguido sin volante). Quien no entrega la carrera antes de cerrar el recon
cuenta 0.
