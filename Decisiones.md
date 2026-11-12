# An Honest Job — Decisiones CERRADAS (log histórico)

> **Log de decisiones ya tomadas (cerradas)**, cada una con **fecha + porqué + docs afectados**.
> Es el historial completo del proyecto: crece y no se borra. **Toda decisión nueva se anota aquí, en §1**
> en el momento de tomarla.
>
> **Pendientes, abiertas y parámetros a calibrar** → `Pendientes.md`. · **Índice de documentos** → `Pendientes.md §0`.
>
> Numeración de secciones **estable entre los dos archivos**: **§1 vive aquí**; §0 y §2–§6 en `Pendientes.md`.
> Última actualización: 2026-11-12

## 1. Decisiones CERRADAS

- **Intro del juego en el lobby + «Cómo se juega» en la portada (2026-11-12).** Al entrar al **lobby** (S7) se
  abre sola una hoja **«Cómo funciona el juego»** con **4 puntos**: la banda y el botín, los buitres, la votación
  y cómo se gana. Tiene casilla **«No volver a mostrar»**, que se guarda en el **dispositivo** (`localStorage`
  `ahj.gameIntro.hidden`, no en la cuenta). El lobby estrena una **cabecera** con **«?»** (el mismo botón que el
  HUD) que la **reabre siempre** y deja desmarcar la casilla. El **tono es neutro**, sin la voz de El Perista, y
  el texto es **igual para todos** (aún no hay rol). La **portada** (S0) gana un botón **«¿Cómo se juega?»** →
  `/como-se-juega`. *Porqué:* la dueña — en el lobby siempre hay tiempo muerto; antes de empezar importa que se
  entienda la mecánica, no meterse en la historia; los 4 puntos atacan lo que el playtest no entendía
  (objetivo y cuándo acaba). Sustituye la idea de mostrarla entre el lobby y el reparto.
  *Docs:* `diseno/Explicar-El-Juego.md §5.8–§5.9`, `diseno/i18n-Strings.md §13.4` (`ui.intro.*`).
  *Código:* `components/GameIntro.tsx`, `screens/Lobby.tsx`, `screens/Landing.tsx`.

- **Ajuste de cuentas: una sola acción (votar) y el debate en el chat lateral (2026-11-12).** Había dos chats a
  la vez: el de la propia pantalla del ajuste y el panel lateral de la burbuja 💬 del HUD (mismo canal general).
  Se **quita el chat de la pantalla**; queda solo el voto y una tarjeta que invita a *«decidir con la banda en
  el chat a quién entregar»* con el botón **[Abrir el chat de la banda]**, que abre **el mismo panel lateral**
  del HUD (`GeneralChatButton` controlable vía `GameHud chatOpen/onChatOpenChange`). El chat sigue en vivo
  (WebSocket) de día. El Conclave conserva su chat secreto en pantalla. *Porqué:* la dueña — una sola vía para
  cada cosa, como con la ayuda. *Código:* `Reckoning.tsx`; maqueta `DeliberationMock` (skin `reckoning`).

- **Una sola fuente de ayuda: el «?» del HUD abre la ficha del paso actual (2026-11-12).** La dueña: «No
  podemos tener múltiples fuentes de ayuda. Siempre se busca en el mismo sitio». Revisando la maqueta de la
  bóveda vio además que al buitre no le hablaba de robar ni del Confidente (la tira de las maquetas fijaba
  el rol a honrado; el juego real sí distinguía).
  - El **«?»** del HUD abre la **ficha del paso en que estás**, según tu **rol** y tu **situación** (qué
    minijuego toca esta noche; buitre acompañado, solo o que puede reclutar; Vigía). Desde la ficha, «Ver la
    guía completa». El marcador «Quedáis N» sigue abriendo la guía (cómo se gana).
  - **Se elimina el chip «¿Qué hago aquí?» (`HowToPlay`, TIP-01) de todas las pantallas**; su contenido
    específico pasa a la ficha (`stepGuide` + `StepContext` en `phaseGuide.ts`). **Sustituye** a «Mini "cómo
    se juega" por rol en TODA pantalla (2026-10-27)» y a la parte «ayudas abiertas en las primeras partidas»
    de la entrada del 2026-11-11. Se mantiene la tarjeta de entrada a fase automática (la misma ficha), que
    ahora recuerda que se vuelve a ver con el «?».
  - **Golpe del honrado:** su ficha avisa de que, mientras, los buitres deciden a quién delatar y que si le
    eligen cae al cerrar la noche (salvo coartada); el honrado no pasa por el paso de Delación.
  - **El paso «Delación» va en el color de los buitres** (y con su pluma) en la tira del HUD y en la guía,
    para todos: es exclusivo de ellos (regla pública, no filtra nada).
  - **Minijuegos:** sin cambios de momento (la dueña prefiere centrarse en las ayudas contextuales).
  - **Maquetas:** `MockTopBar` recibe el rol (`viewer`) y la situación (`context`) y lleva el mismo «?»;
    `VaultMock` y el Conclave van como buitre.
  *Docs:* `diseno/Explicar-El-Juego.md §5.1/§5.7`, `diseno/i18n-Strings.md §12`, `apps/web/src/screens/mockups/CLAUDE.md`.

- **Guía: «Cómo se descubre a un buitre» y el chat pasan a lo imprescindible; Vigía solo con 8+ (2026-11-12).**
  Petición de la dueña tras ver la guía nueva. La guía (`Como-Se-Juega-Jugador.md`/`.en.md`, página
  `/como-se-juega` y hoja «?» del HUD) pasa a **1 Qué es · 2 Cómo se gana · 3 Las fases · 4 Cómo se cae ·
  5 Cómo se descubre a un buitre** (antes 5.8, en «a fondo») · 6 A fondo · 7 Glosario. La sección 5 incluye el
  consejo de **usar el chat en todas las fases** (el general está abierto día y noche; también escriben los
  caídos). En «Las fases» se aclara que **el Vigía solo existe en partidas de 8 o más jugadores** y si el
  anfitrión lo activa (`roles.ts`). *Porqué:* sin cuadrillas, saber de dónde salen las pistas y coordinarse por
  el chat es lo que permite cazar buitres; el Vigía aparecía sin decir cuándo existe. *Docs:*
  `diseno/Explicar-El-Juego.md §3.6/§4`; textos en `apps/web/src/screens/game/phaseGuide.ts`.

- **Explicar el juego: prioridades (2026-11-11).** Playtest: la gente (incluso quien conoce el pueblo
  duerme) no entendía **el objetivo**, **por qué y cuándo caía** ni **el flujo**; los minijuegos sí. Acordado:
  - **Primero, una interfaz que se explique sola**; la partida de práctica con bots queda para después.
  - **Reescribir la guía** en este orden: qué es → cómo se gana → las fases → cómo se cae → mecánicas a fondo
    → glosario. Las 4 primeras secciones comparten texto con el HUD.
  - **HUD:** visible en todas las pantallas de partida, pasos más grandes y que expliquen cada fase.
  - **Pantalla propia para el jugador caído**, según rol y causa (el buitre caído nunca cobra botín, solo su
    alijo; el honrado caído cobra si ganan los honrados).
  - **El déficit no se presenta como pista** en la UI: sin cuadrillas solo dice cuánto se robó, no quién.
  *Porqué:* feedback de playtest; las ayudas actuales eran pequeñas, en metáfora y la guía no se enlazaba.
  El detalle y lo que queda por decidir, en `diseno/Explicar-El-Juego.md` (propuesta) y `Pendientes.md §2.9`.
  **Cerradas las 5 decisiones abiertas (2026-11-11, la dueña: «avanza con el plan» → se aplican las
  recomendaciones de `Explicar-El-Juego.md §9`):**
  1. Marcador del HUD **«Quedáis N · se acaba al quedar 2»**, **sin** nº de buitres (se mantiene la decisión
     de no mostrarlo).
  2. Pasos en llano: **Preparación · Golpe · Delación | Resultado · Votación** (EN: Prep · Heist · Tip-off |
     Results · Vote); el nombre heist queda como título de pantalla.
  3. Tarjetas de entrada a fase y ayudas abiertas **en las 2 primeras partidas** del jugador (contador local
     del dispositivo); después, solo al tocar el paso.
  4. Empate y «nadie vota»: **los docs se corrigen al código** (sorteo directo entre empatados; si nadie vota,
     sorteo entre todos los vivos). Sin segunda vuelta (costaría otra ventana asíncrona).
  5. La guía corta (secciones 1–4) es un **componente de la app** que comparte los textos con el HUD; la
     página estática conserva la guía completa.
  Además: el servidor publica **en qué ronda cayó cada jugador** (`PublicPlayer.fallenRound`, dato público)
  para que el amanecer cuente solo las caídas de esa noche con su causa (antes listaba todas las de la partida).
  **Implementado (2026-11-11, fase 1 — interfaz que se explica sola):**
  - **Textos compartidos** en `apps/web/src/screens/game/phaseGuide.ts` (fuente: `Explicar-El-Juego.md §3`).
  - **HUD:** tira de pasos **dentro** de la cabecera fija, en llano y tocable (ficha del paso), línea «Al
    cierre (hora)», marcador «Quedáis N · se acaba al quedar 2» y botón «?» → **guía corta** en hoja
    (`GuideSheet.tsx`). Ahora también en el Tablón.
  - **Tarjeta de entrada a fase** la 1.ª vez en cada paso, en las 2 primeras partidas del dispositivo (contador
    local `ahj.learning.rooms`); las maquetas la apagan con `AutoIntroContext`.
  - **Pantalla del caído** (`Fallen.tsx`, S22) por rol × causa, con lo que pasó en la última ventana.
  - **Amanecer:** solo las caídas de la noche, con su causa; «nadie ha caído»; si hoy se vota; déficit como
    dinero perdido. **Esperas** y bóveda honrada explican qué pasa al cierre y avisan de la delación.
  - **Reparto:** tres líneas por rol. **Ayudas** reescritas en llano y abiertas en las primeras partidas.
  - **Guía** `Como-Se-Juega-Jugador.md`/`.en.md` + `como-se-juega.html` reescritas con la estructura nueva y
    enlazadas desde el pie de todas las pantallas y la hoja del HUD.
  - Corrección de reglas en los textos: el riesgo del Confidente depende de lo robado **en las últimas noches**
    (el calor se enfría), no del total; empate y «nadie vota» corregidos en `Reglas-del-Juego.md` y `Guia-Rapida`.
  *Maquetas:* `MockTopBar` monta la `StepStrip` real; `DawnMock` y la nueva `FallenMock` montan el componente
  real; `HudMock` añade la variante de día; `LoyalVaultMock` con el copy nuevo.

- **Desenlace nocturno como llamada entrante (2026-11-10).** Feedback: al reveal final le faltaba "swag". En
  un final de noche, el beat previo al ganador deja de ser un bloque de texto y pasa a ser una **tarjeta de
  llamada entrante**: teléfono grande vibrando a golpes con ondas, vibración real del móvil, frases que
  entran en dos tiempos (*«Suena el teléfono. Alguien ha dado el último nombre…»* → *«…y eso solo puede
  significar una cosa.»*) y *‹ toca para descolgar ›* → ganador + buitres. Con `prefers-reduced-motion`, todo
  quieto. *Docs:* `diseno/Flujo-de-Pantallas-y-Journeys.md` S23. *Código:*
  `apps/web/src/screens/game/FinaleSequence.tsx` (`PhoneCall`).

- **La Huida, más rápida (2026-11-10).** Playtest: «todo el mundo llega a 5 checkpoints fácilmente».
  - Se recalibra el conductor simulado (reacción 480 → **380 ms**, que reproduce lo observado: ~89 % completaba).
  - Con él se sube la dificultad:
    - aviso mínimo (tope de velocidad) 1,2 → **0,95 s**;
    - rampa 24 → **18 s**;
    - aviso al salir 2,4 → **2,0 s**;
    - hueco entre filas 1400→500 a **1150→420 ms**;
    - filas con 2 carriles cortados en el tope 70 → **75 %**.
  - Resultado simulado: **~69 %** completa (media 4,3 / 5).
  - El aviso mínimo sigue por encima del tiempo de reacción humano: el conductor rápido completa 500/500.
  *Docs:* `ideation/Recon-El-Plano-Generacion.md §11`. *Código:* `packages/rules/src/dials.ts`
  (`GETAWAY_*`), `getaway.ts` (`AVERAGE_DRIVER`).

- **Los cómplices del buitre, evidentes en el reparto y en el HUD (2026-11-10).** Feedback de playtest: con
  varios buitres, cada uno no se enteraba de que había más (el 2.º tiempo del reveal dependía de un
  ‹toca otra vez› pequeño y de un [Entendido] desactivado, y los nombres eran una línea de texto). Ahora:
  - el 1.er tiempo avisa *«Y no vuelas solo.»*;
  - el botón pasa a **[Ver a mis cómplices]**;
  - el 2.º tiempo es un **recuadro "Tus cómplices"** con nombres grandes y *«Sois N buitres en la mesa.»*;
  - el **chip de rol del HUD** muestra «Buitre · con {aliados}» al destaparlo.
  No-filtración intacta: `allyIds` solo se serializa a buitres vivos. *Docs:*
  `diseno/Wireframes-Pantallas-Clave.md §E.5`. *Código:* `apps/web/src/screens/game/Reveal.tsx`
  (`AlliesPanel`), `GameHud.tsx` (`RoleChip`); maqueta `RevealMock` sobre el componente real.

- **El último amanecer es como cualquier otro; luego el ganador y quiénes eran los buitres (2026-11-10).**
  Si la partida acaba en la noche, la secuencia de cierre (FIN-01) empieza por el **amanecer normal** (misma
  información pública y beats privados de siempre, también el informe del Vigía, que ahora la vista incluye
  en ese caso). Después llegan el desenlace y el **bando ganador con los nombres de los buitres**, también en
  el fin por votación. *Porqué:* bug de playtest. El bloque "Esa noche" leía la **crónica desclasificada del
  Expediente** ("Movil picoteó 600…", "Movil tenía coartada…") y destapaba al buitre antes del desenlace; se
  había decidido que el último amanecer diera la información como siempre. *Docs:*
  `diseno/Flujo-de-Pantallas-y-Journeys.md` S23. *Código:* `apps/web/src/screens/game/FinaleSequence.tsx`,
  `Dawn.tsx` (`final`), `packages/rules/src/serialize.ts` (informe del Vigía), maqueta `FinaleMock` sobre el
  componente real.

- **La Huida entra en el juego (2026-11-10).** Tras probar la PoC, la dueña la aprueba («pinta bien»). Opción
  de sala **Solo La Huida** junto a Mezcla / Solo El Plano / Solo La Combinación, y **Mezcla sortea los tres
  minijuegos a partes iguales** (antes, 50 % trivia / 50 % Combinación; se retira el dial
  `CODE_LOCK_NIGHT_PROBABILITY`). **Reloj:** lo lleva el móvil; el servidor solo acota con el tiempo
  transcurrido desde `startGetaway` (anti-trampa) y re-simula los toques de `finishGetaway`. **Recarga a mitad:**
  los toques se guardan en el móvil y la carrera continúa donde va el reloj (sin pausa). *Docs:*
  `ideation/Recon-El-Plano-Generacion.md §11`, guía del jugador (ES/EN + `como-se-juega.html`),
  `Guia-Rapida-Como-Se-Juega.md`, wireframes, `i18n-Strings.md`. *Código:* `packages/rules/src/night.ts`
  (`pickReconKind`, `recordGetawayStart`/`Finish`, `resolveRecon`), `serialize.ts`, acciones en
  `@repo/contract`, `apps/server/src/index.ts`, `apps/web/src/screens/game/GetawayRecon.tsx`.

