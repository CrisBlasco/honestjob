# Cómo se juega — An Honest Job

> **Para jugadores.** Explica **todas las mecánicas** del juego, una a una.
>
> Cada mecánica tiene **dos capas**:
> - **🎭 En la guarida** — te lo cuenta **El Perista**, dentro de la historia (la banda, los golpes de
>   noche, el botín común, los buitres que picotean). Es para poner ambiente.
> - **🎮 Qué hace** — en claro, sin rodeos: qué efecto tiene en el juego y qué te conviene.
>
> Pensado para el móvil: secciones cortas, se lee de un vistazo. No desvela el rol de nadie: todos leéis
> lo mismo.
>
> **Fuente de verdad:** las mecánicas y cifras de este texto se han **verificado contra el código
> implementado** (`packages/rules`, el motor del juego), por si los docs de diseño de `../ideation/`
> hubieran quedado desfasados. Diseño narrativo y voz en `./Voz-El-Perista.md`. Fecha: 2026-10-30.

---

## De qué va esto

> *"Tengo un trabajo. Una banda, un botín y alguien que va a picotear. Sois una cuadrilla de ladrones de
> élite: cada noche dais un golpe y lo que sacáis va a una caja común. Repartiréis cuando el plan salga…
> si llegáis. Porque entre vosotros hay quien mete la mano en cada golpe y, llegado el momento,
> pensará venderos a la poli. Unos jugáis con honor. Otros juegan a quedarse con vuestra parte. Suerte
> distinguiendo a unos de otros."* — El Perista

Esto es un juego de **robos, mentiras y deducción** para 5 a 20 jugadores, **por turnos** (no en
tiempo real: entras cuando puedes). Hay dos bandos ocultos: **Honrados** y **Buitres**. Y hay dos cosas
que perseguir: **ganar la partida** y **salir rico**. No siempre van juntas.

---

## 1. Los dos bandos y el objetivo

### 🎭 En la guarida
> *"Casi todos sois ladrones honrados: queréis repartir la caja con honor, en cuanto descubráis quién se
> está quedando con vuestra parte. Pero escondidos entre vosotros hay unos cuantos **buitres**. Picotean
> del botín para su bolsillo y, cuando llegue la hora, piensan delatar a los leales y largarse con todo.
> Ni ellos saben del todo si fiarse entre sí."*

### 🎮 Qué hace
- Al empezar, El Perista te reparte un bando **en secreto**: **Honrado** o **Buitre**.
- **Si eres Honrado** (la mayoría): no sabes quién es quién. Tu trabajo es **descubrir a los buitres y
  echarlos** antes de que te vendan.
- **Si eres Buitre** (la minoría oculta): conoces a los demás buitres y habláis en un **canal secreto**.
  Robas de la caja común y delatas honrados a la policía.
- **El número de buitres** depende del tamaño de la banda: suele ser **1** en grupos pequeños y sube poco
  a poco en los grandes.
- **El Perista** es el sistema: lleva las cuentas, canta los resultados y hace cumplir las reglas. Es
  imparcial y nunca filtra lo que no debe.

**Lo que te conviene:** si te toca buitre, roba **con cabeza**. Si te toca honrado, juega al **detective**:
mira, ata cabos y vota bien.

---

## 2. El ritmo: noche y día

### 🎭 En la guarida
> *"Se juega por fases, no a la vez. Cae la noche: estudiáis el plano y dais el golpe. Amanece: contamos
> los muertos y ajustáis cuentas. Y otra vez. Entra cuando puedas, haz lo tuyo, y yo avanzo cuando estáis
> todos o se acaba el tiempo."*

### 🎮 Qué hace
El juego avanza en **rondas**. Cada ronda tiene dos ventanas: **NOCHE** y **DÍA**, siempre en este orden:

