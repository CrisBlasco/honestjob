# Mecánica de la huella y el confidente

> Cómo **deja rastro la tajada**, cómo un **confidente** acaba delatando al que se pasa, y —lo más
> importante— cómo este mecanismo es **la palanca con la que conseguimos el porcentaje de
> victoria justo sin amañar ninguna partida**. El juego se auto-equilibra.
>
> Supersede el concepto "dado de exposición" de
> [`Deduccion-Sabotaje-Minijuegos-Ideacion.md`](./Deduccion-Sabotaje-Minijuegos-Ideacion.md) §3.
> Matemática de fondo: [`Balance-Economia-Recompensa.md`](./Balance-Economia-Recompensa.md).
>
> Fecha: 2026-10-25

---

## 1. Idea en una línea

**Picotear deja huellas; cuanto más picoteas, más huellas; y cada noche se "tira un dado": cuanto más
has picoteado, más probable es que el confidente te delate.** Si la tirada sale, la delación es
**automática y pública** — te pillan y todo el mundo se entera. El ritmo al que sube esa
probabilidad está calibrado para que "pasarse robando" cueste exactamente lo que el equilibrio
necesita. Y el confidente tiene un **segundo trabajo**: vigila el estado de la partida y, si ve
que a los buitres les va *demasiado* bien, filtra en secreto una pista a un leal. Nadie amaña
el resultado: el mecanismo se autocorrige.

---

## 2. ¿Cómo deja huella la tajada? (dos niveles)

La Bóveda es de **aportación oculta**: cada ladrón entrega en secreto su "parte del trabajo". El
golpe tiene un **rendimiento esperado** `V_ronda` (afinado por el recon) y **la caja siempre se
abre** —no hay umbral de "abrir o fallar"; todos, honrados y buitres, están alineados en
abrirla—. Un buitre entrega de menos y se guarda la diferencia, y **lo que falte respecto al
esperado es, por definición, la tajada**. De ahí salen dos tipos de rastro:

> **Por qué la señal es limpia (y por qué la Bóveda es "cosa de buitres"):** un honrado no tiene
> **ningún** incentivo para aportar menos del tope —hacerlo lo mete en la cuadrilla sospechosa (se
> autoincrimina) y encoge el botín de su propio bando—, así que **aporta siempre el máximo**. Su
> aportación es una formalidad determinista; la **única decisión real en la Bóveda es cuánto tajada el
> buitre**. Y es deseable: con honrados aportando un máximo *conocido*, el **déficit = exactamente
> la suma de tajadas** → señal limpia, y la incertidumbre la inyecta el **recon** (el suelo de ruido de
> §2.1), no la varianza de las aportaciones. *(UX: el honrado solo "da el golpe a tope / confirma";
> el buitre ve además un **dial** (deslizador) de cuánto picotear, de 0 al tope.)*
>
> **Ojo — la tajada NO es el "asesinato":** no elimina a nadie; es el **motor de deducción**. Quien
> elimina es la **delación** (dar el soplo → preso), el equivalente al asesinato clásico. La tajada es
> la capa económica **con huella** que no existe en Mafia / El pueblo duerme — nuestra ventaja
> detectivesca.

### 2.1 Huella blanda (siempre, alimenta la deducción social)
- **El déficit público:** si la suma no llega, el Perista anuncia la **magnitud** robada esa
  noche: *"el golpe salió 12.000 corto — alguien metió la mano"*. Dice **cuánto**, no **quién**.
- **Grupos rotatorios:** en cada golpe los ladrones se reparten en cuadrillas; el Perista
  informa del déficit **por cuadrilla**, localizando el robo en un subgrupo. Como las cuadrillas
  rotan, **cruzar varias noches estrecha el cerco** (el método del ejemplo trabajado en el doc
  de ideación §5).
