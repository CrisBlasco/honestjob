# Balance de la economía de puntos — recompensa justa por rol

> **Modelo de la sisa (actualizado):** el alijo que sisa un codicioso es **dinero seguro** —se
> lo lleva *aunque pierda*— y **se resta del botín común** que se repartiría al final. Esto
> crea el dilema central del juego: *pájaro en mano* (sisar y asegurar, incluso "jugar a
> perder") vs. *dos volando* (no sisar y optar al botín entero, pero hay que sobrevivir).
>
> Objetivo de balance: que **tocarte codicioso** y **tocarte honrado** rindan **lo mismo a
> largo plazo**, y que **sisar y no sisar sean ambas jugadas viables**.
>
> Complementa: [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md)
> (equilibrio de *tasa de victoria*) · [`Tematica-Honor-Entre-Ladrones.md`](./Tematica-Honor-Entre-Ladrones.md) §5.
>
> Fecha: 2026-10-25

---

## 1. Por qué este modelo es mejor (tres efectos, no uno)

Hacer el alijo **garantizado y restado del botón** no solo añade un dilema: **arregla de paso
dos problemas que teníamos.**

1. **Crea un dilema real de riesgo/recompensa.** Sisar = suelo seguro, menor techo. No sisar =
   sin suelo, mayor techo (pero condicionado a sobrevivir). Dos estrategias legítimas.
2. **La sisa ahora tiene un coste real para el equipo** (encoge el botín de todos) → **merece
   mucho más la pena detectarla**. Refuerza la deducción, que era nuestra preocupación nº1.
3. **Arregla la "sensación de dilución".** Antes, ganar como honrado daba un premio fijo y
   soso. Ahora el botín de los honrados es **lo que quede tras las sisas**: si cazan pronto a
   los codiciosos, el botín sigue gordo; si les dejan robar, ganan un botín vacío. →
   **La recompensa del honrado pasa a depender de lo bien que juega como detective.** Oro.

Y un cuarto efecto emergente, sabroso: **rompe la alianza entre codiciosos** (ver §5).

---

## 2. El dilema del codicioso: que las dos jugadas sean viables

Para un codicioso, al margen:

| Jugada | Suelo (seguro) | Techo (si sale bien) | Riesgo |
|--------|:--------------:|:--------------------:|--------|
| **Sisar y asegurar** ("jugar a perder") | Alto (tu alijo, cobrado ya) | Bajo (renuncias al botín) | Dejas huellas; achicas el botín común |
| **No sisar y apostar** | 0 | Alto (parte del botín entero) | Hay que **sobrevivir hasta el final** |

**Para que ninguna domine**, el **alijo máximo por codicioso** debe rondar **una "parte
ganadora" del botín** (≈ `B/N`). Así "pájaro en mano" ≈ "dos volando":

- Si el tope de sisa **≫** una parte ganadora → todos sisan y se "cobran", el juego se aplana.
- Si el tope de sisa **≪** una parte ganadora → nadie sisa, perdemos la señal de deducción.
- **Recomendado:** tope de sisa **un pelín por debajo** de la parte ganadora esperada, para que
  apostar al botín entero tenga algo más de recompensa esperada (premia la ambición) y sisar
  sea el suelo seguro del jugador prudente.

---

## 3. La matemática del balance entre roles (con alijo garantizado)

Notación: `N` jugadores, `T` codiciosos, `H=N−T` honrados. `B` = botín común final (ya **neto**
de sisas). `A` = alijo total sisado (garantizado). `p_T` = prob. de victoria de los codiciosos.

> **La economía es POR RONDA; el total emerge (no se prefija).** No fijamos un bote total de partida
> —**no sabemos cuántas rondas durará**—. Cada ronda tiene un **potencial** `V_ronda = c · N_vivos`
> (`c` = puntos por jugador vivo y ronda; sustituye al "por jugador y partida"). El **bote total**
> `B = Σ V_ronda` crece ronda a ronda, **variable y con suspense** — como en el programa: nadie sabe
> el techo.
>
> **Y el balance NO se rompe sin un `B` fijo:** la matemática de abajo es de **ratios** (`a = A/B`),
> independiente de la escala. Basta **anclar la sisa por noche a una parte de ronda**
> (`V_ronda / N_vivos = c`): así `a` se mantiene aunque `B` dependa del nº de rondas. El **tope de
> sisa por noche ≈ `c`** (una parte de ronda), no `B/N` del total.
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
> [`PENDIENTES-y-Decisiones.md`](../PENDIENTES-y-Decisiones.md) §2.1 y abandono (ya cerrado) en §1.)