```
🌙 NOCHE  1. El reconocimiento (El Plano)  → preparáis el golpe (trivia)
          2. La Bóveda                     → dais el golpe (los buitres deciden cuánto picotear)
          3. La delación                   → los buitres entregan a un honrado a la poli

☀️ DÍA    4. El amanecer                   → se cuenta qué pasó anoche
          5. El ajuste de cuentas          → debatís y votáis a quién echar
```

Y vuelta a empezar, hasta que un bando gana.

- La **duración de cada ventana** la fija el anfitrión: de **un cuarto de hora** (jugar del tirón una tarde)
  a **un par de días** (jugar "poco a poco").
- **El reconocimiento** tiene su propio reloj corto; el resto de jugadas las haces cuando quieras dentro
  de la ventana.
- Si no entras a tiempo, no bloqueas al grupo: El Perista avanza igual.

**Lo que te conviene:** entra en cuanto puedas para no perderte tu jugada. El **tablón** se consulta
siempre, de día o de noche.

---

## 3. El reconocimiento — "El Plano" (la trivia)

### 🎭 En la guarida
> *"Antes de forzar nada, el plano. Estudiáis el sitio: la gente que entra y sale, los descuidos, la mejor
> ruta de huida. Si os sabéis la casa, el golpe sale redondo y rendís más. Y si mete la mano un buitre,
> sabréis exactamente cuánto se ha llevado. Si vais a ciegas… se roba a oscuras, y alguien lo agradecerá."*

### 🎮 Qué hace
Una **trivia** sobre el sitio del golpe. Contestáis **todos**, honrados y buitres. Cuanto mejor lo hagáis
**entre todos**, mejoran **tres cosas** esa noche:

1. **Entra más dinero** en el golpe (un plan mejor rinde más botín).
2. **Las tajadas se ven mejor.** Con un buen plan, El Perista sabe *exactamente* cuánto debería rendir el
   golpe, así que cualquier robo **canta**. Con un plan chapucero, la bóveda queda **"a ciegas"** y los
   robos se esconden en el ruido.
3. **Puede salir una coartada** (ver §9).

Dos avisos:
- **Cuenta el resultado de la banda entera, no el tuyo solo.** Un buitre que falla a propósito **no basta**
  para dejar la bóveda a ciegas: harían falta fallos de honrados también.
- **Quién quiere qué:** a todos les viene bien más botín y una coartada. Pero a los buitres **no** les
  interesa que se vea cuánto hay en la bóveda. Tienen que elegir entre contestar bien (más botín, más
  coartada) o mal (esconder lo que picotean).

**Lo que te conviene:** si eres honrado, **esfuérzate**. No es solo por el dinero: contestar bien **te
convierte en mejor detective**, porque destapa las tajadas.

**Algunas noches no hay plano: hay que reventar la alarma («La Combinación»).** Si el anfitrión lo eligió
(o la sala está en «Mezcla» y esa noche toca), en vez de la trivia cada uno descifra **su propio código** de
4 dígitos del 0 al 9 (sin repetidos) en **60 segundos** y como mucho **8 intentos**. Tras cada intento, cada
casilla te dice si el dígito **va ahí** ✅, **está en otra posición** ↔ o **no está** ✗. Cuantos menos
intentos, mejor cuenta para la banda: resolverlo en 4 o menos vale como un 5/5 del Plano, en 5 un 4/5… y
sin resolver, 0. Todo lo demás (botín, bóveda nítida o a ciegas, coartada) funciona igual.

**Otras noches toca ensayar la huida («La Huida»).** En vez de la trivia, cada uno conduce **su propia
carretera** de 3 carriles: el coche acelera solo (hasta un tope) y tú lo mueves a izquierda y derecha con
◀ ▶ para esquivar las vallas de la pasma. Hay **5 puntos de control**: cada uno que pases cuenta como un
acierto (5 controles = un 5/5 del Plano). **Un choque y se acabó**, y no se puede pausar. Todo lo demás
funciona igual.

---

## 4. La Bóveda (el golpe) y la tajada

