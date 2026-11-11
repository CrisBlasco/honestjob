# Cómo se juega — An Honest Job

> **Para jugadores.** Primero **lo imprescindible** (secciones 1–5, unos 3 minutos): qué es, cómo se gana,
> las fases, cómo se cae y cómo se descubre a un buitre. Después, **a fondo** (sección 6) cada mecánica con
> más detalle, y el **glosario** (sección 7).
>
> - **Secciones 1–5:** frase llana, sin metáforas. Son **los mismos textos que verás en la app** (pasos del
>   HUD, tarjetas de fase, pantalla del caído). Fuente: `./Explicar-El-Juego.md §3` («Textos canónicos
>   compartidos»); si cambia una regla, se cambia allí y aquí a la vez.
> - **Sección 6:** cada mecánica con dos capas: **🎭 En la guarida** (te lo cuenta El Perista, para poner
>   ambiente) y **🎮 Qué hace** (en claro).
>
> No desvela el rol de nadie: todos leéis lo mismo. Las cantidades que aún se están calibrando se dan en
> cualitativo («una parte», «una prima»).
>
> **Fuente de verdad:** reglas verificadas contra el código (`packages/rules`: `dossier.ts`, `day.ts`,
> `night.ts`, `dials.ts`, `serialize.ts`). Versión EN espejo en `./Como-Se-Juega-Jugador.en.md`; página
> pública en `apps/web/public/como-se-juega.html`. Voz en `./Voz-El-Perista.md`.
> Fecha: 2026-11-11 (estructura nueva tras el playtest de noviembre; `Decisiones.md §1`, «Explicar el juego»).

---

# Lo imprescindible

## 1. Qué es

Sois una banda de ladrones: cada noche dais un golpe y el dinero va a una caja común, **el botín**. Pero
entre vosotros hay **buitres**: roban de la caja a escondidas y cada noche entregan a uno de vosotros a la
policía. Cada día votáis a quién echar: si echáis a todos los buitres, ganáis; si aguantan hasta que solo
quedéis dos, ganan ellos.

> *¿Conoces el pueblo duerme? Los buitres son los lobos; la delación es su ataque de noche y la votación,
> la del pueblo. Lo nuevo: además roban.*

- Al empezar, **El Perista** (el sistema que lleva las cuentas y las reglas) te reparte un bando **en
  secreto**: **Honrado** (la mayoría) o **Buitre** (una minoría oculta; cuántos, no se anuncia).
- Los honrados no saben quién es quién. Los buitres se conocen entre sí y hablan en un chat secreto.
- De 5 a 20 jugadores, **por turnos**: no hace falta estar a la vez; entras cuando puedes dentro del reloj.

---

## 2. Cómo se gana

| | **Honrados** (la mayoría) | **Buitres** (minoría oculta) |
|---|---|---|
| **Ganan si…** | No queda **ningún buitre** en la banda. | Quedan **solo dos** en la banda y alguno es buitre (o ya no queda ningún honrado). |
| **Cobran** | El botín se reparte entre **todos los honrados, también los caídos**: la mitad a partes iguales y la otra mitad según lo bien que jugaste (aciertos en la preparación y votos que cayeron en un buitre). Si cazáis rápido, hay prima. | El botín, entre los **buitres que sigan en la banda**. |
| **Además** | — | Cada buitre se queda **lo que robó** (su alijo), gane o pierda. Si lo caza el Confidente, pierde una parte. |

**La cuenta atrás:** cada ronda cae gente (de noche y de día). La partida acaba en cuanto se cumple una de
las dos condiciones. En la app lo verás así: **«Quedáis 7 · se acaba al quedar 2»**.

---

## 3. Las fases

La ronda tiene **dos ventanas**, **noche** y **día**, cada una con **un reloj**. Dentro de la ventana cada
uno hace sus pasos a su ritmo. **La ventana se cierra cuando todos han hecho su parte o se acaba el reloj**,
y entonces se resuelve todo de golpe. *(La duración del reloj la elige el anfitrión: desde un rato para
jugar del tirón hasta días para jugar poco a poco.)*

```
UNA RONDA
🌙 NOCHE  (un reloj)
   1. Preparación   (Reconocimiento · La Combinación · La Huida)
   2. Golpe         (La Bóveda)
   3. Delación      (El Conclave)
   ⏱ Al cierre: se da el golpe y se sabe quién cae
        │
        ▼
☀️ DÍA  (un reloj)
   4. Resultado     (El Amanecer)
   5. Votación      (Ajuste de cuentas)
   ⏱ Al cierre: se revelan los votos y el más votado queda fuera
        │
        ▼
   ↻ otra ronda, hasta que gane un bando
```

