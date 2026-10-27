# Wireframes detallados — pantallas clave

> **Qué es:** el detalle de interfaz (layout, componentes, interacciones, estados, qué datos se muestran y
> cuáles **no**) de las pantallas más densas. Un nivel por debajo del guion de `Flujo-de-Pantallas-y-Journeys.md`
> (que da estructura y flujo) y por encima del arte final. Lo consume `frontend-pwa`; el arte lo dirige
> `diseno-marca`.
>
> **Reglas que mandan:** glosario (`../CLAUDE.md`), no-filtración (`Voz-El-Perista.md §3`, `tecnico §6.6`),
> móvil + modo oscuro primero. Visibilidad: 🌐 público · 🔒 privado del dueño · 🙈 nunca al cliente.
> Fecha: 2026-10-27.

---

## 0. Componentes transversales (en todas las pantallas)

### 0.1 Mini "cómo se juega" por rol
Ayudante breve presente en **todas** las pantallas; recuerda, **según el rol de quien mira**, qué es esta
pantalla y qué busca su bando aquí. Baja la fricción del asíncrono (entras en cualquier fase sin recordar qué
toca) sin re-explicar el manual.

- **Disparador:** un chip discreto **`¿Cómo se juega?`** en un sitio **consistente** (p. ej. junto al título
  de fase). Al tocarlo abre un **drawer/bottom-sheet** corto. **Plegado por defecto**; recuerda si lo cerraste
  (no reaparece cada vez).
- **Contenido = 3 líneas máx.**, en voz de El Perista: **(a)** qué es esta pantalla · **(b)** qué busca **tu
  bando** aquí · **(c)** el gesto (a qué botón vas). Ejemplos:
```
Bóveda · buitre 🔒:  "Aportas como todos… y con el dial te llevas tu tajada.
                      Cuanto más picoteas, más huele. Decide y confirma."
Bóveda · honrado:    "Pon tu parte entera. Esta noche no decides nada más;
                      mañana tocará señalar a quien metió el pico."
Ajuste · cualquiera:  "Debatid y votad a quién entregar. El voto es secreto
                      hasta el cierre; luego se ve quién votó a quién de verdad."
```
- **Role-aware y a prueba de filtraciones (🔒):** el texto lo elige el servidor por rol (`serializeFor`). La
  ayuda del **buitre** nombra picotear/alijo/conclave; la del **honrado** **jamás** insinúa información de
  buitres (no se oculta: **no se le serializa** esa variante). El **vigía** ve además su coletilla de rol.
- **Fuente de strings:** `Copys-El-Perista-Variantes.md` (una entrada por pantalla × rol; el frontend elige la
  del rol del cliente). **Accesibilidad:** botón con foco y `aria-expanded`; cierra con Esc; no atrapa el foco.

> *(Pendiente de redactar los copys por pantalla×rol y de dibujarlo en cada wireframe — ver `PENDIENTES §1` y
> la prioridad de mañana en `§4`.)*

---

## A. El Tablón del detective (S19)

### A.1 Propósito y principios
- **Herramienta de deducción pública**: es lo que hace jugable el async (repasas pistas cuando entras).
- **Solo verdad pública/revelada.** `serializeFor` devuelve **la misma proyección a todos** (buitre y
  honrado ven lo mismo aquí; lo privado del buitre vive en otras pantallas). **Nunca** 🙈.
- Está diseñado para responder las **4 preguntas del detective**:
  1. *¿Qué pasó?* → **Línea del tiempo**.
  2. *¿Quién vota con/contra quién?* → **Votos** (la señal más rica).
  3. *¿Quién tanquea el recon / quién cayó?* → **La banda**.
  4. *¿Cuánto se sisa y cuándo se pudo ocultar?* → **La caja**.
- **Arte:** muro de pruebas noir (corcho, chinchetas, **hilo rojo** entre votante y votado, fichas tipo
  *mugshot*, sellos "DETENIDO"/"EXPULSADO"). La función por debajo son tablas/feed.

### A.2 Marco: cabecera + 4 lentes
Scrubber de ronda arriba (filtra TODAS las lentes) + estado de la banda + segmented control.

```
┌ EL TABLÓN ───────────────────  Ronda ◀ 3 ▶ / 5 ┐
│ Banda:  ●5 vivos  ⛓2 presos  ✖1 fuera   (de 8) │
│ [ Línea ] [ Votos ] [ Banda ] [ La caja ]       │
└─────────────────────────────────────────────────┘
```