### 🎭 En la guarida
> *"Cae la noche, la caja espera. Cada uno deja en la guarida lo que recogió. Si eres honrado, lo dejas
> todo — tú eres de los honrados, ¿no? Si eres buitre… coge lo tuyo, y lo que puedas. Cada moneda de más
> deja olor. Lo que falte respecto a lo esperado es, exactamente, lo que alguien metió al bolsillo: la
> escena del crimen que estudiaréis al amanecer."*

### 🎮 Qué hace
Cada ladrón **aporta su parte** del golpe. **La caja siempre se abre y rinde algo**: no hay que "superar"
nada ni se puede fallar el golpe.

- **Si eres honrado:** no decides nada. Das tu parte entera y confirmas. (Si no entras a tiempo, El
  Perista la aporta por ti: nunca estropeas el golpe por despiste.)
- **Si eres buitre:** además usas tu **dial de tajada** para decidir **cuánto te quedas**, de **0 hasta el
  tope permitido**. Lo que picoteas sale del botín común y va a tu **alijo** privado.

**Lo que falte** en el golpe respecto a lo esperado es, exactamente, **lo que se ha picoteado esa noche**.
Esa es la primera pista de la banda.

**Lo que te conviene:** si eres buitre, el **dinero que te quedas es tuyo pase lo que pase** (ver §5), pero
cuanto más robas, **más rastro dejas** (ver §6 y §7). Si eres honrado, mira bien el déficit al amanecer: te
dice *cuánto* robaron (aunque todavía no *quién*).

---

## 5. Las dos bolsas de dinero: botín y alijo

### 🎭 En la guarida
> *"Hay dos bolsillos. El botín: la caja común, que crece cada noche y se reparte al final entre los que
> ganen. Y el alijo: la mordida privada del buitre. El alijo es dinero seguro — te lo llevas aunque tu
> bando pierda — pero sale del botín de todos y deja huella. Ni entre ladrones hay honor: el buitre que se
> pasa también le roba a sus propios compañeros."*

### 🎮 Qué hace
- **El botín** (la caja común) crece con cada golpe y **se reparte al final solo entre el bando ganador**
  (ver §15).
- **El alijo** (tu mordida) solo lo tiene el buitre. Es **dinero seguro: te lo quedas aunque pierdas**…
  pero **sale del botín de todos** y **deja rastro**.

Esto crea **el dilema del buitre**, que es el corazón del juego:

| Tu jugada (buitre) | Lo seguro | Lo posible | El riesgo |
|---|---|---|---|
| **Picotear** | Un pellizco garantizado, pase lo que pase | — | Dejas huellas y encoges el botín |
| **No picotear y apostar** | Nada | Una parte del **botín entero** | Tienes que **sobrevivir** hasta el final |

Es **pájaro en mano o dos volando**. Puedes incluso "jugar a perder": picotear sobre seguro y
desentenderte del resto. Pero ojo, ni así estás del todo a salvo (ver §6).

**Lo que te conviene:** no hay respuesta única — esa es la gracia. Robar poco y aspirar al botín, o robar
sobre seguro y arriesgarte, salen **a cuentas parecidas**. Elige tu estilo.

---

## 6. El Confidente y el "calor" (cómo te pillan por robar) — **clave**

### 🎭 En la guarida
> *"Hay un soplón en la ciudad. No sabe quién eres… pero huele el dinero. Cada vez que picoteas dejas un
> rastro caliente, y cuanto más robas, más fuerte huele. Cada noche el confidente tira los dados: cuanto
> más caliente estás, más fácil es que cante tu nombre. Si lo hace, la poli te trinca y se entera todo el
> mundo. ¿La buena noticia? El rastro se enfría si te agazapas: una noche sin tocar nada y el olor baja.
> Pero un pelotazo grande apesta durante días."*

### 🎮 Qué hace
Esta es **la mecánica más importante de entender**. Picotear **siempre** te expone al confidente, aunque
nadie en la banda se dé cuenta de tu robo.

