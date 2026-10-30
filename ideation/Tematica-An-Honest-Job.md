# Temática: "An Honest Job"

> Marco narrativo del juego. Una cuadrilla de ladrones da golpes cada noche para construir un
> **botín común**… pero algunos **traidores picotean de cada golpe** y planean fugarse con todo.
> Esta temática reviste las mecánicas ya diseñadas (Bóveda, trivia, sabotaje, deducción) y les
> da una justificación natural.
>
> Complementa: [`Deduccion-Sabotaje-Minijuegos-Ideacion.md`](./Deduccion-Sabotaje-Minijuegos-Ideacion.md) ·
> [`Competidores-Analisis.md`](./investigacion/Competidores-Analisis.md)
>
> Fecha: 2026-10-25

---

## 1. El pitch

> *Sois una cuadrilla de ladrones de élite. Cada noche dais un golpe y el alijo va a una caja
> común que repartiréis si lográis el gran atraco final. Pero hay honor… y hay quien no lo
> tiene. Escondidos entre vosotros, unos **buitres picotean** de cada botín y, llegado el
> momento, piensan **delatar a los leales** y largarse con todo. ¿Descubriréis quién mete la
> mano en la caja antes de que os vendan a todos?*

El gancho temático es perfecto porque **la traición es literal y mecánica**: no es una
abstracción ("eres de bando malo"), es *robarte a ti* y *venderte a la poli*. Cada mecánica
del juego se explica sola dentro de la ficción.

---

## 2. Glosario: mecánica → tema

Esta tabla es la "piedra Rosetta" del juego. Toda la mecánica ya diseñada se mantiene; solo
cambia el nombre y el arte.

| Mecánica (genérica) | Nombre temático | Nota |
|---------------------|-----------------|------|
| Fieles | **La cuadrilla / Ladrones honrados** | Quieren repartir el botín con honor. |
| Traidores | **Los Buitres** | Roban del bote y planean fugarse con todo. |
| Bote / premio compartido | **El botín (la caja común)** | Crece con cada golpe. |
| Botín privado del traidor | **El alijo (la mordida)** | Lo que picotean en secreto. **Garantizado aunque pierdan; se resta del botín común.** |
| Sabotear una prueba | **Picotear / meter la mano** | Robar de la caja durante el golpe. |
| "Dado de exposición" | **Dejar huellas** | Cuanto más picoteas, más rastro dejas en la escena. |
| Asesinato nocturno | **Delatar / dar el soplo** | Un leal cae detenido por la policía. |
| Mesa Redonda / expulsión | **El ajuste de cuentas** | La cuadrilla echa a un sospechoso. |
| Escudo (inmunidad) | **La coartada** | Te libra de caer detenido esa noche. |
| Vidente / investigador | **El Vigía** | Vigila a un miembro y ve si picoteó. |
| Delación automática por exceso | **El Confidente** | Si dejas demasiadas huellas, suelta tu nombre. Red de seguridad del equilibrio. |
| Detención del buitre | **La redada** | Al delatado le confiscan **parte** del alijo (no todo). |
| Narrador / sistema | **El Perista** | El que recibe el alijo y lleva las cuentas (= el servidor). |
| Reclutar traidor | **Comprar a un honrado** | Tentar a un leal a picotear también. |

---

## 3. El ciclo día/noche, en clave de atraco

La temática permite una división **día = preparación / noche = golpe** muy natural, y de paso
asigna cada minijuego a su fase:

```
   ┌──────────── DÍA: AJUSTAR CUENTAS Y PREPARAR ────┐
   │  1. Amanecer: el Perista informa de quién cayó    │
   │     detenido anoche y de cómo fue el último golpe  │
   │     (¿faltó parte del botín? = alguien picoteó)       │
   │  2. El ajuste de cuentas: debate + voto → se echa  │
   │     al sospechoso, que revela si era honrado o     │
   │     buitre  (se decide CON la info del golpe)   │
   │  3. Reconocimiento: TRIVIA sobre la ciudad          │
   │     (callejero, rutas de huida, horarios) → prepara │
   │     el golpe de ESTA noche                          │
   └──────────────────────────────────────────────────┘
                        ↓
   ┌──────────── NOCHE: EL GOLPE ───────────────────┐
   │  4. LA BÓVEDA: cada ladrón aporta en secreto su   │
   │     parte del trabajo; la suma debe forzar la caja │
   │  5. Los buitres deciden cuánto PICOTEAR (y         │
   │     arriesgan dejar huellas)                       │
   │  6. Los buitres eligen a quién DELATAR → preso  │
   └──────────────────────────────────────────────────┘
                        ↓  (se repite)
```

