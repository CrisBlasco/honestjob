# Honor entre Ladrones — Decisiones y pendientes

> **Archivo de estado para retomar el proyecto.** Reúne lo ya decidido, lo que queda abierto
> (con mi recomendación y dónde se discute cada cosa) y los parámetros a calibrar. Punto de
> partida para la próxima sesión.
>
> Última actualización: 2026-10-27

---

## 0. Índice de documentos del proyecto

> **Estructura:** este archivo (raíz) es la **fuente de verdad** de las decisiones; el **diseño del juego**
> vive en `ideation/` y las **decisiones técnicas** en `tecnico/`. Cada carpeta tiene su `CLAUDE.md`.

**Diseño del juego** (`ideation/`) — se actualiza con cada decisión:

| Documento | Contenido |
|-----------|-----------|
| `ideation/Reglas-del-Juego.md` | **Manual del jugador** (estilo reglamento de mesa): mecánica y normas, por temas. |
| `ideation/Guia-Rapida-Como-Se-Juega.md` | **Manual del jugador, cronológico**: el juego desde cero en el orden en que ocurre (reconocimiento → golpe → resultado → voto). |
| `ideation/Tematica-Honor-Entre-Ladrones.md` | Temática: pitch, glosario mecánica→tema, ciclo, roles, tono. |
| `ideation/Mecanica-Huella-Confidente.md` | La Bóveda, tajada, huellas, confidente, coartada (núcleo mecánico). |
| `ideation/Balance-Economia-Recompensa.md` | Matemática del balance: economía por ronda, alijo, reparto base+mérito. |
| `ideation/Configuracion-Equilibrio-MVP.md` | Nº de buitres/roles por tamaño de sala + spec JSON. |
| `ideation/Deduccion-Sabotaje-Minijuegos-Ideacion.md` | Ideación: fuentes de deducción, tablón, motores de minijuego. |

**Decisiones técnicas** (`tecnico/`):

| Documento | Contenido |
|-----------|-----------|
| `tecnico/Traidores-Online-Diseno.md` | Diseño técnico: arquitectura/stack, máquina de estados, modelo de datos, filtrado de info oculta, cuentas. |

**Investigación** (`ideation/investigacion/`) — archivada; fundamenta decisiones pero no cambia con ellas:

| Documento | Contenido |
|-----------|-----------|
| `ideation/investigacion/Equilibrio-Deduccion-Social-Investigacion.md` | Estudios académicos: quién gana y cómo equilibrar. |
| `ideation/investigacion/Competidores-Analisis.md` | Competidores, lecciones y hueco de mercado. |

---

## 1. Decisiones CERRADAS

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
  añadida frase 6 al resumen; `PENDIENTES §3` (diales `primaFuga` y supuestos de proyección).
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
  **Deja 6 decisiones de flujo abiertas** (ver §9 del propio doc): asimetría host/invitado en el magic link,
  si el detenido por delación revela bando, mostrar nº de buitres en lobby, precedencia de resolución de la
  noche, feedback del recon, y traspaso de arbitraje si el host abandona. *(Config del ejemplo: 8 jugadores con
  Vigía → 2 Buitres, según `ideation/Configuracion-Equilibrio-MVP.md`.)*