- Cada vez que robas acumulas **"calor"** (proporcional a cuánto robaste esa noche).
- Cada noche, tras el golpe, se **"tira un dado"** para cada buitre: **cuanto más calor tienes, más
  probable es que el confidente te delate**.
- Si te toca, la delación es **automática y pública**: **te detienen y todo el mundo se entera** al
  amanecer. Si te pillan, se sabe que **eras buitre**.

Lo importante del **calor** (léelo bien):
- **El calor es RECIENTE, no de por vida.** Picotear lo sube; **una noche sin robar nada lo enfría** (baja
  más o menos a la mitad). Si te agazapas dos noches, baja mucho más.
- **El dinero robado nunca baja** — eso es tuyo. Lo que se enfría es solo el **rastro**.
- **No hay tajada 100 % segura.** Aunque la bóveda esté "a ciegas" y tus compañeros no te deduzcan, el
  dado del confidente **sigue contando tu calor**. Un robo invisible te puede pillar igual.
- **Verás tu propia probabilidad** de que te pillen: en la Bóveda, un medidor del **olfato del confidente**
  junto a tu **calor acumulado**. El medidor **sube** a medida que acumulas calor picoteando y **baja**
  cuando te agazapas (te recuerda que, si te agazapas, se enfría).
- Si el confidente caza a alguien ese día, **ese día no hay votación** (ver §10): la poli ya se llevó a uno.

**Lo que te conviene (buitre):** **roba con cabeza.** Un pelotazo grande te deja oliendo varias noches; si
lo das, plantéate **enfriarte** después (noches tranquilas) para bajar el riesgo. El que se pasa y de
seguido, cae. **Para el honrado:** cuando el confidente caza a alguien, tienes un **buitre confirmado
gratis** — aprovéchalo para cruzar quién estaba cerca de ese.

---

## 7. Cómo te deducen tus compañeros (la huella blanda)

### 🎭 En la guarida
> *"El confidente es una cosa. Tus compañeros, otra. Al amanecer yo canto cuánto faltó del golpe. No digo
> quién — en el golpe estabais todos —, pero el número habla. Crúzalo con la trivia, con los votos de cada
> cual, con a quién han ido delatando… y el cerco se estrecha. Cuanto más picoteas, más clara suena mi
> campana."*

### 🎮 Qué hace
Aparte del confidente, picotear deja un rastro **que deducen los demás jugadores**:
- **El déficit es público:** sabréis que *alguien* robó y *cuánto*. Por sí solo no dice **quién** (estabais
  todos en el golpe).
- Para señalar al culpable, se combina con: **cómo le fue a cada uno en el reconocimiento**, el
  **historial de votos**, **a quién han ido delatando** los buitres y **quién se contradice**.
- Cuanto más robas, **más nítida** es la pista que suelta El Perista.
- Recuerda: con un **buen reconocimiento** el déficit se ve fino y asoma hasta un robo pequeño; con uno
  malo, la bóveda queda **a ciegas** y los robos se esconden.

**Lo que te conviene:** como honrado, el déficit + los patrones de voto son tus mejores armas. Como buitre,
cuida que tu robo no destaque cuando la bóveda esté clara.

---

## 8. La delación (los buitres entregan a un honrado)

### 🎭 En la guarida
> *"Reunión de carroña. Los buitres hablan bajo, donde los honrados no oyen, y le ponen un nombre a la
> poli. Esa noche, alguien de los leales no vuelve a casa. Así es como la carroña va limpiando la mesa."*

### 🎮 Qué hace
Cada noche, los buitres se reúnen en su **canal secreto** y eligen a **un honrado** para **entregarlo a la
policía**. Esa persona **cae detenida** y queda fuera de la partida (lo sabréis al amanecer).

- Es la forma que tienen los buitres de ir **reduciendo a los honrados**.
- **Toda caída revela el bando** al amanecer. Como la delación siempre cae en un honrado, el amanecer dirá
  *"era honrado"*.
