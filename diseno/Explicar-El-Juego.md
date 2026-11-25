# Explicar el juego — guía nueva + interfaz que se explica sola

> **Estado: fase 1 DECIDIDA e IMPLEMENTADA (2026-11-11), pendiente de validar en playtest (§7).** Decisiones
> en `Decisiones.md §1` ("Explicar el juego: prioridades"); las 5 de §9 se cerraron con la recomendación.
> Los textos de §3 viven en código en `apps/web/src/screens/game/phaseGuide.ts` (si cambias uno, cambia el
> otro). La guía para el jugador (`Como-Se-Juega-Jugador.md` y la página `/como-se-juega`) ya sigue §4.
>
> **Reglas y cifras verificadas contra el código** (`packages/rules/src/`: `dossier.ts`, `day.ts`, `night.ts`,
> `dials.ts`, `serialize.ts`) el 2026-11-11. Donde los docs de `ideation/` dicen otra cosa, se avisa en §8.

---

## 1. El problema (playtest de noviembre 2026)

Los jugadores, **incluso quienes ya conocen el pueblo duerme**, no entendían:

1. **El objetivo**: cómo se gana y cuándo acaba la partida.
2. **Por qué y cuándo caían**: les eliminaban sin saber qué había pasado.
3. **El flujo**: qué fase toca, qué significa cada una y qué pasa al acabar el reloj.

Los minijuegos sí se entendían más o menos.

**Lo que había en la app (2026-11-11):**

| Pieza | Problema |
|---|---|
| HUD con los pasos (`GameHud.tsx`) | No está en todas las pantallas (falta en Tablón, minijuegos, reparto) y en algunas no se queda fijo. Los pasos se ven muy pequeños. Nombres de jerga (Conclave, Ajuste) y nadie explica qué es cada fase. No dice qué pasa al cierre. |
| Chip «¿Cómo se juega?» (`HowToPlay.tsx`) | Plegado, letra pequeña y gris. Escrito en metáfora («tu tajada cantará») en vez de causa → efecto. |
| Reparto de rol (`Reveal.tsx`) | Una frase por rol. El objetivo no vuelve a aparecer. |
| Jugador caído (`Game.tsx`, `Waiting`) | «Estás fuera del golpe — Observa…». No dice por qué cayó ni qué cobra. |
| Guía `/como-se-juega` | Larga (15 mecánicas, todas al mismo nivel) y **ninguna pantalla de la app enlaza a ella** (`slug("howToPlay")` sin usar). |

**El déficit no es una pista en el MVP.** Con una sola cuadrilla, el déficit dice **cuánto** se robó, no
**quién**. La interfaz no debe venderlo como pista («ahí se esconde una pista», como hacen hoy las ayudas):
el robo es lo que **encoge el botín que os repartís**, o sea, el **motivo** para cazar buitres. Las pistas
reales del MVP son los **votos públicos**, **a quién delatan** los buitres, **cómo le fue a cada uno en la
preparación** y **el Vigía**. *(Que la deducción sea floja sin cuadrillas es un tema de diseño aparte:
`Pendientes.md §5`.)*

## 2. Principios

Sacados de cómo se enseñan los juegos de mesa y de deducción social (fuentes al final):

1. **Primero el objetivo y el porqué**; las excepciones, al final.
2. **Pocas palabras y siempre las mismas.** Un mismo texto por fase, en la guía y en la partida.
3. **Explicar en el momento en que hace falta**: cada fase se presenta al llegar a ella, no todo de golpe.
4. **Avisar antes de que pase y explicar cuando pasa** (sobre todo las caídas).
5. **Frase llana primero, sabor heist después.** La jerga, solo cuando ya se entiende lo que nombra.
6. **Una acción por momento**, con su motivo.

## 3. Textos canónicos compartidos

> Se escriben **una vez** y se usan en cuatro sitios: la guía (§4), los pasos del HUD (§5.1), la tarjeta
> de entrada a fase (§5.2) y la pantalla del caído (§5.3). Si cambia una regla, se cambia aquí.
> El EN es borrador; el glosario EN manda (`i18n-Strings.md`).

### 3.1 El juego en tres frases