### A.3 Lente 1 — Línea del tiempo (por defecto)
Feed cronológico de **eventos públicos** por ronda (lo que El Perista fue cantando).

```
▌ RONDA 3
  🔦 Recon de la banda:  FLOJO  →  bóveda A CIEGAS
  💰 El golpe:  potencial 1.200 · faltó ¿?  (a ciegas, no se sabe)
  🕵️ Confidente:  LA VIUDA cazada  →  era BUITRE
  🗳️ Ajuste:  —  (sin voto: el confidente ya se llevó a uno)
▌ RONDA 2
  🔦 Recon de la banda:  BUENO  →  bóveda CLARA
  💰 El golpe:  faltó 180  (visible)
  🚔 Amanecer:  EL FONTANERO detenido (delación)  →  era HONRADO
  🗳️ Expulsado:  EL NENE  →  era HONRADO   (4 votos)
```

Cada evento es tocable → salta a la lente relevante filtrada por esa ronda (p. ej. tocar "4 votos" abre
**Votos · Ronda 2**).

### A.4 Lente 2 — Votos (la matriz) · la pieza fuerte
Dos vistas: **por ronda** (quién cae y quién disiente) y **por jugador** (coaliciones a lo largo del tiempo).

**Por ronda** (agrupado por quién recibe votos):
```
VOTOS · RONDA 2
  EL NENE   ◄ 4   Karen · Chófer · Gata · Sombra   → EXPULSADO · HONRADO
  LA VIUDA  ◄ 2   Relojero · Cerebro
  LA GATA   ◄ 1   Nene
  (sin voto: Fontanero — preso)
  » ver por jugador
```

**Por jugador** (tocar un nick):
```
LA SOMBRA · voto
  emitidos:   R1 → Nene   R2 → Nene   R3 → Chófer
  recibidos:  R2 (Relojero) · R4 (Gata)
  ⚑ 2 votos a quien resultó HONRADO        ← pista pública (rol revelado al expulsar)
```
> El marcador ⚑ solo aparece sobre **roles ya revelados** (cualquier eliminación revela bando: expulsión,
> confidente o delación). Nunca insinúa el rol de quien sigue vivo. Es deducción asistida con datos
> **públicos**, no una acusación del sistema.

El hilo rojo del arte conecta votante→votado; tocar un jugador resalta sus hilos.

### A.5 Lente 3 — La banda (roster + dossier)
Lista con lo esencial de cada uno; tocar abre su **dossier**.

```
LA BANDA
  El Cerebro    ● vivo     recon 12/15    votó 3·
  El Relojero   ● vivo     recon 14/15    votó 3·
  La Viuda      🕵️ cazada   recon  9/15    · BUITRE (confidente R3)
  El Fontanero  ⛓ preso     recon  7/10    · HONRADO (delación R2)
  El Nene       ✖ expulsado recon  5/6     · HONRADO (voto R2)
```
Dossier (tap): recon **por ronda** (aciertos/fallos), historial de voto (emitidos/recibidos), línea de
estado (cuándo y cómo cayó). El recon por jugador es la pista de "¿quién falla de más?" — **pero ojo**, el
suelo de ruido hace que los honrados también fallen (~20–30 %), así que es señal **ruidosa a propósito**.

### A.6 Lente 4 — La caja (botín / déficit)
La lente del dinero: por ronda, con la **nitidez** que dio el recon.

```
LA CAJA
  Ronda   Recon      Déficit         Botín acum.
   1      CLARA      −120  visible     1.080
   2      CLARA      −180  visible     2.100
   3      A CIEGAS   ¿?   oculto      ~3.300
  En juego: ~3.300 · (el déficit es la MAGNITUD sisada, nunca por persona)
```

### A.7 Interacciones, estados y límites
- **Scrubber de ronda** filtra las 4 lentes; "ir a ronda" rápido.
- **Tap jugador** → dossier; **tap evento** → lente filtrada.
- **Estado vacío** (ronda 1, sin votos aún): "Aún no hay ajuste de cuentas. Vuelve tras el primer golpe."
- **NUNCA muestra** (🙈): roles no revelados, **alijo/tajada por persona**, calor, coartadas, Vigía,
  pregunta especial, **autores de la delación**, conclave.