- Un honrado detenido **no pierde su parte**: si al final **ganan los honrados, cobra igual** (ver §15).

**Lo que te conviene:** como buitre, delatar a quien más os investiga. Como honrado, fíjate en **a quién no
delatan nunca**: puede ser un buitre protegiendo a los suyos.

---

## 9. La coartada (te libra de la delación esa noche)

### 🎭 En la guarida
> *"A veces tienes una buena excusa para esa noche. La poli llama a tu puerta… y no hay nadie en casa.
> Nadie sabe quién la tiene ni de dónde salió. Puedes presumir de ella, claro. Que te crean ya es cosa
> tuya."*

### 🎮 Qué hace
La **coartada** te protege de la **delación** por una noche.

- Cada **acierto del reconocimiento es una papeleta** (de 0 a 5; en La Combinación, según los intentos; en La Huida, uno por control).
- Entre **todos** (¡también los buitres!) se **sortea una** coartada para esa noche: **cuantas más
  papeletas, más opciones**. Nadie sabe a quién le tocó. Si nadie acierta nada, esa noche no hay coartada.
- Quien la tiene **no puede ser delatado** esa noche. Si los buitres lo intentan, **la delación falla y no
  cae nadie**: ellos ven que *"no se le pudo incriminar"* y el objetivo se entera de que **alguien lo
  intentó** (sin saber quién).
- **Límites:** la coartada **NO** te libra del confidente, **NI** de la votación del día. Y **no** se hace
  pública: puedes contarlo, pero los demás deciden si te creen.


**Lo que te conviene:** otra razón para **acertar la trivia**. Y si dices que te intentaron delatar pero
tenías coartada, puede ser verdad… o un farol. Juzga la credibilidad, no la palabra.

---

## 10. El amanecer (qué se cuenta y qué queda oculto)

### 🎭 En la guarida
> *"Amanece. Recuento. Cuento quién falta en la mesa y por qué. Cuento cuánto entró en la caja y cuánto
> faltó. Lo que no cuento es lo que no es asunto público: quién sigue siendo qué, eso lo averiguáis
> vosotros."*

### 🎮 Qué hace
Al amanecer, El Perista te pone al corriente de lo **público**:
- **Quién cayó anoche y por qué vía:** delación de los buitres (el caído era honrado) o caza del
  confidente (el caído era buitre). **Toda caída revela el bando del caído.**
- **Cómo fue el golpe:** cuánto entró y, sobre todo, **si faltó dinero** y cuánto. Con buen
  reconocimiento, el número es nítido; con uno malo, va emborronado ("a ciegas").
- Si el **confidente** cazó a alguien, **ese día no hay votación**.

**Qué NO se destapa hasta el final:** el rol de quien sigue vivo, los robos exactos de cada uno, y quién
era el **Vigía** (ver §11) — eso solo sale en el expediente (§15).

**Lo que te conviene:** el amanecer es tu **ronda de pistas**. Apúntalas: déficit, quién cayó, de qué
bando. Todo suma para el voto.

---

## 11. El Vigía (un honrado que ve si robaste)

### 🎭 En la guarida
> *"Entre los honrados puede haber un par de ojos extra: el vigía. Cada noche elige a uno y, cuando sale el
> sol, sabe si esa persona metió la mano. Información de oro… si consigue usarla sin delatarse. Porque el
> que sabe de más, desaparece pronto."*

### 🎮 Qué hace
El **Vigía** es un **rol honrado** secreto que activa el anfitrión. **Solo en bandas de 8 o más**.

- **Al empezar el reconocimiento** de cada ronda, el Vigía elige **a una persona** para vigilar (puede
  repetir).
- **Tras el golpe**, descubre **en privado si esa persona picoteó** esa noche.
  - Si "picoteó" → es culpable, es un buitre.
  - Si "no picoteó" → puede ser un honrado… o un buitre que esa noche no robó.