> **ES.** Sois una banda de ladrones: cada noche dais un golpe y el dinero va a una caja común, **el
> botín**. Pero entre vosotros hay **buitres**: roban de la caja a escondidas y cada noche entregan a uno
> de vosotros a la policía. Cada día votáis a quién echar: si echáis a todos los buitres, ganáis; si
> aguantan hasta que solo quedéis dos, ganan ellos.
>
> **EN.** You're a crew of thieves: every night you pull a job and the money goes into a shared pot, **the
> haul**. But some of you are **vultures**: they secretly skim from the pot and every night they hand one
> of you to the cops. Every day you vote someone out: throw out every vulture and you win; if they last
> until only two of you are left, they win.

**Puente para quien conoce el pueblo duerme** (una línea, opcional):
> *Los buitres son los lobos; la delación es su ataque de noche y la votación, la del pueblo. Lo nuevo:
> además roban.* / *Vultures are the werewolves; the tip-off is their night kill and the vote is the
> village's. What's new: they also steal.*

### 3.2 Cómo se gana

| | **Honrados** (la mayoría) | **Buitres** (minoría oculta) |
|---|---|---|
| **Ganan si…** | No queda **ningún buitre** en la banda. | Quedan **solo dos** en la banda y alguno es buitre (o ya no queda ningún honrado). |
| **Cobran** | El botín se reparte entre **todos los honrados, también los caídos**: la mitad a partes iguales y la otra mitad según lo bien que jugaste (aciertos en la preparación y votos que cayeron en un buitre). Si cazáis rápido, hay prima. | El botín, entre los **buitres que sigan en la banda**. |
| **Además** | — | Cada buitre se queda **lo que robó** (su alijo), gane o pierda. Si lo caza el Confidente, pierde una parte. |

**La cuenta atrás:** cada ronda cae gente (de noche y de día). La partida acaba en cuanto se cumple una de
las dos condiciones. → En el HUD: **«Quedáis 7 · se acaba al quedar 2»**.

*Verificado:* `checkEndgame` y `computeDossier` en `dossier.ts`; mitad/mitad = `MERIT_FRACTION`; prima =
`cleanHeistBonus`; confiscación = `CONFISCATED_FRACTION` (hoy 0,5; a calibrar → en texto, «una parte»).

### 3.3 Las fases

La ronda tiene **dos ventanas**, **noche** y **día**, cada una con **un reloj**. Dentro de la ventana cada uno
hace sus pasos a su ritmo. **La ventana se cierra cuando todos han hecho su parte o se acaba el reloj**, y
entonces se resuelve todo de golpe.

Nombres de los pasos: **llano en el HUD**, heist como título de la pantalla. *(«Preparación» en vez de
«Trivia» porque algunas noches toca La Combinación o La Huida.)*

| # | HUD (ES / EN) | Pantalla | Qué pasa | Si eres honrado | Si eres buitre |
|---|---|---|---|---|---|
| 🌙1 | **Preparación** / *Prep* | Reconocimiento · La Combinación · La Huida | Un minijuego corto que juega toda la banda. | Hazlo lo mejor que puedas: cuanto mejor lo haga la banda, **más dinero** da el golpe. Cada acierto es una papeleta para la **coartada** de esta noche. *(Vigía: antes eliges a quién vigilar.)* | También juegas. Fallar adrede esconde cuánto robáis, pero da menos botín y se ve en el Tablón. |
| 🌙2 | **Golpe** / *Heist* | La Bóveda | Cada uno pone su parte del golpe. | Confirmas tu parte. No decides nada más, pero **mientras, los buitres deciden a quién delatar**: si te eligen, caes al cerrar la noche (salvo coartada). | Eliges **cuánto robar**; va a tu bolsillo (alijo). Cuanto más robes, y más seguido, más fácil que el Confidente te delate. |
| 🌙3 | **Delación** / *Tip-off* | El Conclave | Los buitres eligen a quién entregar a la policía. | No haces nada. **Esta noche puedes caer**, salvo que tengas la coartada. | Elegís a un honrado. *(Si quedas solo, puede que puedas reclutar.)* |
| ☀️4 | **Resultado** / *Results* | El Amanecer | Se cuenta la noche: cuánto dinero entró, cuánto se robó, **quién cayó y por qué**. | Léelo: quién cayó y de qué bando era. | Lo mismo, y mira si tu robo se notó. |
| ☀️5 | **Votación** / *Vote* | Ajuste de cuentas | Debatís en el chat y votáis a quién echar. | Vota a quien creas buitre. Fíjate en quién vota a quién. | Desvía los votos lejos de ti y de los tuyos. |