- **Accesibilidad:** bando/estado con **icono + texto** (no solo color); contraste AA; objetivos táctiles;
  las tablas hacen scroll horizontal con cabecera fija.

---

## B. La Bóveda — interfaz del BUITRE (S12)

### B.1 Propósito
La pantalla de **la decisión central del juego**: cuánto picotear. Debe poner enfrente, **a la vez y en
vivo**, los **dos canales de riesgo** que genera esa decisión, para que el dilema sea legible:
- **Rastro blando** (déficit visible / a ciegas) → riesgo **social**, depende del recon.
- **Rastro duro** (olfato del confidente) → riesgo **matemático**, depende del calor.

Ambos **reaccionan al dial** mientras lo arrastras. Ese doble lectura *es* el corazón de la pantalla.

### B.2 Layout (estado normal, bóveda clara, 2 buitres)
```
┌ Ronda 3 · LA BÓVEDA · ⏱ 5:48 ───────────────┐
│ «El Serena IV. Mar abierto, un magnate        │
│  dormido y una caja en el camarote de proa.»  │
│ 🔦 Recon: BÓVEDA CLARA — lo que falte, se verá │
└───────────────────────────────────────────────┘

 TU PARTE:  500      entregas: 320      ← se recalcula
 ───────────────────────────────────────────────
 ¿CUÁNTO TE LLEVAS? (tajada)
   0 ·········●········· 300 (tope)
   te llevas: 180        alijo: 1.240 → 1.420
 ───────────────────────────────────────────────
 RASTRO QUE DEJAS  (con 180)
   ▸ Blando — déficit del golpe:  −180  VISIBLE
   ▸ Duro  — olfato 🔒:  28 %  ▲
         si no robas → mañana 9 %
         🪙 · 🪙 🪙
 ───────────────────────────────────────────────
 [  Confirmar aportación y tajada  ]
 ‹ Abrir el conclave ›   2 buitres · toca elegir delación
```

### B.3 Componentes
1. **Cabecera contextual:** ronda, fase, **cuenta atrás**, el `objetivoDelGolpe` en voz de El Perista, y el
   **banner de recon** (BÓVEDA CLARA / A CIEGAS) — es el dato que condiciona el riesgo blando, va arriba.
2. **Tu parte / entregas:** `parteEsperada` fija; `entregas = parte − tajada` se recalcula en vivo (refuerza
   que sisar = entregar de menos).
3. **Dial de tajada** 🔒 (el único control real): 0 → `tope`. Muestra **te llevas (tajada)** y el **alijo**
   antes→después. Arrastrar es la interacción principal (pulgar, grande, con *snap* y entrada numérica).
4. **Rastro que dejas** — los dos canales, **reactivos al dial**:
   - **Blando (déficit):** si bóveda **clara** → "−X **VISIBLE**"; si **a ciegas** → "incierto, puede no
     notarse" (atenuado).
   - **Duro (olfato del confidente):** el medidor de §2.3 — **% de esta noche** (sube con el dial), **línea
     de pronóstico** ("si no robas → mañana Z %") y **rastro con iconos** (🪙 tajada / · tranquila).
5. **[Confirmar aportación y tajada]** → guarda `aportacion` + `tajada` 🙈.
6. **‹Abrir el conclave›** → S13 (chat secreto + delación; o reclutamiento si queda 1 buitre).

### B.4 Estados y variantes
- **Dial a 0 (agazaparse):** déficit 0; el bloque "duro" **destaca el enfriamiento** ("mañana 9 %"); copy:
  *"Noche tranquila. El rastro se enfría."*
- **Bóveda a ciegas (recon malo):** el canal blando se atenúa ("a ciegas: puede no notarse lo que te lleves")
  → invita a picotear más; el canal duro **sigue igual de vivo** (recordatorio de que el confidente no se
  engaña con un mal recon).
- **Queda 1 buitre:** el botón del conclave pasa a *"elegir delación **o reclutar**"* (lleva a S13 rama B).
- **Confirmado:** pantalla bloqueada — *"Tajada confirmada: 180. Vuelve al amanecer."* + resumen; editable
  hasta el cierre de fase si se permite.
- **No entra a tiempo** *(auto)*: tajada = 0 (aporta como honrado), no participa en el conclave; el olfato
  **se enfría** esa noche.