- Nadie sabe quién es el Vigía (ni siquiera se revela si cae: aparece solo como "honrado"). Se destapa en
  el expediente final.

**Lo que te conviene (Vigía):** tu info es valiosísima, pero si la cuentas a lo bruto, los buitres te
delatan. Convence **sin quemarte**.

---

## 12. El reclutamiento (la jugada de remontada del último buitre)

### 🎭 En la guarida
> *"Te has quedado solo. El último de los tuyos. Puedes seguir delatando… o tentar a un honrado: comprar su
> silencio y meterlo en la banda. Un aliado para sobrevivir, a cambio de medio botín. Tú verás si te
> compensa."*

### 🎮 Qué hace
Si la partida **empezó con dos o más buitres** y queda **uno solo vivo**, esa noche el superviviente puede,
**en vez de delatar**, **ofrecer a un honrado unirse a la banda**. Es **opcional** y **de un solo uso**.

- Si el honrado **acepta**: se vuelve buitre (entra al canal secreto, puede picotear). **Esa noche no cae
  nadie.**
- Si **rechaza** (o no responde a tiempo): es **delatado** y cae detenido… salvo que tenga **coartada** esa
  noche. Aun detenido, **si ganan los honrados cobra su parte**.
- **El precio:** pasáis de uno a dos buitres, así que **si ganáis, el botín se parte entre los dos**.
- **Un solo uso:** una vez enviada la oferta (se acepte o no), se gasta para el resto de la partida.

**Nota:** si la partida **empezó con un único buitre** (grupos pequeños), el reclutamiento está
**desactivado** — es una remontada, no una ventaja de salida.

**Lo que te conviene:** como buitre solitario, reclutar te da un aliado para sobrevivir, pero partes el
pastel. Como honrado al que le ofrecen entrar… decides a qué juegas.

---

## 13. El ajuste de cuentas (la votación del día)

### 🎭 En la guarida
> *"Las cartas, boca arriba. Habláis, acusáis, defendéis. Y luego votáis: ¿a quién entrega la banda? El voto
> es secreto hasta que cierro el plazo… y entonces se ven todos a la vez. Quien más votos reciba, a la
> calle — y se sabrá de qué pie cojeaba. Aquí siempre cae alguien. El silencio no os salva."*

### 🎮 Qué hace
La banda debate y **vota a quién expulsar**.

- **Mientras se decide, el voto es secreto.** Al cerrarse el plazo, **se revelan todos a la vez**: se ve a
  quién votó cada uno **de verdad** (más allá de lo que dijera en el debate).
- El **más votado queda fuera** y se revela si era **honrado** o **buitre**.
- **Empate:** si dos o más reciben los mismos votos, **la poli se lleva a uno al azar** de entre los
  empatados. (Y si nadie vota, cae uno al azar de toda la banda.) **Siempre cae alguien.**
- El historial de votos **queda consultable**: con quién vota cada cual, ronda tras ronda, es de las
  mejores pistas.

**Lo que te conviene:** es el **arma principal de los honrados** — expulsad a los buitres antes de que os
vendan. Vota **en caliente**, con el déficit de anoche fresco, y mira los **patrones de voto** de los
demás (quién salva siempre a quién).

---

## 14. Cómo termina la partida y quién gana

### 🎭 En la guarida
> *"Esto se acaba de una de tres maneras: cuando no queda ni un buitre en pie, cuando ya no queda ni un
> honrado, o cuando solo quedáis dos. Entonces abro las cartas y se ve quién era quién."*

### 🎮 Qué hace
La partida termina en cuanto pasa **una** de estas cosas:

1. **No queda ningún buitre** (los habéis detenido o expulsado a todos) → **ganan los Honrados**.
2. **Todos los vivos son buitres** (no queda ningún honrado) → **ganan los Buitres**.
3. **Solo quedan dos jugadores** → **ganan los Buitres** (si no acabó antes por la condición 1 o 2 es que al
   menos uno de los dos es buitre).