**Qué pasa al cierre** (lo que dice el HUD en «Al cierre»):

- **Noche:** *«Se da el golpe: se cuenta el dinero, la policía detiene a quien delataron (salvo coartada) y
  el Confidente puede cazar a un buitre.»* / *«The job goes down: the money's counted, the cops pick up
  whoever was tipped off (unless they have an alibi) and the Informant may catch a vulture.»*
- **Día:** *«Se revelan los votos: el más votado queda fuera y se ve su bando.»* / *«Votes are revealed:
  whoever has the most is out, and their side is shown.»*
- **Si no actúas a tiempo:** la preparación cuenta como fallo; en el golpe, el Perista pone tu parte por ti;
  en la votación, no votas.
- **Día sin votación:** si el Confidente cazó a un buitre esa noche, ese día no se vota (ya cayó uno).

### 3.4 Cómo se cae

| Cómo | Cuándo | A quién | Se puede evitar | Qué se ve |
|---|---|---|---|---|
| **Delación** | Al cerrar la noche | Solo honrados (la eligen los buitres) | Con la **coartada** de esa noche | Al amanecer: quién cayó; era honrado. Si la coartada lo paró, esa noche nadie cae por delación y el objetivo se entera en privado de que lo intentaron. |
| **Confidente** | Al cerrar la noche | Solo buitres (tirada; más probable cuanto más hayan robado en las últimas noches; el riesgo baja cada noche sin robar) | Robando menos | Al amanecer: quién cayó; era buitre. Ese día no hay votación. |
| **Votación** | Al cerrar el día | Cualquiera | Convenciendo a la banda | Quién votó a quién, quién cayó y su bando. |

**Cada ronda** pueden caer hasta dos de noche (una delación y un buitre cazado) y uno de día.
**Reclutamiento** (raro): si el último buitre ofrece unirte y dices que no (o no contestas), te delata.

### 3.5 Pantalla del caído

Una pantalla propia, distinta según el rol y la causa. Siempre: **por qué has caído**, **qué cobras** y
**qué puedes seguir haciendo**.

| Quién · cómo | ES | EN |
|---|---|---|
| Honrado · delación | *«Los buitres te entregaron a la policía anoche. Tu partida no ha terminado: si los honrados echan a todos los buitres, cobras tu parte del botín.»* | *«The vultures handed you to the cops last night. Your game isn't over: if the loyal crew throws out every vulture, you get your share of the haul.»* |
| Honrado · votación | *«La banda votó echarte. Eras honrado. Si los tuyos ganan, cobras igual tu parte del botín.»* | *«The crew voted you out. You were loyal. If your side wins, you still get your share.»* |
| Buitre · votación | *«La banda te ha descubierto. Te quedas todo lo que robaste, pero el botín ya no es para ti, ganen o no los tuyos.»* | *«The crew found you out. You keep everything you skimmed, but the haul is no longer yours, whether or not your side wins.»* |
| Buitre · Confidente | *«El Confidente te delató: robaste demasiado. La policía se queda una parte de lo que robaste y el botín ya no es para ti.»* | *«The Informant ratted you out: you skimmed too much. The cops keep part of your stash and the haul is no longer yours.»* |
| Común (debajo) | *«Ya no votas, pero puedes mirar el Tablón y opinar en el chat general. Al final verás el Expediente con toda la verdad.»* | *«You no longer vote, but you can check the Board and speak up in the general chat. At the end you'll see the Dossier with the whole truth.»* |

*Verificado:* buitre caído → `payout 0` aunque ganen los buitres; votación → alijo íntegro; Confidente →
`stashTotal * (1 − CONFISCATED_FRACTION)`; honrados caídos reparten (`status !== "abandoned"`).
**No filtración:** la pantalla solo habla del propio rol, que tras caer ya es público.

### 3.6 Cómo se descubre a un buitre (y el chat)