- **Tope alcanzado:** aviso *"Más de aquí no puedes llevarte esta noche."*

### B.5 No-filtración y accesibilidad
- Todo el bloque (dial, alijo, olfato, conclave) es **🔒 solo del buitre**; un honrado en la Bóveda (S11) ve
  únicamente *"Aporta tu parte"* — **nunca** existe este panel en su cliente (no es que esté oculto: no se
  le serializa).
- Las notificaciones de esta fase **no** llevan nada de esto ("la caja espera", no cifras).
- **Accesibilidad:** el olfato con **zonas + número** (no solo color); dial con valor numérico y pasos
  grandes; objetivos táctiles; el doble rastro etiquetado con texto ("blando/duro"), no solo iconos.

### B.6 Por qué así (nota de diseño)
Poner **los dos rastros juntos y reactivos** convierte la decisión en el dilema que define al buitre:
*"la bóveda está a ciegas, el déficit no me delata… pero el confidente me pone al 28 %; ¿piso el dial o me
enfrío?"*. Una sola pantalla, una sola palanca (el dial), dos consecuencias que ves moverse.

---

## C. El Expediente final (S24)

### C.1 Propósito y principio rector
El **gran reveal** al cerrar la partida: `FIN → EXPEDIENTE`, se vuelca a D1 y **ahora SÍ** se destapa toda la
verdad (**🙈 → 🌐**). Diseño: **es el Tablón desclasificado**, no una pantalla nueva. Misma estructura, mismo
muro noir, pero con un **sello "DESCLASIFICADO"** y **dos cosas que antes faltaban ahora visibles**:
1. Las 4 lentes del Tablón **se completan** con la capa que estaba en 🙈 (roles, tajada por persona, déficit
   real, coartadas, Vigía, reclutamientos).
2. Se suman **3 pestañas nuevas** que solo tienen sentido al final: **El reparto** (ranking + dinero), **La
   verdad** (hoja de revelaciones) y **Tu partida** (recap personal + compartir).

> **No es "sin filtro total":** el Expediente revela la **verdad de la partida ya terminada**, no secretos de
> otras salas ni datos de cuenta privados (el email, etc.). El **nick ya es público desde el inicio**, así que
> no hay "identidad real" que destapar. El `serializeFor` del Expediente devuelve **la misma proyección a
> todos** los que jugaron.

### C.2 Marco: mismo chrome del Tablón + pestañas nuevas
Mismo scrubber de ronda y estado de banda; el segmented control **crece** (scroll horizontal):

```
┌ EXPEDIENTE ·· DESCLASIFICADO ······  Ronda ◀ Todas ▶ ┐
│ Honrados GANAN · 5 cobran · botín 3.300 · 2 buitres   │
│ [ Reparto ] [ La verdad ] [ Línea ] [ Votos ] [ Banda │
│   ] [ La caja ] [ Tu partida ]                         │
└────────────────────────────────────────────────────────┘
```

Por defecto abre en **Reparto** (lo que todo el mundo quiere ver primero: quién ganó y cuánto). Las cuatro
lentes heredadas conservan su comportamiento; abajo solo se anota **qué cambia al desclasificar**.

### C.3 Las 4 lentes heredadas, ahora desclasificadas
- **Línea del tiempo (enriquecida):** cada ronda **suma la capa oculta** como sub-eventos con marca ⚡/🔓:
```
▌ RONDA 3   🔓 desclasificado
  🔦 Recon banda: FLOJO → bóveda A CIEGAS
  💰 El golpe: faltaron 240  →  🦅 La Viuda picoteó 180 · El Chófer 60
  🤝 Reclutamiento: El Chófer ofreció a La Sombra → ACEPTÓ   (antes 🙈)
  🕵️ Confidente: tiró 28% sobre El Chófer → falló
  🗳️ Ajuste: expulsado El Cerebro (4 votos) → era HONRADO
```
  El feed pasa a ser la **narración compartible** completa (`eventLog`), ya sin "¿?".
- **Votos:** la matriz se **colorea entera por bando real** (no solo roles ya revelados en vida). El marcador
  ⚑ "votó a quien era BUITRE / HONRADO" se calcula ahora sobre **todos**; alimenta la nota de voto `Vᵢ`.
