# Honor entre Ladrones — Reglas del juego

> *Un juego de robos, deducción y traición para 5 a 24 ladrones.*
>
> Manual para jugadores. (Para el detalle de diseño y las matemáticas internas, ver el resto de
> documentos del proyecto; este manual solo explica **cómo se juega**.)
>
> Fecha: 2026-10-25

---

## 1. La historia

Sois una **cuadrilla de ladrones de élite**. Cada noche dais un golpe y el alijo va a una **caja
común** —el **botín**— que repartiréis si lográis sacar adelante el gran plan.

Pero hay honor… y hay quien no lo tiene. Escondidos entre vosotros, unos cuantos **Codiciosos**
meten la mano en cada golpe: **sisan** del botín para su bolsillo y, llegado el momento, piensan
**delatar** a los leales a la policía y largarse con todo.

El resto sois **Ladrones honrados**: queréis repartir la caja con honor… en cuanto descubráis
quién se está quedando con vuestra parte.

> *"Alguien se ha quedado con su parte. Y con la de otro."* — El Perista

---

## 2. Cómo se gana

| Si eres… | Ganas si… |
|----------|-----------|
| **Honrado** | Al cerrarse la partida **no queda ningún Codicioso** en la banda (los habéis detenido o expulsado a todos). |
| **Codicioso** | **Sobrevives hasta el final** sin ser detenido ni expulsado (basta que quede uno). |

Y recuerda el otro marcador: **el dinero**. Aunque tu bando pierda, **lo que hayas sisado es tuyo**
(ver §7). Un buen ladrón no solo quiere ganar: quiere salir rico.

---

## 3. Quién es quién

- **Ladrón honrado** *(la mayoría)*: no sabe quién es de fiar. Da el golpe de verdad y debe
  **deducir** quién sisa para expulsarlo.
- **Codicioso** *(la minoría oculta)*: conoce a los demás Codiciosos. Sisa del botín y, de noche,
  elige a quién delatar. Su número depende del tamaño de la banda (lo fija el anfitrión): suele ser
  **1** en bandas pequeñas y sube poco a poco en las grandes.
- **El Perista** *(el sistema)*: el que recibe el alijo, lleva las cuentas, revela los resultados y
  hace cumplir las reglas. Es imparcial y lo ve todo. **Nunca** filtra lo que no debe.
- **Roles opcionales** (si el anfitrión los activa): el **Vigía** y **El Confidente** — ver §9.

> **Nadie usa su nombre real en este negocio.** Cada partida juegas con un **alias** de ladrón; tu
> identidad real solo se revela al final.

---

## 4. El ritmo del juego (asíncrono)

Se juega **por fases, no en tiempo real**. Cada fase dura **lo que decida el anfitrión**: desde
**media hora** (para jugar del tirón una tarde) hasta **un día entero** (para jugar "día por día"
sin prisa). Entras cuando puedes, haces tu jugada y el Perista avanza cuando todos han actuado o se
acaba el tiempo.

Cada **ronda** tiene un **Día** (ajustar cuentas y preparar) y una **Noche** (el golpe):

```
☀️  DÍA
   1. Amanecer          El Perista cuenta qué pasó anoche.
   2. Ajuste de cuentas  Debatís y votáis a quién expulsar.
   3. Reconocimiento     Trivia para preparar el golpe de esta noche.

🌙  NOCHE
   4. La Bóveda          Dais el golpe. Los Codiciosos deciden cuánto sisar.
   5. La delación        Los Codiciosos eligen a un leal para entregarlo a la poli.
```

Y vuelta a empezar, hasta que un bando gana.

---

## 5. El Día, paso a paso

### 5.1 Amanecer
El Perista te pone al corriente:
- **Quién cayó detenido** anoche (los Codiciosos delataron a alguien).
- **Cómo fue el último golpe**: cuánto entró en el botín y, sobre todo, **si faltó dinero**
  —*"el golpe salió 9.000 corto"*—. Si falta, es que **alguien metió la mano**. Esa es tu primera
  pista.