> **Ojo:** mientras quede algún honrado y haya **más de dos** vivos, la partida **sigue** aunque los buitres
> ya sean mayoría. Es a propósito: les da más noches para **picotear y engordar su parte**.

**Lo que te conviene:** como honrado, tienes que **cazarlos a todos antes de que la banda baje a dos**.
Como buitre, **basta sobrevivir** (que quede uno).

---

## 15. El reparto del botín y el ranking

### 🎭 En la guarida
> *"Y llega el momento de la verdad: abro el expediente. Quién picoteó, cuánto, quién fingió mejor y cuánto
> se lleva cada uno. Los alijos ya están cobrados. El botín que quede, para los que ganaron — y no a partes
> iguales: el mejor ladrón se lleva más."*

### 🎮 Qué hace
Cuando acaba, El Perista **revela todos los roles** y reparte.

- **Los alijos ya están cobrados** por quien los picoteó, ganen o pierdan. (Si te pilló el confidente,
  pierdes **una parte** del alijo; si te expulsaron por voto, lo conservas entero.)
- **El botín común que quede:**
  - **Si ganaron los Honrados:** una **mitad** se reparte **igual entre todos los honrados** (incluidos los
    detenidos o expulsados: que te delataran no te quita tu parte). La **otra mitad va por mérito**: cuánto
    acertaste en el reconocimiento y la **puntería de tus votos** (cuántos cayeron en un buitre). Así el
    mejor detective se lleva más, pero nadie se queda sin su parte. Y **si te delataron pronto no te
    penaliza**: cuenta lo bien que jugaste, no cuánto duraste.
  - **Si sobrevive algún Buitre:** se lo lleva(n) él o ellos (a partes iguales si son dos). Los buitres
    pillados no cobran botín, solo lo que les quede de alijo.
- Además hay un **marcador individual** (alijo + tu parte del botín) para ver quién fue el mejor ladrón.

**Lo que te conviene:** como honrado, **juega bien toda la partida**, no solo sobrevive — el mérito (trivia
+ votos certeros) sube tu parte. Como buitre, equilibra el alijo que te aseguras con la opción al botín.

---

## El juego en tres frases

1. **El botín** se construye entre todos cada noche y se reparte al final entre los que ganen.
2. **Picotear** te asegura una parte (que sale del botín de todos), pero cuanto más robas más huellas
   dejas, y si te pasas, **el confidente te delata**: pierdes parte de lo robado y toda opción al botín.
3. Por eso **robar poco y aspirar al gran botín** o **picotear sobre seguro y arriesgarte a que te pillen**
   salen a cuentas parecidas — y tocar **honrado** o **buitre** da lo mismo a la larga.

---

## Chuleta rápida (términos)

| Palabra | Qué es |
|---|---|
| **Botín** | La caja común; se reparte al final entre el bando ganador. |
| **Alijo** | Tu mordida privada (buitre). Segura, pero deja rastro. |
| **Picotear / tajada** | Meter la mano en el golpe y quedarte con parte. |
| **La Bóveda** | El golpe de la noche; cada uno aporta su parte. |
| **El Plano / reconocimiento** | La trivia que prepara el golpe. |
| **Coartada** | Te libra de la delación esa noche (nunca de confidente ni voto). |
| **Delación** | Entregar a un honrado a la poli; queda detenido. |
| **El Confidente** | El soplón que, cuanto más robas, más fácil te delata. |
| **Calor** | Tu rastro reciente de robo; sube al picotear, baja si te agazapas. |
| **El Vigía** | Rol honrado que ve si alguien picoteó (bandas de 8+). |
| **Reclutamiento** | El último buitre ofrece a un honrado unirse, en vez de delatar. |
| **Ajuste de cuentas** | La votación del día para expulsar a alguien. |
| **El Perista** | El sistema: lleva las cuentas y reparte. |
| **Expediente** | El informe final con toda la verdad y el ranking. |