Cada paso tiene un **nombre llano** (el que ves en la barra de arriba de la app) y, entre paréntesis, el
**nombre de su pantalla**.

| # | Paso (pantalla) | Qué pasa | Si eres honrado | Si eres buitre |
|---|---|---|---|---|
| 🌙 1 | **Preparación** (Reconocimiento · La Combinación · La Huida) | Un minijuego corto que juega toda la banda. | Hazlo lo mejor que puedas: cuanto mejor lo haga la banda, **más dinero** da el golpe. Cada acierto es una papeleta para la **coartada** de esta noche. *(Vigía: antes eliges a quién vigilar.)* | También juegas. Fallar adrede esconde cuánto robáis, pero da menos botín y se ve en el Tablón. |
| 🌙 2 | **Golpe** (La Bóveda) | Cada uno pone su parte del golpe. | Confirmas tu parte. No decides nada más, pero **mientras, los buitres deciden a quién delatar**: si te eligen, caes al cerrar la noche (salvo coartada). | Eliges **cuánto robar**; va a tu bolsillo (alijo). Cuanto más robes, y más seguido, más fácil que el Confidente te delate. |
| 🌙 3 | **Delación** (El Conclave) | Los buitres eligen a quién entregar a la policía. | No haces nada. **Esta noche puedes caer**, salvo que tengas la coartada. | Elegís a un honrado. *(Si quedas solo, puede que puedas reclutar.)* |
| ☀️ 4 | **Resultado** (El Amanecer) | Se cuenta la noche: cuánto dinero entró, cuánto se robó, **quién cayó y por qué**. | Léelo: quién cayó y de qué bando era. | Lo mismo, y mira si tu robo se notó. |
| ☀️ 5 | **Votación** (Ajuste de cuentas) | Debatís en el chat y votáis a quién echar. | Vota a quien creas buitre. Fíjate en quién vota a quién. | Desvía los votos lejos de ti y de los tuyos. |

**El Vigía** (solo en partidas de **8 o más jugadores**, si el anfitrión lo activa): un honrado secreto que,
al empezar cada noche, elige a quién vigilar y al amanecer sabe si robó. Más en 6.4.

**Qué pasa al cierre**

- **Noche:** se da el golpe: se cuenta el dinero, la policía detiene a quien delataron (salvo coartada) y
  el Confidente puede cazar a un buitre.
- **Día:** se revelan los votos: el más votado queda fuera y se ve su bando. **Si hay empate**, se sortea
  entre los empatados. **Si nadie vota**, se sortea entre todos los que siguen en la banda. Siempre cae
  alguien.

**Si no actúas a tiempo:** la preparación cuenta como fallo; en el golpe, el Perista pone tu parte por ti;
en la votación, no votas. No bloqueas al resto: la partida sigue.

**Día sin votación:** si el Confidente cazó a un buitre esa noche, ese día no se vota (ya cayó uno).

---

## 4. Cómo se cae

| Cómo | Cuándo | A quién | Se puede evitar | Qué se ve |
|---|---|---|---|---|
| **Delación** | Al cerrar la noche | Solo honrados (la eligen los buitres) | Con la **coartada** de esa noche | Al amanecer: quién cayó; era honrado. Si la coartada lo paró, esa noche nadie cae por delación y el objetivo se entera en privado de que lo intentaron. |
| **Confidente** | Al cerrar la noche | Solo buitres (tirada; más probable cuanto más haya robado en las últimas noches) | Robando menos | Al amanecer: quién cayó; era buitre. Ese día no hay votación. |
| **Votación** | Al cerrar el día | Cualquiera | Convenciendo a la banda | Quién votó a quién, quién cayó y su bando. |

**Cada ronda** pueden caer hasta dos de noche (una delación y un buitre cazado) y uno de día.
**Toda caída revela el bando del caído.**

**Reclutamiento** (raro): si el último buitre te ofrece unirte y dices que no (o no contestas), te delata.

### Qué cobras si caes

Caer no te saca de las cuentas: cuando acaba la partida, cobras según tu bando.

| Quién · cómo | Qué cobras |
|---|---|
| **Honrado** (por delación o por votación) | Si los honrados echan a todos los buitres, **cobras tu parte del botín** igual que los que siguen. |
| **Buitre · por votación** | Te quedas **todo lo que robaste** (tu alijo), pero el botín ya no es para ti, ganen o no los tuyos. |
| **Buitre · por el Confidente** | La policía se queda **una parte de lo que robaste** y el botín ya no es para ti. |

Ya no votas, pero puedes mirar el Tablón y opinar en el chat general. Al final verás el **Expediente** con
toda la verdad.