### 5.2 El ajuste de cuentas (la votación)
La cuadrilla debate y **vota en público** (todos ven quién votó a quién) a quién expulsar. El más
votado **queda fuera** y se revela si era **honrado** o **codicioso**. El historial de votos queda
consultable: con quién vota cada cual ronda tras ronda es de las mejores pistas. Es vuestra principal arma: expulsad a los Codiciosos
antes de que os vendan.

> Se vota **en caliente**, con la información del golpe de anoche recién revelada. El déficit te dice
> que *alguien* robó y *cuánto* — pero no *quién* (en el golpe estáis todos). Para señalar, fíjate en
> lo que **sí** distingue a unos de otros: **cómo le fue a cada uno en el reconocimiento**, **con
> quién vota cada cual** ronda tras ronda, **a quién han ido delatando** los Codiciosos y **quién se
> contradice**.

### 5.3 El reconocimiento ("El Plano")
Una **trivia** sobre la ciudad —calles, rutas de huida, lo que haga falta— para **preparar el golpe
de esta noche**. Cuanto mejor lo hagáis entre todos, **dos cosas mejoran**:

1. **Entra más dinero** en el golpe de esta noche (un plan mejor rinde más).
2. **Las sisas se ven mejor.** Con un buen plan, el Perista sabe *exactamente* cuánto debería rendir
   la caja, así que cualquier desvío canta. **Con un plan chapucero, la bóveda queda "a ciegas" y
   las sisas se esconden en el caos.**

> Por eso esforzarte en la trivia no es solo por el dinero: **es lo que te convierte en mejor
> detective.**

---

## 6. La Noche, paso a paso

### 6.1 La Bóveda (el golpe)
Cada ladrón **aporta su parte** del trabajo. **La caja siempre se abre y rinde algo** —
todos, honrados y codiciosos, queréis abrirla y sacar el máximo—. No hay que "superar" ninguna
dificultad: el golpe tiene un **valor esperado** y punto.

- **Si eres honrado:** no tienes nada que decidir. Das tu parte a tope y confirmas. (Si no entras a
  tiempo, el Perista aporta tu parte completa por ti: nunca perjudicas al golpe por despiste.)
- **Si eres codicioso:** además, usas tu **dial de sisa** para decidir **cuánto te quedas** (de 0 al
  tope permitido). Lo que sisas sale del botín común y va a tu **alijo** privado.

**Lo que falte** en el golpe respecto a lo esperado es, exactamente, **lo que alguien ha sisado** —
la "escena del crimen" que estudiaréis al amanecer.

### 6.2 La delación
Los Codiciosos se reúnen en su **canal secreto** y eligen a un **honrado** para **dar el soplo a la
policía**. Esa persona **cae detenida** y queda fuera (lo sabréis en el amanecer). Es la forma que
tienen los Codiciosos de ir reduciendo a los leales.

### 6.3 El reclutamiento (solo cuando queda **un** Codicioso)
Si **solo queda un Codicioso vivo**, esa noche puede, en vez de delatar, **intentar reclutar** a un
honrado ("comprar su silencio"). Es **opcional** y una jugada de **remontada**:

- Si el honrado **acepta**, se convierte en Codicioso (entra al canal secreto y puede sisar). **Esa
  noche no cae nadie.**
- Si **rechaza**, es **delatado** y cae detenido… salvo que esa noche tenga **coartada**, que también
  le protege de esto. Si no responde a tiempo, cuenta como rechazo. Aun detenido, **si ganan los
  honrados cobra su parte del botín**.
- **El precio de reclutar:** pasas de uno a dos Codiciosos, así que **si ganáis, el botín se reparte
  entre los dos**. Ganas un aliado para sobrevivir a cambio de partir el pastel — por eso es opcional.

---

## 7. El dinero: el corazón del juego

Hay **dos bolsillos**:

- **El botín (la caja común):** crece con cada golpe. Se **reparte al final** entre el bando que
  gane.