Texto en `phaseGuide.ts` (`spotVultureIntro`, `spotVultureClues`, `chatTip`): el déficit dice cuánto, no
quién; las pistas públicas del Tablón son **los votos**, **las delaciones** (¿a quién no tocan nunca?), **la
preparación** de cada uno, **las caídas** (quién defendía al buitre caído) y **el Vigía**. Y **usad el chat en
todas las fases**: el general está abierto toda la partida, de día y de noche (también escriben los caídos);
si los votos se reparten, se salva el buitre.

**El Vigía, cuándo existe** (`lookoutNote`, en la sección de fases): solo en partidas de **8 o más jugadores**
y si el anfitrión lo activa (tabla de roles, `packages/rules/src/roles.ts`).

## 4. La guía, reescrita

| # | Sección | Contenido | Dónde |
|---|---|---|---|
| 1 | **Qué es** | §3.1 + el puente con el pueblo duerme. | Hoja dentro de la partida **y** página |
| 2 | **Cómo se gana** | §3.2. | Hoja **y** página |
| 3 | **Las fases** | Dibujo de la ronda + §3.3 (es el mismo texto que el HUD). | Hoja **y** página |
| 4 | **Cómo se cae** | §3.4 + qué cobras si caes (§3.5 resumido). | Hoja **y** página |
| 5 | **Cómo se descubre a un buitre** | §3.6: las pistas públicas (votos, delaciones, preparación, caídas, Vigía) + **usar el chat en todas las fases**. *(Añadida a lo imprescindible por la dueña, 2026-11-12.)* | Hoja **y** página |
| 6 | **A fondo** | Botín y alijo, coartada, Confidente, Vigía, reclutamiento, reparto y prima, minijuegos. Lo de `Como-Se-Juega-Jugador.md`, más corto, sin vender el déficit como pista. | Solo página |
| 7 | **Glosario** | Igual que ahora. | Solo página |

- **Secciones 1–5**: lo imprescindible, ~3 minutos. Se abren como **hoja** desde el HUD y el lobby.
- **Página completa** (`/como-se-juega`): enlazada desde portada, lobby y la hoja.
- **Capa narrativa** (🎭 El Perista): se mantiene **solo en la sección 6**. En 1–5 manda la frase llana.
- `Como-Se-Juega-Jugador.md` / `.en.md` se reescriben con esta estructura (siguen siendo la fuente de la página).

## 5. Interfaz

### 5.1 HUD

- **En todas las pantallas de partida** (Tablón y minijuegos incluidos), fijo arriba. Excepciones: animaciones
  a pantalla completa (reparto, reveal de expulsión, final). Diagnosticar por qué el `sticky` falla en algunas.
- **Pasos grandes**: icono + palabra llana (§3.3). Paso actual destacado; los hechos, marcados.
- **Cada paso se puede tocar** → la ficha de esa fase (§3.3: qué pasa, tú, al cierre).
- **Línea de cierre** (simplificada 2026-11-12): *«La noche termina a las 21:05, o antes si todos actúan.»* Qué pasa al cierre va en la ficha de cada paso.
- **Marcador**: «Quedáis N · se acaba al quedar 2» → al tocarlo, «Cómo se gana» (§3.2).
- **Botón «?»** → **ficha del paso actual** según tu rol y situación (única ayuda contextual, 2026-11-12);
  desde ella, la guía completa. El marcador abre «Cómo se gana».

```
┌──────────────────────────────────────────────┐
│ Ronda 2 · 🌙 NOCHE          ⏱ cierra 21:00  ?│
│ 🎯 Preparación → 🔓 Golpe → 🗡 Delación  |  ☀ Resultado → 🗳 Votación │
│     ▲ aquí                                    │
│ Ahora: responde las preguntas — más aciertos, │
│        más botín y más papeletas de coartada. │
│ Al cierre: se da el golpe y se sabrá quién cae│
│ 👥 Quedáis 7 · se acaba al quedar 2           │
└──────────────────────────────────────────────┘
```
*(El boceto es de contenido, no de layout: a 360 px habrá que plegar «Ahora/Al cierre» en una línea
desplegable.)*

### 5.2 Tarjeta de entrada a fase