---

## 5. Cómo se descubre a un buitre

El dinero que falta solo dice **cuánto** se robó, no **quién**. Para descubrir a un buitre, cruzad lo que
es público (todo queda en el **Tablón**):

- **Los votos:** al cierre de cada día se ve quién votó a quién. Quien salva siempre a la misma persona, o
  vota siempre a quien acaba siendo honrado, da pistas.
- **Las delaciones:** los buitres eligen a quién entregar. ¿A quién no tocan nunca?
- **La preparación:** cómo le fue a cada uno. Fallar mucho puede ser despiste… o una forma de esconder lo
  que se roba.
- **Las caídas:** cada caído revela su bando. Cuando cae un buitre, mira quién le defendía.
- **El Vigía**, si lo hay: sabe si alguien robó, pero tiene que convenceros sin delatarse.

> 💬 **Usad el chat en todas las fases.** El chat general está abierto toda la partida, de día y de noche
> (también escriben los caídos). Contad lo que veis, pedid explicaciones y poneos de acuerdo antes de votar:
> si los votos se reparten, se salva el buitre. *(Los buitres tienen además su chat secreto por la noche.)*

> 🎭 *"Yo canto lo que es público. El resto lo ponéis vosotros: quién vota a quién, a quién se llevan de
> noche, quién dice una cosa y hace otra. Atad cabos."* — El Perista

---

# A fondo

## 6. Las mecánicas, una a una

### 6.1 Botín y alijo: las dos bolsas de dinero

#### 🎭 En la guarida
> *"Hay dos bolsillos. El botín: la caja común, que crece cada noche y se reparte al final entre los que
> ganen. Y el alijo: la mordida privada del buitre. El alijo es dinero seguro, te lo llevas aunque tu bando
> pierda, pero sale del botín de todos. Ni entre ladrones hay honor: el buitre que se pasa también le roba
> a sus propios compañeros."*

#### 🎮 Qué hace
- **El botín** crece con cada golpe y se reparte al final **solo entre el bando ganador** (ver 6.6).
- **El alijo** solo lo tiene el buitre: es lo que se queda en el golpe (su **tajada**). Es **dinero
  seguro**: se lo queda aunque pierda (salvo la parte que confisca la policía si lo caza el Confidente).
- **Lo que roban los buitres sale del botín de todos.** Al amanecer se canta el **déficit**: el dinero que
  falta en la caja respecto a lo que debía entrar. Es **dinero que pierde la banda**, y el motivo para
  cazar buitres cuanto antes. Ojo: dice **cuánto** se robó, no **quién** (en el golpe estáis todos).
- Si la preparación salió mal, la bóveda queda **a ciegas**: ni siquiera se sabe bien cuánto se ha robado.

**El dilema del buitre**, el corazón del juego:

| Tu jugada (buitre) | Lo seguro | Lo posible | El riesgo |
|---|---|---|---|
| **Robar** | Un pellizco garantizado, pase lo que pase | — | Subes tu calor (Confidente) y encoges el botín que podrías ganar |
| **No robar y apostar** | Nada | Una parte del **botín entero** | Tienes que **seguir en la banda** hasta el final |

**Lo que te conviene:** no hay respuesta única. Robar poco y aspirar al botín, o robar sobre seguro y
arriesgarte, salen a cuentas parecidas. Elige tu estilo.

---

### 6.2 El Confidente y el calor

#### 🎭 En la guarida
> *"Hay un soplón en la ciudad. No sabe quién eres… pero huele el dinero. Cada vez que picoteas dejas un
> rastro caliente, y cuanto más robas, más fuerte huele. Cada noche el confidente tira los dados: cuanto
> más caliente estás, más fácil es que cante tu nombre. ¿La buena noticia? El rastro se enfría si te
> agazapas."*

#### 🎮 Qué hace
El **Confidente** no es un jugador: es una tirada que hace El Perista **cada noche, para cada buitre**.

- Cada vez que robas acumulas **calor**, según cuánto robaste esa noche.
- Al cerrar la noche se tira para cada buitre: **cuanto más calor, más probable que el Confidente lo
  delate**. Si le toca, cae, se ve que **era buitre** y **ese día no hay votación**.
- **El calor es reciente:** una noche sin robar nada lo **enfría** (baja). El dinero robado no baja, solo
  el rastro.
- **Ningún robo es 100 % seguro:** aunque nadie de la banda lo note, la tirada cuenta tu calor.
- En el Golpe **ves tu propio riesgo**: un medidor del olfato del Confidente junto a tu calor. Y si la
  tirada estuvo a punto de pillarte, El Perista te avisa en privado.