- **El alijo (tu mordida):** lo que un Codicioso sisa. Es **dinero seguro: te lo llevas aunque tu
  bando pierda**… pero **sale del botín de todos** y **deja rastro**.

Esto crea **el dilema del Codicioso** —el núcleo del juego—:

| Tu jugada | Lo seguro | Lo posible | El riesgo |
|-----------|-----------|------------|-----------|
| **Sisar** | Un pellizco garantizado, pase lo que pase | — | Dejas huellas; encoges el botín |
| **No sisar y apostar** | Nada | Parte del **botín entero** | Tienes que **sobrevivir** hasta el final |

> *Un pájaro en mano… o dos volando.* Puedes incluso **"jugar a perder"**: sisar sobre seguro y
> desentenderte. Pero ojo: si te detienen, la policía te **confisca parte del alijo** — así que ni
> siquiera el que juega a perder está del todo a salvo.

Y una guinda: como la sisa sale del bolsillo común, **un Codicioso avaricioso también roba a sus
propios compañeros**. Ni entre ladrones hay honor.

---

## 8. Cómo te pillan (las huellas)

Sisar **siempre deja rastro**, en dos niveles:

### 8.1 La huella blanda — tus compañeros te deducen
El déficit del golpe (lo que faltó) es público: sabrás que **alguien** robó y **cuánto**. Por sí
solo no dice *quién* (en el golpe estáis todos), así que se combina con el reconocimiento, el
histórico de votos, el patrón de delaciones y las contradicciones. *(Variante futura: cuando existan las
**cuadrillas**, el Perista dirá además **en qué grupo** faltó dinero, y cruzando varias noches la banda
**estrechará el cerco** hasta señalarte.)* Cuanto más sisas, más fuerte es el rastro (y antes salta el
confidente, §8.2).

### 8.2 La huella dura — El Confidente te delata
Cada vez que sisas acumulas **"calor"**. Cada noche se **"tira un dado"**: **cuanto más has sisado,
más probable es que un confidente te delate**. Si te toca, la delación es **automática y pública** —
**te detienen y todo el mundo se entera**.

- **Verás tu propia probabilidad** de que te pillen: un medidor que sube con cada sisa. *"Voy al
  18%… si siso esta noche subo al 35%, ¿me arriesgo?"*
- **No hay sisa 100% segura:** aunque la bóveda esté "a ciegas" y tus compañeros no te deduzcan, el
  dado del confidente **sigue contando tu sisa acumulada**.
- Si el Confidente caza a alguien ese día, **no hay votación** esa jornada: la policía ya se ha
  llevado a uno.

> Moraleja: **roba con cabeza.** El que se pasa, cae.

---

## 9. Roles e items opcionales

El anfitrión puede activarlos para dar más chicha (recomendados en bandas medianas y grandes):

- **La coartada:** cada día, una **pregunta del reconocimiento** es **especial** en secreto; entre
  **todos los que la aciertan** (¡también los Codiciosos!) se **sortea una coartada** para esa noche —
  un motivo más para responder bien, y nadie sabe cuál era la pregunta (si nadie la acierta, esa noche
  no hay coartada). Quien la tiene **no puede ser delatado** esa noche (pero **sí** puede ser expulsado
  en el ajuste de cuentas, y **no** te libra del Confidente). Si los Codiciosos intentan delatar a
  alguien con coartada, **la delación falla y esa noche no cae nadie**: ellos ven que *"no has podido
  ser incriminado"* y **el objetivo se entera de que alguien lo intentó** (sin saber quién). **Nada de
  esto se hace público** —las coartadas y los intentos de soplo son privados—: puedes contarlo, pero
  los demás deciden si te creen.
- **El Vigía (rol honrado):** **tras el ajuste de cuentas** elige a **un** miembro al que vigilar (la
  primera ronda, durante el reconocimiento); **tras la Bóveda** descubre **en privado si esa noche
  sisó**. Puede repetir objetivo. Es información de oro… si consigue usarla **sin delatarse** (si habla
  de más, los Codiciosos lo delatan).