La **primera vez** que llegas a cada fase sale una tarjeta corta (título + 2 líneas de §3.3 + «Al cierre»),
con [Entendido]. Después se vuelve a ver tocando el paso del HUD.

```
┌──────────────────────────────┐
│ ☀️  VOTACIÓN                  │
│ Debatid en el chat y votad a │
│ quién echar. Tu voto es      │
│ secreto hasta el cierre.     │
│ Al cierre (21:00): el más    │
│ votado queda fuera y se ve   │
│ su bando.                    │
│               [ Entendido ]  │
└──────────────────────────────┘
```

**Aviso previo a la noche para honrados** (en la tarjeta de Preparación o en la espera tras el golpe):
*«Esta noche los buitres van a entregar a uno de vosotros a la policía. Si mañana no estás, ha sido eso.»*

### 5.3 Jugador caído

Sustituye a «Estás fuera del golpe / Ya no participas» por la pantalla de §3.5, con accesos al Tablón y al
chat. Antes, el amanecer o el reveal de expulsión ya le han contado qué pasó.

### 5.4 Amanecer

Cada caída con su **causa** en una frase (para todos):
- *«Los buitres delataron a Ana: detenida. Era honrada.»*
- *«El Confidente cazó a Marta: robaba demasiado. Era buitre. Hoy no se vota.»*
- *«Alguien tenía coartada: esta noche no ha caído nadie por delación.»* *(El objetivo, en privado, sabe que era él.)*

El déficit se presenta como **dinero perdido para todos**, no como pista: *«Faltan 120: se han robado de
vuestro botín.»* (y si la preparación salió mal: *«Bóveda a ciegas: no sabemos cuánto se ha robado.»*).

### 5.5 Esperas

Pantallas de espera que explican la espera: *«Ya has hecho tu parte. Cuando acaben todos (o a las 21:00)
amanece y verás qué ha pasado.»* Igual en el día: *«Has votado. Al cierre se revelan todos los votos.»*

### 5.6 Reparto de rol

Tras la carta, tres líneas por rol: **tu objetivo**, **qué haces cada noche**, **cómo ganas y qué cobras**
(de §3.2/§3.3). La variante honrado no menciona nada que solo sepa un buitre.

### 5.7 Ayudas por pantalla → una sola ayuda (2026-11-12)

~~Chip «¿Qué hago aquí?» en cada pantalla~~ — **eliminado** (la dueña: «siempre se busca en el mismo
sitio»). La única ayuda contextual es el **«?» del HUD**, que abre la **ficha del paso actual** según rol y
situación (`stepGuide(step, viewer, StepContext)`): minijuego de la noche, buitre acompañado / solo / que
puede reclutar, Vigía. Desde la ficha se llega a la guía completa.

### 5.8 Enlaces

La guía `/como-se-juega` se enlaza desde el **pie de todas las pantallas**, la **hoja del HUD**, la **intro
del lobby** («Guía completa») y, desde el 2026-11-12, con un **botón propio en la portada** (S0).

### 5.9 Intro del juego en el lobby (2026-11-12)

Al entrar al **lobby** (S7) se abre sola una hoja **«Cómo funciona el juego»** con 4 puntos, aprovechando
el tiempo muerto mientras llega la banda. **Tono neutro**, sin la voz de El Perista: la partida aún no ha
empezado y lo que importa es la mecánica. **Igual para todos** (todavía no hay rol). Textos en `i18n.ts`
(`ui.intro.*`), que derivan de §3.1–§3.2 y §3.6:

1. **Sois una banda de ladrones.** Cada noche dais un golpe y el dinero va a una caja común: **el botín**.
   Cuanto mejor salga la preparación (un minijuego corto), más dinero entra.
2. **Entre vosotros hay buitres.** No sabes quiénes son. Roban del botín a escondidas y cada noche
   **entregan a uno de vosotros a la policía**.
3. **Cada día votáis a quién echar.** Debatís en el chat y el más votado queda fuera. Fíjate en quién vota a
   quién y en a quién entregan.
4. **Cómo se gana.** Si echáis a **todos los buitres**, ganan los honrados y se reparten el botín. Si los
   buitres aguantan hasta que **solo quedéis dos**, ganan ellos.