**Por qué este orden:** el **ajuste de cuentas va primero**, para votar con la información
recién revelada del golpe de anoche (quién pudo picotear, el déficit, a quién delataron). Solo
después, ya con la cuadrilla "depurada", se hace el **reconocimiento** para preparar el golpe
de esa misma noche. Así ninguna pista se desperdicia: se decide a quién echar en caliente.

**Por qué funciona la ficción:** el "reconocimiento" (trivia de ciudades) justifica que el
conocimiento dé ventaja antes del golpe; "la Bóveda" es el golpe en sí; y el fallo del golpe
(déficit) es, literalmente, la prueba de que **a alguien se le pegó algo a los dedos**.

**Ritmo de bajas (confidente vs. ajuste de cuentas):** si en el amanecer el **confidente delata** a
un buitre (caza pública, [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md) §2.2),
**se salta el ajuste de cuentas** de esa jornada — ya ha caído alguien. Así el día elimina **a lo
sumo a 1** (confidente *o* voto). Con la delación nocturna, el ritmo es de ~1–2 bajas por ciclo →
**el nº de rondas escala con los jugadores** (≈ N), lo que permite acotar la economía por ronda sin
prefijar un total (ver [`Balance-Economia-Recompensa.md`](./Balance-Economia-Recompensa.md) §3).

---

## 4. Las dos pruebas del MVP, vestidas

### 4.1 La Bóveda — *forzar la caja fuerte* (Motor ① contribución oculta)
- **Ficción:** cada ladrón entrega en secreto su "parte" del golpe (fuerza la cerradura, desactiva
  la alarma, carga el furgón). **La caja siempre se abre y rinde algo** — todos, honrados y
  buitres, están alineados en abrirla y maximizar el botín. **No hay umbral de "abrir o fallar":**
  el golpe tiene un **rendimiento esperado** `V_ronda` (afinado por el recon) y punto.
- **Picotear:** un buitre entrega de menos y se guarda la diferencia en su **alijo**. Lo que **falte
  respecto a ese esperado** es, por definición, lo picoteado → el Perista anuncia: *"faltan 9.000 del
  botín… alguien ha metido la mano"*.
- **Deducción:** el déficit dice **cuánto** se picoteó, no **quién** (en el golpe están todos). Para
  localizar al culpable por datos hacen falta **cuadrillas** rotatorias (cruzar quién estuvo en los
  golpes con déficit → intersección; ejemplo en el doc de ideación §5), que son **post-MVP y solo para
  grupos grandes**. En el MVP base la deducción se apoya en recon, votos, delaciones y contradicciones
  (+ el confidente caza al avaricioso).

### 4.2 El Plano — *conocer la ciudad* (Motor ② trivia)
- **Ficción:** antes de dar el golpe hay que **casar el terreno**: conocer la ciudad, sus
  calles, monumentos, transporte, rutas de huida. Trivia de ciudades (y geografía, cultura
  urbana, etc.).
- **¿Qué aporta preparar el golpe? Dos cosas (y la 2ª es la clave):**
  1. **Sube el techo del botín de esa noche.** Más aciertos de reconocimiento → mejor plan →
     la Bóveda de esa noche puede rendir más. Concretamente, la ronda **arranca con 4/5 del
     potencial asegurado** y el recon **completa el quinto restante**, proporcional a los aciertos
     (`botín = 0,8·V + 0,2·V·R`). Da emoción y sube la apuesta, pero por sí solo *no* desequilibra
     (un botín mayor escala a ambos bandos — modelo por ronda en
     [`Balance-Economia-Recompensa.md`](./Balance-Economia-Recompensa.md) §3).
  2. **Mejora la "precisión contable" del golpe → hace el picotear más detectable.** Con un buen
     plan, el Perista sabe *exactamente* cuánto debería haber rendido la caja, así que cualquier
     desvío (tajada) deja **huellas más nítidas**. Con un plan chapucero, el golpe es caótico y la
     tajada se esconde en el ruido. → **El reconocimiento es la palanca que convierte a los
     honrados en mejores detectives**: tienen un motivo real para esforzarse, más allá del botín.
     - Dicho formalmente: el recon fija el **umbral de visibilidad** (el "suelo de ruido") a partir
       del cual una tajada asoma en el informe del Perista. **En el MVP es una puntuación de EQUIPO**
       (un único `R` para toda la cuadrilla esa noche); recon **por cuadrilla** queda como
       **iteración**, con sentido solo en grupos grandes. El detalle, en
       [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md) §2.1.
     - **Ojo:** el umbral solo afecta a la huella **blanda**. Una **tajada invisible sigue subiendo tu
       `c(s)`** → el confidente te puede pillar igual. No hay tajada "perfectamente segura".
- **Picotear aquí** es más sutil (fallar a propósito el reconocimiento), señal más débil — bien
  como variedad; el peso de deducción recae en la Bóveda.