- Si te caza el Confidente, la policía se queda **una parte de tu alijo** y pierdes toda opción al botín.

**Lo que te conviene (buitre):** roba con cabeza. Tras un golpe grande, plantéate unas noches tranquilas.
**(Honrado):** cuando el Confidente caza a alguien, tienes **un buitre confirmado**: mira con quién votaba
y a quién defendía.

---

### 6.3 La coartada

#### 🎭 En la guarida
> *"A veces tienes una buena excusa para esa noche. La poli llama a tu puerta… y no hay nadie en casa.
> Puedes presumir de ella, claro. Que te crean ya es cosa tuya."*

#### 🎮 Qué hace
La **coartada** te protege de la **delación** durante una noche.

- **Cada acierto de la preparación es una papeleta** (en el Reconocimiento, una por pregunta acertada; en
  La Combinación, según los intentos; en La Huida, una por punto de control).
- Entre **todos** (también los buitres) se **sortea una** coartada para esa noche: más papeletas, más
  opciones. Si nadie acierta nada, esa noche no hay coartada.
- Solo lo sabe **quien la tiene**. No se anuncia.
- Si los buitres delatan a quien tiene la coartada, **la delación falla**: esa noche no cae nadie por
  delación y el objetivo se entera en privado de que lo intentaron (sin saber quién).
- **No** te libra del Confidente **ni** de la votación.

**Lo que te conviene:** otra razón para hacer bien la preparación. Y si alguien dice «me intentaron delatar
pero tenía coartada», puede ser verdad… o un farol.

---

### 6.4 El Vigía

#### 🎭 En la guarida
> *"Entre los honrados puede haber un par de ojos extra: el vigía. Cada noche elige a uno y, cuando sale el
> sol, sabe si esa persona metió la mano. Información de oro… si consigue usarla sin delatarse."*

#### 🎮 Qué hace
El **Vigía** es un **honrado** con un poder secreto. Lo activa el anfitrión, **solo en bandas de 8 o más**.

- **Antes de la Preparación**, elige a **una persona** para vigilar (puede repetir).
- **Al amanecer** sabe, en privado, **si esa persona robó** esa noche.
  - «Robó» → es buitre seguro.
  - «No robó» → puede ser honrado… o un buitre que esa noche no robó.
- Nadie sabe quién es el Vigía. Si cae, solo se ve que era «honrado»; se descubre en el Expediente.

**Lo que te conviene (Vigía):** tu información vale oro, pero si la cuentas a lo bruto, los buitres te
delatan. Convence sin quemarte.

---

### 6.5 El reclutamiento

#### 🎭 En la guarida
> *"Te has quedado solo. El último de los tuyos. Puedes seguir delatando… o tentar a un honrado: comprar su
> silencio y meterlo en la banda. Un aliado para sobrevivir, a cambio de partir el botín."*

#### 🎮 Qué hace
Solo si la partida **empezó con más de un buitre** y queda **uno solo**: esa noche, **en vez de delatar**,
puede **ofrecer a un honrado unirse**. Es opcional y **de un solo uso** (se gasta al enviar la oferta).

- Si el honrado **acepta**: pasa a ser buitre (entra al chat secreto y puede robar). Esa noche no cae nadie
  por delación.
- Si **rechaza** o **no contesta a tiempo**: queda **delatado**, salvo que tenga la coartada. Aun caído,
  si ganan los honrados, cobra su parte.
- **El precio:** si los buitres ganan, el botín se parte entre los dos.

**Lo que te conviene:** al buitre solitario, un aliado le da aire pero parte el pastel. Al honrado tentado…
decides a qué juegas.

---

### 6.6 El reparto del botín

#### 🎭 En la guarida
> *"Y llega el momento de la verdad: abro el expediente. Quién robó, cuánto, quién fingió mejor y cuánto se
> lleva cada uno. Los alijos ya están cobrados. El botín, para los que ganaron, y no a partes iguales: el
> mejor ladrón se lleva más."*

#### 🎮 Qué hace
Al acabar, El Perista **revela todos los roles** y reparte.

- **Si ganan los honrados:** el botín se reparte entre **todos los honrados, también los caídos**:
  - **la mitad, a partes iguales**;
  - **la otra mitad, por mérito**: tus aciertos en la preparación y la **puntería de tus votos** (cuántos
    cayeron en un buitre). Caer pronto no te hunde: cuenta lo bien que jugaste, no cuánto duraste.
  - **Prima de golpe limpio:** si echáis a todos los buitres, se suma una prima por las noches que os
    ahorrasteis. **Cuanto antes, más prima.**