Pie: *«Al empezar la partida sabrás de qué lado estás.»* · casilla **«No volver a mostrar»** (se guarda en
el **dispositivo**, `ahj.gameIntro.hidden`) · [Entendido] · enlace «Guía completa». El lobby estrena una
**cabecera** (título + **«?»**, el mismo botón que el HUD) que **reabre la intro siempre**, también con la
casilla marcada (y deja desmarcarla). Coartada, Confidente, alijo y Vigía quedan fuera: se explican al
llegar a cada fase (§5.2). *Código:* `components/GameIntro.tsx`, `screens/Lobby.tsx`.

## 6. Fuera de esta fase

- **Partida de práctica con bots** (la dueña: primero, que la interfaz se explique sola).
- **Briefing en tarjetas** antes de la primera partida y **reducción de jerga**: se retoman si, tras esto,
  sigue habiendo confusión.
- **Expediente didáctico** («estas eran las pistas»).

## 7. Cómo validarlo (próximo playtest)

Al terminar, tres preguntas a cada jugador:
1. ¿Cómo se gana siendo honrado? ¿Y siendo buitre?
2. ¿Por qué cayó [nombre]?
3. ¿Qué pasaba cuando se acababa el reloj?

Más adelante, si se aprueba la analítica de `Pendientes.md §3.1.b`: cuántas veces se abre la ayuda y en qué fase.

## 8. Desajustes encontrados (docs ↔ código)

1. **Empate en la votación.** `Reglas-del-Juego.md` (bloque del empate, ~l. 98) y `Guia-Rapida §4.4` hablan de **segunda vuelta**;
   el código sortea **directamente** entre los empatados (`day.ts`); `Como-Se-Juega-Jugador.md` ya dice «al azar».
2. **Nadie vota** → el código expulsa **al azar entre todos los vivos** (`day.ts`). No está en ningún doc.
3. **Abandono a media partida**: los docs lo explican, pero el código solo permite abandonar en el lobby
   (ya anotado en `Pendientes.md §3.1.b`). La guía nueva no debería explicarlo hasta que exista.
4. **Nº de buitres en la vista.** Está decidido no mostrarlo (`Decisiones.md`, «No se muestra el nº de
   buitres en el lobby») y `Wireframes-Pantallas-Clave.md` (tabla de visibilidad por rol, ~l. 691) lo pone en «🙈 nunca al cliente», pero `serializeFor` lo envía en
   `config.vulturesCount` (`serialize.ts`). La UI no lo pinta, pero viaja por la red. Revisar aparte.

## 9. Decisiones abiertas

1. **Marcador del objetivo:** se propone **«Quedáis N · se acaba al quedar 2»**, **sin** número de buitres
   (respeta la decisión cerrada y no engaña tras un reclutamiento).
2. **Nombres llanos de los pasos:** Preparación · Golpe · Delación | Resultado · Votación (EN: Prep · Heist ·
   Tip-off | Results · Vote).
3. **Cuándo salen las tarjetas de fase y las ayudas abiertas:** propuesta, **en las 2 primeras partidas** del
   jugador (hay contador de partidas en `PlayerStats`); después, solo al tocar.
4. **Empate y «nadie vota» (§8.1–8.2):** ¿se corrigen los docs al código (recomendado: una segunda vuelta
   asíncrona costaría otra ventana) o se implementa la segunda vuelta?
5. **Guía corta: React o estática.** Para que guía y HUD compartan texto, la hoja (secciones 1–4) debería ser
   un componente de la app con los strings de i18n; la sección 5–6 puede seguir en la página estática.

## Fuentes

- Meeple Mountain — *The goal of the game is to win*: objetivo primero, porqué, excepciones al final, rondas de práctica.
- Asmodee — *Teaching complex games to new players*.
- Pandemonium Institute (Blood on the Clocktower) — consejo de narrador y guion de enseñanza: texto fijo y corto, «pregúntame».
- GDevelop — *Text-based game tutorials don't work*; Wayline — tutoriales y retención: enseñar en el momento.
- Built In — principios de diseño de Jackbox: una acción por momento.
- Bumbling Through Dungeons — *The problem with social deduction board games*: no repartir roles y esperar que se apañen.