- **Reskins baratos del mismo banco:** "rutas de huida", "peristas y mercado negro", "golpes
  históricos famosos"… misma mecánica, distinta ambientación.

---

## 5. Economía en clave de atraco (todo en puntos)

- **El botín (caja común):** sube con golpes exitosos y buen reconocimiento. Es el premio que
  se reparte **al final** entre el bando ganador.
- **Picotear = sacar dinero del botín común a tu alijo privado.** Lo clave: **el alijo es dinero
  seguro** — te lo llevas *aunque pierdas* — y **se resta del botín común** que todos esperan
  repartir. Picotear tiene riesgo de **dejar huellas**.
- **El dilema del buitre (el corazón del juego):**
  - **Picotear y asegurar:** te garantizas un pellizco pase lo que pase. Puedes incluso **"jugar a
    perder"**: ya tienes lo tuyo. Pero achicas el botín final y dejas rastro.
  - **No picotear y apostar:** manos limpias, menos rastro y opción al **botín entero** (más
    grande, sin mermar)… pero solo si **sobrevives hasta el final**.
- **Final:**
  - Alijos picoteados → **ya están cobrados** por quien los picoteó (ganen o pierdan).
  - Botín común restante → si la cuadrilla detiene a todos los buitres, **lo reparten los
    honrados**; si sobrevive algún buitre, **se lo lleva**.

El eslogan lo resume: *un pájaro en mano… o dos volando*. El detalle fino y las matemáticas, en
[`Balance-Economia-Recompensa.md`](./Balance-Economia-Recompensa.md).

---

## 6. Roles, vestidos

| Rol | Nombre temático | Qué hace |
|-----|-----------------|----------|
| Fiel | **Ladrón honrado** | Da el golpe de verdad, deduce quién tajada. |
| Traidor | **Buitre** | Tajada del botín y delata a los leales. |
| Vidente (opcional) | **El Vigía** | Cada noche vigila a 1 miembro y descubre si picoteó esa noche. *(Investigación atada al robo — elegante.)* |
| Escudo (ítem) | **La coartada** | Inmunidad a ser delatado esa noche. |
| Narrador/sistema | **El Perista** | Lleva las cuentas, revela resultados, modera. Es el servidor. |

> Idea de color (de Fusebox): **arquetipos ligeros** de ladrón al crear personaje
> —*El Cerebro*, *El Músculo*, *El Carterista*— que den identidad sin complicar la mecánica.

---

## 7. Tono, ambientación y UX

- **Estética:** cine de atracos (heist). Oscuro, elegante, tensión jazz. Planos de la ciudad,
  cajas fuertes, expedientes policiales.
- **Copy con carácter:** el Perista habla con voz de película negra. *"Alguien se ha quedado
  con su parte. Y con la de otro."*
- **Pantalla de resultados:** "parte del golpe" tipo expediente — quién cayó, cuánto se picoteó,
  el reparto final. Muy compartible (viralidad).
- **Nick con carácter:** cada jugador se presenta con el **nick** que eligió al registrarse (que puede ser
  bien temático — *La Viuda*, *El Fontanero*…). *(Se descartó el alias de ladrón por partida y el ocultar la
  cuenta hasta el final; ver `Decisiones.md §1` "Identidad: solo NICK".)*

---

## 8. Por qué esta temática nos conviene (estratégico)

- **Diferenciación e IP propia:** nos aleja de la marca registrada "The Traitors" (ver riesgo
  en [`Competidores-Analisis.md`](./investigacion/Competidores-Analisis.md) §6) con un universo **propio y
  reconocible**.
- **La mecánica se vuelve diégesis:** picotear, delatar, coartada, huellas… no hay que "explicar
  reglas", basta con contar la historia. Baja la curva de aprendizaje (nuestra ventaja frente
  a Ultimafia).
- **Hueco de mercado:** "heist social-deduction multijugador y asíncrono" está prácticamente
  vacío (matriz §4 del análisis de competidores).

---

## 9. Decisiones

**Cerradas:**
- **Nombre del juego:** *An Honest Job* ✔ (decidido 2026-10-29; marca única EN).
- **Orden del día:** amanecer → **ajuste de cuentas** → **reconocimiento** ✔ (§3).
- **Nombre del bando sin honor:** **Los Buitres** ✔ (confirmado).

**Abiertas:**
1. **¿La eliminación nocturna es "delatar a la policía" (cae preso) o "silenciar"?** Propuesta:
   **delatar** — es la traición más coherente con "honor entre ladrones".
2. **¿Marcador individual** (mejor ladrón de la partida) además del botín de bando? Útil para
   la sensación de logro de los honrados cuando el botín se diluye (ver balance §5).
3. **¿El Vigía ve "picoteó / no picoteó"** (atado al golpe) **o "es traidor / no"** (clásico)? La
   primera opción es más temática y más sutil.