**Recompensa esperada por partida según el rol que te toque** (de media; el reparto **base + mérito**
—ver §6— solo redistribuye *dentro* de los honrados, no cambia el total que les toca, así que la
esperanza por rol se mantiene):

```
Te toca codicioso:  E_cod = (T/N) · [ A/T  +  p_T · B/T ]  =  (A + p_T · B) / N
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

Con `a = A/B` (ratio de sisa sobre el botín): **`p_T = (1 − a) / 2`**.

| Ratio de sisa `a = A/B` | Victoria objetivo codiciosos `p_T` | Nota |
|:--:|:--:|---|
| 0 (sin sisa) | 50 % | 50/50 clásico. |
| **0,2** | **40 %** | **Punto recomendado** (ver §2 y §6). *Es la diana, no lo que pasa solo — ver §4.* |
| 0,3 | 35 % | |
| 0,4 | 30 % | |
| 0,5 | 25 % | Sisa fuerte → ganan el enfrentamiento 1 de cada 4. |

> **Comparación con el modelo anterior** (alijo solo si ganaban, `p_T = B/(2B+A)`): el nuevo
> alijo garantizado vale más para el codicioso, así que para seguir siendo justo deben **ganar
> menos a menudo** (p. ej. con `a=0,3`: 35 % ahora vs. 43,5 % antes).

---

## 4. El objetivo justo NO es lo que pasa solo

**Punto crucial (gracias a la investigación académica): el ~40 % es la DIANA, no lo que ocurre
por defecto.** No ajustamos el objetivo al desequilibrio inicial; dejamos la diana fija y
**empujamos** el resultado real hasta ella.

- **Lo que pasa solo (sin herramientas):** si los honrados no se coordinan —lo normal en grupos
  casuales— **los codiciosos ganan de más** (los estudios hablan de ~65–70 %). Ver
  [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md) §5.
- **La diana justa:** por la sisa, los codiciosos deben ganar **~40 %** (§3).
- **Por tanto hay que EMPUJAR** el resultado desde ~65 % hasta ~40 %. Eso no es amañar: es
  **añadir herramientas que cazan ladrones** y que no dependen de la astucia de los honrados.

**Las herramientas del empujón** (de más a menos potente):

1. **El confidente / las huellas** — caza por matemática, **sin depender de que los honrados sean
   listos**. Pieza clave: da un suelo de capturas incluso en grupos caóticos.
2. **El Vigía** — investigación dura.
3. **Menos codiciosos** por partida (tabla ≈ √N, `Configuracion-Equilibrio-MVP.md`).
4. **Herramientas de coordinación** para los honrados.

**Lo bonito:** el confidente resuelve justo el problema que señala la academia ("si los honrados
no se organizan, pierden"). Hace por ellos el trabajo de cazar que no hacen → el juego puede ser
justo **incluso para grupos casuales**.

**El matiz — calibración por nivel:** cuánto empujar depende de lo buenos que sean los jugadores.

- Grupo **casual** → los ladrones ganarían mucho → empujar fuerte (confidente agresivo, un Vigía,
  menos codiciosos).
- Grupo **experto** que coordina bien → ellos solos hunden a los ladrones por debajo del 40 % →
  **aflojar** (si no, injusto para los ladrones).

→ Por eso se **mide la tasa real y se ajusta**, idealmente **por tramo de nivel / lobby**. La
diana (~40 %) es fija; la dosis de ayuda mecánica, no.

---

## 5. Dinámica emergente: se rompe el honor… entre los propios codiciosos

Como la sisa **sale del botín común**, un codicioso que sisa a lo bestia **le roba el premio a
su propio compañero codicioso** que estaba jugando limpio para llevarse el botín entero. →
**Los codiciosos ya no están perfectamente alineados.**

- **Es una virtud temática** ("ni entre ladrones hay honor") y añade profundidad: en la noche,
  los codiciosos deben **negociar** cuánto sisa cada uno.
- **Implicación de UX:** el "cónclave" nocturno de codiciosos necesita una interfaz para
  acordar/declarar sisas, no solo para elegir a quién delatar. Posible fricción — vigilar en
  playtest.

---

## 6. Diales, caveats y recomendación

1. **Nivel de sisa recomendado:** `a ≈ 0,2` (alijo medio ≈ 20 % del botín) → objetivo de
   victoria codiciosa ≈ 40 %. Mantiene a los codiciosos ganando "casi la mitad" (se siente
   bien) y el suelo seguro jugoso sin ser dominante.
2. **Tope de sisa por jugador ≈ una parte ganadora** del botín (§2). Es el dial más importante
   para que el dilema siga vivo.
3. **Confiscación parcial al detenerte (DECIDIDO).** Al ser delatado, la policía te confisca
   **una parte** del alijo (`f ≈ 0,4–0,5`), **no todo**. Así "te lo llevas casi seguro" pero la
   detección **sigue mordiendo** — si no, el que "juega a perder" no temería nada y la deducción
   contra ese perfil quedaría sin dientes. El cómo se detecta y delata está en
   [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md).
5. **El % de victoria no se fija, se consigue con la curva de huellas.** No amañamos resultados:
   calibramos **cuánto calor deja cada sisa** (y el umbral del confidente) de modo que robar de
   más se autopenalice justo lo necesario, y el `p_T = (1−a)/2` emerja solo. Detalle y fórmula
   `c(s) = s/(wW + fs)` en el doc de la huella §3.
4. **La tirada del confidente autorregula:** sisar más = más alijo pero más calor (más probabilidad
   de delación, `c(s)`). Con el caveat (3), más riesgo de confiscación → el jugador se frena solo.
5. **Calibrar con datos, no a ojo.** El Perista registra `{N, T, B, A, bando_ganador, reparto,
   sisas_por_jugador}`. Medir `E_cod` vs. `E_hon` reales y ajustar el tope de sisa / los diales
   de equilibrio hasta igualarlos. La fórmula es el punto de partida; los datos mandan.
6. **Reparto del botín honrado = base igual + mérito (MVP).** El bando honrado ganador NO reparte a
   partes iguales. Sea `B` el botín final a repartir y `n` los honrados (vivos + detenidos + expulsados;
   los que **abandonaron** quedan fuera):

   - **Bolsa base** `(1−μ)·B` → a partes iguales: cada honrado recibe `(1−μ)·B / n`.
   - **Bolsa mérito** `μ·B` → en proporción a la **nota** `mᵢ`: honrado *i* recibe `μ·B · mᵢ / Σⱼ mⱼ`.
     (Si `Σ mⱼ = 0`, se reparte también por igual.)

   **Nota de mérito** `mᵢ = β·Rᵢ + (1−β)·Vᵢ`, con dos tasas **sobre oportunidad** (no recuentos):
   - `Rᵢ` = aciertos de recon ÷ **preguntas puestas mientras i estaba vivo** (no contestar = fallo).
   - `Vᵢ` = votos que cayeron en un codicioso ÷ **votaciones en que i participó vivo** (rol real, por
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
   puntuar en el día (feedback en el tablón); `V` se cierra al final. *(PENDIENTES §1, §3)*

---

## 7. Resumen en cinco frases

1. El alijo **garantizado y restado del botín** convierte la sisa en un **dilema real**
   (suelo seguro vs. techo arriesgado) y, de paso, **premia la deducción** y **cura la
   dilución** (el botín honrado = lo que logren salvar de las sisas).
2. Balance entre roles: **`p_T = (1 − A/B)/2`** → con sisa ≈ 20 %, los codiciosos deben ganar
   ≈ **40 %**.
3. Para que sisar y no-sisar sean ambas viables, **tope de sisa ≈ una parte ganadora** del
   botín.
4. Si "jugar a perder" hace la detección inútil, añade que **la detención confisque parte del
   alijo**; y en todo caso, **afina con los datos**.
5. Ese **~40 % es la diana, no lo que pasa solo**: sin ayuda los ladrones ganan más (~65 %),
   así que el **confidente y el Vigía empujan** el resultado hasta la diana — y se **calibra por
   nivel de juego**.