- **La banda:** el dossier de cada jugador se completa — **bando**, **tajada por noche** (si buitre),
  **a quién vigiló y qué vio** (si Vigía), coartadas recibidas, y cómo/ cuándo cayó.
- **La caja:** el déficit deja de ser "magnitud" y se abre **por persona y noche** (ya no destapa a nadie: la
  partida terminó). Es el único sitio donde el antiguo 🙈 "tajada por persona" se hace 🌐.

### C.4 Pestaña nueva — El reparto (ranking + dinero) · abre por defecto
La pantalla "marcador". Ranking individual + **desglose del reparto** honrado (base + mérito) y el **bono de
golpe limpio** si lo hubo.

```
EL REPARTO · botín 3.300  (base 50% + mérito 50%)
                                   base   mérito   TOTAL
  🥇 El Relojero  🛡 Vigía          330    +298  =  628   ⭐ mejor detective
  🥈 La Sombra    (captada R3→🦅)     —        —  =  540   alijo buitre
  🥉 El Cerebro   honrado           330    +205  =  535
     La Gata      honrado           330    +150  =  480
     El Nene      honrado ✖expuls.  330    +122  =  452   cobra aunque cayó
  ─────────────────────────────────────────────────────
  🦅 El Chófer   buitre (perdió)         alijo 410  🪶 mejor buitre
  🦅 La Viuda    buitre (cazada R2)      alijo 180

  ⓘ Mérito = recon + puntería de voto (nota mᵢ). El mejor detective cobra más.
  ⓘ 🪶 mejor buitre = el que más picoteó (mayor alijo), gane o pierda su bando.
  ⚡ Bono de golpe limpio: no aplicó (hubo reclutamiento).
```
- **Fila tocable** → lleva al dossier de esa persona en **La banda**.
- **Honrado detenido/expulsado cobra igual** (se marca); **quien abandonó** queda fuera del reparto.
- **Dos medallas en el ranking, siempre** (gane quien gane): ⭐ **mejor detective** (honrado con mayor nota
  de mérito `mᵢ`) y 🪶 **mejor buitre** (el que **más picoteó** = mayor alijo acumulado; empate → quien
  aguantó más noches sin ser cazado). Son el gancho de rejugar: cada bando tiene a quién aspirar.

**Variante "ganan los buitres" — el remate, no un ranking triste.** Si pierde el bando honrado, el reparto se
da la vuelta y se **aprovecha narrativamente**: El Perista se cebа con los desplumados. Dos bloques:

```
EL REPARTO · GANÓ LA CARROÑA
  «Os desplumaron. Ni una moneda en el bolsillo.
   La próxima, andad más listos.»            — El Perista

  🦅 SE LO LLEVAN TODO                     alijo   +botín   TOTAL
     El Chófer   buitre                      410   +1.650 = 2.060  🥇 🪶
     La Viuda    buitre (cazada R2)          180        — =   180

  💸 OS QUEDÁIS A CERO (honrados)                         cobráis
     El Relojero 🛡 Vigía · mejor detective                    0
     El Cerebro  honrado                                       0
     La Sombra · La Gata · El Nene                             0
     ⓘ Jugasteis el golpe… para que se lo llevara otro.
```
- El **bloque honrado se mantiene** (no se oculta a los perdedores) pero marcado **a cero** y con copy
  mordaz (`reparto-buitres-desplumados`); conserva la ⭐ mejor detective como premio de consolación simbólico
  (orgullo, no dinero) y gancho de revancha.
- El **bloque buitre** rankea por **alijo + botín** con remate triunfal (`reparto-buitres-botin`) y luce la
  🪶 **mejor buitre** sobre el que más picoteó (aquí, encima, ganando — doble gloria).
- El tono es **de pique, no de humillación gratuita**: pincha a rejugar ("la próxima, más listos"), nunca
  señala a un jugador real como tonto. El Perista se mete con "los honrados" como grupo.

### C.5 Pestaña nueva — La verdad (hoja de revelaciones)
El "quién era quién" de un vistazo, para el momento sobremesa. Lee de corrido, no es tabla de datos:

```
LA VERDAD
  Los buitres eran…      🦅 La Viuda · 🦅 El Chófer
  El Vigía era…          🛡 El Relojero
     vigiló: R1 La Viuda (picoteó ✔) · R2 El Chófer (picoteó ✔) · R3 —
  Coartadas…             R1 La Gata · R2 nadie · R3 El Cerebro
  Reclutamientos…        R3 El Chófer → La Sombra: ACEPTÓ
     intentos rechazados: (ninguno)
  Delaciones…            R1 El Fontanero (detenido) · R2 La Gata (coartada: falló)
```
Cada entidad es un **chip tocable** → dossier. Esta pestaña es la que convierte el "¡lo sabía!" / "¡me
engañaste!" en algo revisable: aquí está **todo lo que durante la partida fue 🙈**.

### C.6 Pestaña nueva — Tu partida (recap personal + compartir)
Vista **propia** del jugador que mira (lo único no idéntico para todos): su rol, su resultado, sus números y
el gancho de compartir/revancha.

```
TU PARTIDA · El Relojero
  Fuiste…        🛡 Vigía (honrado) · tu banda GANÓ
  Cobraste…      628  — 🥇 1.º · ⭐ mejor detective
  Tu recon…      14/15 aciertos      tu voto… 2/2 a buitres
  Momento…       "R1 cazaste a La Viuda con la vigilancia"
  ────────────────────────────────────────────
  [ Compartir resultado ]   [ Revancha ]   [ Ir al inicio ]
```
- **Compartir** genera tarjeta con rol + puesto + un remate de El Perista (copys en `Copys-El-Perista…`); es
  la palanca de **viralidad** — sin filtrar nada de salas ajenas.
- **Revancha** crea sala nueva con **misma config**; **Ir al inicio** → S23/perfil.

### C.7 Interacciones, estados y no-filtración
- **Scrubber "Todas / Rⁿ":** en el Expediente el valor por defecto es **Todas** (ya no hay nada que ocultar
  por ronda); filtrar por ronda sigue disponible para releer un momento.
- **Momento de reveal:** al entrar, animación corta de "sellos cayendo" (🙈→🌐) **una sola vez**; luego queda
  estático y navegable. Respeta `prefers-reduced-motion`.
- **Sigue sin filtrar:** identidad real más allá del nickname ya expuesto, datos de **otras** salas, y la
  **semilla** procedural del recon. El Expediente es verdad **de esta partida terminada**, nada más.
- **Persistencia:** es la vista de D1 (`Flujo` S24); accesible luego desde "Mis partidas" (S23) como histórico.
- **Accesibilidad:** bando con icono 🦅/🛡 + texto (no color); ranking como lista navegable por teclado;
  tablas con cabecera fija y scroll horizontal; la animación de sellos es decorativa (aria-hidden).