- **Frente de marca arrancado — briefing de diseño (2026-10-26):** se crea la carpeta **`diseno/`** (sin
  acento, igual que `tecnico/`, por seguridad en CLI/git) con su `CLAUDE.md` y el documento
  `Briefing-Identidad-y-Marca.md`. *Porqué:* dar al equipo de diseño (o al subagente `diseno-marca`) un
  encargo con contexto y dirección, dejando libertad creativa en el territorio visual (inspiración: Heist,
  Ocean's Eleven, Ahora me ves, El Golpe, neo-noir). Incluye research de dominios (§10.1). *Docs:* `diseno/`
  nuevo; `PENDIENTES §6.2` y `§6.5` actualizados. *(Sustituye la idea previa de carpeta `diseño/` con acento.)*
- **Temática:** "Honor entre Ladrones" — cuadrilla de ladrones; golpes nocturnos; botín común.
- **Nombre del juego:** *Honor entre Ladrones* (provisional pero en uso).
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
- **El voto del ajuste de cuentas es PÚBLICO:** todos ven quién votó a quién y el historial queda
  consultable en el tablón. En el modo asíncrono por días es el registro social **más rico y barato**
  (coaliciones: quién salva siempre al mismo, quién ataca a quien acaba siendo honrado) → fuente de
  deducción de primer nivel. *(Resuelve una contradicción interna: Deduccion §P0 ya lo marcaba como
  "la señal más rica y consultable que hace jugable la deducción por días", pero Reglas §5.2 y Diseno
  §6 decían "voto secreto"; se unifica en PÚBLICO. Decidido 2026-10-25.)*
- **Fin de la partida:** termina cuando **no queda ningún Buitre** (ganan Honrados) o cuando
  **solo quedan 2 jugadores** (se revelan roles y se aplica §2 → normalmente gana algún Buitre
  superviviente; los Honrados deben cazarlos a todos *antes* de llegar a dos). Simplifica el "voto de
  terminar/seguir" del formato original. *(Reglas §11, Diseno §3.4)*
- **Eliminación nocturna = DELATAR** (cae preso), no "silenciar". *(cierra abierta #1; Tematica §9)*
- **El Vigía ve si la persona elegida PICOTEÓ esa noche.** Como picotear es acción **exclusiva de
  buitre**, un "picoteó" lo señala como buitre *esa noche* (señal fiable de culpa); un buitre
  que no picoteó esa noche da "no picoteó" → sin falsos positivos, posibles falsos negativos. **Momento (MVP):**
  el Vigía **elige a quién vigilar tras el ajuste de cuentas** (en la ronda 1, durante el reconocimiento) y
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
- **A incorporar (de competidores):** identidades/alias por partida; onboarding sin cuenta
  (código de sala); plan anti-abandono. *(Competidores §7)*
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
- **Duración del bucle asíncrono: CONFIGURABLE por el host.** La cadencia la fija quien crea la
  sala, en un rango amplio: desde ~**30 min por fase** (amigos que pasan el día juntos y quieren
  ritmo) hasta ~**1 día por fase** (amigos que apenas coinciden, juegan "día por día"). *(Diseno §4.2–4.3)*

---

## 2. Decisiones ABIERTAS (pendientes de cerrar)

### Para el MVP
> **Ninguna decisión de MVP abierta.** El **reclutamiento** (lo último que quedaba) quedó **cerrado** el
> 2026-10-25 → ver §1. Siguiente paso: arquitectura/modelo de datos (§4).

### Post-MVP (se cierran más adelante / con datos)
2. **Índice de "ventaja de los Buitres" (2ª curva del confidente):** qué señales y con qué peso. *(Mecanica §5.1)*
3. **Soplo de rebalanceo: frecuencia y ambigüedad** (acotar a 2/3, con/sin motivo, cada cuánto). *(Mecanica §5.2)*
4. **Rankings / perfil de ladrón** (requiere **cuenta opcional**): lado buitre (**total ganado**,
   **% picoteado**) y lado honrado/detective (**votos acertados**, **recon exitosas**), más victorias
   **como leal** / **como buitre**. Enlaza con el marcador individual. *(Diseno §7–8, Balance §6)*

### Mejoras posibles (anotadas, sin planificar)
5. **Rasgos de jugador ligeros** (El Cerebro / El Músculo) — color sin complejidad. *(Tematica §6)*
6. **Rangos difusos del umbral de recon** (el MVP es binario). *(Mecanica §2.1)*

> *(El "reparto por mérito entre honrados" ascendió al MVP el 2026-10-25 → §1.)*

---

## 3. Parámetros a CALIBRAR con datos (no decidir a ojo)

> El Perista (servidor) registra cada partida; estos valores se afinan con el histórico.

- **`a` = ratio de tajada** (alijo medio / botín). Punto de partida: **≈ 0,2** → objetivo de
  victoria de los Buitres ≈ **40 %**. *(Balance §3, §5)*
- **`f` = fracción confiscada** al detenido: **≈ 0,4–0,5**. *(Mecanica §4)*
- **Curva de captura** `c(s) = s/(wW + fs)` (= la **tirada** de cada noche) y **tope de tajada**
  `s_máx = wW/(1−f)`: usar como punto de partida y ajustar. *(Mecanica §3)*
- **Nº de buitres por tamaño de sala** (tabla ≈ √N): *(Configuracion-Equilibrio-MVP.md)*
- **Pendiente de la curva de captura** (cuánto sube `c(s)` por unidad de tajada) y nitidez de las
  pistas blandas por nivel de calor.
- **Índice de ventaja de los Buitres (2ª curva)** y su umbral de disparo del soplo: señales y pesos
  (honrados delatados, tajada total, buitres detenidos, rondas). *(Mecanica §5.1)*
- **Frecuencia máx. y ambigüedad del soplo de rebalanceo** (acotar a 2/3, con/sin motivo). *(Mecanica §5.2)*
- **`c` = puntos de botín por jugador vivo y RONDA** (`V_ronda = c·N_vivos`). *(Balance §3)*
- **`ρ` = fracción del botín de ronda que aporta el recon** (`ρ = 1/5` de partida). *(Balance §3)*
- **`m` = multiplicador del umbral de recon** (`U = m·T/N`). Punto de partida: `m = 1,5`; subirlo da
  más margen al despiste honrado en trivia difícil. *(Mecanica §2.1)*
- **`primaFuga` = prima del bono de golpe limpio.** Punto de partida: **0,30 (30 %)**. Además, dos
  supuestos de la proyección a validar con datos: **1 eliminación/ronda** (define cuántas rondas se
  "ahorran") y si la **ronda extra por no-reclutamiento** se valora al roster actual (elegido) o al más
  bajo. Como el bono sube `E_hon`, afinar junto con `a`/`p_T`. *(§1, Balance §7)*
- **Reparto honrados base/mérito.** Puntos de partida: **50 % base / 50 % mérito**; dentro del mérito,
  **50 % recon / 50 % voto**; **suavizado** `k ≈ 3` pseudo-cuentas hacia la media. Afinar con datos para que
  premie al buen detective sin frustrar a quien cayó pronto ni permitir inflar la tasa jugando poco. *(§1, Balance §6)*
- **Objetivo global:** `E[recompensa | buitre] ≈ E[recompensa | honrado]`.
- **La diana (~40 % victoria de los Buitres) es fija; el punto de partida NO.** Sin ayuda los ladrones
  ganan más (~65 %, estudios), así que se **empuja** con confidente/Vigía/nº de buitres y se
  **calibra por tramo de nivel / lobby** (casual vs. experto). *(Balance §4)*

---

## 4. Próximos pasos sugeridos

> **Diseño conceptual del MVP cerrado** y **stack decidido** (todo Cloudflare — ver §1 y Diseno §6.2). Toca construir.

1. **Scaffolding del proyecto Cloudflare** con Wrangler: Pages (front) + Worker (API) + Durable Object (sala) + D1; deploy git-push.
2. **Máquina de estados** de la sala dentro del Durable Object + **modelo de datos** (Room/config, Player,
   Heist/Bóveda con cuadrilla, Vote, Event/Log, Expediente) y **DO Alarms** para las transiciones de fase.
3. Vistas **filtradas por rol** (`serializeFor`) y la separación **registros visibles** / **expediente**.
4. **Chat en vivo** (WebSocket + Hibernation) para el ajuste de cuentas y el conclave; **Web Push + email**; polling para el resto.
5. Primer motor (**La Bóveda**) con su registro de huellas; luego **banco de preguntas** de trivia (El Plano),
   marcando la **pregunta especial** de la coartada — contenido reskineable.

---

## 5. Dudas / temas a vigilar en playtest

- **El "coaster" (jugar a perder)**: comprobar que la confiscación parcial `f` basta para que
  siga temiendo la redada. Ajustar `f` si no.
- **Buitres no alineados**: la tajada de uno roba al otro → la UI del cónclave nocturno necesita
  negociar/declarar tajadas, no solo delatar. Vigilar fricción. *(Balance §4)*
- **Abandonos** en asíncrono: sustituciones / auto-skip desde el día 1. *(Competidores §3.2)*
- **Dinero real = regulación**: mantener solo puntos hasta decidir. *(Diseno §9)*
- **Sensación de dilución** del honrado: validar que el marcador individual + reparto por mérito
  la curan. *(Balance §6)*
- **Incentivos perversos del mérito con voto público:** premiar la puntería de voto podría empujar al
  "piling-on" sobre el buitre obvio, o a votar poco para no ensuciar la tasa. Calibrar el peso y vigilar. *(§1)*
- **Las dos curvas del confidente se retroalimentan:** la delación pública de la curva A
  (buitres detenidos) alimenta la curva B (índice de ventaja). Vigilar que B **no doble-cuente**
  un desequilibrio que A ya está corrigiendo sola → podría sobre-ayudar a los honrados. *(Mecanica §5.1)*
- **Mostrar la probabilidad exacta de que te pillen aplana el juego óptimo:** el buitre listo
  picoteará justo hasta su "máximo seguro" cada noche. Es autorregulación deseada, pero si se vuelve
  demasiado mecánico, aplicar el fallback de **difuminar el medidor**. *(Mecanica §2.2)*
- **Umbral de recon `m = 1,5` puede quedar corto con trivia difícil:** si en grupos casuales la
  bóveda acaba "a ciegas" demasiado a menudo por despiste honrado (no por sabotaje), **subir `m`**
  (1,75–2). *(Mecanica §2.1)*
- **El confidente sustituye al voto ese día = captura aleatoria en vez de deliberación:** validar que
  no frustra (los honrados pierden su votación esa jornada aunque ganan un buitre confirmado). Si
  molesta, estudiar dejar el voto *además* de la caza. *(Mecanica §2.2)*
- **Cuadrillas (post-MVP, opción del host, 2–3 jug.):** en el MVP (cuadrillas **desactivadas**) o con **pocos
  jugadores**, el déficit **no localiza** (solo magnitud) → la deducción recae en recon + votos +
  delaciones + contradicciones + confidente (+ Vigía). Cuando se implementen, validar que la UX **recomiende
  activarlas** en bandas medianas y que degraden bien al final de partida. *(Deduccion §5, Tematica §4.1)*

---

## 6. ANTES DE CONSTRUIR — frentes abiertos (checklist)

> Inventariado el 2026-10-25. Etiquetas: 🔴 bloquea un MVP jugable/publicable · 🟡 en paralelo · 🟢 post-MVP.
> El **esqueleto técnico** (repo+git, proyecto Cloudflare, estructura `app/`, tooling, CI, máquina de estados
> vacía) NO depende de estos frentes y puede ir primero o en paralelo. Subagentes definidos en `.claude/agents/`.

### 6.1 Legal y privacidad 🔴 (→ subagente `legal-privacidad`)
- Recogemos datos personales: **email, nickname, IP/logs, endpoints de push** → aplica **RGPD + LOPDGDD** (España).
- Definir **responsable del tratamiento** (¿persona o empresa?). Base legal (consentimiento para email/notificaciones).
- Redactar **política de privacidad** y **términos de uso**; **borrado de cuenta** (borrado real) y **retención**.
- **Encargados** (Cloudflare, Resend): firmar DPA; **ubicar D1 en la UE** (residencia estricta quizá add-on de pago → verificar).
- **Menores:** consentimiento digital a los 14 en España → **age gate** (14+) y enfoque para menores.
- **Anuncios (post-MVP):** CMP/consentimiento de cookies antes de ads personalizados.

### 6.2 Marca, tono y diseño (UX) 🔴 (→ subagentes `diseno-marca` y luego `frontend-pwa`)
- ✅ **Briefing de encargo redactado (2026-10-26):** `diseno/Briefing-Identidad-y-Marca.md` — contexto, posicionamiento, personalidad, universo de inspiración (Heist / Ocean's Eleven / Ahora me ves / El Golpe / neo-noir), tono de "El Perista", pantallas a dirigir, restricciones y naming/dominio. Carpeta **`diseno/`** (sin acento, como `tecnico/`) creada con su `CLAUDE.md`.
- Identidad: nombre en pantalla, **logo, paleta, tipografía**, iconos, avatares de ladrón.
- **Guía de tono** (voz de "El Perista"; jerga heist).
- **Wireframes/flujo** por pantalla (lobby, recon, bóveda, amanecer, voto, tablón, chat, expediente) + home "¿qué me toca AHORA?".
- Sistema de diseño (tokens Tailwind/shadcn); **accesibilidad**; mobile-first.
- **Assets y licencias** (ilustraciones/iconos). · **i18n**: ¿solo ES en MVP o arquitectura lista para traducir?
- **Siguiente:** ejecutar el briefing (equipo externo o subagente `diseno-marca`); elegir nombre comercial internacional.

### 6.3 Reglas y números concretos 🔴 (→ subagente `motor-reglas`)
- Valores de arranque de TODOS los diales: `botinPerAlivePlayer`, `a`, `f`, `ρ`, `m`, `μ`, `β`, `k` (ver §3).
- **Tabla de nº de buitres por tamaño de sala** (≈√N); **mín./máx. jugadores**; duraciones de fase por defecto.
- Empates en el voto; comportamiento en **salas muy pequeñas** (3–4); rol de **host** (¿juega?, config, si se va); reconexión/sustituciones; experiencia del **eliminado** (espectador — ¿MVP?).

### 6.4 Contenido 🟡 (→ subagente `contenido`)
- **Banco de trivia (El Plano):** preguntas, categorías, dificultad, lógica de "pregunta especial" de la coartada.
- **Pool de alias** de ladrón. · **Copys** del juego (con el tono de 6.2).

### 6.5 Técnicos pendientes 🟡 (→ subagente `backend-cloudflare`)
- **Dominio** (registrarlo — único coste recurrente; necesario para email DKIM/SPF, marca, ads).
  - **Research de disponibilidad hecho (2026-10-26, vía RDAP; detalle en `diseno/Briefing… §10.1`).** Palabras cortas sueltas en `.com` **agotadas**. Candidatos **libres** (a confirmar precio/marca): `themole.io`, `heistly.io`, `perista.io`, `thefence.io`, `honorthieves.com`+`.io`, `skimorsplit.com`, `loyalorgreedy.com`, `nocleanhands.com`. **Pendiente:** elegir nombre → verificar precio → registrar.
- ✅ **Git + GitHub resuelto (2026-10-26):** ya es repo git con remoto `git@github.com:CrisBlasco/traidores-online.git` (SSH) y `gh` autenticado (cuenta `CrisBlasco`, scope `repo`).
- **Auth:** formato y caducidad del magic link y del token de sesión.
- **Antiabuso/moderación:** spam de salas, bots, **toxicidad en chat** y contenido de usuario (nicks/alias) → ¿moderación/reporte en MVP?
- **Entornos** (dev/preview/prod) + secretos; **Sentry**; backup/restore.

### 6.6 Orden recomendado
Congelar **contrato (tipos/API) + números (6.3)** → **motor + backend** en paralelo → **frontend** (tras contrato + diseño 6.2) → **contenido** (tras tono) → integrar. Legal (6.1) en paralelo, obligatorio antes de recoger emails en producción.
