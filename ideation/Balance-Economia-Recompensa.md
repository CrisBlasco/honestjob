# Balance de la economía de puntos — recompensa justa por rol

> **Modelo de la tajada (actualizado):** el alijo que picotea un buitre es **dinero seguro** —se
> lo lleva *aunque pierda*— y **se resta del botín común** que se repartiría al final. Esto
> crea el dilema central del juego: *pájaro en mano* (picotear y asegurar, incluso "jugar a
> perder") vs. *dos volando* (no picotear y optar al botín entero, pero hay que sobrevivir).
>
> Objetivo de balance: que **tocarte buitre** y **tocarte honrado** rindan **lo mismo a
> largo plazo**, y que **picotear y no picotear sean ambas jugadas viables**.
>
> Complementa: [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md)
> (equilibrio de *tasa de victoria*) · [`Tematica-An-Honest-Job.md`](./Tematica-An-Honest-Job.md) §5.
>
> Fecha: 2026-10-25 · *bono de golpe limpio añadido 2026-10-27 (§7)*

---

## 1. Por qué este modelo es mejor (tres efectos, no uno)

Hacer el alijo **garantizado y restado del botón** no solo añade un dilema: **arregla de paso
dos problemas que teníamos.**

1. **Crea un dilema real de riesgo/recompensa.** Picotear = suelo seguro, menor techo. No picotear =
   sin suelo, mayor techo (pero condicionado a sobrevivir). Dos estrategias legítimas.
2. **La tajada ahora tiene un coste real para el equipo** (encoge el botín de todos) → **merece
   mucho más la pena detectarla**. Refuerza la deducción, que era nuestra preocupación nº1.
3. **Arregla la "sensación de dilución".** Antes, ganar como honrado daba un premio fijo y
   soso. Ahora el botín de los honrados es **lo que quede tras las tajadas**: si les dejan robar,
   ganan un botín vacío → **la recompensa del honrado pasa a depender de lo bien que juega como
   detective.** Oro. *(Matiz corregido 2026-10-27: como el botín se acumula **por ronda**, cazar
   pronto también **acorta** la partida y encogería el bote bruto — lo contrario de lo que decía
   aquí antes. Eso se compensa con el **bono de golpe limpio** (§7), que paga las rondas no jugadas
   y convierte la caza rápida en el mejor resultado, no en un castigo.)*

Y un cuarto efecto emergente, sabroso: **rompe la alianza entre buitres** (ver §5).

---

## 2. El dilema del buitre: que las dos jugadas sean viables

Para un buitre, al margen:

| Jugada | Suelo (seguro) | Techo (si sale bien) | Riesgo |
|--------|:--------------:|:--------------------:|--------|
| **Picotear y asegurar** ("jugar a perder") | Alto (tu alijo, cobrado ya) | Bajo (renuncias al botín) | Dejas huellas; achicas el botín común |
| **No picotear y apostar** | 0 | Alto (parte del botín entero) | Hay que **sobrevivir hasta el final** |

**Para que ninguna domine**, el **alijo máximo por buitre** debe rondar **una "parte
ganadora" del botín** (≈ `B/N`). Así "pájaro en mano" ≈ "dos volando":

- Si el tope de tajada **≫** una parte ganadora → todos picotean y se "cobran", el juego se aplana.
- Si el tope de tajada **≪** una parte ganadora → nadie picotea, perdemos la señal de deducción.
- **Recomendado:** tope de tajada **un pelín por debajo** de la parte ganadora esperada, para que
  apostar al botín entero tenga algo más de recompensa esperada (premia la ambición) y picotear
  sea el suelo seguro del jugador prudente.

---

## 3. La matemática del balance entre roles (con alijo garantizado)

Notación: `N` jugadores, `T` buitres, `H=N−T` honrados. `B` = botín común final (ya **neto**
de tajadas). `A` = alijo total picoteado (garantizado). `p_T` = prob. de victoria de los buitres.

> **La economía es POR RONDA; el total emerge (no se prefija).** No fijamos un bote total de partida
> —**no sabemos cuántas rondas durará**—. Cada ronda tiene un **potencial** `V_ronda = c · N_vivos`
> (`c` = puntos por jugador vivo y ronda; sustituye al "por jugador y partida"). El **bote total**
> `B = Σ V_ronda` crece ronda a ronda, **variable y con suspense** — como en el programa: nadie sabe
> el techo.
>
> **Y el balance NO se rompe sin un `B` fijo:** la matemática de abajo es de **ratios** (`a = A/B`),
> independiente de la escala. Basta **anclar la tajada por noche a una parte de ronda**
> (`V_ronda / N_vivos = c`): así `a` se mantiene aunque `B` dependa del nº de rondas. El **tope de
> tajada por noche ≈ `c`** (una parte de ronda), no `B/N` del total.
>
> **Recon:** la ronda **arranca asegurando `(1−ρ)·V_ronda`** (p. ej. 4/5) y el reconocimiento
> completa hasta **`ρ·V_ronda`** (el quinto, `ρ = 1/5`), **proporcional a los aciertos** `R`:
> `botín_ronda = (1−ρ)·V_ronda + ρ·V_ronda·R`. (Esto es el efecto "botín" del recon; el efecto
> "detección" —bóveda clara/a ciegas— es el umbral binario aparte, ver
> [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md) §2.1.)
>
> **¿Y cuántas rondas hay?** Acotado: cada ciclo elimina ~1–2 jugadores (1 delación nocturna + a lo
> sumo 1 de día, porque la caza del confidente **sustituye** al ajuste de cuentas — ver
> [`Mecanica`](./Mecanica-Huella-Confidente.md) §2.2), así que el nº de rondas **escala con los
> jugadores** (≈ N) y el total `B` queda acotado. Aun así implementamos **por ronda**, no con un
> total prefijado: la partida puede **acabar antes** por victoria, y el modelo por ronda lo absorbe
> sin prorrateos.
>
> (Dos excepciones perturban ese "≈ N" — y el modelo por ronda las absorbe igual: el
> **reclutamiento** no elimina a nadie esa noche → **añade** rondas; el **abandono** saca a un
> jugador → **quita** rondas y baja `V_ronda` vía `N_vivos`. Ver reclutamiento en
> [`Pendientes.md`](../Pendientes.md) §2.1 y abandono (ya cerrado) en [`Decisiones.md`](../Decisiones.md) §1.)

**Recompensa esperada por partida según el rol que te toque** (de media; el reparto **base + mérito**
—ver §6— solo redistribuye *dentro* de los honrados, no cambia el total que les toca, así que la
esperanza por rol se mantiene):

```
Te toca buitre:  E_cod = (T/N) · [ A/T  +  p_T · B/T ]  =  (A + p_T · B) / N
                                     └suelo┘   └ botín si ganáis ┘
Te toca honrado:    E_hon = (H/N) · [ p_H · B/H ]          =  (p_H · B) / N
```

(De nuevo **la T y la H se cancelan**: el tamaño de bando no importa para la EV por rol; lo que
cambia respecto al modelo anterior es el **suelo garantizado `A`**.)

Igualando `E_cod = E_hon`:

```
A + p_T·B = (1 − p_T)·B
⟹  p_T = (B − A) / (2B) = ½ − A/(2B)
```

Con `a = A/B` (ratio de tajada sobre el botín): **`p_T = (1 − a) / 2`**.

| Ratio de tajada `a = A/B` | Victoria objetivo buitres `p_T` | Nota |
|:--:|:--:|---|
| 0 (sin tajada) | 50 % | 50/50 clásico. |
| **0,2** | **40 %** | **Punto recomendado** (ver §2 y §6). *Es la diana, no lo que pasa solo — ver §4.* |
| 0,3 | 35 % | |
| 0,4 | 30 % | |
| 0,5 | 25 % | Tajada fuerte → ganan el enfrentamiento 1 de cada 4. |

> **Comparación con el modelo anterior** (alijo solo si ganaban, `p_T = B/(2B+A)`): el nuevo
> alijo garantizado vale más para el buitre, así que para seguir siendo justo deben **ganar
> menos a menudo** (p. ej. con `a=0,3`: 35 % ahora vs. 43,5 % antes).

---

## 4. El objetivo justo NO es lo que pasa solo

**Punto crucial (gracias a la investigación académica): el ~40 % es la DIANA, no lo que ocurre
por defecto.** No ajustamos el objetivo al desequilibrio inicial; dejamos la diana fija y
**empujamos** el resultado real hasta ella.

- **Lo que pasa solo (sin herramientas):** si los honrados no se coordinan —lo normal en grupos
  casuales— **los buitres ganan de más** (los estudios hablan de ~65–70 %). Ver
  [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md) §5.
- **La diana justa:** por la tajada, los buitres deben ganar **~40 %** (§3).
- **Por tanto hay que EMPUJAR** el resultado desde ~65 % hasta ~40 %. Eso no es amañar: es
  **añadir herramientas que cazan ladrones** y que no dependen de la astucia de los honrados.

**Las herramientas del empujón** (de más a menos potente):

1. **El confidente / las huellas** — caza por matemática, **sin depender de que los honrados sean
   listos**. Pieza clave: da un suelo de capturas incluso en grupos caóticos.
2. **El Vigía** — investigación dura.
3. **Menos buitres** por partida (tabla ≈ √N, `Configuracion-Equilibrio-MVP.md`).
4. **Herramientas de coordinación** para los honrados.

**Lo bonito:** el confidente resuelve justo el problema que señala la academia ("si los honrados
no se organizan, pierden"). Hace por ellos el trabajo de cazar que no hacen → el juego puede ser
justo **incluso para grupos casuales**.

**El matiz — calibración por nivel:** cuánto empujar depende de lo buenos que sean los jugadores.

- Grupo **casual** → los ladrones ganarían mucho → empujar fuerte (confidente agresivo, un Vigía,
  menos buitres).
- Grupo **experto** que coordina bien → ellos solos hunden a los ladrones por debajo del 40 % →
  **aflojar** (si no, injusto para los ladrones).

→ Por eso se **mide la tasa real y se ajusta**, idealmente **por tramo de nivel / lobby**. La
diana (~40 %) es fija; la dosis de ayuda mecánica, no.

---

## 5. Dinámica emergente: se rompe el honor… entre los propios buitres

Como la tajada **sale del botín común**, un buitre que picotea a lo bestia **le roba el premio a
su propio compañero buitre** que estaba jugando limpio para llevarse el botín entero. →
**Los buitres ya no están perfectamente alineados.**

- **Es una virtud temática** ("ni entre ladrones hay honor") y añade profundidad: en la noche,
  los buitres deben **negociar** cuánto tajada cada uno.
- **Implicación de UX:** el "cónclave" nocturno de buitres necesita una interfaz para
  acordar/declarar tajadas, no solo para elegir a quién delatar. Posible fricción — vigilar en
  playtest.

---

## 6. Diales, caveats y recomendación

1. **Nivel de tajada recomendado:** `a ≈ 0,2` (alijo medio ≈ 20 % del botín) → objetivo de
   victoria de los Buitres ≈ 40 %. Mantiene a los buitres ganando "casi la mitad" (se siente
   bien) y el suelo seguro jugoso sin ser dominante.
2. **Tope de tajada por jugador ≈ una parte ganadora** del botín (§2). Es el dial más importante
   para que el dilema siga vivo.
3. **Confiscación parcial al detenerte (DECIDIDO).** Al ser delatado, la policía te confisca
   **una parte** del alijo (`f ≈ 0,4–0,5`), **no todo**. Así "te lo llevas casi seguro" pero la
   detección **sigue mordiendo** — si no, el que "juega a perder" no temería nada y la deducción
   contra ese perfil quedaría sin dientes. El cómo se detecta y delata está en
   [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md).
5. **El % de victoria no se fija, se consigue con la curva de huellas.** No amañamos resultados:
   calibramos **cuánto calor deja cada tajada** (y el umbral del confidente) de modo que robar de
   más se autopenalice justo lo necesario, y el `p_T = (1−a)/2` emerja solo. Detalle y fórmula
   `c(s) = s/(wW + fs)` en el doc de la huella §3.
4. **La tirada del confidente autorregula:** picotear más = más alijo pero más calor (más probabilidad
   de delación, `c(s)`). Con el caveat (3), más riesgo de confiscación → el jugador se frena solo.
5. **Calibrar con datos, no a ojo.** El Perista registra `{N, T, B, A, bando_ganador, reparto,
   tajadas_por_jugador}`. Medir `E_cod` vs. `E_hon` reales y ajustar el tope de tajada / los diales
   de equilibrio hasta igualarlos. La fórmula es el punto de partida; los datos mandan.
6. **Reparto del botín honrado = base igual + mérito (MVP).** El bando honrado ganador NO reparte a
   partes iguales. Sea `B` el botín final a repartir y `n` los honrados (vivos + detenidos + expulsados;
   los que **abandonaron** quedan fuera):

   - **Bolsa base** `(1−μ)·B` → a partes iguales: cada honrado recibe `(1−μ)·B / n`.
   - **Bolsa mérito** `μ·B` → en proporción a la **nota** `mᵢ`: honrado *i* recibe `μ·B · mᵢ / Σⱼ mⱼ`.
     (Si `Σ mⱼ = 0`, se reparte también por igual.)

   **Nota de mérito** `mᵢ = β·Rᵢ + (1−β)·Vᵢ`, con dos tasas **sobre oportunidad** (no recuentos):
   - `Rᵢ` = aciertos de recon ÷ **preguntas puestas mientras i estaba vivo** (no contestar = fallo).
   - `Vᵢ` = votos que cayeron en un buitre ÷ **votaciones en que i participó vivo** (rol real, por
     expediente; votar a un honrado por error resta). Días en que el confidente sustituyó al voto no cuentan.

   **Suavizado hacia la media** (anti "genio de 2 días" y anti inflar la tasa jugando poco): cada tasa se
   calcula con pseudo-cuentas tipo Laplace, p. ej. `R̃ᵢ = (aciertos + k·R̄) / (oportunidades + k)` (ídem `V`),
   con `R̄` la media del grupo y `k ≈ 3`. Con pocos datos, `i` cuenta ~como la media; con muchos, aflora su
   valor real.

   **Diales a calibrar:** `μ` (fracción mérito), `β` (peso recon/voto) y `k` (fuerza del suavizado).
   **Puntos de partida (decididos 2026-10-25):** `μ = 0,5`, `β = 0,5`, `k ≈ 3`.

   **Ejemplo** (5 honrados ganan, `B = 1.000`, `μ = 0,5`): un honrado que jugó toda la partida (recon
   18/20, voto 4/5) se lleva ≈ **226**; uno delatado pronto pero fino (recon 4/5, voto 1/1) ≈ **215** (el
   suavizado evita que su 1/1 lo dispare); los flojos ≈ **182**. Reparto igual sería 200. El **orden** del
   ranking es nítido; el dinero se separa ~1,25:1 — pica el puesto, no arruina al último. `R` se puede
   puntuar en el día (feedback en el tablón); `V` se cierra al final. *(Decisiones.md §1, Pendientes.md §3)*

---

## 7. El bono de golpe limpio (incentivo a cazar pronto)

**Problema detectado (2026-10-27).** Como el botín se acumula **por ronda** (`V_ronda = c·N_vivos`),
acabar la partida pronto —cazando a todos los buitres— deja un **bote bruto pequeño**: aunque los
honrados ganen, cobran poco, y una partida más larga acumularía más. Eso crea un **incentivo
perverso** doble: jugar bien (cazar rápido) parecía castigar, y en el límite empujaría a los honrados
a **no** cazar para engordar el bote — una estrategia anti-juego.

**La solución: un bono que paga las rondas que la caza rápida se ahorró.** Cuando los honrados ganan
**eliminando a todos los buitres**, se suma al botín un **bono de golpe limpio** igual al botín
**proyectado** de las rondas que la partida se ahorró, más una **prima de fuga**:

```
// la partida muere de forma natural al quedar 2 jugadores, eliminando ~1 por ronda:
// desde jugadoresVivos quedaban rondas con roster jugadoresVivos, jugadoresVivos−1, …, 3
botinProyectadoRestante = botinPorJugadorYRonda × (jugadoresVivos + (jugadoresVivos−1) + … + 3)

// la ronda extra SOLO cuenta si el reclutamiento era POSIBLE (partida con ≥2 buitres de inicio):
// al cazar limpio les birlaste la noche-sin-baja que da el reclutamiento → +1 ronda.
// si la partida EMPEZÓ con 1 buitre, el reclutamiento está desactivado (comeback-only) → esa
// noche-sin-baja nunca existió → NO se añade ronda extra.
reclutamientoPosible = (buitresIniciales >= 2)
if (reclutamientoPosible && !huboReclutamiento)
    botinProyectadoRestante += botinPorJugadorYRonda × jugadoresVivos   // ronda extra al roster actual

bonoGolpeLimpio = botinProyectadoRestante × (1 + primaFuga)             // primaFuga = 0,30 de arranque
```

(`jugadoresVivos` = los vivos al ganar; como ya no quedan buitres, son todos honrados. En código:
nombres completos, nada de símbolos — ver convención en `../CLAUDE.md`.)

**Ejemplo** (`botinPorJugadorYRonda = 5`, `jugadoresVivos = 5`, `primaFuga = 0,30`):

| Caso | Rondas (rosters) | Suma | `botinProyectadoRestante` | **`bonoGolpeLimpio`** |
|---|---|:-:|:-:|:-:|
| **Ya reclutaron** (la ronda extra ya se jugó) | 5, 4, 3 | 12 | 60 | **78** |
| **No reclutaron** pudiendo (+1 ronda sin baja) | 5, 5, 4, 3 | 17 | 85 | **110,5** |
| **Empezó con 1 buitre** (reclutamiento imposible → sin ronda extra) | 5, 4, 3 | 12 | 60 | **78** |

**Por qué basta (y por qué premia la prontitud):**

- **Proyección en bruto** (sin descontar tajada), a propósito: una partida realmente alargada estaría
  siendo **picoteada** por los buitres vivos, así que cobrar el **bruto + prima + sin el riesgo de
  perder** hace que **cazar pronto sea estrictamente mejor que dejar correr** la partida.
- El bono es la **suma de las rondas ahorradas**, que crece con los supervivientes: **cuanto antes se
  organizan los honrados, más grande el bono** (más vivos = más rondas ahorradas). Se auto-atenúa a ~0
  cerca del final natural (allí ya tienen el bote gordo y no ahorraron casi nada). Premia justo la
  **coordinación temprana**, que es lo que a los grupos casuales les cuesta.

**Dónde entra:** se suma a `B` **antes** del reparto base+mérito (§6). **Disparador:** solo victoria
honrada **por eliminación** de todos los buitres; si ganan los buitres o se acaba a 2 jugadores con un
buitre vivo, **no hay bono**.

**Diales a calibrar:** `primaFuga` (**0,30** de arranque); el supuesto de **1 eliminación/ronda** de la
proyección; y que la ronda extra del reclutamiento se valore al **roster actual** (elegido) o al más
bajo. **Ojo:** la ronda extra solo aplica si el reclutamiento **era posible** (partida de **≥2 buitres**
de inicio); en partidas de **1 buitre** el reclutamiento está desactivado (comeback-only) y el bono **no**
la añade. Como el bono **sube `E_hon`** en las victorias, entra en la calibración de `p_T` (§3–§4): **no
rompe** el balance, **corrige** el sesgo oculto del modelo por ronda (que infravaloraba la victoria
rápida). *(Decisiones.md §1, Pendientes.md §3.)*

---

## 8. Resumen en seis frases

1. El alijo **garantizado y restado del botín** convierte la tajada en un **dilema real**
   (suelo seguro vs. techo arriesgado) y, de paso, **premia la deducción** y **cura la
   dilución** (el botín honrado = lo que logren salvar de las tajadas).
2. Balance entre roles: **`p_T = (1 − A/B)/2`** → con tajada ≈ 20 %, los buitres deben ganar
   ≈ **40 %**.
3. Para que picotear y no-picotear sean ambas viables, **tope de tajada ≈ una parte ganadora** del
   botín.
4. Si "jugar a perder" hace la detección inútil, añade que **la detención confisque parte del
   alijo**; y en todo caso, **afina con los datos**.
5. Ese **~40 % es la diana, no lo que pasa solo**: sin ayuda los ladrones ganan más (~65 %),
   así que el **confidente y el Vigía empujan** el resultado hasta la diana — y se **calibra por
   nivel de juego**.
6. El **bono de golpe limpio** paga las rondas que la caza rápida ahorra (proyectado en bruto +
   `primaFuga`), con una ronda extra si los buitres cayeron **sin reclutar pudiendo** (partida de ≥2
   buitres; en partidas de 1 buitre el reclutamiento no existe y no hay ronda extra): así cazar pronto deja
   de castigar y pasa a ser el mejor resultado — **cuanto antes os organizáis, mayor la fuga**.