- **Pistas que se afilan con la codicia:** cuanto más has picoteado acumulado, más **nítidas** son
  las pistas que suelta el Perista (de "un miembro de la cuadrilla azul" a "alguien que esa
  noche aportó muy poco"). → Material para el **ajuste de cuentas** (voto). Te pillan *tus
  compañeros*.
- **El reconocimiento fija el umbral de visibilidad (el "suelo de ruido"):** la puntuación de recon
  de ese día `R ∈ [0,1]` controla la **precisión** del informe. Con `R` alto el déficit se anuncia
  casi exacto → una tajada pequeña **asoma** por encima del margen y se ve; con `R` bajo el margen de
  error es grande → una tajada por debajo **se esconde en el ruido**. Así el equipo honrado, jugando
  bien el recon, **baja su propio suelo de ruido** y detecta tajadas más finas. *(De equipo en el MVP;
  por cuadrilla = iteración, solo con sentido en grupos grandes — ver
  [`Tematica-Honor-Entre-Ladrones.md`](./Tematica-Honor-Entre-Ladrones.md) §4.2.)*
  - **En el MVP el umbral es BINARIO** (bóveda *clara* / *a ciegas*); rangos difusos = iteración.
  - **Dónde ponerlo:** los buitres solo pueden forzar como mucho una fracción **`T/N`** de los
    fallos (el nº de preguntas por persona se cancela). Umbral **`U = m · T/N`** con `m = 1,5` →
    los buitres aportan a lo sumo **2/3** del camino a cegar la bóveda; el tercio restante exige
    **fallos reales de los honrados** (ningún bando la voltea solo). `%fallos del equipo < U` →
    **bóveda clara** (tajada visible); `≥ U` → **bóveda a ciegas** (tajada invisible esa noche). El
    multiplicador `m` es **calibrable** (subirlo da más margen al despiste honrado).
    *Ej.: 12 jug., 2 buitres → `T/N = 16,7 %` → `U = 25 %` → 15 de 60 fallos.*
  - **El rendimiento esperado es ORGÁNICO y solo lo conoce el servidor** (jitter sembrado por ronda, números no
    redondos): así nadie caza la tajada restando un `c·N` limpio → el **único** canal que revela la magnitud es
    esta revelación gated por el recon. *(Ver `Diales-Motor-Arranque.md §1.2`.)*

> **Las dos capas son independientes — y esto es lo que salva el equilibrio:** el umbral de
> visibilidad solo afecta a la huella **blanda** (la deducción social). Una **tajada invisible** (por
> debajo del suelo de ruido) **sigue sumando calor** y **sube igual tu `c(s)`** → la tirada del
> confidente (§2.2) te puede pillar de todas formas. **No hay tajada "perfectamente segura":** puedes
> esquivar a tus compañeros una noche con un recon flojo, pero no a la matemática — y las tajadas
> invisibles **se acumulan** (aunque ese calor se **enfría** si te agazapas — §2.3). Aunque el recon vaya fatal toda la partida, los buitres **no** se
> vuelven impunes.

### 2.2 Huella dura — la tirada del confidente (automática y pública)
- Cada tajada suma **"calor"** a tu ficha personal (proporcional a cuánto robaste).
- En vez de un **umbral fijo** ("si pasas X, te delatan"), es más limpio con una **tirada**: cada
  noche el confidente "tira un dado" y la probabilidad de que te delate **crece con cuánto has
  picoteado**. Robar poco → casi nunca sale; robar a lo bestia → sale pronto.
- Si la tirada acierta, la delación es **automática y pública**: **te pillan y todo el mundo se
  entera** al amanecer. Para la delación por codicia no hay matices ni "soplo a uno" — la claridad
  es la gracia: el castigo a la avaricia es **visible y ejemplar**.
- **Máximo UN buitre cazado por ronda (decidido 2026-10-27).** Se tira **por cada buitre** (cada uno contra
  su `c(s)`), pero el confidente **solo se lleva a uno por ronda**. Si **varias tiradas aciertan**, se
  **elige una al azar** (uniforme entre las que salieron); los demás "acertados" **se salvan por los pelos**
  y reciben un **aviso privado 🔒** (*"El confidente estuvo a punto de cantar tu nombre…"*) — que, de paso,
  les empuja a **enfriarse** la próxima noche (§2.3). Mantiene el ritmo de bajas acotado (≤1 por el
  confidente) y coherente con "el día elimina máx. 1".
- Delatado = **detenido** al amanecer → pierdes toda opción al botín final **y la policía te
  confisca una parte del alijo** (no todo — ver §4).
- **Pacing — la caza del confidente sustituye al ajuste de cuentas de ese día:** si el confidente
  caza a alguien (público) en el amanecer, **no hay votación de expulsión** esa jornada. Así el día
  elimina **como mucho a 1** (confidente *o* voto, nunca ambos) → el ritmo de bajas queda acotado y
  el nº de rondas ≈ jugadores. *Tradeoff a vigilar: ese día una captura (en parte aleatoria)
  desplaza la votación deliberada; se asume porque los honrados se llevan un buitre confirmado
  gratis.* *(Ver [`Tematica-Honor-Entre-Ladrones.md`](./Tematica-Honor-Entre-Ladrones.md) §3.)*
- **Visualización para el jugador:** el buitre ve **en todo momento su probabilidad actual de
  que le pillen** (un medidor que sube con cada tajada **y baja si te agazapas**, §2.3). Es deliberado: convierte el dilema en una
  decisión legible y tensa — *"voy al 18 %… si picoteo esta noche subo al 35 %, ¿me arriesgo?"*.
  > Nota: esto **reemplaza** la propuesta anterior de "aviso difuso, sin número". Mostrar la
  > probabilidad hace el riesgo táctil, como un manómetro de presión; siempre se puede volver a
  > difuminar en playtest si resulta demasiado frío.

> La huella blanda mantiene vivo el juego de detectives (lo divertido). La huella dura (la tirada)
> es la **red de seguridad que garantiza el equilibrio**: por mucho que engañes socialmente, **no
> puedes picotear a lo grande y quedar impune**.

### 2.3 El calor se enfría si te agazapas (decaimiento — decidido 2026-10-27)

El `calor` que alimenta la tirada **no es una cuenta de por vida: es calor RECIENTE.** Es una variable
**propia, separada del `alijoTotal`** (el dinero sisado **nunca** baja — te lo quedas; lo que se enfría es
el *rastro*). Cada noche, antes de la tirada:

- **Picoteas** → el calor **sube** (proporcional a la tajada de esa noche).
- **No tocas nada (agazaparse)** → el calor **se enfría −50 %** (con un suelo que lo manda a 0).

La tirada usa el **calor actual**, no el histórico. Así un 20 % de la noche robada baja a ~10 % si te
agazapas una noche, y a ~5 % a la segunda.

**Por qué (agencia con coste):** da al buitre **contrajugada** frente al dado —hoy pura suerte creciente—:
puede "enfriarse" renunciando a tajada. El coste está **incorporado** (noches sin robar = sin alijo), así
que **no rompe el equilibrio**: **redistribuye** el riesgo hacia quien picotea **mucho y sostenido**,
premiando la contención y el *timing*. La tasa global de caza se mantiene en la diana (~40 %) **recalibrando**
la curva (`w`, `W`, `f` + la **velocidad de enfriamiento**, nuevo dial — §3).

**Sigue sin haber tajada "perfectamente segura":** cada golpe te deja **caliente la noche que robas y 1–2
más** mientras se enfría; durante esa **ventana** el dado tira contra ti. Un **pelotazo grande huele más
tiempo** (al partirse a la mitad, tarda más noches en bajar del umbral relevante). Lo que cambia respecto al
modelo anterior: el calor ya **no se arrastra de por vida**, es la exposición **reciente**.

> **Descartado:** bajar la probabilidad "si nadie te vota". Blindaba al buitre **socialmente invisible**
> —justo al que el confidente debe cazar— y era un buff **gratis**. Regla: una palanca de seguridad debe
> **costar** algo; el enfriamiento cuesta tajada.

**UI (medidor del olfato del confidente, solo buitre 🔒)** — tres piezas, sin capas:
1. **La probabilidad de esta noche sube en vivo con el dial de tajada** (*"si te llevas X → Y %"*).
2. **Línea de pronóstico del enfriamiento:** *"si no robas → mañana baja al Z %"* — enseña la bajada *entre
   días* en el momento de decidir (resuelve que la subida es interactiva pero la bajada ocurre entre sesiones).
3. **Rastro con iconos** de las últimas noches: 🪙 = noche de tajada · · = noche tranquila (el buitre lee su
   propio patrón). *Fallback si el juego se vuelve mecánico: mostrar solo zonas frío/caliente, sin número.*

---

## 3. La clave: así "forzamos" el porcentaje sin amañarlo

Tu pregunta era: *si los buitres deben ganar un X% para el equilibrio, ¿cómo lo hacemos?
¿Forzamos ese porcentaje a dejar huella?* **Exacto, pero al revés de como suena:** no fijamos el
porcentaje de victoria, fijamos **la probabilidad de que te pillen según cuánto tajadas**, y el
porcentaje de victoria **emerge** en el valor justo.

**Por qué funciona:** robar de más te da dinero seguro **pero** te sube el calor → más
probabilidad de que el confidente te delate → menos sobrevives → ganas menos. Si ajustamos bien
esa curva, **robar de más deja de compensar**: cada nivel de tajada rinde lo mismo. Y como "picotear
poco-y-ganar" ya rinde lo mismo que "ser honrado-y-ganar", **todo converge al punto justo solo**.

- Un buitre **prudente** tajada poco, casi nunca lo pillan, gana el botín a menudo.
- Un buitre **avaricioso** tajada mucho, lo pillan a menudo, casi nunca gana el botín (pero ya
  cobró su alijo).
- **Los dos salen a cuentas iguales.** La curva del confidente hace que toda estrategia aterrice
  en la misma recompensa esperada.

<details>
<summary><b>Para el que quiera el detalle matemático (opcional)</b></summary>

Sea `W` una "parte ganadora" del botín, `w` la prob. base de que ganen los buitres si no los
pillan (≈ ½), `f` la fracción del alijo que te confisca la policía al detenerte, y `s` lo que
tajada un jugador. Queremos que la **recompensa esperada sea plana** sea cual sea `s` (que robar de
más no compense). Imponiendo `EV(s) = EV(0)` sale la curva de captura que hay que implementar con
las huellas:

```
   c(s) = s / ( w·W + f·s )          ← probabilidad de que te delaten, según cuánto tajadas
```

Esa `c(s)` es **literalmente la tirada**: cada noche se saca un número uniforme en [0,1] y, si cae
por debajo de `c(s)`, el confidente te delata. (Por eso hablamos de "tirar un dado" y no de un
umbral fijo: el umbral era un caso degenerado de esto, y el medidor que ve el jugador es
precisamente `c(s)`.)

Y el **tope de tajada cae solo** (es el punto donde haría falta captura > 100%):

```
   s_máx = w·W / (1 − f)
```

Con `w = ½` y `f = ½` → **`s_máx = W` = una parte ganadora.** Justo la regla que habíamos
propuesto a ojo en el doc de balance §2. La confiscación `f` y la tasa de captura son
**deterrentes intercambiables**: si confiscas más (f alto), hace falta pillar menos a menudo, y
al revés.

En la práctica, `w` y el comportamiento humano varían, así que **se usa esta curva como punto de
partida y se calibra con los datos** que el Perista ya registra.
</details>

---

## 4. La confiscación (decisión confirmada)

Al ser detenido, pierdes **una parte** del alijo, **no todo** —tu idea—: así "te lo llevas casi
seguro" pero la detección **sigue mordiendo** (si no, el que "juega a perder" no temería nada).

- **Parámetro `f`** = fracción confiscada. Propuesta inicial: **`f ≈ 0,4–0,5`**.
- Es un **dial de equilibrio**: subir `f` permite que el confidente delate menos a menudo (curva
  más suave) manteniendo el mismo efecto disuasorio.

---

## 5. El segundo trabajo del confidente: el soplo de rebalanceo

> **Alcance (importante):**
> - **Opción de partida:** el soplo de rebalanceo es **configurable al crear la sala** (como el
>   Vidente). Los jugadores deciden si lo habilitan.
> - **NO entra en la v1 (MVP):** sus señales de "avance excesivo" (la 2ª curva de §5.1) deben
>   **definirse con datos reales**, y para eso necesitamos jugar partidas primero. Es una
>   iteración posterior; la v1 se apoya solo en la tirada de §2.2 (que sí es autocalibrable por la
>   fórmula) y en la deducción social.

La tirada de §2.2 castiga la **codicia individual**. Pero puede pasar que los buitres jueguen
finos (picotean poco, no saltan la tirada) y aun así **al bando honrado le vaya fatal**: les delatan
leales noche tras noche y no aciertan a quién echar. Para eso, el confidente tiene un segundo
trabajo: **vigilar el estado de la partida y, si los buitres van demasiado bien, dar un empujón a
los honrados.** Es la pieza nº1 del "empujón" del
[`Balance-Economia-Recompensa.md`](./Balance-Economia-Recompensa.md) §4, hecha **dinámica**.

### 5.1 La segunda curva: "¿les va demasiado bien a los buitres?"
El Perista calcula un **índice de ventaja de los Buitres** a partir de señales de salud de la partida:
- **nº de honrados delatados/detenidos** (cuántos leales han caído),
- **tajada total** acumulada vs. botín (cuánto se está vaciando la caja),
- **nº de buitres ya detenidos** (cuántos han caído del otro bando),
- (opcional) **rondas transcurridas** y proporción viva honrados/buitres.

Si ese índice supera lo esperado para ese punto de la partida → **el confidente actúa**.

> Ojo: esta curva es **distinta** de la tirada de §3. Aquella mira a **un jugador** (su codicia);
> esta mira a **toda la partida** (el desequilibrio de bando). Una castiga al avaricioso; la otra
> rescata al equipo que va perdiendo.

### 5.2 El empujón: un soplo secreto y ambiguo a un leal
- El confidente **filtra en secreto** una pista a un honrado. **No revela un rol**; solo **acota**:
  *"Uno de estos dos no es de fiar."*
- Ahora ese leal tiene **información parcial** y un trabajo: **deducir cuál de los dos** y, sobre
  todo, **convencer al resto sin quemarse** (si grita de más, los buitres lo delatan esa noche).
- Es un **empujón, no un chivatazo**: no decide la partida, da a los honrados una palanca para
  **coordinarse** — justo lo que la investigación señala como lo más potente para el equilibrio
  ([`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md) §4, §6).

### 5.3 La capa de faroles: los buitres también pueden "decir que les contactó"
Como el soplo es **privado e inverificable**, **cualquiera puede afirmar que el confidente lo
contactó** — incluido un buitre que **miente** para sembrar sospecha sobre un honrado o desviar
la caza. Esto es oro de deducción social:
- Un honrado real con soplo y un buitre farolero **suenan igual** → el grupo debe **juzgar la
  credibilidad**, no fiarse del "me lo dijo el confidente".
- Añade profundidad sin coste: el mismo mensaje sirve de arma a los dos bandos.

### 5.4 Por qué nos conviene para el equilibrio
- **Ayuda solo cuando hace falta:** en grupos casuales que no coordinan, empuja; cuando los
  honrados ya dominan, **se calla** (no castiga al experto). Equilibrio dinámico sin amañar.
- **No amaña:** da *información*, no *resultados*. El honrado aún debe acertar y convencer; el
  buitre puede contrarrestar con faroles. El desenlace sigue dependiendo del juego.
- **100 % programático → dial calibrable con datos:** frecuencia de soplos, umbral del índice y
  cuán ambigua es la pista (acotar a 2, a 3, con/sin motivo) se afinan con el histórico que el
  Perista ya registra.

---

## 6. Decisiones de diseño del confidente (afinar en playtest)

1. **Delación dura (§2.2): DECIDIDA** → **tirada automática y pública** contra `c(s)`; el jugador
   **ve su probabilidad** de que le pillen. (Antes barajábamos público/privado/graduado y "aviso
   difuso"; ambas quedan resueltas aquí.)
2. **Índice de ventaja de los Buitres (§5.1): ¿qué señales y con qué peso?** Punto de partida: honrados
   delatados, tajada total vs. botín, buitres detenidos, rondas. → *calibrar con datos.*
3. **Soplo de rebalanceo (§5.2): frecuencia y ambigüedad.** ¿Acotar a 2 o a 3 sospechosos? ¿Con o
   sin motivo? ¿Cada cuánto como máximo? → *calibrar con datos.*
4. **Grupos rotatorios: ¿tamaño y rotación?** Cuadrillas de 3–4 que rotan cada noche maximizan el
   poder del cruce (intersección) sin delatar demasiado rápido.

---

## 7. Las 3 frases que explican el juego

> *(cumpliendo el requisito de explicar la economía en 3 frases sencillas)*

1. **El botín** se construye entre todos cada noche y se reparte al final entre los que ganen.
2. **Picotear** te asegura una parte (que sale del botín de todos), pero cuanto más picoteas más probable
   es que un **confidente** te delate — y si lo hace, te pillan **en público**: pierdes parte de lo
   robado y toda opción al botín.
3. Por eso **robar poco y aspirar al gran botín** o **picotear sobre seguro y arriesgarte a que te
   pillen** salen a cuentas parecidas — y tocar **honrado** o **buitre** da lo mismo a la larga.

---

## 8. Resumen

- **La tajada deja huella** en dos niveles: blanda (déficit + cuadrillas rotatorias + pistas que se
  afilan → deducción social) y dura (**tirada del confidente**: a más tajada, más probable la
  delación **automática y pública** → red de seguridad). El jugador **ve su probabilidad** de caer.
- **No forzamos el % de victoria; forzamos la curva de captura** `c(s)` con las huellas, y el %
  justo emerge solo. El **tope de tajada ≈ una parte ganadora** sale de la propia matemática.
- **El confidente tiene un 2º trabajo:** una segunda curva mide si a los buitres les va
  demasiado bien y, si es así, filtra **en secreto** una pista **ambigua** a un leal (empujón, no
  chivatazo). Los buitres pueden **farolear** con ella. Equilibrio dinámico, sin amañar.
- **La detención confisca parte del alijo** (`f ≈ 0,4–0,5`), no todo: conserva la tensión sin
  traicionar tu "te lo llevas seguro".
- Todo son **puntos de partida calibrables** con los datos que ya registramos.