### C.8 Por qué así (nota de diseño)
Reusar el Tablón hace que el reveal se lea **sobre el mismo mapa mental** con el que el jugador dedujo toda la
partida: ve sus propias lentes "rellenarse" con la verdad, que es justo el golpe emocional ("*votaste a quien
era honrado*", "*La Sombra se pasó al otro bando en la R3 y no lo viste*"). Las tres pestañas nuevas cubren lo
que el Tablón **no podía** tener en vivo: el **dinero** (Reparto), el **quién-era-quién** de corrido (La
verdad) y el **tú** (recap + compartir).

---

## D. Sala de deliberación — Conclave (S13) y Ajuste de cuentas (S17)

### D.1 Un esqueleto, dos pieles
Las dos son lo mismo mecánicamente —**chat en vivo + una votación con cuenta atrás**— así que comparten
**layout, componentes y gestos**; cambian **el aforo, la visibilidad y el tipo de decisión**. Diseñar un solo
"shell" (y dos skins) abarata front y hace que el jugador **no reaprenda** la pantalla.

| | **Conclave (S13)** 🙈 | **Ajuste de cuentas (S17)** 🌐 |
|---|---|---|
| **Aforo** | solo buitres vivos | todos los vivos |
| **Clima/arte** | **un rincón a oscuras de la guarida**: susurros, clandestino | **la guarida de la banda**: toda la cuadrilla a la mesa, a cara descubierta |
| **Chat** | 🙈 entre buitres (jamás se serializa a honrados) | 🌐 todos lo ven |
| **Voto** | **privado al conclave** (acuerdo entre buitres) | **secreto hasta el cierre, luego PÚBLICO** (al cerrar se revela a quién votó cada uno) |
| **Decisión** | **delatar** a un honrado (rama A) · **delatar o reclutar** (rama B, 1 buitre) | **expulsar** a un sospechoso |
| **A quién se señala** | **siempre un honrado** — los buitres se conocen, el selector solo lista honrados vivos; no hay misterio de rol, es elegir víctima | un sospechoso de **cualquier** bando (ahí está la apuesta) |
| **Reveal de rol** | el detenido por delación **revela bando** en el amanecer (regla uniforme) → siempre **HONRADO** (los buitres solo delatan honrados); el sub-rol Vigía sigue 🙈 hasta el Expediente | el expulsado **revela su bando** ⚡ al instante, de **cualquier** bando (ahí está el riesgo) |
| **Desempate** | acuerdo/mayoría buitre; si no, lo arbitra el servidor sin drama | **2ª vuelta + azar** (§C/`Flujo` S17) |

### D.2 El shell compartido (anatomía)
Mismo esqueleto en las dos; una **tira de aforo** arriba, el **río de chat** en el centro, el **panel de
decisión acoplado** abajo y el **compositor**. La cuenta atrás ⏱ manda: al vencer, se cierra y resuelve.

```
┌ «TÍTULO DE FASE» · ⏱ 4:12 ·········· 🔒/🌐 aforo ┐  ← cabecera: fase, countdown, candado/público
│ ● vivos que participan · estado del quórum/voto   │  ← tira de aforo + recuento en vivo
├───────────────────────────────────────────────────┤
│  río de CHAT en vivo (burbujas, orden cronológico) │  ← stream WebSocket
│  …                                                 │
├───────────────────────────────────────────────────┤
│  PANEL DE DECISIÓN  (selector + acción primaria)   │  ← lo que diferencia a cada skin
├───────────────────────────────────────────────────┤
│  [ escribe… ]                               [envía] │  ← compositor (rate-limit anti-spam)
└───────────────────────────────────────────────────┘
```
Componentes comunes: **countdown** con aviso de "últimos 30 s"; **rate-limit** (anti-spam) + **filtro de
toxicidad** automático (`tecnico §6.5`); estados de conexión (reconexión silenciosa). *(MVP sin "citar
Tablón" ni "reportar mensaje" — no hay moderación humana; el Tablón se consulta aparte en S19.)* El servidor
**filtra por conexión**: quien no es del aforo **no recibe** el stream.

### D.3 Skin A — Conclave del buitre (S13) 🙈
Clandestino. Se entra desde la Bóveda (S12 ‹Abrir el conclave›). Solo buitres vivos; aquí sí se nombra el
alijo y se habla claro.

```
┌ EL CONCLAVE · ⏱ 4:12 ············· 🔒 solo buitres ┐
│ 🦅 La Viuda  · 🦅 El Chófer   (2 en la sombra)       │
├─────────────────────────────────────────────────────┤
│ Chófer: el Vigía anda cerca, cuidado con la Gata     │
│ Viuda:  el Relojero votó raro… ¿lo quitamos?         │
├─────────────────────────────────────────────────────┤
│ A QUIÉN ENTREGAMOS ESTA NOCHE                        │
│  ○ El Cerebro   ○ El Relojero   ◉ La Gata   ○ …      │
│  ⚠ si tiene coartada, la delación falla (lo sabréis  │
│     en el amanecer)                                  │
│  [ Delatar a La Gata ]                               │
├─────────────────────────────────────────────────────┤
│ [ escribe en la sombra… ]                    [envía] │
└─────────────────────────────────────────────────────┘
```
- **Rama A (≥2 buitres):** selector de **honrados vivos** → acuerdo/mayoría → **[Delatar a ‹Nick›]**
  (`DelacionEvent` 🙈). Aviso de coartada siempre visible.
- **Rama B (1 buitre vivo):** el panel ofrece **dos vías** con el dilema escrito —
  **[Delatar a un honrado]** · **[Reclutar a un honrado]** · ‹No hacer nada›. Reclutar abre selector y envía
  la **oferta** (S14); copy del dilema: *"si acepta, sois dos y el botín se parte; si rechaza, cae
  (salvo coartada)."*
- **Visibilidad:** todo 🙈. El chat y el voto del conclave **no existen** en el cliente de ningún honrado
  (no es que estén ocultos: no se serializan). Las push de la noche no llevan nada de esto.
- **Estados:** acuerdo alcanzado (resaltado) / sin acuerdo al vencer → el servidor toma la opción mayoritaria
  o, si empate, una válida al azar entre las más votadas **del conclave** (sin ceremonia); confirmado
  (bloquea) → *"Hecho. Lo sabréis al amanecer."*

### D.4 Skin B — Ajuste de cuentas (S17) 🌐
**La guarida de la banda:** toda la cuadrilla reunida a la mesa, a cara descubierta. **El voto es secreto
mientras se debate** y se **revela de golpe al cerrar** (ahí sí, el eco de la lente *Votos* del Tablón). (El
🌐 de la cabecera marca que el **voto acabará siendo público**, no un lugar público: la escena es la misma
guarida donde, en un rincón, los buitres conspiraron de noche.)

```
┌ AJUSTE DE CUENTAS · ⏱ 4:12 ·········· 🌐 público ┐
│ ● 6 vivos · 4/6 han votado                          │
├─────────────────────────────────────────────────────┤
│ Relojero: la Gata falló todo el recon, sospechoso    │
│ Gata:     ¡yo aporté entera mi parte!                │
├─────────────────────────────────────────────────────┤
│ VOTO — a quién entregáis (SECRETO hasta el cierre)   │
│  Tu voto: La Gata ✓            ‹cambiar voto›        │
│  Han votado: 4/6 · a quién → se revela al cerrar     │
│  [ Votar a ‹Nick› ]                                  │
├─────────────────────────────────────────────────────┤
│ [ escribe… ]                                 [envía] │
└─────────────────────────────────────────────────────┘
```
- **Voto SECRETO hasta el cierre:** durante la fase solo se ve **cuántos** han votado (no a quién); ‹cambiar
  voto› hasta el cierre. **Al cerrar se revela de golpe a quién votó cada uno** (hilo votante→votado del arte
  del Tablón) → la verdad más allá del debate. **Abstención** si no vota a tiempo (no suma a su mérito-voto).
- **Resultado ⚡:** al cerrar, **expulsado + reveal de rol** 🌐 (animación una vez; copys
  `ajuste-expulsado-honrado/buitre`). Aquí el expulsado **puede ser de cualquier bando** — por eso el reveal
  es tenso: a diferencia del conclave (que siempre señala honrados), votar mal te cuesta un honrado.
- **Empate:** El Perista lanza **2ª vuelta** — el panel se **re-restringe a los empatados**, countdown corto
  (`ajuste-empate-segunda-vuelta`); si persiste, **azar entre los empatados** (`ajuste-empate-azar`). Siempre
  cae alguien.
- **No aparece** si el confidente ya cazó a alguien en S16 (el día elimina máx. 1) → el Hub salta al Vigía/recon.

### D.5 Accesibilidad y bordes (comunes)
- **Voto con icono + texto** (no solo color/hilo); recuentos numéricos; objetivos táctiles grandes.
- **Chat:** burbujas con nick + hora; el stream respeta `prefers-reduced-motion` (sin autoscroll brusco).
- **Countdown accesible** (texto "quedan 4:12", no solo barra); aviso sonoro/vibración opcional en últimos 30 s.
- **Reconexión:** si cae la conexión, polling de respaldo y recuperación del backlog al reconectar.
- **Eliminados (fuera)** (S22): ven el ajuste en modo lectura (post-MVP: canal fantasmas); nunca el conclave.

### D.6 Por qué así (nota de diseño)
El juego pide **dos conversaciones opuestas** — una a escondidas para decidir a quién vender, otra a cara
descubierta para linchar— y ambas son *"habla y luego vota contrarreloj"*. Darles el **mismo esqueleto** hace
que el jugador reconozca al instante "esto es deliberar y votar", mientras el **clima** y la **visibilidad del
voto** (secreto vs público) le recuerdan **en qué bando está hablando**. El contraste es, además, temático y
**ocurre en el mismo sitio**: la **guarida de la banda**. De noche, los buitres cuchichean en un **rincón a
oscuras** (conclave); de día, **toda la banda** se sienta a la mesa de esa misma guarida a ajustar cuentas.
Y el riesgo es asimétrico: en el rincón solo se señala a honrados (no hay sorpresa de rol); en la mesa, el
reveal puede destapar a un buitre… o costarte a uno de los tuyos.