- **«La Huida», tercer minijuego de recon — parámetros de la PoC (2026-11-10).** Carrera en **3 carriles**
  con ◀ ▶; **5 puntos de control = 5 aciertos = papeletas**; **un choque termina** y **no se puede pausar**.
  **v1 con condiciones fijas** (sin hora del día ni tipos de obstáculo); cambian solo los obstáculos, con una
  pista por jugador y noche. **La velocidad tiene tope** pensado para la reacción humana: el aviso mínimo es
  1,2 s desde que asoma un obstáculo y no acelera más a partir de los 24 s. Al integrar, **Mezcla reparte
  1/3 a cada minijuego**. El cliente manda los toques y el servidor re-simula, así el resultado no lo dicta el
  cliente. *Porqué:* propuesta de la dueña; fácil de desarrollar (una función pura comparte cliente y
  servidor) y cada carrera es distinta. La entrada al juego sigue **abierta** hasta probar la PoC
  (`Pendientes.md §2` #8). *Docs:* `ideation/Recon-El-Plano-Generacion.md §11`. *Código:*
  `packages/rules/src/getaway.ts`, `apps/web/src/screens/game/Getaway.tsx`, `/mockups/getaway`.

- **Regla: maquetas en sync, forzada por hook (2026-11-08).** Si se modifica una pantalla de juego con
  maqueta, se actualiza su maqueta en el mismo cambio. Ya estaba en la Definición de HECHO
  (`tecnico/Convenciones-Desarrollo.md §8`) y en `mockups/CLAUDE.md`, pero se saltó (el reveal del expulsado
  se cambió sin tocar `ExpulsionRevealMock`). Ahora: línea en el `CLAUDE.md` raíz, `screens/game/CLAUDE.md`
  nuevo y **`.githooks/pre-commit` bloquea** el commit con una pantalla con maqueta y sin ninguna maqueta
  (escape `SKIP_MOCKUP_CHECK=1` para cambios sin UI). Preferencia: maquetas que montan el componente real.

- **Reveal del expulsado con build-up (2026-11-08).** La pantalla REVEAL-04 (al empezar la noche siguiente al
  ajuste) deja de abrir con la tarjeta del bando ya revelado y pasa a tres tiempos: **(1)** El Perista anuncia
  el recuento en dos frases encadenadas (*"El Perista ha hecho el recuento…"* → *"…y habéis decidido expulsar
  a"*; si el expulsado eres tú, *"…expulsarte a ti"*); **(2)** aparece en fundido una **tarjeta boca abajo con
  el nombre** del expulsado y la indicación *‹ toca para ver su bando ›*; **(3)** al tocarla **se voltea** y
  revela el bando con el golpe de efecto por bando (buitre → anillo verde; honrado → temblor) y el copy de
  `ajuste-expulsado-*`. "Continuar" solo se activa tras voltear. Tocar durante el recuento lo salta; con
  `prefers-reduced-motion` se va directo a la tarjeta. *Porqué:* feedback de playtest — al volver (o siendo el
  último en votar) lo primero era una tarjeta con "Honrado" y había que leer para saber quién: anticlimático.
  *Docs:* `diseno/Wireframes-Pantallas-Clave.md` (resultado del ajuste), `diseno/i18n-Strings.md`
  (`ajuste-recuento`). *Código:* `apps/web/src/screens/game/ExpulsionReveal.tsx`.

- **Chat general siempre accesible — implementado (partes 1–3) + HUD fijo arriba (2026-11-08).** Se cablea en
  el juego real la decisión del 2026-11-05 (hasta ahora solo estaba en las maquetas): **botón 💬 en el HUD**
  con badge de no leídos que abre el general como **drawer desde la derecha** en cualquier pantalla de juego;
  **escriben vivos y caídos, de noche y de día** (`canSendToChannel('general')` = estar en la sala con la
  partida en curso). **Transporte:** WebSocket en vivo solo **de día con el panel abierto**; el resto,
  **polling REST** (`op: chatHistory` / `chatSend`, 3 s abierto · 15 s cerrado), con el mismo rate-limit
  (5 msg / 10 s) y difusión a los sockets abiertos. **Pendientes:** menciones `@nick`/`@all` y sus push
  (`Pendientes.md §6.5`). Además, el **HUD es sticky** al hacer scroll (feedback de playtest). *Código:*
  `apps/server/src/chat/permissions.ts`, `room-chat.ts` (`restHistory`/`restSend`),
  `apps/web/src/hooks/useGeneralChat.ts`, `screens/game/GeneralChatButton.tsx`, `GameHud.tsx`.

- **El rol del HUD va oculto hasta pulsarlo (2026-11-08).** El chip de rol de la cabecera de juego se muestra
  como `******` en color neutro; al pulsarlo se revela (con el color del bando) y se vuelve a ocultar solo a
  los 4 s o al pulsar otra vez. *Porqué:* feedback de playtest; quien mire tu móvil no debe poder leer tu
  bando (el color también lo delataba). *Código:* `apps/web/src/screens/game/GameHud.tsx` (`RoleChip`,
  `ROLE_REVEAL_MS`); la maqueta `HudMock` usa el HUD real, así que queda en sync.

- **La Combinación entra en el juego como segundo minijuego de recon (2026-11-08).** Tras probar la PoC,
  se integra «La Combinación» (descifrar el código de la alarma, tipo Mastermind) como alternativa a El
  Plano. **Reglas cerradas en la prueba:** 4 dígitos del 0 al 9 **sin repetidos en la combinación**, pero
  **los intentos sí pueden repetir** (tantear con «1122» es estrategia); **feedback POR POSICIÓN** (cada
  casilla: bien colocado / está en otra posición / no está; los totales clásicos confundían); **8 intentos**
  y **60 s** (180 → 120 → 60: «muy fácil de deducir»); intentos → aciertos/5 (≤4→5, 5→4, 6→3, 7→2, 8→1, sin
  resolver→0) = papeletas. Equilibrio: con feedback por posición, 6 símbolos se volvía trivial; con 10, el
  jugador lógico vuelve a mediana ~4 (`Recon §10.1`). En pantalla **no se mencionan las papeletas** y el
  copy es temático («Tienes 60 segundos o los sistemas de seguridad nos detectarán»). **Opción del
  anfitrión** al crear la sala: **Mezcla** (por defecto; 50 % cada noche, sorteado con la semilla), **Solo El
  Plano** o **Solo La Combinación**; las salas anteriores (sin la opción) siguen con El Plano. **El reloj lo
  lleva el servidor** (`startCodeLock` fija el inicio; un intento fuera de tiempo + 3 s de margen cierra la
  Combinación sin contarlo) y cada jugador tiene su combinación (anti-copia). *Porqué:* más variedad y
  temática más heist, sin tocar el resto del motor (produce el mismo `reconMerit`). *Docs:*
  `ideation/Recon-El-Plano-Generacion.md §10`, `diseno/Como-Se-Juega-Jugador*.md`,
  `apps/web/public/como-se-juega.html`, `ideation/Guia-Rapida-Como-Se-Juega.md`, `diseno/i18n-Strings.md`;
  *código:* `packages/rules/src/codeLock.ts`, `night.ts` (`pickReconKind`, `recordCodeLock*`),
  `serialize.ts`, `apps/web/src/screens/game/CodeLock*.tsx`. Cierra `Pendientes.md §2 #7`. Con esta
  integración entra también en vigor la **coartada por papeletas** (entrada 2026-11-07): se retira la
  pregunta especial del código.

- **Coartada por PAPELETAS = aciertos del recon; adiós a la «pregunta especial» (2026-11-07).** El sorteo de
  la coartada deja de ser uniforme entre quienes aciertan su pregunta especial: **cada acierto del recon es
  una papeleta** (0–5) y el sorteo es **ponderado** por papeletas, igual para todos (buitres incluidos);
  0 aciertos = 0 papeletas; si nadie tiene, esa noche no hay coartada. Vale para **cualquier minijuego de
  recon** (trivia y, si se adopta, La Combinación, donde las papeletas salen de la tabla de intentos).
  *Porqué:* premia hacerlo bien de forma gradual (no todo o nada en una pregunta), unifica el sorteo entre
  minijuegos y endurece el dilema del buitre (sabotear el recon le cuesta papeletas). La incertidumbre se
  mantiene: nadie sabe a quién le tocó. *Estado:* el sorteo puro ya existe (`packages/rules/src/alibi.ts`,
  `drawAlibi`); **el juego vivo sigue con la pregunta especial hasta la integración** (quitar `especial` de
  `recon.ts`, `resolveRecon` con `drawAlibi`, guías del jugador). *Docs:* `ideation/Reglas-del-Juego.md`,
  `ideation/Configuracion-Equilibrio-MVP.md`, `ideation/Recon-El-Plano-Generacion.md §6/§8/§10`; `Pendientes.md §2`.

- **Nuevo tagline: «Una banda. Un botín. Ningún amigo.» / "One crew. One haul. No friends." (2026-11-06).**
  Sustituye a «Alguien está picoteando» / "Someone's skimming", que no convencía a la dueña. *Porqué:* remate
  corto y noir que transmite la paranoia del juego, acorde con la voz de El Perista. *Docs:*
  `diseno/i18n-Strings.md` (`ui.landing.promesa`) + `diseno/Flujo-de-Pantallas-y-Journeys.md`; *código:*
  `apps/web/src/lib/i18n.ts`, `apps/web/index.html`, `apps/web/vite.config.ts`.
  **Inglés también en la description y la PWA:** al arrancar, la app ajusta la meta description al locale y,
  en inglés, enlaza un segundo manifest (`manifest.en.webmanifest`, generado en build). El texto sale siempre
  de `ui.landing.promesa`. *Límite:* quien lee el HTML sin ejecutar JS (p. ej. previews de enlaces) sigue
  viendo el español de `index.html`. *Código:* `apps/web/src/lib/documentLocale.ts`.

- **Estrategia de fusión: `dev → main` con _merge commit_, feature → `dev` con _squash_ (2026-11-05).**
  *Porqué:* `dev` es una rama **de larga vida** (sigue viva tras cada promoción); hacer **squash/rebase** en
  `dev → main` reescribe los commits y crea en `main` contenido inexistente en `dev` → **divergencia y
  conflictos** en la siguiente promoción. Pasó al promocionar el PR #31 (squash): el PR #32 salió con
  conflictos pese a que `dev` era superconjunto de `main`; se resolvió con `git merge -s ours origin/main` en
  `dev` (se conserva el árbol de `dev` íntegro y se registra `main` como fusionado). **Regla:** `dev → main`
  siempre **"Create a merge commit"**; ramas de feature (efímeras) → `dev` con **squash**. *Docs:* `CLAUDE.md`
  "Estrategia de fusión" + `tecnico/Entornos-y-Despliegue.md §D`.

- **Ranking general persistente + estadísticas por jugador (2026-11-05).** Se cierra el pendiente post-MVP
  **#4** (`Pendientes.md §2`): el picoteo del buitre solo tiene sentido si engancha a algo persistente entre
  partidas. Decisiones con la dueña:
  - **Ranking general público, accesible SIN login:** **TOP 10 por ingresos acumulados** (`income` = Σ de lo
    ganado en cada partida, sumando honrado **y** buitre; la fuente es `DossierPayout.total`).
  - **Umbral:** solo entran en el top 10 público los usuarios con **≥3 partidas** (`RANKING_MIN_GAMES`). La
    ficha de estadísticas personal se ve desde la 1.ª partida.
  - **Línea del jugador** bajo el top (con sesión, aunque esté fuera del top 10): su **posición**, sus
    **ingresos** y **cuánto le falta** (diferencia de ingresos) para subir al puesto de arriba; con <3
    partidas, mensaje "te faltan N partidas".
  - **Podio (títulos del hampa):** 🥇 **Ladrón de leyenda** · 🥈 **Viejo Zorro** · 🥉 **Joven Promesa** (keys
    `ui.ranking.title.legend/oldFox/rookie`; EN *Living Legend / Old Fox / Rising Star*).
  - **Ficha de estadísticas por jugador** (pública por `userId` + perfil propio): ingresos, nº de partidas,
    media por partida, **% de ingresos picoteado como buitre = `vultureStash / incomeTotal`** (denominador =
    TODOS los ingresos), % victorias como leal, % victorias como buitre, % acierto en recon.
  - **Alcance:** histórico acumulado (`seasonId = "all-time"`), con el modelo **preparado para temporadas**
    (PK con `seasonId`) sin implementar aún el cierre/rotación.
  - **Modelo de datos (híbrido):** migración `0003_stats.sql` con `GameResult` (hecho append-only por
    `(roomCode, userId, seasonId)`, fuente de verdad auditable y base para recomputar/temporadas) + `PlayerStats`
    (agregado por `(userId, seasonId)`, UPSERT incremental; sirve el ranking sin login en una sola lectura) +
    `Season` (centinela all-time). *Porqué híbrido:* lectura O(1) del ranking (muy consultado) y a la vez
    histórico auditable que permite añadir métricas sin perder datos.
  - **Persistencia:** el Durable Object escribe a D1 al pasar a `finished` (`persistIfFinished` en
    `apps/server/src/index.ts`, vía `waitUntil`), derivando las filas con la función pura
    `deriveGameResults` (`@repo/rules`) que reutiliza `computeDossier`. **Idempotente** (`INSERT OR IGNORE` +
    `meta.changes`): reintentos/doble alarma no doblan el agregado. **Los bots no se persisten** (filtro por
    existencia en `User`; no tienen cuenta).
  - **Seguridad/RGPD:** las vistas (`RankingView`/`PlayerStatsView`) solo exponen datos ya públicos
    (nickname + cifras); el `nickname` no se duplica (JOIN `User`) → al borrar la cuenta desaparece del
    ranking. La cascada de borrado (`deleteAccount`) incluye ahora `GameResult` y `PlayerStats`.
  - **Endpoints:** `GET /ranking` (público; añade `self` si hay sesión) y `GET /players/:userId/stats`
    (público). Front: pantallas `Ranking.tsx` (ruta `/clasificacion`·`/leaderboard`) y `PlayerStats.tsx`
    (`/players/:userId`), enlazadas desde la Landing (sin login) y desde "Mi cuenta".
  - *Docs:* `tecnico/Traidores-Online-Diseno §6.4` (entidades), `tecnico/Privacidad-y-Datos` (inventario +
    cascada + retención), `diseno/i18n-Strings.md` (keys), `ideation/Guia-Rapida-Como-Se-Juega §P.*`.
  - *Tests:* `packages/rules/src/stats.test.ts` (derivación pura), `apps/server/test/stats.test.ts`
    (idempotencia, agregación, filtro de bots, umbral, posición/`toNextRank`, no-fuga, ratios),
    `apps/server/test/account-delete.test.ts` (cascada RGPD).

- **i18n Fase 1: el texto del frontend pasa por keys + salvaguarda (2026-11-05).** Objetivo de la dueña:
  que **todo el texto de cara al usuario dependa de keys de traducción** (`t()`/`copy()` de
  `apps/web/src/lib/i18n.ts`), no de literales. Tras una review de todo el código se decidió hacerlo **por
  fases**:
  - **Fase 1 (este cambio):** se keyean todos los literales que **posee el frontend** —
    errores del chat en vivo (`ui.chat.error*` en `hooks/useChat.ts`), el fallback de validación de
    formularios (`ui.error.entradaInvalida` en `Signup`/`ProfileSetup`), el error de crear sala
    (`ui.error.salaNoCreada` en `lib/roomCode.ts`), el botón dev de bots (`ui.lobby.btnRellenarBots`), y
    `HelpNote` que ya tenía key (`ui.common.comoSeJuega`) sin usar. Las nuevas keys se añaden también al
    inventario `diseno/i18n-Strings.md §13` (reconciliando de paso las del lobby cerrar/abandonar).
  - **Maquetas (`/mockups`):** se mantienen con su helper bilingüe `mt(es,en)` (patrón aceptado para
    prototipos; NO se migran a keys) y solo se arreglan los literales sueltos en un idioma (`STATUS_META` y
    títulos de `MockTopBar`).
  - **`como-se-juega.html`:** intacto (sistema bilingüe autónomo por `data-lang`).
  - **Salvaguarda:** nuevo test **`apps/web/src/lib/i18n-guard.test.ts`** que parsea los `.tsx` con el API de
    TypeScript y falla si hay **texto JSX** o atributos `aria-label/placeholder/alt/title` **literales** fuera
    de `t()` (excluye `mockups/`, `components/ui/` y tests; allowlist de marca `An Honest Job`/`AHJ`). Biome no
    trae una regla equivalente a `jsx-no-literals`, por eso el test. *Porqué:* evita regresiones (el problema
    de fondo: el texto duro se cuela en PRs). *Fuera de alcance (→ Fase 2, `Pendientes.md`):* los ~66
    mensajes en español de **server/packages** que la UI aún pinta crudos vía `error.message`; requieren
    arquitectura de **códigos de error** end-to-end. *Docs/código:* `apps/web/src/lib/i18n.ts` (+ test),
    `hooks/useChat.ts`, `components/HelpNote.tsx`, `screens/Signup.tsx`, `screens/ProfileSetup.tsx`,
    `screens/Lobby.tsx`, `lib/roomCode.ts`, `screens/mockups/*` (literales sueltos), `diseno/i18n-Strings.md`.

- **Lobby: cerrar sala / abandonar (2026-11-05).** Se añaden **dos acciones de ciclo de vida del lobby** (solo
  antes de arrancar), reintroduciendo afordancias que la nota del 2026-10-28 había quitado — pero **acotadas al
  lobby** (lo retirado era gestión *en vivo*, con la partida empezada; esto es el caso "no se junta gente"):
  1. **El anfitrión puede CERRAR la sala en el lobby** (botón discreto + **confirmación**, porque afecta a
     todos). Al cerrar, **tanto el host como todos los unidos** dejan de tener esta como su sala activa y quedan
     libres para **crear o unirse a otra**.
  2. **Un jugador (no-host) puede ABANDONAR el lobby.** La **sala se mantiene** para el resto; solo él se
     libera.
  *Modelo/implementación:* el Durable Object expone dos ops nuevos **solo válidos en `lobby`**: **`leave`**
  (quita al jugador del roster con la función pura `removePlayer`; el host NO puede `leave` → usa `close`) y
  **`close`** (solo el host; **borra el estado del DO** y el Worker marca el índice D1 como **`closed`**).
  Tras cerrar, `view`/`join` devuelven error (join da "la sala se cerró"). En el cliente, el que cierra/abandona
  **olvida la sala activa** (`clearActiveRoom`) y vuelve al inicio; **el resto de la banda** lo detecta por el
  polling (recibe 404 → libera la sala activa y vuelve al inicio). La "sala activa" sigue siendo un concepto de
  cliente (localStorage, una partida a la vez); no hay bloqueo de servidor para estar en varias. *Porqué:* si el
  host no reúne jugadores, necesita poder deshacer sin dejar a la gente "pegada" a una sala muerta; y un
  invitado debe poder marcharse de un lobby que no arranca. *Docs/código:* `packages/rules/src/machine.ts`
  (`removePlayer`), `apps/server/src/index.ts` (ops `leave`/`close` + índice D1 `closed`),
  `apps/web/src/lib/api.ts` + `hooks/useRoom.ts` (`useLeaveRoom`/`useCloseRoom`), `apps/web/src/screens/Lobby.tsx`
  (botones + diálogo + liberación por 404), `apps/web/src/lib/i18n.ts` (cadenas), tests en
  `packages/rules/src/machine.test.ts`, `apps/server/test/lobby-leave-close.test.ts` y `Lobby.test.tsx`.
  `diseno/Flujo-de-Pantallas-y-Journeys.md §S7` (acciones + actualización de la nota del 28-10).

- **Presets de duración de fase · v2 (2026-11-05).** Se **reemplazan** los presets de ventana por un set más
  corto y de ritmo rápido: **`5 min · 10 min · 15 min · 1 h · 4 h · 8 h`**, con **default 10 min** (antes
  `15/30/60/240/480/1440/2880 min`, default 8 h). El **mínimo baja de 15 a 5 min** y se **quitan 30 min, 24 h y
  48 h** (el techo asíncrono pasa de 48 h a 8 h). Se **mantiene** el preset extra de **2 min solo en dev**
  (`DEV_PHASE_DURATION_PRESET`, nunca en producción). *Porqué:* la dueña quiere que el ritmo por defecto sea de
  **sesión corta** (partidas jugables de una sentada) conservando aún presets lentos (4 h/8 h) para el modo
  asíncrono de días; el default de 8 h era demasiado lento para la experiencia que se busca. *Recordatorio:* la
  duración es **por ventana** (NOCHE y DÍA cada una con su reloj), es un **tope** (si actúan todos, avanza sola)
  y queda **fija** al empezar. Sigue siendo **parámetro a calibrar** con datos de retención. *Supersede* los
  presets fijados el 2026-10-27 (ver entrada "…el host elige solo dos cosas…"). *Docs/código:*
  `packages/contract/src/actions.ts` (`PHASE_DURATION_PRESETS` = fuente de verdad; el server valida y el front
  pinta), `apps/web/src/screens/Signup.tsx` (default 10), `diseno/Flujo-de-Pantallas-y-Journeys.md` (tabla de
  config), `ideation/Diales-Motor-Arranque.md` (dial `phaseDuration`), `Pendientes.md §6.3`.

- **Chat general accesible toda la partida + menciones + los eliminados escriben (2026-11-05).** Tres
  decisiones de producto sobre el chat, pedidas por la dueña:
  1. **Acceso permanente desde la cabecera.** El **chat general** 🌐 deja de estar confinado al ajuste de
     cuentas: es un **canal persistente accesible durante TODA la partida** desde un **icono 💬 (con badge de
     no leídos)** en la cabecera de cualquier pantalla. **Se abre como overlay/drawer desde la derecha**
     (NO una vista nueva con botón de back): así **no se saca al jugador de la fase** en curso (recon, bóveda,
     voto…) y al cerrarlo (tap fuera / swipe / Esc) vuelve a su sitio sin perder contexto. *Porqué:* es
     mobile-first y preserva el estado de la pantalla activa.
  2. **Los eliminados escriben pero NO votan ni actúan.** Los jugadores **fuera** (detenidos / expulsados /
     abandonos) **pueden escribir en el general** durante toda la partida (su nick se muestra con su estado),
     pero el **voto del ajuste y las acciones del conclave siguen vetados**. Esto **absorbe** el antiguo "chat
     de fantasmas" (post-MVP) en el canal general. *Porqué:* mantiene enganchados a los eliminados pudiendo
     opinar. *Riesgo asumido:* un eliminado puede influir en el debate sin votar — **efecto a vigilar en
     playtest** (`Pendientes.md §5`).
  3. **Menciones con notificación dirigida.** **`@nick`** notifica **solo** a ese jugador; **`@all`** notifica
     a **toda la sala** y en el **MVP solo lo puede usar el host** (+ El Perista), con el resto deshabilitado
     (anti-spam). Autocompletado al teclear `@`; chip resaltado; mención a eliminado = válida; a cuenta borrada
     = texto plano. El **throttle de `@all`** y una posible **apertura a todos** quedan como parámetro a
     calibrar (`Pendientes.md`).
  *Tensión técnica resuelta (respeta el anti-objetivo "WebSockets solo en ajuste/conclave"):* el general va por
  **polling en frío** la mayor parte de la partida y **solo sube a WebSocket en vivo durante el ajuste de
  cuentas**; el conclave sigue siendo su WS de noche. Hay que **relajar `canSendToChannel('general')`** para
  permitir envío de **vivos y eliminados en cualquier fase** (el veto vive en las acciones, no en el chat), y
  el **servidor parsea las menciones** (no se fía del cliente) resolviéndolas contra el roster. La
  implementación de notificaciones de mención queda **pendiente para backend**. *Docs:*
  `diseno/Wireframes-Pantallas-Clave.md §0.2` (cabecera + drawer + menciones + accesibilidad),
  `diseno/Flujo-de-Pantallas-y-Journeys.md` (S9 acceso, S20 canales, S22 estados de borde),
  `tecnico/Traidores-Online-Diseno.md §8` (permisos, modelo polling/WS, contrato de menciones),
  `Pendientes.md §5` (efecto de eliminados en el debate) y `§6.5` (impl. backend + throttle `@all`).

- **Página estática bilingüe "Cómo se juega" (2026-10-30).** Creado
  `apps/web/public/como-se-juega.html`: una página HTML **autocontenida** (CSS + JS vanilla inline, sin build
  ni dependencias salvo el `<link>` de Google Fonts que ya usa la app) que presenta el contenido de
  `diseno/Como-Se-Juega-Jugador.md` (ES) y `…​.en.md` (EN) — las **15 mecánicas** (con sus dos capas 🎭/🎮),
  la intro, "el juego en tres frases" y la chuleta de términos. **Dirección de arte:** reutiliza 1:1 la
  identidad de marca — atmósfera `heist-backdrop`/`heist-grain`/viñeta y el texto oro vivo copiados de
  `apps/web/src/index.css`; tokens de `Identidad-Visual.md` (fondo neo-noir, oro botín, rosa buitre, verde
  honrado, azul público); titulares **Big Shoulders Display**, etiquetas **IBM Plex Mono**, cuerpo **Inter**.
  Las **dos capas** se distinguen de un vistazo: 🎭 "En la guarida" = tarjeta cálida con borde oro, cita de El
  Perista en cursiva; 🎮 "Qué hace" = bloque claro escaneable con borde frío. **Funcional:** índice lateral
  pegajoso (colapsa a menú superior en móvil) con resaltado de sección activa por `IntersectionObserver`;
  **buscador en vivo** vanilla que filtra/resalta secciones en el idioma activo (normaliza acentos) con
  mensaje de "sin resultados"; **conmutador ES/EN** prominente que fija `data-lang` sin recargar, recuerda la
  elección en `localStorage` y arranca por `navigator.language` con **ES por defecto**. **Accesibilidad:**
  skip-link, landmarks, jerarquía de headings, nav/buscador por teclado, `aria-pressed`/`aria-expanded` y
  respeto a `prefers-reduced-motion`. Los **13 iconos de mecánica + logo + emblema** usados se copiaron de
  `diseno/assets/` a `apps/web/public/como-se-juega/` y se referencian con rutas relativas. *Porqué:* la dueña
  pidió una página pública "flashy", fácil de buscar y bilingüe, sin tocar el motor ni el i18n de la app; un
  solo fichero estático sirve bajo coste y es operable por agente. **No altera mecánicas ni cifras** (texto
  verificado contra el código; `.md` ES es la fuente de verdad). *Docs/archivos:* `apps/web/public/como-se-juega.html`,
  `apps/web/public/como-se-juega/*.png`; fuentes `diseno/Como-Se-Juega-Jugador.md`/`.en.md`,
  identidad `diseno/Identidad-Visual.md` + `apps/web/src/index.css`.

- **Analítica de testing: tabla `GameStats` + captura de `advancedBy` (2026-10-30).** Para poder
  **mirar métricas agregadas en cuanto empiece el testing**, se decide escribir **una fila plana por partida**
  en D1 al `finishGame` (entidad **`GameStats`**), derivada del Expediente (`Dossier`), en vez de tener que
  parsear el JSON de cada partida para agrupar. Campos: `roomId`, `finishedAt`, `rounds`, `playerCount` (N),
  `vultureCount`, `lookoutActive`, `winningSide`, `victoryCondition` (= `endReason`:
  `vulturesEliminated`/`vulturesMajority`/`twoLeft`/`massAbandon`), `reconAccuracyOverall`,
  `reconAccuracyLoyal`, `reconAccuracyVulture` (los tres = Σ`reconMerit.hits`/Σ`reconMerit.asked`, el global y
  partido por bando con `roles` finales), `abandonCount`, `abandonRatio` (= `abandonCount/N`), `windowsTotal`,
  `windowsByTimeout`, `windowsByAction` (→ % por tiempo vs. acción completada, agregado por partida).
  **Único hueco de captura nuevo:** marcar en cada cierre de ventana de `advanceStep` el motivo del avance
  **`advancedBy: "timeout" | "allActed"`** (saltó la alarma del DO vs. todos actuaron); se guarda el **detalle
  por ventana** en el `eventLog[]` del Expediente **y** el **agregado por partida** en `GameStats` (la dueña
  pidió **ambos** niveles). El resto de métricas ya se captura (N, Vigía, bando, `endReason`, `reconMerit`,
  eventos `abandon`). *Las tres métricas de recon de la petición (global/honrados/buitres) son la misma medida
  partida por bando* — señal de balance clave (detecta buitres que fallan el recon a propósito para sabotear).
  *Porqué:* los agrupamientos pedidos («partidas por N», «por bando ganador», «% por tiempo»…) son triviales
  con un `GROUP BY` sobre `GameStats` y carísimos sobre JSON; es server-side puro (**nunca se serializa al
  cliente**, sin riesgo de filtrar secretos) y escala a cero. *Alcance:* consulta vía `wrangler d1 execute`
  en testing; un dashboard sería mejora futura. *Docs:* `tecnico/Traidores-Online-Diseno.md §6.3` (`advancedBy`)
  y **§6.4** (entidad `GameStats`); `Pendientes.md §3` (lista de métricas de testing). Se apoya en
  `ideation/Reglas-del-Juego.md §10–§11` (abandono, condiciones de victoria) y
  `ideation/Balance-Economia-Recompensa.md §6` (`reconMerit`).

- **Texto "Cómo se juega" de cara al jugador (2026-10-30).** Creado `diseno/Como-Se-Juega-Jugador.md`: un
  documento de contenido que explica **todas las mecánicas** del juego al jugador, cada una con **dos capas**
  (como pidió la dueña): (1) **intro narrativa en voz de El Perista** dentro de la ficción heist ("🎭 En la
  guarida") y (2) **explicación llana, sin jerga ni fórmulas** de qué efecto tiene y qué conviene ("🎮 Qué
  hace"). Cubre: bandos y objetivo, ciclo noche/día, El Plano, La Bóveda y la tajada, botín/alijo (el dilema),
  **el Confidente y el calor/enfriamiento** (desarrollado como mecánica clave), la huella blanda (deducción
  social), delación, coartada, amanecer (qué es público / qué queda oculto), Vigía (8+), reclutamiento,
  ajuste de cuentas, condiciones de victoria y reparto base+mérito con ranking. *Porqué:* la app necesita una
  pantalla "Cómo se juega" accesible para públicos que no leerán el reglamento; se pidió sencillez móvil-first
  y la doble capa narrativa/mecánica. *Reglas respetadas:* términos canónicos (coartada, nunca "escudo";
  Buitres/Honrados; El Perista…), no se inventaron números (los parámetros a calibrar se dan en cualitativo:
  "una parte", "más o menos a la mitad", "más probable"), no-filtración (texto idéntico para todos, no revela
  roles ni cómo espiar info oculta), IP propia (nada evoca *The Traitors*). *Pendiente (no hecho a propósito):*
  el cableado a i18n y a la pantalla real es un paso posterior. *Docs:* nuevo `diseno/Como-Se-Juega-Jugador.md`;
  puntero añadido en `diseno/CLAUDE.md`. Se apoya en `ideation/Reglas-del-Juego.md`,
  `ideation/Guia-Rapida-Como-Se-Juega.md`, `ideation/Mecanica-Huella-Confidente.md`,
  `ideation/Balance-Economia-Recompensa.md` y `diseno/Voz-El-Perista.md`. *Verificación:* tras redactarlo, el
  texto se **reconcilió contra el código implementado** (`packages/rules`) porque los docs de `ideation/`
  podían estar desfasados; se corrigieron: rango de duración de fase (15 min–2 días, no "media hora–un día"),
  el "preview" del olfato del confidente en la Bóveda (muestra probabilidad actual + calor, no una proyección
  por tajada), la **coartada es siempre activa** (no una variante del host), el **empate del voto se resuelve
  al azar directo** (no hay segunda vuelta) y varias referencias cruzadas (§reparto).

- **Diálogo "El Vigía necesita más manos" en el lobby (2026-10-30).** Si el host configura el **Vigía ON** y
  pulsa **[Empezar partida]** con **menos de `LOOKOUT_MIN_PLAYERS` (8)** jugadores (hoy 5–7), en lugar del
  error rojo salta un **Dialog (shadcn)** en voz de El Perista con dos salidas: **[Seguir esperando]**
  (**primario**, seguro — no empieza, mantiene el Vigía) y **[Quitar el Vigía y empezar]** (**secundario**,
  `variant="outline"` — pone `lookout = off` y arranca ya). *Porqué:* el host necesita entender *por qué* no
  puede tener Vigía con tan pocos (el rol pide una banda ≥8 para tener sentido y no cantar) y poder elegir sin
  salir de la pantalla; el error rojo era un callejón. *Primario = esperar* por ser la acción **no destructiva**
  que respeta la intención original (jugar con Vigía); quitarlo es un cambio de reglas, de ahí el `outline`
  (no `destructive`: no es un borrado irreversible). **No-filtración:** el copy solo habla de **tamaño de
  banda** (umbral 8), nunca de buitres ni roles ocultos. Cadenas `ui.lobby.vigiaDialogo{Titulo,Cuerpo,Esperar,
  Quitar}` (ES/EN) con placeholders `{min}` (=8) y `{n}` (manos actuales). *Docs:* `diseno/i18n-Strings.md
  §13.4`, `diseno/Flujo-de-Pantallas-y-Journeys.md` S7 (D-S7-vigia).

- **Onboarding «email primero» unificado (2026-10-30).** El alta/entrada pide **solo el email** en un primer
  paso único para los tres puntos de entrada (crear sala, unirse por código, login); se manda el magic link y
  la bifurcación ocurre **al volver por el enlace**: cuenta **existente → directo a la sala** (sin re-pedir
  nick ni términos); cuenta **nueva → nick + T&C** (`ProfileSetup`) y se crea la cuenta. *Porqué:* el flujo
  viejo pedía email+nick+T&C de entrada y el servidor ignoraba nick/T&C si el email ya tenía cuenta — se
  re-pedían términos ya aceptados, para nada. *Privacidad:* más anti-enumeración (login vs. alta se decide tras
  pulsar el enlace, nunca al teclear el email); el **consentimiento de T&C/edad se sigue recabando antes de
  crear la cuenta** (ahora en el paso post-enlace), que es lo que exige RGPD/LOPDGDD. *Sin migración de D1:* en
  `request-link` se **pre-genera el `userId`** (prospectivo) y la cuenta se crea con ese mismo id al completar
  el perfil (`MagicLinkToken.userId` es `NOT NULL`; la identidad real sigue siendo `User.email UNIQUE`).
  Contrato: `registerInput`/`loginInput` → `requestLinkInput {email, roomCode?}` + `completeProfileInput
  {nickname, consentTerms}`. Server: `POST /auth/request-link`, `POST /auth/complete-profile`, `verify`
  reescrito (peek sin consumir el enlace; existente=sesión, nuevo=`needsProfile`); `repository.findMagicLink`.
  Web: `Signup` = solo email (+ config en create), nueva `ProfileSetup`, `Verify` bifurca por `needsProfile`,
  helper `postAuth.routeAfterAuth`. Tests verdes (server: nuevo/existente/anti-enum/un-solo-uso/sin-términos/
  caducado/logout/no-fuga; web: Signup email-only, ProfileSetup, contrato). *Pendiente (mejora futura):*
  rate-limit del envío de enlaces (riesgo de email-bombing idéntico al del `register` anterior). Archivos:
  `contract/src/auth.ts`, `server/src/{index.ts,auth/repository.ts}`, `web/src/screens/{Signup,ProfileSetup,
  Verify}.tsx`, `web/src/lib/{api,postAuth}.ts`. Docs: `tecnico/Auth-y-Datos.md`, `tecnico/Privacidad-y-Datos.md`.

- **Lote de feedback de testeo (2026-10-30).** Correcciones y mejoras a partir del testeo en staging. Todas
  con tests + typecheck + lint + build en verde (142 reglas, 128 web, 84 server). Afecta a `packages/rules`,
  `packages/contract`, `apps/server` y `apps/web`. Seguimiento en `Registro-Testeo.md` (Lote 4). Detalle:
  - **RECON-02 · +5 s por pregunta:** `RECON_TIMER_SECONDS` 10→15 en `packages/rules/src/dials.ts` (único
    punto de ajuste; el cliente lo recibe por `recon.timerSeconds`).
  - **VOTO-01 · no autovoto:** el motor rechaza `voterId === targetId` en `recordVote` (`day.ts`) y el front
    no ofrece al propio jugador como opción (`Reckoning.tsx`). *Porqué:* nadie puede entregarse a sí mismo.
  - **EXP-01 · Expediente completo:** nuevo acumulador `state.chronicle` (`BoardEvent[]`) que registra, al
    cerrar cada ventana, la verdad ENTERA con los secretos revelados (recon%, tajada de cada buitre, tirada y
    caza del confidente, coartada, delación/bloqueo, reclutamiento, voto/expulsión). Se vuelca en
    `DossierView.chronicle` + `endReason` y se pinta en la pestaña «La verdad» del Expediente. *Porqué:* al
    terminar no hay nada que ocultar; el Tablón público seguía ocultando secretos. Archivos:
    `rules/src/{state,board,night,dossier}.ts`, `contract/src/views.ts`, `web/screens/game/Dossier.tsx`.
  - **BUG-03 · fin de partida con 4 jugadores:** CONFIRMADO que NO es un bug cuando el confidente caza al
    único buitre la 1ª noche (4 jug. en dev = 1 buitre → 0 buitres → ganan honrados, Reglas §11). Se añade el
    **motivo del fin** al Expediente (`endReason`) para que quede explicado. Además, fix secundario: un buitre
    cazado por el confidente **ya no delata** (en `resolveConclave` solo cuentan las delaciones de buitres
    vivos) → evita una doble caída confusa la misma ronda.
  - **DEV-01 · ventana de 2 min solo en dev:** preset `DEV_PHASE_DURATION_PRESET = 2` (contrato), ofrecido en
    el alta solo cuando el entorno es dev (`import.meta.env.DEV` **o** nuevo `GET /auth/config → {dev: !RESEND}`
    → funciona también en **staging**, nunca en producción). El servidor valida la duración al crear la sala
    (`allowedPhaseDuration`): 2 min solo si no hay `RESEND_API_KEY`; cualquier otro valor raro cae a 480.
  - **CONC-01 · cónclave con un solo buitre:** si no hay cómplices (`vulture.allyIds` vacío) no se muestra el
    chat del cónclave (ni se abre el WebSocket), solo el selector de a quién delatar (`Conclave.tsx`).
  - **REVEAL-01 · buitre en solitario en un paso:** el reveal del buitre sin cómplices es de un único tap; el
    tagline pasa a **«En este golpe trabajas sin cómplices.»** (`Reveal.tsx`).
  - **REVEAL-02/03 · reveal con más impacto e icono mayor [UX]:** efecto por bando al girar la carta (buitre:
    temblor + halo malva; honrado: pulso + anillo verde; vigía: parpadeo del ojo + anillo azul), **respetando
    `prefers-reduced-motion`**; iconos del rol a `h-28 w-28` (carta a `h-[22rem] w-64`). Revisado por el
    agente de diseño.
  - **UX-01 · banda superior del HUD [UX]:** `GameHud` pasa a header de dos filas (fase a ancho completo +
    chips con `flex-wrap` y tamaños `text-xs` en mobile) → sin solapamientos a 360px con los textos ES largos.
  - **UX-02 · tarjeta del Tablón [UX]:** iconos reales de lucide (`Users`/`Lock`/`UserX`) con color de token,
    métricas en grid con el número protagonista, y «Volver» degradado a un botón-icono discreto (`Board.tsx`).
  - **BUG-04 · recarga a mitad del test de recon:** el progreso (respuestas + pregunta actual + *deadline*
    absoluto del reloj) se persiste en `localStorage` por sala+jugador y ronda → al recargar se reanuda en la
    misma pregunta, con las respuestas guardadas y el tiempo coherente, sin poder repetir preguntas
    (`Recon.tsx`).
  - **BUG-01 · «Continuar» en el Amanecer:** fix en `useGameAction` — se cancelan los polls en vuelo antes
    de volcar la vista nueva, para que una respuesta de polling antigua no pise el avance (el servidor ya
    devolvía la vista avanzada; lo prueban los tests de `recon-flow`). **CONFIRMADO en vivo (2026-10-30).**
  - **BUG-02 · chats:** auditado el subsistema completo (hook `useChat`, `ChatPanel`, `permissions.ts`,
    `room-chat.ts`, upgrade WS en el Worker/DO): el flujo cliente↔servidor es correcto y gatea por `phase`
    (coherente con el modelo de ventana única). CONC-01 cubre el caso del buitre solitario (chat "muerto").
    **CONFIRMADO en vivo (2026-10-30)** (envío/recepción en tiempo real).
  - **RECON-01 · feedback ✅/❌ en el test [UX]:** DECIDIDO (la dueña eligió «al terminar el test») e
    implementado. El servidor incluye `ReconSelfView.results` (respuesta correcta + la elegida) **solo tras
    enviar** (`serialize.ts`); antes, `correctIndex` nunca cruza la red (regla de oro). Para cerrar el vector
    de trampa, `recordRecon` **rechaza reenviar** una vez enviado. El cliente mantiene la pantalla de Recon
    montada tras enviar (`Game.tsx`, `reconRecapRound` por ronda) y muestra el **repaso** `ReconRecap`
    (✅ verde la correcta, ❌ rojo la elegida si falló, marcador X/N) con un botón «Continuar». Archivos:
    `contract/src/views.ts`, `rules/src/{serialize,night}.ts`, `web/screens/game/{Recon,Game}.tsx`.

- **Modelo de ramas → entornos + CI/CD (2026-10-29).** Dos ramas vinculadas a los dos entornos de Cloudflare,
  con **despliegue automático por GitHub Actions** (`.github/workflows/deploy.yml`): **`dev`** es la rama de
  integración → despliega al entorno **dev** (`honor-server-dev`); **`main`** es producción → despliega a
  **`honestjob.app`**. Se trabaja en `dev` (commit directo o feature→PR a dev); a `main` solo se promociona
  desde `dev` vía PR cuando está OK (nunca código que no haya pasado por dev). El workflow corre
  `lint+typecheck+test` como **puerta** antes de desplegar. *Por qué GitHub Actions (y no el git-integration
  nativo de Cloudflare):* encaja con los **entornos nombrados** (`[env.dev]`/`[env.production]` = Workers
  distintos) y el monorepo, y añade la puerta de tests. **Config manual de la dueña:** secretos
  `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` en GitHub, `dev` como rama por defecto y protección de
  `main`. **Docs:** `CLAUDE.md` "Ramas y despliegue", `tecnico/Entornos-y-Despliegue.md §D`.

- **Dominio canónico = `honestjob.app` + despliegue pro vía Worker único con Custom Domain (2026-10-29).**
  La dueña **compró `honestjob.app`** en **Cloudflare Registrar** (la zona queda en la cuenta → **sin cambiar
  nameservers**). **Porqué:** era el dominio registrado; `anhonestjob.com` nunca se llegó a comprar. **Qué se
  decide:** (1) **dominio canónico del proyecto pasa de `anhonestjob.com` a `honestjob.app`** en todo el
  código y docs (remitente del magic link `login@honestjob.app`, email de privacidad `privacidad@honestjob.app`,
  `VAPID_SUBJECT = mailto:ops@honestjob.app`, `APP_URL` de pro `https://honestjob.app`); (2) **pro usa el mismo
  "Worker único con Static Assets" que dev** (el Worker sirve SPA + API, mismo origen) y se le adjunta
  `honestjob.app` como **Custom Domain** del Worker de producción — **sin Cloudflare Pages ni rutas sueltas**
  (deja la antigua "alternativa Pages+rutas" como no usada). Nota: `.app` está en HSTS preload → HTTPS siempre
  (Cloudflare lo cubre de serie). **Hecho:** sustituido el dominio en `apps/server/wrangler.toml`,
  `apps/server/src/auth/email.ts`, `apps/web/src/lib/legalContent.ts` y tests (`email.test.ts`,
  `notify-flow.test.ts`, `notify-push.test.ts`); añadido `[env.production]` con `[assets]` + migración DO +
  binding D1 (id a pegar tras `wrangler d1 create honor-db-production`). *Verificado:* email test 5/5 verde (el
  fallo de `recon-flow.test.ts` es del refactor en curso de la máquina de estados, ajeno a esto). ✅ **PRODUCCIÓN
  DESPLEGADA Y VIVA (2026-10-29):** tras `wrangler login` (dueña), el agente creó la D1 `honor-db-production`
  (WEUR, `548a6562-…098289`) + migraciones, `pnpm build`, `wrangler deploy --env production`, adjuntó el Custom
  Domain `honestjob.app` vía `[[routes]] custom_domain=true` y cargó los secretos **VAPID** (push activo).
  `https://honestjob.app` sirve SPA + API con cert válido (verificado). ✅ **Resend también HECHO (2026-10-29):**
  dominio verificado (DKIM/SPF en `send.honestjob.app`) + `RESEND_API_KEY` como secreto de pro → magic link por
  email (verificado end-to-end). **PRODUCCIÓN 100% OPERATIVA.** ✅ **STAGING + CI/CD (2026-10-29):** el entorno
  `dev` pasa a servirse en **`staging.honestjob.app`** (Custom Domain vía `[[env.dev.routes]] custom_domain=true`,
  `APP_URL` actualizado; desplegado y verificado 200/cert). Flujo de ramas **ya operativo** (`.github/workflows/
  deploy.yml` + secretos `CLOUDFLARE_API_TOKEN`/`CLOUDFLARE_ACCOUNT_ID` en GitHub): push a `dev` → calidad +
  deploy a `staging.honestjob.app`; PR `dev → main` → al mergear, deploy a `honestjob.app`; los PR solo corren la
  puerta de calidad. Eliminado `ci.yml` (redundante con `deploy.yml`). Datos legales rellenados (Cristina Blasco +
  `privacidad@honestjob.app`) y banner "plantilla" retirado; pendiente solo la revisión jurídica. **Regla dura
  "nunca tocar pro desde este entorno" (2026-10-29):** desde local/Claude Code solo se commitea/push a `dev` (pre);
  a producción (`main`) solo por PR `dev → main`. Protección de ramas por API bloqueada en plan gratuito+privado →
  enforcement **soft**: gate de tests (`deploy` needs `check`) + git hooks `.githooks/pre-commit` (bloquea commit en
  `main`) y `.githooks/pre-push` (bloquea push a `main`); activar por clon con `git config core.hooksPath .githooks`.
  Default branch = `dev`. *Afecta:*
  los archivos citados + `tecnico/Entornos-y-Despliegue.md` (§mismo origen, §C, tabla y estado). Sustituye la
  mención a `anhonestjob.com` de la decisión "Email de producción (Resend)" y de §6.5.

- **Fases por-jugador asíncronas dentro de una ventana (aclaración + corrección, 2026-10-29).** Confirmado
  en testeo: la NOCHE y el DÍA son **cada una UNA ventana con UN cronómetro** (el que fija el anfitrión), y
  dentro de la ventana **cada jugador completa SUS jugadas a su ritmo, independientemente de los demás**
  (recon → bóveda → conclave para el buitre; recon para el honrado; amanecer → ajuste en el día). La ventana
  **se resuelve al cierre**: cuando **todos** han hecho sus jugadas **o vence el plazo**. Esto es lo que ya
  decían el diseño (`ideation/Guia-Rapida §4`, líneas 53/66: "el resto de jugadas las haces cuando quieras
  dentro de la ventana") y la decisión "Modelo de fases: 2 ventanas noche/día" (más abajo). **Corrección:**
  la implementación actual trató `recon/vault/conclave` como **sub-pasos globales en lockstep** (nadie pasa a
  la bóveda hasta que TODA la sala acaba el recon), lo que bloquea al jugador rápido ("atascado en
  Reconocimiento enviado"). **Punto confirmado:** el buitre fija su **tajada** sin conocer aún el resultado
  final del recon del equipo (apuesta; la detección se revela en el amanecer) — no hay dependencia entre
  jugadas de distintos jugadores a media ventana (todo lo visible se revela en el amanecer). **A hacer
  (carril B):** refactor de la máquina de estados (`packages/rules` night/day + DO + enrutado del cliente
  `Game.tsx`) para recoger jugadas por jugador y resolver al cierre. Seguimiento en `Registro-Testeo.md` nº 6.

- **Detalle de cuenta + modelo de notificaciones + una partida a la vez (2026-10-29).** (1) **Pantalla de
  cuenta** simplificada: se **elimina el bloque "Tus datos"** (info RGPD + enlace a privacidad; el enlace
  legal sigue en el footer) y queda **solo "Borrar cuenta"**, que debe ir **siempre al final** de la página
  (lo que se añada, encima). (2) **Notificaciones:** la selección se queda **en el Lobby** (no en la cuenta);
  el **email NO es opcional** — es el **respaldo permanente**; lo único opcional es **activar las push**
  (ya era así en el código, se deja como regla explícita). (3) **MVP = una partida a la vez por usuario:** se
  **descarta "mis partidas"** en MVP (investigación guardada en post-MVP, al final del doc); el usuario juega
  una sola y **al volver entra al estado de la partida en curso**. **Docs/código:**
  `apps/web/src/screens/Account.tsx` (+ `lib/i18n.ts`, claves `seccionDatos`/`derechos` retiradas).

- **Implementado (2026-10-29) — email siempre-respaldo + re-entrada a la sala activa.** Cierra los dos
  flecos de la decisión anterior. **(A) Email = respaldo permanente:** se **quitó el checkbox de opt-in** del
  alta (`Signup.tsx`) y se **eliminó el gate** `emailOptIn !== 1` en `notify/index.ts` → el email de respaldo
  se envía **siempre** que el push no llegó (solo cae al email tras `if (delivered) return`). La columna D1
  `emailOptIn` queda **vestigial** (sin uso; eliminarla requeriría migración → limpieza post-MVP); el copy
  legal (`legalContent.ts`, ES/EN) se corrigió para describir el email como respaldo, no como opt-in; se
  retiró la clave i18n `avisosEmail`. **(B) Re-entrada:** nuevo `lib/activeRoom.ts` (localStorage) — se guarda
  el `code` al entrar en Lobby/Game, la **landing redirige** a la sala activa del usuario autenticado, y se
  **limpia** al terminar la partida, al salir a casa desde un error (anti-bucle), y en logout/borrado de
  cuenta. **Código:** `apps/web/src/{lib/activeRoom.ts(+test),screens/Landing.tsx,screens/Lobby.tsx,
  screens/game/Game.tsx,providers/AuthProvider.tsx}`, `apps/server/src/notify/index.ts` (+ `notify-flow.test`).
  *Verificado:* typecheck + lint + tests (reglas 124, web 126, server 84).

- **Ajuste de cuentas · sin votos + tablón bilingüe + desempate aplazado (2026-10-29).** Qué pasa si **nadie
  vota**: se mantiene la regla de diseño *"siempre cae alguien, el bloqueo no os salva"* (Reglas §5.2) →
  `resolveReckoning` expulsa a **uno al azar entre los vivos** (ya era así). **Asimetría buscada** con la
  noche (inacción nocturna = no cae nadie): atacar es opcional para el buitre, pero el voto es deber
  colectivo y abstenerse en bloque no puede ser gratis (anti-estancamiento). **Arreglos:** (1) la caída
  forzada por falta de votos ya **no se narra como "La banda expulsó a X"** (no hubo voto) sino como captura
  de la policía ("Nadie votó a tiempo: la policía se llevó a X — era {bando}…"), revelando el bando como
  toda caída; copy `ajuste-expulsado-sin-votos` en los bancos. (2) El **timeline del Tablón pasa a bilingüe**
  (`BoardEvent.summaryEn` obligatorio; el front elige por locale con `mt`) — antes era solo ES; afecta a
  todos los eventos (confidente, delación, noche tranquila, expulsión). **Aplazado:** la **segunda vuelta
  del empate** (Reglas §5.2: revotar solo entre empatados antes del azar) **no se implementa aún** — por
  ahora, empate → azar directo entre empatados. Se hará cuando el juego tenga **modo síncrono** (una ronda
  de desempate en vivo no encaja en el asíncrono por ventanas). **Docs/código:** `packages/contract/src/views.ts`
  (`summaryEn`), `packages/rules/src/board.ts` (+ `board.test.ts`), `apps/web/src/screens/game/Board.tsx`,
  `diseno/{i18n-Strings,Copys-El-Perista-Variantes}.md`. *Verificado:* typecheck + lint + tests (reglas 124,
  web 123).

- **Tablón · fuga de secretos + noche tranquila + reloj de ventana legible (2026-10-29).** Tres arreglos
  ligados, a raíz de probar en local (el recon "saltaba al amanecer"). **(1) Fugas cerradas:** el timeline
  público del Tablón nombraba **el reclutamiento** ("X se unió a la banda") y la **delación bloqueada por
  coartada** ("intentaron delatar a X…"), que son **privados** (Reglas §6.2–6.3: *"nada de esto se hace
  público"*) → destapaban quién es buitre / que hubo soplo. Se **retiran** del tablón; sus beats siguen en
  `serializeFor` (al afectado) y la verdad completa, en el Expediente. **(2) Noche tranquila registrada:**
  antes, si nadie caía, la ronda quedaba **invisible** en el Tablón; ahora se registra un evento `quietNight`
  con una línea **deliberadamente vaga** ("Noche tranquila: nadie cayó") que cubre por igual inacción,
  coartada y reclutamiento (distinguirlos filtraría por eliminación) — es la duda que alimenta la deducción.
  **(3) Reloj de ventana legible:** la NOCHE comparte **un reloj** para `recon→vault→conclave` (modelo async,
  "un reloj por ventana"); el HUD añade una **tira de pasos** (Plano ▸ Golpe ▸ Conclave / Amanecer ▸ Ajuste)
  con el actual resaltado y el texto "Cierre de la noche: el reloj es solo el tope; si actuáis todos, avanza
  sola". Se **descartó** el timer por paso (fragmenta el asíncrono). **Porqué:** no-filtración es regla de oro,
  y el salto al amanecer no era bug sino el reloj de ventana venciendo durante el recon, poco claro en la UI.
  **Docs/código:** `packages/rules/src/board.ts` (+ `board.test.ts`: casos de noche tranquila y de no-fuga de
  coartada/reclutamiento), `apps/web/src/screens/game/GameHud.tsx` (tira `WindowSteps`); corrige la entrada
  "Día · Capa 4 · PR7 — El Tablón" más abajo. **Maquetas:** la tira de pasos se reflejó en las maquetas de
  fase (`MockShell` → prop `steps`; Recon/Vault/Conclave/Reclutamiento/Amanecer/Ajuste) y se añadió **regla
  de sincronización front↔maquetas** en `Convenciones-Desarrollo.md §8` (Definición de HECHO) + nuevo
  `apps/web/src/screens/mockups/CLAUDE.md` con el mapa pantalla↔maqueta. *Verificado:* typecheck + lint +
  tests (reglas 123, web 123).

- **Recon · reveal del golpe antes de estudiar (2026-10-29).** El recon pasa a **tres beats** en vez de dos:
  **(0) Reveal del golpe** — pantalla corta de ambiente (voz de El Perista) que dice **de qué va el golpe de
  esta noche** y **qué se busca**, con el `objetivoDelGolpe` del pack; **sin dossier ni reloj, nada que
  memorizar** → CTA **[Preparar el golpe]**; **(1) Estudio** (El Plano sin reloj); **(2) Test** (5 preguntas).
  **Porqué:** meter en situación al jugador y dar peso narrativo al golpe antes de la trivia, sin tocar el
  suelo de ruido (el reveal no adelanta datos ni presiona: estudiar sigue siendo asíncrono). **Docs:**
  `diseno/Wireframes-Pantallas-Clave.md §F.2` (mockup nuevo + renumerado F.2→F.3…F.7),
  `diseno/Flujo-de-Pantallas-y-Journeys.md S10`, copy `recon-reveal` (5 variantes) en
  `diseno/Copys-El-Perista-Variantes.md` e `i18n-Strings.md` + strings `ui.recon.golpeDeHoy` /
  `ui.recon.prepararGolpe`, `diseno/CLAUDE.md`. *(Solo diseño; el front aún no lo implementa.)*

- **Legal / privacidad del MVP (RGPD + LOPDGDD) (2026-10-29).** Cierra el frente legal pendiente.
  (1) **Páginas legales bilingües** (ES/EN): Política de Privacidad y Términos de Uso como pantallas React
  (contenido-dato en `apps/web/src/lib/legalContent.ts`, componente `screens/legal/*`), en las 4 rutas
  localizadas (`/privacidad`·`/privacy`, `/terminos`·`/terms`) — el footer y el consentimiento del alta ya
  enlazaban vía `slug()`. Contenido específico del proyecto: inventario de datos, bases legales, **Cloudflare
  y Resend como encargados**, **residencia UE de D1**, retención (magic link 24 h, sesión ~2 sem, estado de
  partida efímero en el DO, chat recortado a ~50), derechos RGPD, "solo puntos, sin dinero", IP propia (no
  afiliado a "The Traitors"). Lleva **aviso de plantilla a revisar por profesional** + placeholders.
  (2) **Age gate 14+** (LOPDGDD art. 7): casilla obligatoria en el alta; **cambio al contrato congelado** —
  `registerInput.ageOk: z.literal(true)` (valida front + Worker; tests dependientes actualizados).
  (3) **Borrado de cuenta REAL** (RGPD art. 17): endpoint autenticado `POST /auth/account/delete` con
  **cascada D1** (push → magic links → sesiones → `User`) + limpieza de cookie; UI en `screens/Account.tsx`
  (`/cuenta`·`/account`, enlazada desde el footer con sesión) con diálogo de confirmación → logout → landing.
  El estado del DO es efímero (se purga al terminar la sala; documentado). Tests de borrado (filas a 0,
  sesión invalidada, sin afectar a otras cuentas).
  (4) **Doc** `tecnico/Privacidad-y-Datos.md` (inventario, subprocesadores, residencia, retención, borrado) +
  **pendientes de la dueña**: datos del responsable y correo de privacidad, revisión jurídica, **DPA con
  Cloudflare y Resend**, confirmar **región UE de D1**, y CMP de cookies/anuncios post-MVP.
  *Verificado:* typecheck + lint (168) + tests (contract 6, rules 119, web 123, server 84) + build OK.
  *Afecta:* `packages/contract/auth.ts`, `apps/server/src/{index.ts,auth/repository.ts}` (+ `test/account-delete`),
  `apps/web/src/{App.tsx,components/Screen.tsx,lib/{api,i18n,legalContent}.ts,providers/AuthProvider.tsx,
  screens/{Signup,Account,legal/*}.tsx}` (+ tests), `tecnico/Privacidad-y-Datos.md`, `tecnico/CLAUDE.md`, `§4`.

- **Chat en vivo = WebSocket + Hibernation (Conclave + Ajuste) (2026-10-29).** Implementado el chat en vivo,
  el único tiempo real no-polling del MVP.
  (1) **Backend** (`apps/server/src/chat/*` + DO): upgrade `GET /room/:code/ws` (el Worker resuelve la sesión
  e inyecta `X-User-Id`/`X-User-Nickname` preservando el WebSocket); el DO usa la **Hibernation API**
  (`acceptWebSocket` + `webSocketMessage/Close/Error`, identidad en `serializeAttachment`). **Filtrado por
  conexión (regla de oro)** en `permissions.ts` (PURO, muy testeado): `conclave` = enviar y **recibir** solo
  **buitres vivos** (night/step conclave para enviar); `general` = enviar los **vivos** (day/step reckoning),
  **recibir** cualquiera de la sala. **Rate-limit** por socket (5 msg/10 s) e **historial** por canal en
  `ctx.storage` (recorte a 50) para catch-up al (re)conectar, filtrado por elegibilidad. Protocolo en
  `packages/contract/chat.ts` (`clientChatMessage`/`ServerChatEvent`/`ServerChatMessage`, sin secretos).
  (2) **Frontend** (`apps/web`): hook `useChat(code, channel, enabled)` (WebSocket nativo, reconexión con
  backoff + keepalive, dedup/orden por id/timestamp); componente `ChatPanel` (río + compositor, skins
  conclave/reckoning) cableado en `Conclave` (buitre vivo) y `Reckoning` (vivos; caído en solo-lectura).
  Proxy de Vite `/room` con `ws:true` para el upgrade en dev. **Cierra la desviación "chat diferido"** de la
  PR de cableado.
  (3) **Decisión ratificada:** los **jugadores caídos pueden LEER el canal `general`** (nunca el conclave, y
  no envían), coherente con §1.12 ("no existe espectador, pero los caídos siguen viendo la partida"). *(El
  router actual manda a los caídos a `Waiting` antes del Reckoning; el componente ya soporta solo-lectura si
  en el futuro se les deja entrar.)*
  *Verificado:* typecheck + lint (160) + tests (contract 6, rules 119, web 114, server 80) + build OK.
  *Afecta:* `packages/contract/{chat.ts,index.ts}`, `apps/server/src/{chat/*,index.ts}` (+ `test/chat-*`),
  `apps/web/src/{hooks/useChat.ts,screens/game/{ChatPanel,Conclave,Reckoning}.tsx,vite.config.ts}` (+ tests),
  `tecnico/Traidores-Online-Diseno.md §8`, `§4`.

- **Notificaciones "te toca" = Web Push (VAPID) + email de respaldo (2026-10-29).** Implementado el aviso del
  juego asíncrono, sin filtrar secretos.
  (1) **Backend** (`apps/server`): tabla D1 `PushSubscription` (migración `0002_push.sql`); endpoints
  autenticados `GET /auth/push/key`, `POST /auth/push/{subscribe,unsubscribe}`; **cifrado y VAPID con
  WebCrypto puro** (`src/notify/push.ts`, **sin dependencias**): cuerpo RFC 8291 `aes128gcm` + JWT ES256
  RFC 8292 — validado con un **test de round-trip real** (cifrar→descifrar con la clave de la suscripción).
  `notifyUser`/`notifyUsers` con **fallback a email** (Resend) solo si `emailOptIn=1`; `buildNotification`
  produce copy genérico (title/body/url con roomCode+ronda) y un test asegura que **nunca** incluye
  role/cut/stash/correctIndex/alibi/heat. **Disparadores en el DO** (`notifyTransitions`, vía
  `ctx.waitUntil` en `fetch` y `alarm`) por transición de ventana: noche nueva/amanecer → vivos; oferta de
  reclutamiento → el objetivo; fin de partida → todos.
  (2) **Frontend** (`apps/web`): service worker **custom** (`src/sw.ts`, VitePWA pasa a `injectManifest`)
  con handlers `push`/`notificationclick` (precache del shell conservado); `lib/push.ts` (permiso +
  suscripción + baja, se oculta si no hay soporte o `publicKey` null); componente `EnableNotifications`
  (en el Lobby) y baja en el `logout`.
  (3) **Dependencia nueva** (registrada por la regla de "no introducir stack sin anotar"):
  **`workbox-precaching`** (devDep de `apps/web`) — necesaria para el SW `injectManifest` (ya venía
  transitiva de `vite-plugin-pwa`; con pnpm estricto hay que declararla directa).
  (4) **Pendiente operativo de la dueña** (no automatizable): generar claves VAPID y
  `wrangler secret put VAPID_PUBLIC_KEY/VAPID_PRIVATE_KEY/VAPID_SUBJECT` por entorno (en iOS el push exige
  PWA instalada). Runbook en `tecnico/Notificaciones.md`.
  *Verificado:* typecheck + lint (150) + tests (contract 6, rules 119, web 103, server 55) + build
  (SW `injectManifest` OK). *Afecta:* `apps/server/{migrations/0002_push.sql,src/notify/*,src/auth/{email,
  repository}.ts,src/index.ts,wrangler.toml,test/notify-*}`, `apps/web/{vite.config.ts,src/sw.ts,
  src/lib/{api,push}.ts,src/components/EnableNotifications.tsx,src/providers/AuthProvider.tsx,
  src/lib/i18n.ts,package.json}`, `tecnico/Notificaciones.md`, `tecnico/CLAUDE.md`, `§4`.

- **Email de producción (Resend) listo para activar + remitente de marca (2026-10-29).** Se deja el envío de
  correo **production-ready** (el adaptador Resend-by-fetch ya existía desde el auth del 2026-10-28):
  (1) **Remitente alineado a la marca y configurable:** se retira el placeholder `theinsidejob.io`; el default
  pasa a `An Honest Job <login@anhonestjob.com>` y se hace **sobrescribible por entorno** con la var
  `EMAIL_FROM` (`selectEmailSender(apiKey, from)` / `resendEmailSender(apiKey, from)`), añadida a
  `wrangler.toml` (base + staging + production) y al `Env`.
  (2) **Diagnóstico:** ante error de Resend se propaga `status + cuerpo` (p. ej. "domain not verified"), sin
  registrar nunca el enlace/token.
  (3) **Tests nuevos** (`apps/server/test/email.test.ts`, +5): selección de emisor, remitente
  default/por `EMAIL_FROM`, cabecera `Authorization` y propagación del error (con `fetch` mockeado).
  (4) **Runbook de alta** documentado (`tecnico/Auth-y-Datos.md` "Envío de correo (Resend) en producción"):
  **pasos de la dueña** (no puede hacerlos el agente) — registrar/verificar dominio `anhonestjob.com` con
  **DKIM/SPF**, fijar `EMAIL_FROM` a una dirección de ese dominio y `wrangler secret put RESEND_API_KEY`
  (staging+production). En cuanto exista la clave, el enlace **deja de volver** en `devLink`.
  *Verificado:* typecheck + lint + server tests (39). *Afecta:* `apps/server/src/auth/email.ts`,
  `apps/server/src/index.ts`, `apps/server/wrangler.toml`, `apps/server/test/email.test.ts`,
  `tecnico/Auth-y-Datos.md`, `§4`. *(No se renombran worker/db `honor-*` ni el repo `insidejob`: ese
  renombrado de infra sigue pendiente aparte, por su impacto en bindings/deploy.)*

- **Cableado del front de juego + El Plano al contrato (2026-10-29).** Se **cablean al backend** todas las
  pantallas de juego (hasta ahora solo maquetas): el cliente hace polling de `RoomView` (`op:view`) y propone
  acciones (`op:action`), nunca recibe secretos.
  (1) **Canal de acciones:** `api.action(code, action)` + `api.viewBoard(code)` (`lib/api.ts`); hooks
  `useGameAction` (vuelca la vista nueva en la caché) y `useBoard` (`hooks/useRoom.ts`).
  (2) **Router del juego** (`screens/game/Game.tsx`, montado en `/room/:code/play`): enruta por
  `phase`/`step`/`self` a las pantallas vivas (`screens/game/*`): Recon (+ selector del Vigía), Vault
  (buitre) / LoyalVault (honrado), Conclave, Recruitment, Dawn, Reckoning, Dossier, Board, Waiting. HUD común
  con countdown y acceso al Tablón. Se sustituye el puente `GameStarted` y el Lobby redirige a `/play`.
  (3) **Reveal de rol = gate SOLO-cliente:** el backend nunca entrega el paso `reveal` (al empezar, `openRecon`
  lo pisa con `recon`), así que el reveal (S8) se hace en cliente con `self.role`/`isLookout`/`vulture.allyIds`
  y un flag en `localStorage` (`ahj.reveal.<code>.<id>`), no revisitable. **Sin cambio de backend.**
  (4) **Hueco de contrato resuelto (regla de oro):** el recon necesitaba **El Plano** (dossier) para poder
  responder y solo se serializaban las preguntas. Se añade `ReconSelfView.dossier` (`ReconDossierView` +
  `ReconEmployeeView`) al contrato y su mapeo **campo a campo** en `serialize.ts` (los únicos 🙈 —
  `correctIndex`/`especial`— siguen sin salir; test de no-fuga añadido). El dossier es **verdad compartida**
  (todos leen el mismo Plano).
  (5) **Desviaciones forzadas por el contrato** (no son recortes de alcance): recon **sin feedback de
  acierto/fallo** (el cliente no recibe `correctIndex`; el resultado se ve al amanecer); ajuste **sin recuento
  en vivo** (voto secreto, `votes` vacío hasta el Tablón); **chat del conclave/ajuste diferido a su PR**
  (WebSocket). *Verificado:* typecheck + lint (140) + tests (contract 6, rules 119, web 85, server 34) +
  build OK. *Afecta:* `packages/contract/views.ts`, `packages/rules/src/serialize.ts` (+ test),
  `apps/web/src/{lib/api,hooks/useRoom,hooks/useNow,screens/game/*,App,screens/Lobby}.tsx`, `§4`.

- **Maquetas de pantallas de juego + ajustes de diseño (2026-10-29).** Se montó la **primera versión visual**
  (maqueta, datos mock, sin cablear) de todas las pantallas de juego en `apps/web/src/screens/mockups`
  (galería en `/mockups`): reveal, recon, bóveda (buitre y honrado), conclave, ajuste, reclutamiento,
  amanecer, tablón, expediente y selección del Vigía. Al revisarlas se **cerraron 4 cambios de interfaz**,
  reflejados en `diseno/Wireframes-Pantallas-Clave.md`:
  (1) **Reveal del Vigía (§E.4):** de "carta honrada + 2.º beat" a **una sola carta de un solo tap** donde el
  **ojo de vigilancia destaca** (emblema *intel* + sello de escudo honrado); "VIGÍA" protagonista, "Honrado"
  subtítulo. *Porqué:* el Vigía quedaba apagado; así el rol especial resalta sin parecer un tercer bando.
  (2) **La Bóveda del buitre (§B):** se retira el **rastro "blando"** como medidor aparte → queda **un solo
  rastro reactivo, el olfato del confidente**. *Porqué:* el riesgo social (que el déficit se vea) ya lo dan el
  banner de recon (CLARA/A CIEGAS) y la línea "entregas"; no hace falta duplicarlo.
  (3) **Conclave/Ajuste (§D):** el selector de objetivo pasa de **chips a dropdown**. *Porqué:* con salas de
  hasta 20 jugadores, ~17 chips no escala.
  (4) **Reclutamiento (§G.2):** la oferta llega como **carta sellada que se gira** (eco del reveal de rol)
  para abrir la invitación.
  *Afecta:* `apps/web/src/screens/mockups/*`, `apps/web/src/App.tsx`, `diseno/Wireframes-Pantallas-Clave.md`
  (§B, §D, §E, §G), `diseno/CLAUDE.md`. *(Son maquetas visuales; el copy final y el cableado al contrato van
  al implementar cada pantalla.)*

- **Frontend — pase visual y de movimiento del onboarding + lobby (on-brand) (2026-10-29).** Primer pase de
  "front excelente" sobre el vertical slice ya existente (login→lobby), **sin tocar flujo, copy ni contrato**:
  solo presentación y motion, respetando `diseno/Identidad-Visual.md` (oro-sobre-carbón, tipografía, AA) y
  `prefers-reduced-motion`. (1) **Capa de atmósfera** reutilizable: `Backdrop` (foco de luz cálido + viñeta +
  grano SVG, todo CSS → ligero) detrás de cada `Screen`. (2) **Primitivas de movimiento**
  (`components/motion.tsx`): `PageTransition`, `Reveal`, `Stagger` (Framer Motion; todas con *fallback* a
  reduced-motion). (3) **Extensión del sistema de diseño** en Tailwind/CSS: sombras `glow`/`glow-sm`
  (resplandor latón para CTAs), keyframes `shimmer`/`pulse-glow`/`float`, utilidad `.text-gold` (degradado
  latón con barrido de luz). (4) **Pantallas**: Landing (hero con entrada escalonada, isotipo flotando sobre
  halo, wordmark "Job" con barrido oro), Lobby (jugadores que entran animados con `AnimatePresence`, código
  con brillo oro, estado "esperando" latente), GameStarted (reveal del golpe); los formularios
  (Signup/CheckEmail/Verify/JoinRoom) heredan backdrop + transición vía `Screen`. (5) **Botón** con
  micro-interacción táctil (press-scale) y glow al hover. *Verificado:* typecheck + lint + tests (web 71) +
  build OK. *Pendiente:* code-split del bundle (aviso de >500 kB, preexistente: framer + react-query);
  screenshot/validación visual en navegador. *Afecta:* `apps/web/src/index.css`,
  `apps/web/src/components/{Backdrop,motion,Logo,Screen,ui/button}.tsx`,
  `apps/web/src/screens/{Landing,Lobby,GameStarted}.tsx`, `apps/web/tailwind.config.js`.

- **Renombrado de marca → *An Honest Job* (2026-10-29).** Se cierra el **nombre internacional** (abierto desde
  2026-10-27; §2 #1 y §6.2/§6.5) y se **renombra todo el proyecto** de *Honor entre Ladrones* a **_An Honest
  Job_**. **Marca única, igual en ES y EN** (los nombres de marca no se traducen); **el isotipo v1 se mantiene**
  (bóveda/mira) — solo cambia el *wordmark* (dos líneas: `An Honest` / **`Job`**, la 2.ª en oro; guiño *heist*:
  "a job" = el golpe). *Porqué:* nombre **corto, en inglés, pronunciable e internacional** (lo que pedía
  `Briefing §10`) con **ironía heist** (una banda llamando "trabajo honrado" a su golpe) que conecta con el
  bando **Honrado/Loyal** y con "honor among thieves"; además **resuelve la metáfora** eligiendo la **opción (b)**
  de §2 #1 (mantener **Buitres**, nombre sin rata). **Dominio:** ~~`anhonestjob.com`~~ → **`honestjob.app`
  COMPRADO** en Cloudflare Registrar (2026-10-29; ver la decisión "Dominio canónico = `honestjob.app`" arriba,
  que sustituye esta nota). *Alcance (renombrado total):* nombre sustituido en **todos los docs**
  (`CLAUDE.md`, `Pendientes.md`, `Decisiones.md`, `README`, `ideation/`, `diseno/`, `tecnico/`), configs de **agentes/skills**
  (`.claude/`) y **strings de cara al usuario del front** (título HTML, manifest PWA, share, email, wordmark
  `i18n`). Fichero `ideation/Tematica-Honor-Entre-Ladrones.md` → **`Tematica-An-Honest-Job.md`** (+ refs).
  *Pendiente:* registrar dominio; alinear el **dominio del remitente de email** (hoy `theinsidejob.io` en
  `apps/server/src/auth/email.ts`) y el **repo de GitHub** (`insidejob`) con el nombre nuevo; diseñar el
  **lockup horizontal** del wordmark; comprobación de marca. *Afecta:* ~24 `.md` + 5 ficheros de front/back;
  `diseno/Briefing §10/§10.2`, `diseno/Identidad-Visual.md`, `diseno/i18n-Strings.md`, §2 #1 (cerrada), §6.2/§6.5.

- **Día · Capa 4 · PR8 — Fin de partida + Expediente (2026-10-29).** Cierra la Capa 4: la partida **termina** y
  se reparte. `dossier.ts` nuevo:
  (1) **Fin de partida (`checkEndgame`, Reglas §11):** ganan los **honrados** si no queda ningún buitre; los
  **buitres** si sobrevive ≥1, si no quedan honrados, o al quedar **2 jugadores**. Se comprueba tras **cada
  resolución** (noche y día) en `advanceStep`; al terminar → `finishGame` (`phase:"finished"`).
  (2) **Expediente (`computeDossier`, Balance §6–§7):** los **alijos ya están cobrados**; el botín común lo
  reparten los honrados ganadores con **base igual + mérito** (`mᵢ=β·R̃ᵢ+(1−β)·Ṽᵢ`, suavizado Laplace `k=3`;
  `μ=β=0,5`) + **bono de golpe limpio** (`+proyectado×1,30`, con ronda extra si el reclutamiento era posible y
  no se usó); si ganan los buitres, los supervivientes se reparten el botín a partes iguales. `self.recon`…
  nada: el reparto va en `view.dossier` (`DossierView` nuevo), presente al terminar.
  (3) El mérito se acumula durante la partida (`meritByPlayer`: recon en `resolveRecon`, voto en
  `resolveReckoning`). Diales `μ/β/k/primaFuga` en `dials.ts`.
  *Verificado:* typecheck + lint + tests (reglas 117, server 34, web 71; cobertura 90 %). *Afecta:*
  `packages/contract/views.ts`, `packages/rules/src/{dossier,dials,night,serialize}.ts` (+ tests),
  `apps/server/test/recon-flow.ts`, `apps/web/*.test` (mock de `RoomView`), `§4`.

- **Día · Capa 4 · PR7 — El Tablón (`BoardView`) (2026-10-29).** El historial público de la partida.
  `board.ts` nuevo: al cerrar cada ventana, `advanceStep` registra el desenlace en `state.board`
  (acumulador): **timeline** de eventos redactados en español (caza del confidente, delación, delación
  bloqueada por coartada, reclutamiento, expulsión), **déficit por ronda** (`null` las rondas a ciegas) y
  **votos por ronda** (ya destapados). Nuevo `op:"board"` → `serializeBoard(state)`: roster público (bando
  revelado solo de los caídos) + el historial; **no necesita filtrado por rol** (ya es todo público). Estado
  **⚠️ Corregido 2026-10-29** (ver §1 "Tablón · fuga de secretos + noche tranquila"): la **delación bloqueada
  por coartada** y el **reclutamiento** **NO** son públicos (Reglas §6.2–6.3) → se retiraron del timeline; en
  público una noche sin caída es siempre una línea vaga de "noche tranquila".
  += `board: BoardState`. *Verificado:* typecheck + lint + tests (reglas 108, server 33; cobertura 90 %).
  *Afecta:* `packages/rules/src/{board,night,state,machine}.ts` (+ tests), `apps/server/src/index.ts`
  (+ `test/recon-flow`), `§4`.

- **Día · Capa 4 · PR6 — El Día (amanecer + Vigía + ajuste de cuentas) (2026-10-29).** Primer PR del Día; el
  paso `day` deja de ser pass-through (`day.ts` nuevo + orquestación unificada noche/día en `advanceStep`):
  (1) **Amanecer:** `acknowledgeDawn` (todos los vivos) → ajuste; **informe del Vigía** (`self.lookoutReport`:
  ¿picoteó el vigilado?) — absorbe el antiguo "PR5 Vigía".
  (2) **Ajuste (`castVote`):** voto **secreto** (`self.myVote`, solo el tuyo) **cambiable** hasta cerrar; al
  resolver se **destapan** todos (`view.votes`). Expulsa al más votado; **empate → al azar entre empatados**;
  sin votos → al azar ("siempre cae alguien"). `resolveReckoning` acumula el **mérito de voto** por jugador.
  (3) **La caza del confidente SUSTITUYE al ajuste:** si esa ronda cazó a un buitre, del amanecer se salta
  directo a la noche siguiente (sin voto).
  (4) **Orquestación:** `advanceNightStep`→`advanceStep` (noche+día); el DO avanza/fuerza pasos de ambas
  ventanas con un único bucle. Estado += `day` (DayState), `meritByPlayer` (recon+voto, para el Expediente),
  `recruitmentHappened` (para el bono). **Pendiente:** tablón (PR7) y fin de partida + Expediente (PR8) — por
  eso la partida aún **no termina** (sigue en bucle noche/día). *Verificado:* typecheck + lint + tests
  (reglas 104, server 32; cobertura 90 %). *Afecta:* `packages/contract/views.ts`,
  `packages/rules/src/{day,night,serialize,state,machine}.ts` (+ tests), `apps/server/src/index.ts`
  (+ `test/recon-flow`), `§4`.

- **Noche · Capa 3 · PR4 — El Conclave (delación + coartada + reclutamiento) (2026-10-28).** Cuarto PR de la
  Noche: el paso `conclave` deja de ser pass-through. `resolveConclave` (puro) cierra la noche → día tras las
  acciones de los buitres (Reglas §6.2–6.3, §9):
  (1) **Delación (`proposeTipOff`):** los buitres vivos eligen un honrado vivo; se resuelve por **mayoría**
  (desempate estable por id). El objetivo pasa a **`detained`**.
  (2) **Coartada:** se **sortea** en `resolveRecon` entre los elegibles (quien acertó su especial; buitres
  incluidos; `null` si nadie); protege SOLO de delación. Si el delatado la tiene, la **delación falla, no cae
  nadie** y el objetivo recibe aviso privado `self.tipOffSurvived` 🔒. El portador ve `self.hasAlibiTonight`.
  (3) **Reclutamiento (`offerRecruitment`/`respondRecruitment`):** disponible solo si empezó con **≥2 buitres**,
  queda **1 vivo** y no se ha gastado (`recruitmentSpent`, de un solo uso; `vulture.canRecruit` y
  `self.recruitmentOffer` nuevos). Acepta → el honrado pasa a **buitre** y no cae nadie; rechaza/no responde →
  se le delata (salvo coartada).
  (4) **Orquestación:** `stepComplete(conclave)` espera a que todos los buitres propongan (o a la respuesta del
  reclutamiento); `advanceNightStep` resuelve `conclave→día`. **Pendiente Capa 4:** el *amanecer* (revelar las
  caídas) y el ajuste de cuentas.
  *Verificado:* typecheck + lint + tests (reglas 95, server 30; cobertura 90 %). *Afecta:*
  `packages/contract/views.ts`, `packages/rules/src/{night,serialize,state,machine}.ts` (+ tests),
  `apps/server/src/index.ts` (+ `test/recon-flow`), `§4` Capa 3.

- **Noche · Capa 3 · PR3 — El Confidente (la tirada por codicia) (2026-10-28).** Tercer PR de la Noche.
  `resolveInformant` (puro, se compone con `resolveVault` en el paso `vault`→`conclave`, con el **calor ya
  actualizado**, Mecanica §2.2–2.3):
  (1) **Tirada por buitre:** cada buitre vivo tira contra su `c(s) = s/(w·W+f·s)` (RNG derivado de
  `heist.seed` → reproducible/auditable; orden estable por id). `c(s)` **se acota a [0,1]** (por encima del
  tope `W`, con calor acumulado de varias noches, la fórmula pasaría de 1 → caza segura).
  (2) **Máx. 1 cazado por ronda:** si varias tiradas aciertan, se elige **una al azar**; los demás reciben
  **aviso privado** `self.informantWarned` 🔒 (nuevo en el contrato). El cazado pasa a **`detained`** y la
  policía le **confisca `f = 0,5`** del alijo (no todo, §4).
  (3) **Independiente de la bóveda a ciegas** (§2.1): una tajada invisible igual suma calor y expone a la
  tirada. **Pendiente de Capa 4:** el *amanecer* (revelar la caza) y que la caza del confidente **sustituya
  al ajuste** ese día; aquí la detención se aplica al resolver la noche.
  (4) **Fix:** `informantProbability` ahora se acota a 1 (antes podía dar >1 con calor alto).
  *Verificado:* typecheck + lint + tests (reglas 84, server 28; cobertura 90 %). *Afecta:*
  `packages/contract/views.ts`, `packages/rules/src/{night,loot,serialize,state}.ts` (+ tests), `§4` Capa 3.

- **Recon — contenido: Yate/Tren/Gala al contrato + 10 packs nuevos → 20 packs en código (2026-10-28).**
  Cierre de la "tarea viva" del encargo anterior (`Contenido-Recon-Packs.md §7`). El subagente `contenido`
  autoró el contenido; las ediciones las aplicó el hilo principal (al subagente se le denegaba `Edit`).
  (a) **Reescritos al contrato §7** los 3 packs que el motor universal no soportaba, pasando su eje categórico
  a **numérico** y **manteniendo el coche** (se descartan por ahora estrellas/armador y atributos propios, que
  vuelven con el *PR de contenido temático*): **4 Yate** (`cubierta` [0,5]), **9 Tren** (`vagón` [1,8]),
  **16 Gala** (`zona` [1,6]).
  (b) **Autorados 10 packs nuevos** directamente al contrato §7: **7** subastas, **11** estudio, **12** mansion,
  **13** estadio, **14** terminal, **15** moneda, **17** crucero, **18** bodega, **19** startup, **20** catedral.
  Con ello `RECON_PACKS` pasa de 7 a **20 packs** (faltan solo 21, 22). Entregable doble por pack: capa temática
  en `§5` del doc (con `objetivoDelGolpe` en voz de El Perista) + objeto `ReconPack` en `content/packs.ts`.
  *Verificado:* `packs.test.ts` valida que los 20 generan tandas válidas; suite de reglas 79/79, typecheck y
  lint limpios en `main`. *(El `packs.ts` con los 20 packs se integró, junto con el PR2, en el commit #15; esta
  entrada documenta su autoría de contenido. Los 2 fallos de `night.test.ts` que hubo en el árbol a medias
  quedaron resueltos al cerrar el PR2 —`resolveNight`→`resolveVault`, `reconComplete`→`stepComplete`.)*
  *Afecta:* `packages/rules/src/content/packs.ts`, `ideation/Contenido-Recon-Packs.md` (§2, §5, §6, estado).

- **Noche · Capa 3 · PR2 — La Bóveda (economía: tajada, déficit, alijo, calor) (2026-10-28).** Segundo PR de
  la Noche. El paso `vault` deja de ser pass-through:
  (1) **Tajada (`setCut`):** cada buitre vivo fija su tajada en `[0, cutMax]` (`cutMax = c = 10000`); el paso
  se resuelve cuando todos los buitres vivos deciden (o al vencer el reloj = tajada 0 por defecto).
  (2) **Economía (`resolveVault`, Balance §3 + Mecanica §2):** `déficit = Σ tajadas`; al botín común se añade
  `botín_ronda − déficit`, con `botín_ronda = (1−ρ)·V + ρ·V·R` (`ρ=0,20`, `V=c·N_vivos`, `R=reconTeamScore`).
  Cada buitre: `alijo += tajada` (no decae); `calor += tajada` si picotea, o **se enfría ×0,5** si se agazapa.
  (3) **Confidente (vista):** `self.informantProbability = c(s) = s/(w·W + f·s)` (w=f=0,5, W=c) — solo buitre
  vivo; la **tirada** real es PR3.
  (4) **Déficit público solo si bóveda CLARA:** `heist.totalDeficit = skimmedTotal` cuando clara; `null` a
  ciegas (nunca por jugador). Dial del buitre en `self.vault {cutMax, cut}` (nuevo en el contrato).
  (5) **Orquestación por pasos:** el estado guarda el `step`; el DO avanza `recon→vault→conclave→día` paso a
  paso (reducers puros `recordCut`/`resolveVault`/`stepComplete`/`advanceNightStep`). `conclave` sigue
  pass-through (PR4). **Fix de PR1:** la acción que cierra la noche ahora **reprograma el DO Alarm** del día.
  *Verificado:* typecheck + lint + tests (reglas 79, server 28; cobertura 90 %). *Afecta:*
  `packages/contract/views.ts`, `packages/rules/src/{dials,loot,night,serialize,state}.ts` (+ tests),
  `apps/server/src/index.ts` (+ `test/recon-flow`), `§4` Capa 3.

- **Recon — 7 packs en código + selección por ronda (2026-10-28).** El contenido ya autorado por `contenido`
  (10 packs en `ideation/Contenido-Recon-Packs.md`) no estaba en código (PR1 traía solo Vantor). Se meten en
  `packages/rules/src/content/packs.ts` los **7 packs compatibles con el motor universal** (eje vertical
  **numérico**, atributos universales): **1 Vantor, 2 Banco, 3 Museo, 5 Joyería, 6 Casino, 8 Hotel, 10 Lab**.
  `openRecon` **elige un pack por ronda** con la semilla (`pickPack`, determinista/auditable). El generador
  ahora usa las **etiquetas del pack** (`roleLabel`/`floorLabel`) en el texto (p. ej. "¿En qué nivel está…?"
  en el banco); `compare` de planta pasa a "¿Quién está más arriba?" (neutro, sin problema de género).
  **Quedan fuera** 4 (yate), 9 (tren) y 16 (gala): tienen eje **categórico** (cubiertas/vagones/zonas) o
  alteran atributos base (el yate quita `vehículo`). **Decisión (2026-10-28):** en vez de ampliar el motor
  ahora, se **define el contrato de pack compatible** (`ideation/Contenido-Recon-Packs.md §7`) y se encarga al
  agente `contenido` **reescribir esos 3 a ese contrato** (eje categórico → numérico; mantener universales) y
  **autorar los que faltan** (7, 11–15, 17–22) igual, entregando el objeto `ReconPack` en `content/packs.ts`.
  El sabor temático pleno (atributos propios, entidades secundarias) queda para un futuro *PR de contenido
  temático* en el motor. *Verificado:* typecheck + lint + tests (reglas 71; cobertura 90 %). *Afecta:*
  `packages/rules/src/{recon,night}.ts` + `content/packs.ts` (+ `packs.test.ts`),
  `ideation/Contenido-Recon-Packs.md §6/§7`.

- **Noche · Capa 3 · PR1 — Recon ("El Plano"): generación procedural + corrección (2026-10-28).** Primer PR de
  la Capa 3 (la Noche se trocea en ~5 PRs; se empezó por el recon, el paso 1 cronológico). Decisiones e
  implementación:
  (1) **Generador del dossier** como **funciones puras reproducibles por `seed`** (reusa `createRng`
  mulberry32), siguiendo el contrato de `ideation/Recon-El-Plano-Generacion.md §8`: dossier de 8 empleados
  (verdad compartida 🙈) + **tanda de 5 preguntas POR jugador** (defensa anti-copia), **4 operadores MVP**
  (`lookup`, `lookupInverse`, `compare`, `relational`) **cada uno con su guarda de validez** (respuesta
  única) y distractores del mismo atributo. **1 pregunta especial** por tanda (coartada) marcada al azar
  uniforme. **Corrección** (`gradeRecon`): `reconMerit{hits,asked}`, `reconTeamScore` (R) y elegibles a
  coartada; **bóveda clara/a ciegas** con `U = m·(buitres/vivos)` (`m = 1.5`). Diales en `dials.ts`
  (fuente única: `c=10000`, timer 10 s, 5 preguntas, 4 opciones, 8 empleados, `m=1.5`).
  (2) **Contenido:** un solo **pack semilla #1 "Vantor"** en código (`content/pack-vantor.ts`); los 22 packs
  completos quedan como workstream del subagente `contenido`.
  (3) **GAP de contrato** (como el de `isHost`): se añadió `ReconQuestionView` + `SelfView.recon`
  (`{questions, timerSeconds, submitted}`) — el cliente recibe SOLO `{id, text, options}`; `correctIndex`
  y `especial` **nunca** se serializan (test de no-fuga obligatorio, verde).
  (4) **Canal de acciones de juego:** nuevo `op:"action"` en el DO con el `action` validado por el zod
  `clientAction` del contrato; el DO despacha por `type` y aplica las reglas (fase/paso/rol/vivo). PR1
  implementa `submitRecon` y `chooseWatchTarget`; el resto (`setCut`, `proposeTipOff`, `castVote`…) devuelve
  400 "no disponible todavía" hasta su PR.
  (5) **Armazón de la noche:** el `step` ahora es **verdad guardada** en `RoomState` (antes se derivaba);
  `RoomState.heist: HeistState | null` guarda el golpe en curso; el DO **abre el recon** al empezar (dossier
  con semilla propia, auditable), avanza `recon → (resolveRecon) → vault` cuando todos envían, y el **DO
  Alarm** fuerza la corrección (no responder = fallo) al vencer la ventana. `vault`/`conclave` son
  pass-through (PR2–PR4). *Verificado:* typecheck + lint + **tests verdes** (reglas 68, server 25; cobertura
  reglas 95 %). *Afecta:* `packages/contract/views.ts`, `packages/rules/{dials,recon,night,state,machine,
  serialize,roles,content/pack-vantor}.ts` (+ tests), `apps/server/src/index.ts` (+ `test/recon-flow`), `§4`
  Capa 3.

- **Frontend — vertical slice "login + lobby" (arranque) (2026-10-28).** Primer frente del cliente (`apps/web`),
  elegido **para hacer un test vertical de punta a punta de la cadena de identidad + sala** aprovechando que el
  auth (capa 5) se adelantó. Decisiones:
  (1) **UI = shadcn/ui (primitivas Radix, copy-in) + Tailwind para lo visual + Framer Motion** para animación.
  *Porqué:* shadcn aporta comportamiento/accesibilidad (foco, teclado, ARIA) sin imponer aspecto; lo visual
  (tarjetas, cajones, estilo *heist*) se hace con Tailwind, y las animaciones ricas con Framer Motion —
  encaja con pantallas muy personalizadas sin quedar atada a un look de librería. Alineado con "tokens
  Tailwind/shadcn" del briefing.
  (2) **Nuevas dependencias del front** (registradas aquí por la regla de "no introducir stack sin anotar"):
  `@tanstack/react-query` (polling, ya anticipado), `react-router-dom` (routing), `shadcn/ui` + Radix +
  `tailwindcss-animate`, `framer-motion`, `vite-plugin-pwa`; Vitest + Testing Library para los tests del front.
  (3) **Acciones de sala del lobby limitadas a lo que el DO ya expone: `create / join / start / view`.** Se
  **retiran del diseño** `‹Editar configuración›`, `‹Expulsar jugador›`, `‹Cerrar sala›`, `‹Salir de la sala›`
  (S7) y el **slider de "Nº de jugadores"** (S1). *Porqué:* son afordancias de gestión *en vivo* que no encajan
  en el juego **asíncrono**; la config se fija **solo al crear** (duración + Vigía) y el **N real se deriva** de
  quién se une. La gestión de **abandonos post-arranque** sigue abierta (ver §5).
  (4) **Límite del vertical:** termina al pulsar "Empezar" (transición a `roleAssignment`/`night:reveal`) con
  una pantalla puente; la UI de reveal (S8) y el **aviso real de arranque (Web Push/email)** son posteriores.
  (5) **Dev sin Resend:** el flujo se prueba con el `devLink` que devuelve el backend; **código de sala generado
  por el cliente** (`[A-Z0-9]{6}`, reintento ante 409); proxy de Vite `/auth`+`/room` → `wrangler dev` para
  cookie/same-origin en local. *Afecta:* `apps/web/*`, `diseno/Flujo-de-Pantallas-y-Journeys.md` (S1/S7),
  `diseno/i18n-Strings.md` (claves de lobby retiradas), `§4` (frontend login+lobby en marcha).

- **Auth magic link + capa D1 (backend) (2026-10-28).** Se adelanta el auth (estaba en la capa 5) para
  desbloquear el frontend. **Sin contraseña, verificación ANTES de entrar** (Flujo S2–S6). **Formato de token
  (cierra §6.5):** token **opaco** aleatorio (32 bytes base64url), guardado **hasheado** (SHA-256) en D1,
  nunca en claro; **magic link de un solo uso = 24 h**, **sesión ≈ 2 semanas**. **Sesión por cookie
  `HttpOnly`+`Secure`+`SameSite=Lax`** (el JS del cliente no la lee → inmune a XSS). **Email:** interfaz
  `EmailSender` con **stub de consola** en dev/test (registra el enlace) y adaptador **Resend por `fetch`**
  (sin SDK, sin dependencias nuevas) activo solo si existe el secreto `RESEND_API_KEY`; en dev el enlace vuelve
  en la respuesta (`devLink`) para poder testear, nunca con Resend. **D1 añadido** (`apps/server/migrations/
  0001_init.sql`): tablas `User`, `RoomIndex`, `MagicLinkToken`, `Session`. **El DO deja de confiar en el
  `userId` del cuerpo**: el Worker resuelve la sesión → inyecta `X-User-Id`/`X-User-Nickname` verificados;
  `create` inserta en `RoomIndex`, `join` valida contra él (errores secos). **Consentimiento RGPD** se guarda
  en el alta (`consentedTermsAt`, `emailOptIn`); la política/términos/age-gate reales son del frente
  `legal-privacidad`. **Nota de tooling:** los tests del servidor pasan a `singleWorker: true` (con
  `isolatedStorage: false`) porque el pool fusiona los `[[d1_databases]]` de todos los entornos y colisiona el
  binding `DB` al cargar varios archivos de test; por eso el binding D1 de staging/production se añadirá al
  provisionar las bases reales. *Afecta:* `apps/server/{src/index.ts,src/auth/*,wrangler.toml,vitest.config.ts,
  migrations,test/*}`, `packages/contract/auth.ts`, `tecnico/Auth-y-Datos.md` (nuevo), `§4`/`§6.5`.

- **Asignación de roles (capa 2) + config del host en asíncrono (2026-10-28).** (1) **Config del host (MVP
  asíncrono):** el host elige **solo dos cosas** — la **duración de fase** (presets) y el **Vigía On/Off**
  (único dial de balance que toca). El **nº de buitres es DERIVADO de la tabla** (N + Vigía), **solo lectura,
  nunca lo elige el host**; los demás diales usan defaults del motor (avanzado/oculto, a calibrar). Una futura
  versión **síncrona** podrá dejar al host afinar más en función del lobby. *Porqué:* menos superficie de
  decisión = menos incoherencias y lobby más simple; la tabla ya es la fuente de verdad del balance. (2)
  **Reveal de rol:** NO al pulsar el host (nadie garantiza que todos miren), sino **al inicio de la 1ª noche**,
  como **paso `reveal`** especial de la ronda 1 (en noche, `stepFor` da `reveal` si `round===1`, si no `recon`).
  (3) **Asignación:** en `roleAssignment`, `assignRoles(state,{seed})` **puro** calcula `vulturesCount` de la
  tabla, baraja con un **RNG inyectable y sembrado** (mulberry32; la `seed` se guarda → partida
  reproducible/auditable; tests con semilla fija), marca buitres y, si Vigía, **un honrado** como `isLookout`.
  El servidor (DO) genera la semilla (`crypto.getRandomValues`) y valida contra la tabla al empezar
  (`validateRoleSetup`: N∈5–20, Vigía prohibido en 5–7). Coherente con el contrato ya congelado
  (`roomConfigPatch = {phaseDurationMinutes, lookoutEnabled}`, sin `vulturesCount`). *Afecta:*
  `packages/rules/{roles.ts (nuevo),state.ts,machine.ts,serialize.ts}`, `packages/contract/phases.ts` (paso
  `reveal`), `apps/server/*`, `ideation/Configuracion-Equilibrio-MVP.md §1/§5`, `diseno/Flujo… S1`, `§4` capa 2.

- **Máquina de estados — esqueleto (capa 1) (2026-10-28).** Primera capa del backend del juego: **estado-verdad
  separado de la vista**. En `packages/rules`: `state.ts` (la **verdad** de la sala, solo servidor: roles,
  `stashTotal`, `heatTotal`, 🙈/🔒), `machine.ts` (transiciones **puras** `createRoom`/`addPlayer`/`startGame`/
  `advance`/`stepFor`: `lobby → roleAssignment → (night → day)*`, un reloj por ventana) y `serialize.ts`
  (`serializeFor` real: proyecta verdad→vista por rol — el bando ajeno solo como `revealedRole` al caer, extras
  de buitre solo a buitres vivos, `isLookout` nunca). El **Durable Object** (`apps/server`) solo orquesta: lee
  estado → lógica pura → persiste (DO Storage) → serializa, con **DO Alarm** por ventana. *Aún sin:* asignación
  de roles, mecánicas, `resolveNight/Day`, fin de partida, D1, auth (el DO confía en `userId` del cuerpo de
  momento). *Testing:* reglas puras **100 %** (21 tests, incl. filtrado de secretos); el DO con
  `@cloudflare/vitest-pool-workers`. **Nota de tooling:** `apps/server` usa **`isolatedStorage: false`** en
  Vitest (esta versión del pool no cierra el frame de storage aislado cuando el DO escribe; cada test usa un
  código de sala distinto → sin contaminación). El camino feliz de `start` (programa alarma) no se prueba en el
  pool por lo mismo; lo cubren los tests puros de `advance`/`startGame`. *Afecta:* `packages/rules/*`,
  `apps/server/{src,test,vitest.config}`, `§4` paso 2.

- **Modelo de fases: 2 ventanas noche/día con pasos (2026-10-28) — revisa el contrato v1.** El ciclo se
  reorganiza en **dos ventanas con reloj por ronda**, que es lo que el anfitrión temporiza:
  **NOCHE** = `recon → vault → conclave` (planear → golpe → los buitres conspiran) · **DÍA** =
  `amanecer → reckoning` (resultado → voto). `recon/vault/conclave` y `amanecer/reckoning` dejan de ser
  "fases" y pasan a ser **pasos** (mecánicas en orden) dentro de su ventana. *Por qué:* (a) con el recon al
  **principio de la noche**, el honrado tiene juego nocturno (antes la noche quedaba vacía para él y el día
  saturado); (b) agrupa en **dos sesiones/ronda** (abres la app de noche y de día) → ritmo claro, menos
  notificaciones; (c) el orden que importa vive en la **resolución**, no en fases. **Reglas fijadas:**
  (1) **un solo reloj por ventana**; la única excepción es el `recon`, con **cronómetro interno** (la trivia
  exige rapidez). (2) **El voto se puede cambiar hasta que cierra el DÍA**; el **veredicto** (expulsado +
  bando + notificación) se revela al cerrar (todos votaron o deadline), **antes** del `recon` siguiente.
  (3) **Ronda 1 entra directa a la NOCHE** (empieza en `recon`; no hay amanecer previo). (4) **El tablón es
  de lectura y está disponible siempre** salvo `lobby`/`roleAssignment` (nada que mostrar) → es una lectura,
  no una acción. (5) **El Vigía** elige en `recon` (`chooseWatchTarget`) y recibe su informe 🔒 en el
  `amanecer` siguiente (misma ronda). *Orden de resolución* (sin cambios, ahora en `resolveNight`/`resolveDay`):
  noche → déficit → confidente → reclutamiento → delación → heat/stash → observación del Vigía; día → destapar
  votos → expulsar+revelar → desempate → mérito. *Cambios de contrato:* fases → `lobby, roleAssignment, night,
  day, finished`; `RoomView.step`; nueva acción `chooseWatchTarget`; `SelfView.lookoutReport`/`watchingPlayerId`;
  nuevo `BoardView`. *Afecta (actualizados):* `packages/contract/*`, `tecnico/Traidores-Online-Diseno §6.3`,
  `ideation/Guia-Rapida §4`, `ideation/Reglas §4`, `diseno/Flujo-de-Pantallas §0/§1`. **Supersede** la lista de
  fases de la decisión "Contrato de tipos/API v1" de abajo.

- **Contrato de tipos/API v1 congelado (2026-10-28).** Se define el contrato compartido front↔back en
  `packages/contract` (cimiento del paso 2 de §4): (a) **Fases** (`phases.ts`) alineadas con la máquina de
  estados real — `lobby → roleAssignment → (recon → night → dawn → reckoning)* → finished`; **se corrige el
  andamiaje**, que tenía `vault`/`conclave` como "fases" cuando son **mecánicas dentro de `night`**. (b)
  **Vistas de `serializeFor`** (`views.ts`): separación estricta **público** (`PublicPlayer`), **privado**
  (`SelfView`), **extras de buitre** (`VultureExtras`, solo buitres vivos), + `HeistView`/`CrewView`/`VoteView`
  (déficit nunca por persona; `targetId` del voto ausente hasta cerrar; `totalDeficit=null` si bóveda a
  ciegas). (c) **Acciones cliente→servidor** (`actions.ts`) como **unión discriminada validada con zod**
  (joinRoom, updateConfig, startGame, submitRecon, setCut, proposeTipOff, offerRecruitment,
  respondRecruitment, acknowledgeDawn, castVote, sendChat) — una sola fuente de validación front+worker
  (Convenciones §6). Presets de duración de fase validados (15/30/60/240/480/1440/2880 min). *Nuevo dep:*
  **zod** (ya previsto en Convenciones §4/§6). *Verificado:* typecheck + 6 tests de validación + lint verdes.
  *Pendiente (no v1):* cuerpos de notificación/push, forma exacta del recon (preguntas), y afinar payloads al
  implementar la máquina de estados. *Afecta:* `packages/contract/*`, `tecnico/Traidores-Online-Diseno §6.4`
  (nota de nombres corregida a inglés), `§4` paso 2 (en marcha).

- **Enforcement de lint y cobertura (2026-10-28) — refina el andamiaje.** Se hace que las convenciones de
  `Convenciones-Desarrollo §5/§7` se **cumplan solas**: (a) **Lint/formato** explícito y documentado en
  `biome.json` (fuente única: 2 espacios, ancho 100, comillas dobles, `;` siempre, comas finales,
  `recommended` + `noExplicitAny`); **no** se activa el linter de *nombres* (choca con los bindings
  `MAYÚSCULAS` de Cloudflare → ruido falso) → la convención §1 se cuida en revisión. (b) **Cobertura con
  gate real**: `packages/rules/vitest.config.ts` con umbral **90 %** (falla la CI si baja; hoy 100 %). (c)
  **Tests del servidor en workerd real** con `@cloudflare/vitest-pool-workers` (`apps/server/vitest.config.ts`
  + `nodejs_compat` en `wrangler.toml`) → ya se puede testear el DO/alarms/storage; primer test del Worker+
  sala añadido. (d) CI a **Node 22** (Node 20 deprecado en runners). (e) Corregida incoherencia en
  `Convenciones §8` ("dominio ES / técnico EN" → **todo en inglés**). *Gate de serializadores:* se añadirá a
  `apps/server` cuando exista `serializeFor`. *Verificado:* typecheck/lint verdes, rules 100 %, 3 tests de
  servidor en workerd. *Afecta:* `biome.json`, `*/vitest.config.ts`, `apps/server/{wrangler.toml,test/}`,
  `.github/workflows/ci.yml`, `tecnico/Convenciones-Desarrollo.md §5/§7/§8`.

- **Andamiaje del monorepo + tooling (2026-10-28).** Se monta el esqueleto del proyecto (rama
  `scaffold/cloudflare-monorepo`). **Estructura** (estándar, nombres neutros a petición de la dueña —
  **se descarta "perista" como nombre interno/de carpeta**): `apps/web` (React + Vite + Tailwind, PWA →
  Pages), `apps/server` (Worker + Durable Object `GameRoom` + D1 → Workers), `packages/rules` (motor puro)
  y `packages/contract` (tipos compartidos + vistas `serializeFor`). Scope de paquetes **`@repo/*`**
  (neutro, no compromete la marca; si se quiere guiño temático, `apps/server`→`apps/thevoice` es un
  renombrado trivial). **Tooling:** **pnpm 9** (workspaces), **TypeScript 5 estricto**
  (`noUncheckedIndexedAccess`, `verbatimModuleSyntax`…), **Vitest**, **Biome** (lint+formato, una sola
  herramienta), **Vite 6 + React 18**, **Tailwind 3**, **Wrangler 4** + **`@cloudflare/workers-types` v5**.
  **CI:** GitHub Actions (`.github/workflows/ci.yml`) corre `install → lint → typecheck → test` en PR y push
  a `main`. **Entornos** `staging`/`production` esbozados en `wrangler.toml` (bindings repetidos por entorno,
  que en Wrangler no se heredan). **Verificado local:** typecheck/tests/lint en verde, build del front OK,
  `wrangler deploy --dry-run` valida el binding `GAME_ROOM → GameRoom`. Sin lógica de juego aún (esqueleto
  "hola mundo"). *Porqué:* arrancar el build (es el paso 1 de §4) sobre convenciones estándar que la dueña
  pueda aprender; un solo lenguaje para compartir tipos front↔back (regla de oro de seguridad). *Afecta:*
  nuevos `package.json`/`tsconfig`/`wrangler.toml`/`biome.json`/CI; `CLAUDE.md §Comandos` (rellenar tras
  merge), `§4` (paso 1 hecho), `§6.5` (entornos esbozados). *Pendiente:* merge del PR, rellenar comandos en
  `CLAUDE.md`, congelar el contrato de tipos/API antes del paso 2 (máquina de estados).

- **Doc-tutorial para la dueña no técnica (2026-10-28).** Se crea `tecnico/Tutorial-Conceptos-Para-No-
  Tecnicos.md` (documento **vivo**): explica en lenguaje llano los conceptos (cliente/servidor, Durable
  Objects, Wrangler, git/ramas/PR, entornos, CI/CD, monorepo, TypeScript) y mapea curso-Vercel ↔ Cloudflare.
  *Porqué:* la dueña sigue un curso para no técnicos y quiere entender para decidir/revisar (no operar). Se
  amplía a demanda; al usar CLIs se narra el comando en contexto. *Afecta:* doc nuevo + `tecnico/CLAUDE.md`.

- **Valores de arranque del motor + recon→bote + números orgánicos (2026-10-27).** (A) Se fijan los **valores de
  arranque** de todos los diales de balance (a calibrar con datos), consolidados en
  `ideation/Diales-Motor-Arranque.md`: escala `lootPerAlivePlayer = 10.000` (**potencial máx. por jugador y
  noche, incluido el quinto del recon** → N=8 ⇒ bote potencial 80.000; gran golpe + premia grupos grandes);
  `reconLootFraction=0.20`; tope `cutMaxPerNight = c` (o 0.9·c); curva `c(s)=s/(w·W+f·s)` con `w=0.5`, `W=c`,
  `f=0.5`; enfriamiento 50 %/noche; recon 10 s, `m=1.5`; reparto `μ=0.5`/`β=0.5`/`k=3`; `primaFuga=0.30`; **fase
  por defecto 8 h**; buitres por la tabla 5–20. Diana **40 % victoria Buitre**; arranque **pro-Honrado** (se
  afloja con datos; curva `c(s)` = primer candidato a suavizar). (B) **Recon → bote, explícito (dos efectos):**
  `R=aciertos_equipo/preguntas_equipo` → **botín** `roundLoot=(1−ρ)·V+ρ·V·R` (continuo) y **detección**
  `failRate≥U=m·T/N` → bóveda a ciegas (binario); independientes. (C) **Números ORGÁNICOS (no redondos):** jitter
  determinista sembrado por ronda (~±5 %, resolución fina) sobre el potencial, **solo exacto en el servidor** →
  realismo y, sobre todo, **cierra el hueco** de cazar la tajada restando un `c·N` redondo; el único canal de
  magnitud sigue siendo la revelación gated por recon. No toca el balance (media cero). *Afecta:*
  `ideation/Diales-Motor-Arranque.md` (nuevo), `ideation/Mecanica-Huella-Confidente.md §2.1` (nota),
  `ideation/Configuracion-Equilibrio-MVP.md` (`balancing.target`→0.40 Buitre), `Pendientes.md §3/§6.3`.

- **Idioma del código → INGLÉS (2026-10-27) — cambia la convención.** El código (identificadores de dominio y
  técnicos) va **todo en inglés**; los **docs y el diseño siguen en español**. El puente es el **glosario ES↔EN**
  (en `CLAUDE.md` y completo en `diseno/i18n-Strings.md`). Dominio: botín=`loot`, alijo=`stash`, tajada=`cut`/
  picotear=`skim`, bóveda=`vault`, coartada=`alibi`, buitre=`vulture`, **honrado=`loyal`**, recon=`recon`,
  delación=`tipOff`/`ratOut`, ajuste=`reckoning`, confidente=`informant`, vigía=`lookout`, cuadrilla=`crew`,
  reclutamiento=`recruitment`, expediente=`dossier` (no `file`), conclave=`conclave`, calor=`heat`. *Porqué:*
  estándar de la industria, coherencia con los **tokens de diseño** (ya en inglés) y con la **UI que enviamos en
  EN**; coste ~0 ahora (sin código aún). *En copy/UI* se permiten sinónimos con sabor (The Haul, The Reckoning,
  The Roost). *Glosario de copy EN finalizado:* Honrado→**Loyal** (se descarta "Straight"), Conclave→**The Roost**,
  delatar→**tip-off/rat out** (en `diseno/i18n-Strings.md`). *Afecta:* `CLAUDE.md` (glosario+convención),
  `tecnico/Convenciones-Desarrollo.md`, `tecnico/Traidores-Online-Diseno.md` (modelo de datos → EN),
  `diseno/i18n-Strings.md`. *(Los identificadores de ejemplo en `ideation/` quedan como notación de diseño; se
  traducen al escribir código.)*

- **i18n — bilingüe ES/EN por locale, sin selector (2026-10-27).** El MVP sale en **dos idiomas**: **español** e
  **inglés**. Selección **automática por el locale del navegador**: `navigator.language` que empiece por **`es`**
  → español; **cualquier otro** → inglés. **Sin selector manual** en el MVP (se podrá añadir luego). Arquitectura:
  **cada texto de interfaz/copy es un `key`** con su traducción por idioma; las variantes rotables (p. ej. 5 por
  mensaje de El Perista) se mantienen en **ambos** idiomas. *Porqué:* abrir a mercado internacional desde el día 1
  con coste bajo y sin UI de preferencias. *Resuelve* la pregunta i18n que estaba abierta en `Briefing/§6.2`.
  *Docs:* `diseno/i18n-Strings.md` (nuevo, lo crea `contenido`), `Pendientes.md §6.2`. *Pendiente:* el frontend
  implementa la detección de locale + fallback (y SEO/hreflang si aplica); reconciliar los tokens de dominio con
  el glosario EN que fije `contenido`.

- **Identidad de marca v1 — APROBADA (2026-10-27).** Se aprueban como **versión 1**: el **logo** (isotipo de
  bóveda/cerradura dentro de una mira de reconocimiento, **oro cálido sobre carbón**), su **favicon/app-icon**
  (glifo núcleo; a 16 px alinear a píxel + corte a 3 px, sin wordmark; firma horizontal ≥120 px) y el **sistema
  de diseño "oscuro primero"** (paleta de 13 tokens hex + colores de dominio honrado/privado/público/delación,
  tipografía **Big Shoulders Display / Inter / IBM Plex Mono**, contrato CSS Tailwind+shadcn y reglas AA).
  *Porqué:* fija la base de identidad del frente 6.2 para que el frontend arranque sobre algo estable.
  *Correcciones al aprobar:* terminología obsoleta de la lámina (*Codicioso/Sisa* → **Buitre/Tajada**); los
  tokens propios en inglés (`--loot/--stash/--loyal/--intel`) quedan **a reconciliar** con la convención de
  nombres en español al implementar. *Pendiente (no bloquea v1):* variantes de logo y **nombre internacional**
  (`Briefing §10`). *Docs:* `diseno/Identidad-Visual.md` (nuevo), `diseno/assets/` (`logo-v1.png`; favicon y
  lámina de tokens pendientes de copiar), `diseno/CLAUDE.md`, `Pendientes.md §6.2`.

- **Reveal de rol (S8) — puesta en escena (2026-10-27).**
  1. **Reveal animado, una sola vez:** carta boca abajo → **tap para voltear**; **no revisitable** (tras
     [Entendido] el rol vive en el **HUD/perfil**; los buitres re-consultan a sus cómplices en el **Conclave**).
  2. **Buitre en DOS TIEMPOS:** 1.er beat "Eres BUITRE"; 2.º beat (tap) los **cómplices** (`{aliados}`) o, si es
     el único, **"esta vez estás solo… de momento"** (copy nuevo `rol-buitre-solo`; el "de momento" porque podría
     reclutar).
  3. **El Vigía = una sola carta de honrado** + 2.º beat "y además… el Vigía" (no carta aparte).
  4. **No-filtración (crítico):** `serializeFor` por carta; lista de aliados solo a buitres; push sin rol.
  *Afecta:* `diseno/Flujo… S8` (actualizado), `diseno/Wireframes… §E` (hecho 2026-10-27), `Copys…` (nuevo `rol-buitre-solo`).

- **Oferta de reclutamiento (S14) — puesta en escena (2026-10-27).**
  1. **Ventana de respuesta = hasta el amanecer de esa ronda** (sin presión de minutos). Como el buitre ya
     eligió reclutar en el conclave, el resultado de la noche solo puede ser **+1 buitre** o **el tentado
     delatado**; no hace falta contador corto. **Sin responder = rechazo → delatado** (sigue cobrando si ganan
     los honrados). *Reconcilia la "ventana temporal corta" del orden de resolución:* si es el **confidente**
     quien deja 1 buitre en la resolución (el conclave ya pasó), la opción de reclutar se abre en el **conclave
     de la ronda siguiente**, no con una ventana cramped esa misma noche.
  2. **El objetivo solo sabe que le invitan a cambiar de bando:** la oferta **no revela** quién ofrece ni
     cuántos buitres quedan. Al **aceptar**, entra al conclave y ve al otro buitre (natural).
  3. **Transiciones:** [Aceptar] → mini-reveal privado *"Ahora eres un buitre. Tu compañero es {nick}"* (HUD
     pasa a buitre); [Rechazar] → pantalla seca. **Copys nuevos** `reclutamiento-aceptado` y
     `reclutamiento-rechazado` (en el banco).
  4. **Coartada:** se acepta que el objetivo pueda **saber que tiene coartada** al decidir (rechazar le sale
     gratis esa noche) — es un factor legítimo más; posible dial a revisar en playtest, sin cambio ahora.
  *Afecta:* `diseno/Flujo… S14/S16` (actualizado), `diseno/Wireframes… §G` (hecho 2026-10-27), `Copys…` (2 nuevos),
  `Pendientes.md §5` (tema de playtest de la coartada).

- **Recon / El Plano (S10) — puesta en escena (2026-10-27).** Refinado de cara al wireframe de S10:
  1. **Fase de estudio sin reloj + fase de test:** primero El Plano **visible y completo** para estudiarlo a
     tu ritmo → **[Empezar]**; luego las **5 preguntas seguidas**, ~10 s cada una, **sin pausa** entre ellas.
  2. **Durante el test, El Plano es un CAJÓN** (pull-up) sobre la pregunta a pantalla completa (no split
     permanente): se consulta sin salir de la pregunta. (Alternativa split-vertical descartada por el poco
     espacio útil en móvil; el estudio previo cubre la lectura.)
  3. **Feedback por pregunta = solo COLOR** (✓ verde / ✗ rojo), **sin copy** y **sin revelar la respuesta
     correcta**; no frena el flujo. *(Resuelve la incoherencia: no hacen falta copys de feedback.)*
  4. La tanda **se autoenvía** al contestar/agotar la 5ª o al vencer el deadline; **sin botón de envío manual**.
  5. El buitre usa **la misma UI** (su dilema acertar/fallar es decisión suya, sin indicadores); la pregunta
     especial **no se marca** en cliente; la tarjeta **[Elegir a quién vigilar]** del Vigía aparece **antes**
     de [Empezar].
  *Porqué:* el estudio previo respeta "comprensión, no memoria"; el cajón + preguntas seguidas con 10 s
  mantienen el **suelo de ruido** (si consultaras con calma entre preguntas, los honrados no fallarían y el
  sabotaje del buitre quedaría siempre expuesto); el feedback-color evita regalar la respuesta. **El layout
  afecta a la tasa de fallo** → se co-calibra con el cronómetro (`§3`/`Recon §9`). *Incoherencia corregida:*
  **timer unificado a ~10 s** en todos los docs (`Recon §8` decía 20). *Afecta:* `diseno/Flujo… S10`
  (actualizado), `diseno/Wireframes… §F` (hecho 2026-10-27), `ideation/Recon-El-Plano-Generacion.md §8`, `Pendientes.md §3`.

- **Reclutamiento = de un solo uso (2026-10-27) — afina la mecánica.** El reclutamiento es **una sola carta por
  partida**: una vez el buitre solitario **envía la oferta** (se acepte, se rechace o no haya respuesta), **no
  puede volver a ofrecerlo** el resto de la partida. Si tras aceptarlo el aliado cae y vuelve a quedar 1 buitre,
  el reclutamiento **ya está gastado** → solo le queda delatar. Implementación: flag de sala `reclutamientoUsado`
  que se activa al enviar la oferta →
  `reclutamientoDisponible = (buitresVivos == 1) && (buitresEliminados ≥ 1) && !reclutamientoUsado`. *Porqué:*
  evita que un buitre solitario acose a los honrados con ofertas noche tras noche; la remontada es **un** golpe
  de efecto, no un recurso recurrente. *(No cambia el bono de golpe limpio: `huboReclutamiento` ya captura si se
  usó.)* *Afecta:* `ideation/Reglas §6.3`, `ideation/Guia-Rapida`, `diseno/Flujo… S13/S14/S16` (rama B + orden de
  resolución), `tecnico` (entidad `Reclutamiento` + flag de sala), `motor-reglas`; copy `ayuda-conclave-buitre`
  3ª variante (1 buitre, reclutamiento gastado).

- **Amanecer (S16) — puesta en escena (2026-10-27).** Refinado de cara al wireframe de S16:
  1. **Narración híbrida:** la **primera vez** que ves un amanecer se reproduce como **reveal por fases**
     (tap para avanzar: "Amanece…" → botín/déficit → ⚡ quién cayó y su bando → tus beats privados 🔒); en
     **revisitas** del mismo amanecer, **parte estático** (sin animación) para consultar rápido.
  2. **Catch-up asíncrono:** el amanecer **en vivo es siempre el de la ronda actual**; los anteriores **no se
     re-dramatizan** — se consultan ya en el **Tablón (§A, Línea del tiempo)**. Si el jugador se saltó rondas,
     el amanecer vivo lleva un **copy de "te perdiste cosas, revisa el Tablón"** (string nuevo pendiente en
     `Copys`, p. ej. `amanecer-resumen-perdido`).
  3. **Beats privados 🔒 intercalados** en el relato del amanecer (no en tarjeta aparte): "te detienen",
     "por los pelos" y el acceso al informe del Vigía se abren **al cierre del relato**, como sobre lacrado
     que solo tú ves — refuerza la asimetría por rol y el máximo golpe dramático (el público lee "no cayó
     nadie" mientras tú lees "casi te cantan").
  4. **Déficit "a ciegas" (recon malo) = hueco EMBORRONADO, no un número.** El Bloque 1 muestra el botín
     pero el déficit aparece **difuminado / con interrogante** ("falta **¿?**"), copy `amanecer-deficit-a-ciegas`
     — visualmente se *ve* que la bóveda guardó el secreto. La versión **nítida** (recon bueno) sí da la
     **magnitud exacta** ("faltan {n}", `amanecer-deficit-visible`). **Nunca** por persona, en ninguno de los
     dos casos (línea roja).
  5. **El buitre NO recibe beat privado extra en el amanecer** (más allá del "por los pelos" que ya existe). Ve
     el **mismo** Bloque 1 público que todos (magnitud, nunca por persona); el riesgo lo lee en su **medidor de
     calor** (S12/S9), no en un susurro cada amanecer (sobre-informaría y cansaría). Que ate el cabo él solo.
  *Porqué:* es el momento de mayor carga dramática y conviene exprimirlo sin penalizar las revisitas (juego
  async); el déficit emborronado comunica el "a ciegas" sin filtrar, y no duplicar el aviso al buitre evita
  sobre-información. *Afecta:* `diseno/Flujo… S16` (actualizado), `diseno/Wireframes… §H` (hecho 2026-10-27),
  `Copys…` (nuevo `amanecer-resumen-perdido`; `amanecer-deficit-a-ciegas`/`-visible` ya existen).

- **Vigía — ajustes de flujo (2026-10-27).** (a) **El informe del Vigía deja de ser pantalla independiente
  (S18 ELIMINADA):** se integra como **beat privado 🔒 del amanecer (S16, Bloque 3)**, coherente con "beats
  privados intercalados" (ver la decisión del amanecer arriba). Contenido/reglas sin cambio (PICOTEÓ / no
  picoteó / n/a; el Vigía decide si y cómo usarlo en el ajuste S17, asumiendo el riesgo; va al Expediente).
  (b) **S15 (elegir a quién vigilar) usa un DESPLEGABLE** para seleccionar objetivo (en vez de lista + botón
  suelto). *Porqué:* una pantalla menos y menos fricción; el informe funciona mejor como sobre lacrado del
  amanecer. *Afecta:* `diseno/Flujo… S15/S16/S18` y el mapa de pantallas (actualizados); `diseno/Wireframes…
  §H` lo incluye (Bloque 3, hecho 2026-10-27); el tooltip `ayuda-informe-vigia` se reubica dentro del beat del
  amanecer (anclado en `ayuda-amanecer-vigia`).

- **Revisión del flujo de pantallas — tanda de decisiones (2026-10-27).** Repaso línea a línea de
  `diseno/Flujo-de-Pantallas-y-Journeys.md`; se cierran:
  1. **Duración de fase:** presets **15 min · 30 min · 1 h · 4 h · 8 h · 24 h · 48 h** (mín. 15 min; sin
     selector libre). *(**Superado el 2026-11-05** → nuevos presets `5/10/15 min · 1/4/8 h`, default 10 min;
     ver la entrada "Presets de duración de fase · v2" arriba.)*
  2. **El host siempre juega** — se elimina el modo "árbitro/no juego" (menos casos de borde). *Afecta:*
     Flujo S1/S7/S22/§9, `tecnico §10` (el "árbitro neutral" ahí es el **servidor**, no el host).
  3. **No hay "alias de ladrón":** el nombre público en partida es el **nickname** de la cuenta (🌐 desde el
     principio; ya no hay reveal 🔒→🌐 de identidad — lo que se oculta es el **rol**). Avatares por jugador:
     futuro. *Pendiente de barrido:* `diseno/Copys…`, `diseno/Voz…`, `diseno/Wireframes…`, `ideation/*`,
     `.claude/agents/contenido.md` (eliminar el "pool de alias").
  4. **Nick global**, no editable por partida (se cambia en el perfil S21) → unirse de **un toque**.
  5. **Consentimiento RGPD ligado a la cuenta:** se pide **una sola vez en el alta** (términos obligatorios,
     bloquean el alta; avisos email opcionales); quien ya tiene cuenta no vuelve a verlo. Age gate: lo define
     `legal-privacidad`, también en el alta.
  6. **Botón de alta "[Crear cuenta]"** (menos temático que "Crear mi banda").
  7. **Errores al unirse secos** ("sala llena" · "la partida ya empezó" · "código no existe"): **sin** lista
     de espera, sustituciones ni espectador externo en el MVP.
  8. **Mínimo para empezar = 5** (rango MVP 5–20, ya registrado).
  9. **Reparto del reveal de rol en S8:** rama **≥2 buitres** (lista de aliados) vs **1 buitre solitario**
     ("eres el único… de momento").
  10. **El Vigía elige a quién vigilar al INICIO del RECON de cada ronda** (misma mecánica todas las rondas;
      se elimina el caso especial "tras el ajuste / R1 en recon"). *Afecta:* Flujo S8/S10/S15/S17/§7,
      `ideation/Reglas §11-roles`, `ideation/Guia-Rapida`, `ideation/Configuracion-Equilibrio-MVP §3`.
  11. **Voto del ajuste = SECRETO durante la fase, PÚBLICO al cerrar:** mientras se debate nadie ve los votos
      ajenos (solo el recuento); al vencer el plazo se revelan todos a la vez (a quién votó cada uno **de
      verdad**). *Reemplaza* el "voto público y en vivo". *Afecta:* Flujo S17, `Wireframes §C`,
      `ideation/Reglas §5.2`, `ideation/Guia-Rapida`, `tecnico` (Mesa Redonda + entidad `Vote`: 🔒→🌐).
  12. **No existe "espectador":** quien queda fuera (detenido/expulsado/abandono) **sigue viendo** la partida
      hasta el final, sin influir; no se usa el término "espectador".
  13. **Chat en el MVP sin "citar tablón" ni "reportar mensaje"** (no hay moderación humana; un reporte no
      llevaría a acción). Solo enviar + **rate-limit** + **filtro de toxicidad** automático. El Tablón se
      consulta aparte (S19).
  14. **Delación en el conclave:** **mayoría** entre buitres vivos; empate o sin acuerdo al cerrar → el
      servidor toma la mayoritaria y, si hay empate, **azar entre las más votadas** (siempre sale una delación).
  15. **Fin de partida (ampliado):** además de (a) *no queda ningún buitre* → Honrados y (c) *quedan 2 vivos*
      → Buitres, se añade (b) **todos los vivos son buitres** → Buitres. **No** se termina por **paridad** a
      propósito (mientras quede un honrado y haya >2 vivos la partida sigue: los buitres engordan alijo/ranking).
      *Afecta:* Flujo S23/diagrama, `tecnico §3.4` + máquina de estados, `ideation/Reglas §11`, `Guia-Rapida`.

  *Porqué (global):* simplificar casos de borde del MVP, quitar fricción de onboarding y dejar el guion de
  flujo sin contradicciones antes de los wireframes de arte. *(Desempate del ajuste y rango 5–20: ya
  registrados arriba/abajo en esta misma §1.)*

- **Cierre de las 6 decisiones abiertas del flujo (§9) — 2026-10-27:**
  1. **Magic link: verificación ANTES de entrar, unificada host/invitado.** Token válido → entra directo;
     token caducado o sin cuenta → **verifica primero** (recibe el mail → accede). **Se descarta la
     verificación diferible** (dejaba jugadores sin validar dentro de una partida en curso — el riesgo que
     motivó el cambio). *Afecta:* Flujo S2–S4, S6, §7, matriz.
  2. **El detenido por delación SÍ revela bando** → regla uniforme "toda eliminación revela bando" (ya
     reflejada arriba en "Toda eliminación revela el bando").
  3. **No se muestra el nº de buitres en el lobby** (S7): mantiene la intriga y no simplifica la deducción.
  4. **Orden de resolución de la noche (precedencia fija):** 1) **confidente** (puede reducir buitres y, si
     caza, salta el ajuste) · 2) **reclutamiento** si queda 1 buitre (desde el ajuste o recién dejado por el
     confidente; **ventana temporal corta** para decidir) · 3) **resultado del reclutamiento** (+1 buitre o
     baja sin selección) · 4) **delación** solo si no hubo reclutamiento (salvo coartada). *Afecta:* Flujo
     S16; motor-reglas.
  5. **Feedback del recon inmediato** (S10): acierto/fallo pregunta a pregunta.
  6. **Host empezada la partida:** no puede editar config ni expulsar, **solo cerrar sala**; si abandona, ese
     poder pasa al **jugador con más pasta** en ese momento (más "invested" en terminar). **Autocierre** de
     la sala si pasa **una ronda entera sin ninguna acción de nadie** (todos muertos/ausentes). *Afecta:*
     Flujo S22; `tecnico` (máquina de estados / DO Alarms).

- **Confidente: máximo 1 buitre cazado por ronda (2026-10-27).** Se tira **por cada buitre** contra su
  `c(s)`, pero el confidente **solo se lleva a uno**. Si **aciertan varias tiradas**, se **elige una al azar**
  y los demás "acertados" **se salvan por los pelos** → reciben un **aviso privado 🔒** (que además les empuja
  a enfriarse, §2.3). *Porqué:* acota el ritmo de bajas (≤1 por el confidente, coherente con "el día elimina
  máx. 1") y evita cascadas de capturas. *Docs:* `ideation/Mecanica-Huella-Confidente §2.2`, Flujo S16.
  *(Pendiente de contenido: variante de copy "confidente-por-los-pelos" para el banco de `Copys`.)*

- **Mini "cómo se juega" por rol en TODA pantalla (2026-10-27).** *(SUSTITUIDA el 2026-11-12 por «Una sola fuente de ayuda»: el chip se eliminó.)* Componente transversal: cada pantalla lleva
  un ayudante breve **"¿Cómo se juega?"** que explica, **según el rol de quien mira** (honrado / buitre /
  vigía), **qué es esta pantalla y qué busca su bando aquí**. Requisitos: **role-aware** vía `serializeFor`
  (la ayuda del buitre puede hablar de picotear/alijo; la del honrado **nunca** insinúa info de buitres — no
  es que se oculte, es que no se le serializa); **en voz de El Perista**, corto; **no intrusivo** (chip/drawer
  **plegado por defecto**, recordando si lo cerraste); sitio **consistente** en todas las pantallas. *Porqué:*
  juego asíncrono + roles ocultos → el jugador entra en cualquier fase sin recordar qué toca; un recordatorio
  por rol baja la fricción sin re-explicar el manual. *Docs:* `diseno/Wireframes-Pantallas-Clave.md`
  (componente transversal nuevo), `diseno/Flujo… §0` (convención), copys por rol en `diseno/Copys…`.
  **Textos redactados y validados (2026-10-27):** 30 strings `ayuda-<pantalla>-<rol>` publicados en
  `diseno/Copys-El-Perista-Variantes.md` (sección "Mini ¿Cómo se juega? por rol"). Onboarding S0–S6 fuera;
  Tablón variante única; S18 integrada en el beat del amanecer. **Pendiente:** aplicarlos en los wireframes
  (§A–§D ya hechos + los nuevos).
- **Tabla de Buitres por tamaño de sala — 5–20, conservadora, Vigía desde N≥8 (2026-10-27).** Se fija la
  tabla (sustituye a la vieja regla √N, que queda solo de referencia): base de Buitres **+1 cada ~4
  jugadores** — **1** (5–8) · **2** (9–12) · **3** (13–16) · **4** (17–20). El **Vigía**: **prohibido en
  5–7** (con 1 solo Buitre un investigador fiable desnivela demasiado), **opcional** 8–11, **recomendado**
  12–20; donde se permite **añade +1 Buitre** (8→2, 9–12→3, 13–16→4, 17–20→5). **Rango MVP: 5–20** (el wizard
  sube de 5–12 a **5–20**). Se mantiene "1 solo Buitre hasta 8". *Porqué:* los ladrones ganan de más sin
  ayuda (~65 %), así que se arranca conservador y se empuja con confidente/Vigía. *Pendiente (aplazado hoy):*
  alinear la `balancing.target` del doc de config (dice ≈0,50) con la diana real **~40 % victoria Buitre**
  (`§3`/Balance). *Docs:* `ideation/Configuracion-Equilibrio-MVP.md §1/§2/§5`, `diseno/Flujo… S1`.
- **Reclutamiento = comeback-only, y su efecto en el bono de fuga (2026-10-27) — afina decisión de 2026-10-25.**
  Con la tabla de buitres conservadora, muchas configuraciones **empiezan con 1 buitre** (5–8 sin Vigía; 5–7
  con Vigía), donde el viejo trigger *"queda 1 buitre vivo"* se cumpliría desde la noche 1. Se afina: el
  reclutamiento se **desbloquea solo si queda 1 buitre vivo Y se ha eliminado al menos un buitre** (la partida
  empezó con **≥2**), es decir, es **estrictamente una jugada de remontada**. Implementación:
  `reclutamientoDisponible = (buitresVivos == 1) && (buitresEliminados ≥ 1) && !reclutamientoUsado` (el flag
`reclutamientoUsado` lo fija la decisión "Reclutamiento = de un solo uso", arriba). En partidas que **empiezan con 1
  buitre**, el reclutamiento está **desactivado toda la partida**. El resto del mecanismo no cambia (opcional,
  sustituye la delación, coartada protege, etc.). **Efecto en el `bonoGolpeLimpio` (Balance §7):** la **ronda
  extra** que el bono añade "si cazaron sin reclutar" **solo cuenta si el reclutamiento era posible**
  (`buitresIniciales ≥ 2`); en partidas de **1 buitre** no se añade (esa noche-sin-baja nunca pudo existir) →
  el bono usa la proyección base. *Docs:* `ideation/Balance-Economia-Recompensa.md §7/§8`, `§3` (dial),
  `ideation/Reglas-del-Juego.md §6.3`, `ideation/Configuracion-Equilibrio-MVP.md`; pendiente propagar a
  `tecnico` y a la UI del conclave (S13) cuando se cierre la tabla.
- **Identidad: solo NICK, sin alias de ladrón (2026-10-27) — CAMBIA una decisión previa.** Se **elimina** el
  "alias de ladrón por partida" (el set de nombres tipo *El Fontanero, La Viuda*) y el modelo de "identidad
  real oculta que se revela al final". **Cada usuario elige un `nickname` al registrarse** que es su nombre
  **público (🌐) desde el inicio** en todas las salas; el email sigue 🔒 (no es identidad de juego). *Porqué:*
  simplicidad; no aporta esconder la cuenta en un juego de amigos. *Consecuencias:* no hay reveal de identidad
  en el Expediente (el nick ya es público); el modelo de datos usa `nickname` (en `User`), **sin** campo
  `alias` en `PlayerInGame`; el contenido ya **no** necesita "pool de alias"; el token de copys pasa de
  `{alias}` a `{nick}`. Los nombres temáticos de los ejemplos (La Viuda, El Cerebro…) quedan como **nicks de
  ejemplo**, no como un set del sistema. *Docs:* `tecnico §6.3/§6.4`, `Convenciones §idioma`, `ideation/Reglas`
  §4, `Guia-Rapida`, `ideation/Tematica`, `diseno/Briefing §3`, `diseno/Flujo` S2/S6/§7, `diseno/Voz` y
  `diseno/Copys` (`{alias}`→`{nick}`), `diseno/Wireframes`, agente `contenido`.
- **Toda eliminación revela el bando (2026-10-27) — CAMBIA una decisión previa.** Regla uniforme: cuando un
  jugador **cae por cualquier vía**, el amanecer/ajuste revela públicamente 🌐 si era **honrado o buitre**.
  Aplica a las **tres** vías: **ajuste** (voto, ya lo hacía), **confidente** (ya lo hacía, revela buitre) y
  **delación/reclutamiento-rechazado** (**NUEVO**: antes el detenido por delación NO revelaba bando). *Porqué:*
  consistencia y legibilidad del Tablón (cada baja enseña algo); lo pide producto. *Consecuencia asumida:* como
  la delación siempre golpea a un honrado, revelará **"era HONRADO"** cada vez (el amanecer deja ver
  implícitamente la vía: honrado = delación, buitre = confidente). *Límite:* se revela **bando** (honrado/
  buitre), **no** el sub-rol **Vigía**, que sigue 🙈 hasta el Expediente (revelar "honrado" no lo destapa).
  Coartada que bloquea la delación → no cae nadie → nada que revelar. *Docs:* `ideation/Reglas-del-Juego.md`
  §6.2, `Guia-Rapida` §4.3/§8, `tecnico §6.3` (fila AMANECER), `diseno/Flujo…` S16/§9, `diseno/Voz-El-Perista.md`
  §3, `diseno/Copys…` (`amanecer-delacion-exito` ahora revela honrado), `diseno/Wireframes… §A/§D`.
- **Desempate del ajuste de cuentas — segunda vuelta + azar (2026-10-27).** Ante un **empate** al máximo de
  votos, El Perista concede **una segunda vuelta**: ventana corta (DO Alarm), **runoff solo entre los
  empatados** (debate relámpago + voto). Si **persiste el empate**, **la policía elige al azar** — uniforme
  **entre los empatados** (no entre todos) — y expulsa/revela rol. *Garantía:* en el ajuste **siempre cae
  alguien** (el bloqueo no salva). *Decisiones de detalle:* runoff **restringido** a los empatados (no revote
  abierto, evita bucles); se **descarta** "empate = nadie sale" para MVP (quita presión; queda como variante
  post-MVP). *Docs:* `ideation/Reglas-del-Juego.md §5.2`, `Guia-Rapida §4.4`, `Flujo… S17`, copys nuevos
  `ajuste-empate-segunda-vuelta` y `ajuste-empate-azar` (sustituyen a `ajuste-empate`); §5 (tema cerrado).
- **Sala de deliberación — un esqueleto para Conclave (S13) y Ajuste (S17) (2026-10-27).** Ambas son
  "chat en vivo + votación contrarreloj", así que comparten **layout, componentes y gestos** (cabecera con
  countdown, tira de aforo + recuento, río de chat WebSocket, panel de decisión acoplado, compositor, citar
  Tablón, reportar) y se distinguen por **dos skins**: **Conclave** (🙈 solo buitres, clima clandestino, voto
  **privado al conclave**, decisión = delatar / delatar-o-reclutar) y **Ajuste** (🌐 todos los vivos,
  **voto secreto durante la fase y público al cerrar** (se revela a quién votó cada uno de verdad),
  decisión = expulsar + reveal de rol ⚡, desempate 2ª vuelta+azar). **Ambas
  ocurren en la MISMA guarida de la banda:** de noche los buitres cuchichean en un rincón a oscuras
  (conclave); de día, toda la banda se sienta a la mesa a ajustar cuentas (el 🌐 del ajuste marca que el
  *voto* es público, no el lugar). *Reveal de rol:* en el ajuste el expulsado revela bando ⚡ y puede ser de
  cualquier bando (ahí está el riesgo); en el conclave el señalado es **siempre un honrado** (los buitres se
  conocen) y, por la regla de reveal uniforme, el detenido por delación **también revela bando** en el amanecer
  (siempre "honrado").
  *Porqué el esqueleto único:* abarata front y el jugador no reaprende la pantalla; el contraste rincón/mesa y
  secreto/público es además temático. *No-filtración:* el servidor filtra por conexión — el chat y el voto del
  conclave **no se serializan** a honrados. *Docs:* `Wireframes-Pantallas-Clave.md §D` + punteros en `Flujo…`
  S13/S17 y `diseno/CLAUDE.md`.
- **Dos medallas en el ranking del Expediente — ⭐ mejor detective y 🪶 mejor buitre (2026-10-27).** Los
  buitres **también entran en el ranking** (por alijo+botín), gane quien gane. En paralelo a la ⭐ **mejor
  detective** (honrado con mayor nota de mérito `mᵢ`), se añade la 🪶 **mejor buitre** = el que **más picoteó**
  (mayor alijo acumulado; empate → quien aguantó más noches sin ser cazado). *Porqué:* cada bando tiene a
  quién aspirar → gancho de rejugar también para el buitre. *Nota de iconos:* 🪶 queda reservada a esta
  medalla; la cabecera del bloque "honrados a cero" en la variante buitre-win pasa a 💸. *Docs:*
  `Wireframes-Pantallas-Clave.md §C.4`.
- **Reparto cuando ganan los buitres — remate, no ranking triste (2026-10-27).** Si pierde el bando honrado,
  la pestaña **El reparto** (§C.4) se da la vuelta y se **aprovecha narrativamente**: dos bloques — "🦅 se lo
  llevan todo" (buitres rankeados por alijo+botín, remate triunfal) y "🪶 os quedáis a cero" (honrados, a cero,
  con copy mordaz de El Perista: *"os desplumaron… la próxima, andad más listos"*). El bloque honrado **no se
  oculta** a los perdedores y conserva la ⭐ mejor detective como premio simbólico (orgullo + gancho de
  revancha). *Tono:* pique que invita a rejugar, nunca humillación a un jugador concreto (El Perista se mete
  con "los honrados" como grupo). *Docs:* `Wireframes-Pantallas-Clave.md §C.4` + copys nuevos
  `reparto-buitres-desplumados` y `reparto-buitres-botin` en `Copys-El-Perista-Variantes.md`.
- **Wireframe del Expediente final — el Tablón desclasificado (2026-10-27).** El Expediente (S24) **reutiliza
  el Tablón del detective (§A)** en vez de ser pantalla nueva: las **4 lentes se desclasifican** (🙈→🌐 —
  déficit real por persona, roles completos, tajada por noche, Vigía/coartadas/reclutamientos) y el timeline
  se enriquece con la capa oculta como sub-eventos 🔓. Se suman **3 pestañas nuevas** que solo existen al
  final: **El reparto** (ranking individual + desglose base 50 % / mérito 50 % + bono de golpe limpio + "mejor
  detective"; abre por defecto), **La verdad** (hoja de revelaciones de corrido: quiénes eran buitres, el
  Vigía y qué vio, coartadas, reclutamientos consumados y rechazados, delaciones) y **Tu partida** (recap
  personal + Compartir/Revancha). *Porqué:* el reveal se lee sobre el **mismo mapa mental** con el que se
  dedujo la partida (máximo golpe emocional) y se evita diseñar/implementar una pantalla aparte. Sigue sin
  filtrar identidad real más allá del nickname ya expuesto, datos de otras salas ni la semilla del recon.
  *Docs:* `diseno/Wireframes-Pantallas-Clave.md §C` (nuevo) + puntero en `Flujo…` S24 y en `diseno/CLAUDE.md`.
- **Wireframes detallados — Tablón del detective y Bóveda del buitre (2026-10-27).** Se crea
  `diseno/Wireframes-Pantallas-Clave.md` (detalle de interfaz, por debajo del guion de `Flujo…`): **(A) el
  Tablón** con 4 lentes —Línea del tiempo, **Votos** (matriz por ronda/por jugador, con marcador de "votó a
  quien resultó honrado/buitre" solo sobre roles revelados), La banda (roster+dossier, recon por jugador) y
  La caja (déficit por ronda con su nitidez)— y su lista explícita de lo que **nunca** muestra (🙈); **(B) la
  Bóveda del buitre**, centrada en el dial de tajada y en los **dos canales de riesgo reactivos al dial**
  (blando = déficit visible/a ciegas; duro = olfato del confidente con pronóstico de enfriamiento y rastro de
  iconos), con sus estados (agazaparse, a ciegas, 1 buitre→reclutar, confirmado, timeout) y las reglas de
  no-filtración. *Docs:* doc nuevo + punteros en `Flujo…` S12/S19 y en `diseno/CLAUDE.md`.
- **Enfriamiento del calor del confidente — agencia para el buitre (2026-10-27).** El `calor` que alimenta
  la tirada del confidente deja de ser acumulación de por vida y pasa a ser **calor RECIENTE**: variable
  propia, **separada del `alijoTotal`** (el dinero sisado no baja), que **se enfría −50 % por cada noche sin
  robar** (con suelo → 0). La tirada usa el calor **actual** (`c(calorTotal)`). *Porqué:* da al buitre
  **contrajugada con coste** frente al dado (agazaparse = renunciar a tajada), reduce el *feel-bad* de la
  pura suerte y añade decisión/*timing*. **No** baja la caza total: **redistribuye** el riesgo hacia quien
  picotea mucho y sostenido; la diana ~40 % se mantiene **recalibrando** la curva (`w`, `W`, `f` + la nueva
  velocidad de enfriamiento). **Sigue sin haber tajada segura:** cada golpe te deja caliente la noche que
  robas y 1–2 más (ventana), y un pelotazo huele más noches. **Descartado:** bajar la probabilidad "si nadie
  te vota" (blindaba al buitre socialmente invisible —justo al que el confidente debe cazar— y era un buff
  gratis; una palanca de seguridad debe costar algo). **UI (solo buitre 🔒):** medidor con (1) probabilidad
  que sube con el dial, (2) pronóstico *"si no robas → mañana X %"*, (3) rastro con iconos (🪙 tajada / ·
  tranquila). *Docs:* `Mecanica-Huella-Confidente.md` (§2.3 nueva, §2.1–2.2 coherencia),
  `diseno/Flujo-de-Pantallas-y-Journeys.md` S12, `tecnico §6.4` (`calorTotal` decae), `Pendientes.md §3`.
- **Banco de copys de El Perista — 5 variantes por mensaje (2026-10-27).** Se crea
  `diseno/Copys-El-Perista-Variantes.md` con **52 mensajes × 5 variantes** (onboarding/sala, reparto de rol,
  recon, bóveda, conclave, amanecer —todos los casos—, voto, fin/expediente, push y errores/bordes),
  respetando las reglas de no-filtración (push sin secretos; nunca el rol de quien sigue vivo; reparto de rol
  solo en vista privada). *(Nota 2026-10-27: `amanecer-delacion-exito` revela ahora el bando — honrado.)*
  Es la **fuente de verdad de los strings**; el frontend **rota** las variantes para que la voz no canse.
  La guía `Voz-El-Perista.md` queda como principios + ejemplos y apunta a este banco. *Docs:* doc nuevo +
  `diseno/CLAUDE.md`; `Voz-El-Perista.md` §4/§6 actualizados.
- **Voz de El Perista — guía de tono + banco de microcopys (2026-10-27).** Se crea `diseno/Voz-El-Perista.md`
  (cumple briefing §7): quién es El Perista (narrador imparcial, cómplice, noir, de tú), **principios de voz**
  (corto/noir, retranca seca, claridad primero, imaginería de carroña para los Buitres solo en pullas
  genéricas), **reglas DURAS de no-filtración en el copy** (ningún texto revela rol/tajada; push sin
  secretos; toda eliminación revela el bando del caído, nunca el rol de quien sigue vivo; reparto de rol solo
  en vista privada) y un **banco de microcopys**
  por momento (invitación, sala, reparto de rol, recon, bóveda, conclave, amanecer, voto, fin, push,
  errores), más los `objetivoDelGolpe` en voz para los packs ya definidos. Los momentos repetidos llevan
  **variantes rotables** (anti-cansancio). *Porqué:* arrancar el tono del frente 6.2 y dar copy usable a
  `frontend-pwa`/`contenido`. *Pendiente:* ampliar variantes y redactar el objetivo de los 22 packs. *Docs:*
  doc nuevo + `diseno/CLAUDE.md` (índice).
- **Recon — el cronómetro se calibra a un objetivo de FALLO, no de comodidad (2026-10-27).** El recon debe
  generar un **suelo de ruido**: una tasa de fallo/incompletado de los honrados **≈ 20–30 %** (ventana
  ~17–37 % para N=8/T=2) para que un Buitre pueda **sabotear el recon a cubierto** y **pasar desapercibido**
  en el tablón (recon por jugador). Por debajo, los Buitres nunca logran la bóveda *a ciegas*; por encima,
  está ciega por defecto (injusto para los honrados). → **se baja el timer a ~10 s/pregunta** (desde 20) y se
  sesga el esqueleto hacia inferenciales, **calibrando timer+dificultad a esa ventana** (medir la tasa de
  fallo real, no el reloj). Co-calibra con `m` (umbral recon). **La pregunta especial de la
  coartada se elige totalmente al azar** (uniforme, sin sesgo de dificultad): la ventana de fallo (tope
  ~37 %) deja el acierto en ~70–80 %, así que el sorteo de coartada sigue teniendo candidatos de sobra.
  *Porqué:* sin fallo honrado, el subsistema bóveda a
  ciegas / sabotaje / coartada no se activa y los Buitres quedan siempre expuestos. *Docs:*
  `Recon-El-Plano-Generacion.md` (§1, §9, §9.1 con la derivación); `Pendientes.md §3`.
- **Recon — parámetros, algoritmo de generación y 3 packs más (2026-10-27).** Fijado: **8 empleados/dossier**
  y **5 preguntas POR JUGADOR** por recon. Las tandas son **por usuario** sobre un **dossier compartido** →
  en asíncrono con chat evita que se copien las respuestas (compartir datos del plano es lícito; copiar
  respuestas no, porque las preguntas difieren). *Consecuencia:* la **"pregunta especial" de la coartada**
  pasa a ser un **slot por jugador** (quien acierte su especial entra en el sorteo), no una pregunta
  compartida. **Cronómetro:** punto de partida **10 s/pregunta** (≈0:50 la tanda; dial, métrica en §3).
  Se añade a `Recon-El-Plano-Generacion.md` §8 el **algoritmo de generación** como contrato para
  `motor-reglas`/`backend` (dossier → tandas por usuario → especial → `serializeFor` sin secretos →
  corrección; con guardas por operador y **tests obligatorios** de guarda/distractores/no-fuga). Y se rellena
  la **capa temática** de los packs **Museo (3), Casino (6) y Gala de premios (16)** en
  `Contenido-Recon-Packs.md §5` (cada uno con un atributo temático propio —`salaAsignada`/`mesaAsignada`/
  `zonaAsignada`— y la gala con una **entidad secundaria** "estrellas"). *Docs:* `Recon-El-Plano-Generacion.md`
  (§1, §8 nuevo, §9), `Contenido-Recon-Packs.md` (§5), `Pendientes.md §3`.
- **Recon — 6 packs más rellenos con entidades + voz (2026-10-27).** Se completa la capa temática de
  **Banco Arístides, Yate Serena IV, Joyería Castellane, Gran Hotel Lumière, Tren Expreso del Norte y
  Laboratorio NovaGen** en `Contenido-Recon-Packs.md §5.4–5.9`: roles (con los únicos marcados), etiqueta de
  "planta", **atributo temático propio** cada uno (`llaveDe`, `turnoGuardia`/`camarote`, `vitrinaACargo`,
  `pisoACargo`/`llaveMaestra`, `vagonACargo`, `proyectoACargo`/`nivelBioseguridad`), pools de zonas/objetivo,
  preguntas de ejemplo y el **`objetivoDelGolpe` en voz de El Perista con 3 variantes** cada uno. Demuestra
  la **flexibilidad del modelo**: el yate **quita** `vehículo` y añade `turnoGuardia`; biotech reemplaza
  `nivelTarjeta` por `nivelBioseguridad`; el yate añade entidad secundaria `armador`. **Packs con capa
  temática hechos: 1, 2, 3, 4, 5, 6, 8, 9, 10, 16** (faltan 7, 11–15, 17–22). *Docs:*
  `Contenido-Recon-Packs.md` (§5.4–5.9, §6), `diseno/Voz-El-Perista.md` §5 (puntero).
- **Contenido del recon — catálogo de 22 contextos + pools + plantillas (2026-10-27).** Se crea
  `ideation/Contenido-Recon-Packs.md` con: (a) **22 contextos del golpe** (torre corporativa, banco, museo,
  yate, joyería, casino, subastas, hotel, tren, biotech, estudio de cine, mansión, estadio, terminal de
  carga, casa de la moneda, gala de premios, crucero, bodega, startup, catedral, centro de datos,
  penthouse); (b) el principio de **pools universales compartidos + capa temática por pack** (un contexto
  nuevo = roles + etiqueta de "planta" + un pool temático propio → barato); (c) **plantillas de texto por
  operador** (MVP y post-MVP); (d) el **pack #1 completo** (pools universales + capa temática + dossier de
  ejemplo + tanda de 5 preguntas con una marcada como especial de la coartada). *Porqué:* arrancar el frente
  de contenido (6.4) y dar a `contenido`/`motor-reglas` material directamente usable. *Pendiente:* rellenar
  la capa temática de los packs 2–22 y ampliar pools universales. *Docs:* doc nuevo + índices
  (`ideation/CLAUDE.md`, `Pendientes.md §0`).
- **Recon "El Plano" = briefing generado por procedimiento (2026-10-27).** El reconocimiento **no** es
  trivia de cultura general: es un **dossier del golpe ficticio y único por partida** (plantilla,
  horarios, claves, tallas, coches, relaciones…) **generado por el servidor**, y las **preguntas se
  derivan de esos datos**. *Porqué:* temático ("El Plano"), **justo** (todos leen lo mismo; gana quien lo
  procesa, no quien sabe cultura general), **no googleable** (datos inventados → clave en asíncrono) y
  **coste ~0 en partida** (generación procedural, **sin LLM por ronda**; el LLM solo como autoría offline
  de los pools). **La variedad NO sale de un banco enorme de preguntas, sino de pocos *operadores*
  genéricos × muchos atributos × entidades** (O(operadores) a autorar, O(operadores×atributos×entidades)
  de preguntas); la impredecibilidad la da **exponer muchos datos y preguntar un subconjunto aleatorio**
  (ratio exponer≫preguntar) + penalizar pares `(operador,atributo)` recientes. **Formato MVP:** un dossier
  **nuevo por ronda**, **El Plano visible** mientras se responde (comprensión, no memoria) + preguntas
  inferenciales + cronómetro suave *(la variante "memoria" queda como dial calibrable)*. **Operadores
  MVP:** lookup, lookup inverso, comparar, salto relacional (con guardas de respuesta única). **El set de
  operadores es EXTENSIBLE post-MVP** (superlativo/recuento, filtro/conjunción, excepción/negación,
  multi-salto, derivado/temporal, espacial): añadir uno es una función pura más con su guarda, **sin tocar
  contenido ni preguntas** — además sirve de palanca anti-repetición futura. Es un **reskin del motor de
  trivia** ya decidido (no un motor nuevo); alimenta `reconTeamScore`, el quinto del botín (`ρ`), la
  **pregunta especial** de la coartada (marcar una), el mérito-recon `R` y el `correctAnswer` 🙈 (el
  servidor lo sabe porque generó el dato). **Primer pack:** "Oficinas corporativas" (reskineable).
  *Docs:* `ideation/Recon-El-Plano-Generacion.md` (nueva, con esquema del pack #1 y operadores);
  `ideation/CLAUDE.md` y `Pendientes.md §0` (índices). *Consumen:* subagentes `contenido` (pools/packs) y
  `motor-reglas`/`backend-cloudflare` (generador + operadores). *(A calibrar en §3/playtest: nº de
  empleados/atributos/preguntas, mezcla del esqueleto, cronómetro, confirmar formato visible vs. memoria.)*
- **Bono de golpe limpio — incentivo a cazar pronto (2026-10-27):** cuando los honrados ganan
  **eliminando a todos los buitres**, se suma al botín `B` (antes del reparto base+mérito) un
  **`bonoGolpeLimpio`** = botín **proyectado** de las rondas que la partida se ahorró, más una **prima
  de fuga**. Proyección: desde `jugadoresVivos` supervivientes quedaban rondas con roster
  `jugadoresVivos, jugadoresVivos−1, …, 3` (muere a 2 jugadores, ~1 eliminación/ronda) →
  `botinProyectadoRestante = botinPorJugadorYRonda · (jugadoresVivos + (jugadoresVivos−1) + … + 3)`; y
  **si los buitres cayeron sin haber reclutado**, se añade **una ronda extra** al roster actual
  (`+ botinPorJugadorYRonda · jugadoresVivos`), porque el reclutamiento es una **noche sin baja** que
  habría alargado la partida y se la birlaron. `bonoGolpeLimpio = botinProyectadoRestante · (1 +
  primaFuga)`, con **`primaFuga = 0,30`** de arranque. *Porqué:* el botín se acumula **por ronda**, así
  que acabar pronto dejaba un bote pequeño → cazar rápido castigaba e incluso empujaba a **no** cazar
  (anti-juego). El bono, en **bruto** (sin descontar tajada) + prima + sin riesgo de perder, hace que
  **cazar pronto sea estrictamente mejor** que dejar correr, y **premia más cuanto antes se organizan**
  (más supervivientes = más rondas ahorradas), atenuándose a ~0 en el final natural. *Disparador:* solo
  victoria honrada por eliminación (si ganan buitres o se acaba a 2 con buitre vivo, sin bono). *Sube
  `E_hon` → entra en la calibración de `p_T`; no rompe, corrige el sesgo oculto del modelo por ronda.*
  *Docs:* `ideation/Balance-Economia-Recompensa.md` §7 (nueva) + corregido el punto §1.3 (obsoleto) y
  añadida frase 6 al resumen; `Pendientes.md §3` (diales `primaFuga` y supuestos de proyección).
- **Renombrado de glosario — "Buitres" y "Tajada" (2026-10-27):** el bando oculto pasa de **Codiciosos → Buitres**
  y la mordida privada del golpe pasa de **Sisa → Tajada** (sustantivo = la cantidad; **verbo = picotear**,
  "picoteó el botín"). *Porqué:* más gancho y mejor contraste, a petición de la dueña. **Buitres** aporta amenaza e
  imagen reconocible para iconos/avatares (carroñeros que despedazan el botín común) frente a los **Honrados**;
  **Tajada** engancha con el idiom "sacar tajada" y da verbo temático de ave rapaz (picotear). *Alcance:* barrido en
  **todos** los `.md` (ideation/, tecnico/, diseno/, raíz y `.claude/agents/`) y en los identificadores de código ya
  documentados (`sisaByPlayer → tajadaByPlayer`, `sisaVisibilityThreshold → tajadaVisibilityThreshold`,
  `codiciososCount → buitresCount`, `onCodicioso → onBuitre`, `sisoByNight → picoteoByNight`). Se mantiene **codicia**
  como concepto (motivación/avaricia) y **mordida** como sinónimo coloquial del alijo. *Pendiente menor:* el dominio
  de reserva `sisagame` en `diseno/Briefing… §10.2` quedó obsoleto como nombre (revisar al elegir dominio).
  *Docs:* glosario de `CLAUDE.md` (y convención de nombres) + todos los docs de diseño/técnicos.
- **Flujo de pantallas y journeys de UX (2026-10-26):** se crea `diseno/Flujo-de-Pantallas-y-Journeys.md` —
  mapa completo de pantallas (onboarding, lobby, ciclo RECON/NOCHE/AMANECER/AJUSTE, tablón, chat, expediente,
  estados de borde), **botones/opciones por pantalla** y **todas las bifurcaciones** (logeado/no logeado,
  con/sin Vigía, delación con éxito/bloqueada por coartada, confidente que caza, reclutamiento ofrecido/
  aceptado/fallado, recon bueno/malo, voto acertado/fallido, abandono), más una **partida de ejemplo de 8
  jugadores** de principio a fin. *Porqué:* dar a `diseno-marca`/`frontend-pwa` el guion de UX previo a los
  wireframes de arte (cumple briefing §8) y dejar por escrito el comportamiento esperado de cada estado.
  *Docs:* `diseno/Flujo-de-Pantallas-y-Journeys.md` nuevo; `diseno/CLAUDE.md` (índice) actualizado.
  **Deja decisiones de flujo abiertas** (ver §9 del propio doc): asimetría host/invitado en el magic link,
  mostrar nº de buitres en lobby, precedencia de resolución de la noche, feedback del recon, y traspaso de
  los **poderes de host** si el host abandona. *(La de "si el detenido por delación revela bando" quedó resuelta: **sí** —
  ver arriba "Toda eliminación revela el bando".)* *(Config del ejemplo: 8 jugadores con
  Vigía → 2 Buitres, según `ideation/Configuracion-Equilibrio-MVP.md`.)*
- **Frente de marca arrancado — briefing de diseño (2026-10-26):** se crea la carpeta **`diseno/`** (sin
  acento, igual que `tecnico/`, por seguridad en CLI/git) con su `CLAUDE.md` y el documento
  `Briefing-Identidad-y-Marca.md`. *Porqué:* dar al equipo de diseño (o al subagente `diseno-marca`) un
  encargo con contexto y dirección, dejando libertad creativa en el territorio visual (inspiración: Heist,
  Ocean's Eleven, Ahora me ves, El Golpe, neo-noir). Incluye research de dominios (§10.1). *Docs:* `diseno/`
  nuevo; `Pendientes.md §6.2` y `§6.5` actualizados. *(Sustituye la idea previa de carpeta `diseño/` con acento.)*
- **Temática:** atraco / *heist* — cuadrilla de ladrones; golpes nocturnos; botín común.
- **Nombre del juego:** *An Honest Job* (marca única EN; decidido 2026-10-29, ver §1 "Renombrado de marca").
- **IP propia** (no usar la marca "The Traitors"); tema y ambientación originales.
- **Bandos:** **Honrados** (fieles) vs **Buitres** (traidores). *Nombre confirmado.*
- **Todo en puntos** de momento; miniaportaciones/premios reales, más adelante.
- **Orden del día:** amanecer (revelación) → **ajuste de cuentas** (voto) → **reconocimiento**
  (trivia). *(Tematica §3)*
- **División minijuegos:** día = **El Plano** (trivia/recon); noche = **La Bóveda** (el golpe).
- **El reconocimiento fija el "umbral de visibilidad" de la tajada (suelo de ruido):** buen recon →
  déficit casi exacto (tajadas pequeñas visibles); mal recon → margen amplio (tajadas pequeñas se
  esconden). **De equipo en el MVP**; por cuadrilla = iteración, solo con sentido en grupos grandes.
  *(Mecanica §2.1, Tematica §4.2)*
- **Las dos capas de huella son independientes:** el recon solo afecta a la huella **blanda**. Una
  **tajada invisible sigue subiendo tu `c(s)`** → el confidente te puede pillar igual (no hay tajada
  perfectamente segura); aunque el recon vaya fatal, los buitres no son impunes. *(Mecanica §2.1–2.2)*
- **Economía POR RONDA; el total emerge (no se prefija):** cada ronda vale `V_ronda = c · N_vivos`
  (`c` = pts por jugador vivo y ronda); el bote total `B = Σ V_ronda` crece con suspense (como en el
  programa). El balance aguanta porque es de **ratios** (`a = A/B`): se ancla la **tajada por noche a
  una parte de ronda** (`≈ c`). El nº de rondas **escala con los jugadores** (cada ciclo elimina
  ~1–2) → el total queda acotado aunque no se prefije, y la partida puede acabar antes por victoria.
  *(Balance §3)*
- **El recon completa el último quinto del botín de la ronda:** arranca asegurado `(1−ρ)·V_ronda`
  (4/5), el recon aporta hasta `ρ·V_ronda` **proporcional a aciertos** (`ρ = 1/5`). Es el efecto
  "botín" del recon, separado del umbral binario de detección. *(Balance §3, Tematica §4.2)*
- **Se ELIMINA la "resistencia de la caja" (umbral de abrir/fallar):** no aporta tensión —nadie
  quiere que el golpe fracase, buitres incluidos; en la Bóveda **todos están alineados en
  abrirla**—. La caja **siempre se abre**; la Bóveda es **rendimiento esperado `V_ronda` (afinado por
  recon) vs. lo entregado**, y el **déficit = tajada**. El freno a picotear es la **detección** (suelo de
  ruido + calor + tope), no un fallo del golpe. El método de deducción (déficit por cuadrilla →
  intersección) no cambia. *(Supersede el "objetivo / suma ≥ X" de Deduccion §4–5 y la "resistencia"
  de Tematica §4.1; ver Mecanica §2.)*
- **La caza del confidente sustituye al ajuste de cuentas de ese día:** si el confidente delata a
  alguien (público) en el amanecer, no hay votación esa jornada → el día elimina como mucho a 1
  (confidente *o* voto). Acota el ritmo de bajas → rondas ≈ N. *(Mecanica §2.2, Tematica §3)*
- **El voto del ajuste de cuentas es PÚBLICO al cerrar:** durante la fase el voto es **secreto** (nadie ve
  los votos ajenos mientras se debate); **al vencer el plazo se revelan todos a la vez** → se ve a quién votó
  cada uno **de verdad** (más allá de lo que dijera en el debate), y el historial queda consultable en el tablón. En el modo asíncrono por días es el registro social **más rico y barato**
  (coaliciones: quién salva siempre al mismo, quién ataca a quien acaba siendo honrado) → fuente de
  deducción de primer nivel. *(Resuelve una contradicción interna: Deduccion §P0 ya lo marcaba como
  "la señal más rica y consultable que hace jugable la deducción por días", pero Reglas §5.2 y Diseno
  §6 decían "voto secreto"; se unifica en PÚBLICO. Decidido 2026-10-25.)*
- **Fin de la partida (actualizado 2026-10-27):** termina cuando (a) **no queda ningún Buitre** → ganan
  Honrados; (b) **todos los vivos son Buitres** (no queda ningún honrado) → ganan Buitres; o (c) **solo quedan
  2 vivos** → ganan Buitres (si (a) no saltó antes, **al menos uno de los 2 es buitre**). **No termina por
  paridad a propósito:** mientras quede algún honrado y haya **>2 vivos**, la partida sigue — es la
  oportunidad de los buitres de **picotear más y engordar su ranking**. Los Honrados deben cazarlos a todos
  *antes* de llegar a dos. Simplifica el "voto de terminar/seguir" del formato original. *(Reglas §11,
  Diseno §3.4, Flujo S23)*
- **Eliminación nocturna = DELATAR** (cae preso), no "silenciar". *(cierra abierta #1; Tematica §9)*
- **El Vigía ve si la persona elegida PICOTEÓ esa noche.** Como picotear es acción **exclusiva de
  buitre**, un "picoteó" lo señala como buitre *esa noche* (señal fiable de culpa); un buitre
  que no picoteó esa noche da "no picoteó" → sin falsos positivos, posibles falsos negativos. **Momento (MVP):**
  el Vigía **elige a quién vigilar al inicio del RECON de cada ronda** (misma mecánica en todas) y
  **recibe el resultado en privado tras la Bóveda** (en el amanecer siguiente); puede **repetir** objetivo;
  si el objetivo cae o abandona antes de esa noche, "n/a". Va al **expediente**. *(cierra abierta #2; timing
  decidido 2026-10-25)*
- **Marcador individual de la partida: SÍ.** *(cierra abierta #3; Balance §6)*
- **Cuadrillas de La Bóveda: DISEÑADAS pero EXPLÍCITAMENTE FUERA del primer MVP (post-MVP).** Serán opción
  del host (2–3 jugadores, **rotatorias** cada noche) y devuelven la **deducción por datos** (déficit por
  cuadrilla → intersección); dejan de tener sentido con poca gente. **No se implementan en el primer MVP**,
  pero el **modelo de datos se diseña ya preparado** para que meterlas después NO sea un refactor (ver regla de
  arquitectura abajo). *(cierra abierta #4 en concepto; implementación = post-MVP. Alineado 2026-10-25.)*
- **Modelo unificado de La Bóveda (regla de arquitectura, aplicar en la fase técnica):** la unidad del golpe es
  la **cuadrilla**, un objeto **`{esperado, aportado, integrantes[]}`**; déficit = `esperado − aportado`. **Con
  cuadrillas activas** (post-MVP) hay varias, de 2–3 integrantes. **Sin cuadrillas (MVP) hay UNA sola cuadrilla =
  toda la banda**, con `esperado`/`aportado` = **sumatorio de todos** → el déficit público es solo **magnitud,
  nunca por persona** (así no se destapa quién picoteó). La **tajada por jugador** sigue existiendo **interna y en
  secreto** (para Vigía, confidente y expediente), separada del tablero público de cuadrillas. *(Decidido 2026-10-25.)*
- **Stack del MVP: TODO CLOUDFLARE (decidido 2026-10-25, tras 3 especialistas independientes front/back/infra).**
  Front **React+TS+Tailwind** (PWA) en **Pages**; backend "El Perista" en **Workers** con **1 sala = 1 Durable
  Object** (máquina de estados + autoridad); **transiciones de fase por DO Alarms**; estado vivo en DO Storage +
  **D1 (SQLite)** para índice y Expediente; **Web Push + email (Resend)** para avisos. **Tiempo real:** polling de
  base + **chat en vivo (WebSocket con Hibernation) en el ajuste de cuentas y el conclave secreto**; el resto por
  polling. Elegido por **coste casi nulo con salas dormidas** (escala a cero; ≈$0 → ~$5/mes al crecer) y **gestión
  por agente** (Wrangler CLI + API → Claude Code hace de DevOps). Detalle y alternativas descartadas en Diseno §6.2.
  *(Precios/límites a verificar 2026; riesgo: Web Push en iOS exige PWA instalada → mitigado con email.)*
- **Reparto del botín entre honrados: 50 % BASE igual + 50 % MÉRITO (MVP).** La bolsa **base** va a partes
  iguales a **todos** los honrados (vivos, detenidos y expulsados; los que **abandonaron** quedan fuera → nadie
  que ganó se va de vacío); la bolsa **mérito** se reparte en proporción a la **nota de mérito** de cada uno.
  **Nota = 0,5·R + 0,5·V**, con **R** = aciertos de recon ÷ preguntas puestas **mientras vivo** y **V** = votos
  que cayeron en un buitre ÷ votaciones en que **participó vivo** (**tasas sobre oportunidad, no recuentos**,
  para no castigar a quien fue delatado pronto). Ambas tasas se **suavizan hacia la media** (pseudo-cuentas tipo
  Laplace): con pocas rondas cuentas ~como la media → mata al "genio de 2 días" y al que infla la tasa jugando
  poco. Si Σ mérito = 0, la bolsa mérito también se reparte igual. Hace significativo el **marcador individual**
  (pasta total = alijo + botín); el **orden** del ranking es nítido aunque el dinero se separe de forma moderada
  (~1,25:1 mejor/peor). **R** se puede puntuar en el día; **V** se cierra al final (rol revelado). Valores
  concretos (%, pesos, fuerza del suavizado) = calibrar (§3); detalle y ejemplo en **Balance §6**. *(SUBE a MVP
  la antes "mejora futura" #6; cierra abierta #8. Decidido 2026-10-25.)*
- **Reclutamiento ("comprar a un honrado") — MECÁNICA CERRADA (MVP).** Se habilita **solo cuando queda
  exactamente 1 Buitre vivo**, como herramienta de **remontada**, y es **opcional** (el buitre decide
  si recluta). **Sustituye a la delación de esa noche:** si el honrado **acepta**, esa noche **no hay baja**
  (añade rondas) y pasa a ser buitre de pleno derecho (conclave, puede picotear, cobra como buitre); si
  **rechaza**, es **delatado** (cae preso) — pero **si tiene coartada esa noche, le protege** (regla general
  de la coartada) y no cae. **No responder a tiempo = rechazo** → delatado. Un honrado delatado por rechazar
  **sigue cobrando su parte del botín si ganan los honrados**. **Coste/dilema:** reclutar lleva de 1 a 2
  buitres vivos → si ganan, **el botín se reparte entre los dos** (por la regla de reparto de arriba); se
  gana supervivencia a cambio de partir el pastel. *(cierra abierta #9 / §2.1; Diseno §8, Equilibrio §6.
  Decidido 2026-10-25.)*
- **Abandono (confirmado):** inactivo toda 1 ronda = **fuera**; buitre que abandona **no cobra
  nada** (ni la tajada); el botín baja solo (`V_ronda=c·N_vivos`). **Y SÍ se vota** esa ronda, para que
  un abandono honrado no castigue doble a los fieles. *(cierra abiertas #10 y #11)*
- **Recon en el tablón: resultado POR JUGADOR** (aciertos/fallos de cada uno). *(cierra abierta #12)*
- **La coartada — mecánica:** cada día se marca **en secreto una pregunta "especial"** del recon;
  entre **todos los que la aciertan (buitres incluidos)** se sortea **una** coartada para esa noche
  → incentivo extra para contestar bien; nadie sabe cuál era la especial (si nadie acierta, esa noche
  no hay coartada). **Protege solo de la DELACIÓN** de los buitres (no del confidente ni del voto
  del día): si delatan a quien tiene coartada, **falla y esa noche no cae nadie**; los buitres ven
  que *"no han podido incriminarle"* y **el objetivo se entera de que lo intentaron** (sin saber
  quién). **Nada de esto es público** (coartadas e intentos de soplo): se puede contar, pero cada cual
  decide si creerlo — capa de faroles. *(Config §3, Reglas §9)*
- **Umbral de recon BINARIO en el MVP:** `%fallos < U` → bóveda clara (tajada visible); `≥ U` →
  bóveda a ciegas. **`U = m · T/N`** (`m = 1,5`): los buitres solo fuerzan 2/3 del camino; el
  tercio restante son fallos reales de los honrados, así ningún bando voltea el recon solo.
  **Rangos difusos = iteración posterior.** *(Mecanica §2.1)*
- **Modelo de la tajada:** el alijo es **dinero seguro** (te lo llevas aunque pierdas) y **se resta
  del botín común**. Crea el dilema pájaro-en-mano vs. dos-volando. *(Balance §1, Tematica §5)*
- **Confiscación parcial:** al ser delatado pierdes **una parte** del alijo, no todo
  (`f ≈ 0,4–0,5`). *(Mecanica §4)*
- **Cómo se consigue el equilibrio:** no se fuerza el % de victoria; se calibra la **curva de
  huellas/captura** y el % justo emerge. Tope de tajada ≈ una parte ganadora (sale de la
  matemática). *(Mecanica §3)*
- **La tajada deja huella en dos niveles:** blanda (déficit + cuadrillas rotatorias + pistas) y
  dura (el confidente **tira un dado** cada noche; a más tajada, más probable la delación). *(Mecanica §2)*
- **Delación dura = tirada automática y pública:** sin umbral fijo; `c(s)` es la probabilidad de
  caer. Si sale, te pillan y **todo el mundo se entera**. El jugador **ve su probabilidad actual**
  de que le pillen (reemplaza el "aviso difuso"). *(Mecanica §2.2)*
- **El confidente tiene un 2º trabajo — soplo de rebalanceo:** una 2ª curva mide si a los
  buitres les va demasiado bien y, si es así, filtra **en secreto** una pista **ambigua** a un
  leal (*"uno de estos dos no es de fiar"*) — empujón, no chivatazo. Los buitres pueden
  **farolear** diciendo que les contactó. 100 % programático → calibrable. *(Mecanica §5)*
- **El soplo de rebalanceo es una OPCIÓN de partida:** los jugadores deciden si habilitarlo al
  crear la sala (como el Vidente). *(Mecanica §5)*
- **El soplo de rebalanceo NO entra en la v1:** sus señales de "avance excesivo" (la 2ª curva) hay
  que **definirlas con datos reales**, y para eso necesitamos partidas antes. Llega en una
  iteración posterior. *(Mecanica §5)*
- **Motores de minijuego del MVP:** ① La Bóveda (contribución oculta) + ② Trivia; reskins sobre
  el mismo motor. *(Deduccion §4)*
- **A incorporar (de competidores):** onboarding sin cuenta (código de sala); plan anti-abandono.
  *(Competidores §7)* *(Nota 2026-10-27: lo de "identidades/alias por partida" se descartó → nick público
  único; ver §1 "Identidad: solo NICK".)*
- **Tablón del detective (MVP):** el Perista agrega el historial de **pistas públicas** (votos,
  delaciones, déficit por ronda/cuadrilla, recon, estado de la banda) en una vista consultable —
  imprescindible para la deducción en asíncrono. **Muestra solo huellas reveladas, con la nitidez que
  dio el recon; nunca la verdad oculta** (roles/tajadas reales) hasta el parte final. Vistas filtradas
  por rol. *(Deduccion §2.3, Diseno §8)*
- **Dos niveles de información (línea roja):**
  - **REGISTROS VISIBLES — consultables DURANTE la partida (el tablón):** solo verdad pública — historial de
    **votos** (públicos) y **delaciones**, **déficit/magnitud** por ronda/cuadrilla, **recon por jugador**, y
    quién fue **detenido** y por qué vía (delación vs. confidente; en el 2º caso, que era buitre). **Nunca**
    la verdad oculta.
  - **EL EXPEDIENTE — se abre AL TERMINAR (toda la verdad):** quiénes eran los **Buitres**, quién tuvo
    **coartada** cada noche, los **reclutamientos** (consumados **y los intentos rechazados**), el **Vigía**
    (quién era, a quién vigiló y si esa persona picoteó) y **cuánto se llevó cada uno** (alijo + botín) = el
    **ranking final**. Es el "parte del golpe" final ampliado. *(Decidido 2026-10-25.)*
- **Modo del MVP: ASÍNCRONO (por días).** La sincronía complica todo (coordinar jugadores a la
  vez, fases cronometradas en vivo); el asíncrono es además nuestro **mayor diferenciador** (hueco
  de mercado casi vacío). El modo síncrono queda para más adelante. *(Diseno §4.2, Competidores §4)*
- **"Mis partidas" — lista de salas simultáneas (POST-MVP; investigado 2026-10-29).** Pantalla/sección con
  **todas las partidas en curso de un jugador**, cada una con su **timer de ronda**, si **ya ha actuado** y un
  **enlace para entrar**. **No entra en el MVP** (decidido 2026-10-29): en MVP cada usuario juega **una partida
  a la vez** y al volver entra **al estado de la partida en curso**. Lo investigado para cuando se retome:
  (1) hace falta una tabla D1 nueva **`RoomMembership`** (`userId ↔ code`, poblada al **crear y al unirse**),
  porque `RoomIndex` solo guarda el **host**, no los participantes; (2) endpoint `GET /auth/rooms` que la
  consulta; (3) por cada sala, pedir al Durable Object un **resumen ligero** (fase/paso, `deadline`, `¿he
  actuado?`, ronda) → nueva op `summary` + serializador propio; (4) front: lista con polling del timer.
  *(Relacionado: la re-entrada automática a la partida en curso tampoco está implementada aún — ver §1
  "Detalle de cuenta…".)*
- **Duración del bucle asíncrono: CONFIGURABLE por el host.** La cadencia la fija quien crea la
  sala, en un rango amplio: desde ~**30 min por fase** (amigos que pasan el día juntos y quieren
  ritmo) hasta ~**1 día por fase** (amigos que apenas coinciden, juegan "día por día"). *(Diseno §4.2–4.3)*