- **Si ganan los buitres:** el botín se reparte a partes iguales entre los **buitres que siguen en la
  banda**. Los buitres caídos no cobran botín, solo su alijo.
- **Los alijos** ya son de quien los robó, gane o pierda su bando (menos la parte confiscada si lo cazó el
  Confidente).
- El **Expediente** muestra cuánto se lleva cada uno (alijo + botín): ahí se ve quién fue el mejor ladrón.

**Lo que te conviene (honrado):** juega bien toda la partida, no solo sobrevive: el mérito sube tu parte.

---

### 6.7 Los minijuegos de la preparación

#### 🎭 En la guarida
> *"Antes de forzar nada, el plano. Estudiáis el sitio, la alarma, la ruta de huida. Si os sabéis la casa,
> el golpe sale redondo y rendís más. Si vais a ciegas… se roba a oscuras, y alguien lo agradecerá."*

#### 🎮 Qué hace
Cada noche la Preparación es **uno** de estos tres minijuegos (el anfitrión elige uno fijo o «Mezcla», que
los sortea). Lo juega toda la banda, cada uno el suyo.

- **El Plano (Reconocimiento):** una ficha del sitio del golpe que estudias sin prisa y, después, **5
  preguntas** con reloj sobre ella.
- **La Combinación:** descifras **tu propio código** de 4 dígitos (del 0 al 9, sin repetir) con un reloj y un
  máximo de intentos. Tras cada intento, cada casilla te dice si el dígito **va ahí** ✅, **está en otra
  posición** ↔ o **no está** ✗. Cuantos menos intentos, mejor cuenta para la banda.
- **La Huida:** conduces **tu propia carretera** de 3 carriles y esquivas las vallas de la policía con ◀ ▶.
  Hay **5 puntos de control**; cada uno que pases cuenta como un acierto. **Un choque y se acabó**, y no se
  puede pausar.

En los tres, el resultado de **toda la banda** decide lo mismo:
1. **Cuánto dinero da el golpe**: mejor preparación, más botín.
2. **Si la bóveda queda clara o a ciegas**: con buena preparación, el déficit de la noche se sabe con
   exactitud; con mala, va emborronado.
3. **Las papeletas de la coartada** (ver 6.3).

Cuenta el resultado de la banda entera, no el tuyo solo: un buitre que falla adrede **no basta** para
dejar la bóveda a ciegas. Y **cómo le fue a cada uno** queda en el Tablón.

---

# Consulta

## 7. Glosario

| Palabra | Qué es |
|---|---|
| **Banda** | Todos los jugadores de la partida. |
| **Honrado** | El bando mayoritario. Gana si no queda ningún buitre. |
| **Buitre** | El bando oculto. Roba del botín y delata honrados. |
| **El Perista** | El sistema: reparte roles, lleva las cuentas, cierra las fases y reparte. |
| **Botín** | La caja común; se reparte al final entre el bando ganador. |
| **Alijo** | Lo que ha robado un buitre. Es suyo aunque pierda (salvo lo que confisque la policía). |
| **Picotear / tajada** | Robar en el golpe / lo que te quedas esa noche. |
| **Déficit** | El dinero que falta en la caja tras el golpe: lo que se robó esa noche. |
| **Preparación** (El Plano, La Combinación, La Huida) | El minijuego de cada noche; decide cuánto da el golpe y las papeletas de coartada. |
| **Golpe** (La Bóveda) | Cada uno pone su parte; los buitres eligen cuánto robar. |
| **A ciegas** | Bóveda tras una mala preparación: no se sabe bien cuánto se robó. |
| **Delación** (El Conclave) | Los buitres entregan a un honrado a la policía. |
| **Coartada** | Te libra de la delación esa noche (nunca del Confidente ni de la votación). |
| **Confidente** | La tirada nocturna que puede delatar a un buitre; más probable cuanto más calor. |
| **Calor** | Tu rastro reciente de robo; sube al robar y baja si una noche no robas. |
| **Resultado** (El Amanecer) | El recuento de la noche: dinero, déficit, quién cayó y por qué. |
| **Votación** (Ajuste de cuentas) | La votación del día para echar a alguien; votos públicos al cierre. |
| **Vigía** | Honrado secreto que sabe si la persona que vigila robó (bandas de 8+). |
| **Reclutamiento** | El último buitre ofrece a un honrado unirse, en vez de delatar. |
| **Tablón** | La pantalla con todo lo público: votos, caídas, resultados de cada noche. |
| **Prima de golpe limpio** | Extra para los honrados si echan a todos los buitres; más cuanto antes. |
| **Expediente** | El informe final: todos los roles, quién robó cuánto y el reparto. |