- **El soplo del Confidente *(ampliación futura)*:** si a los Codiciosos les va *demasiado* bien, el
  Confidente puede pasar **en secreto** una pista **ambigua** a un leal (*"uno de estos dos no es de
  fiar"*). Ojo: cualquiera puede **mentir** diciendo que le han dado un soplo…

---

## 10. Si abandonas la banda

Esto es un negocio de compromiso. Si **no participas durante toda una ronda**, se considera que
**has abandonado la banda** y quedas **fuera de la partida**.

- Si eras **Codicioso**, **lo pierdes todo** — ni siquiera te llevas lo que habías sisado.
- La banda, con menos manos, irá a por **golpes más pequeños**: el botín de las siguientes rondas
  baja.

---

## 11. El final y el reparto

La partida termina en cuanto ocurre **una** de estas dos cosas:

1. **No queda ningún Codicioso** en la banda (los habéis detenido o expulsado a todos) → **ganan los
   Honrados**.
2. **Solo quedan dos jugadores** → se acabó el golpe. El Perista revela los roles y se aplica el §2.
   (A estas alturas casi siempre sobrevive un Codicioso, así que **suelen ganar los Codiciosos** — por
   eso, para ganar, los Honrados tienen que **cazarlos a todos antes de que la banda se reduzca a
   dos**.)

Entonces el Perista **revela todos los roles** y reparte:

- **Los alijos ya están cobrados** por quien los sisó — ganen o pierdan.
- **El botín común que quede:**
  - Si la banda **detuvo a todos los Codiciosos** → se lo reparten **los Honrados**, con una parte
    **base igual para todos** (incluidos los detenidos o expulsados) y el resto **según el mérito** de
    cada uno: lo bien que acertó el reconocimiento y la **puntería de sus votos** (cuántos cayeron en un
    Codicioso). Así el mejor detective se lleva más, pero nadie se queda sin su parte.
  - Si **sobrevive algún Codicioso** → **se lo lleva(n)** él o ellos (a partes iguales si son dos).

Al final verás el **"parte del golpe"**: quién cayó, cuánto se sisó, quién era quién y el reparto —
el momento en que el **expediente** del tablón se destapa del todo. El mejor momento para descubrir a
quién tenías al lado.

---

## 12. El juego en tres frases

1. **El botín** se construye entre todos cada noche y se reparte al final entre los que ganen.
2. **Sisar** te asegura una parte (que sale del botín de todos), pero cuanto más sisas más huellas
   dejas, y si te pasas **un confidente te delata**: pierdes parte de lo robado y toda opción al
   botín.
3. Por eso **robar poco y aspirar al gran botín** o **sisar sobre seguro y arriesgarte a que te
   pillen** salen a cuentas parecidas — y tocar **honrado** o **codicioso** da lo mismo a la larga.

---

## 13. Glosario de la calle

| Palabra | Qué significa |
|---------|---------------|
| **Botín** | La caja común. Se reparte al final. |
| **Alijo** | Tu mordida privada, lo que sisas. Seguro, pero deja rastro. |
| **Sisar** | Meter la mano en el golpe y quedarte con parte. |
| **Dial de sisa** | El control con el que el Codicioso decide cuánto robar esa noche. |
| **El Plano** | La trivia de reconocimiento que prepara el golpe. |
| **La Bóveda** | El golpe de la noche: cada uno aporta su parte. |
| **Delatar / dar el soplo** | Entregar a un leal a la policía (queda detenido). |
| **El ajuste de cuentas** | La votación del día para expulsar a un sospechoso. |
| **La coartada** | Item que te libra de caer detenido esa noche. |
| **Huella / calor** | El rastro que deja sisar; mucho calor = el confidente te delata. |
| **El Confidente** | Quien te delata si te pasas robando. |
| **El Vigía** | Rol que comprueba si alguien sisó esa noche. |
| **El Perista** | El sistema: lleva las cuentas y reparte. |
| **La redada** | Cuando te detienen: fuera del botín y te confiscan parte del alijo. |
