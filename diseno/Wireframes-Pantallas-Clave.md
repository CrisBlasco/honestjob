# Wireframes detallados — pantallas clave

> **Qué es:** el detalle de interfaz (layout, componentes, interacciones, estados, qué datos se muestran y
> cuáles **no**) de las pantallas más densas. Un nivel por debajo del guion de `Flujo-de-Pantallas-y-Journeys.md`
> (que da estructura y flujo) y por encima del arte final. Lo consume `frontend-pwa`; el arte lo dirige
> `diseno-marca`.
>
> **Reglas que mandan:** glosario (`../CLAUDE.md`), no-filtración (`Voz-El-Perista.md §3`, `tecnico §6.6`),
> móvil + modo oscuro primero. Visibilidad: 🌐 público · 🔒 privado del dueño · 🙈 nunca al cliente.
> Fecha: 2026-10-27 · **revisado 2026-10-29** (ajustes tras la 1.ª maqueta: Vigía en carta única §E.4,
> Bóveda de un solo rastro §B, selector dropdown §D, flip del reclutamiento §G).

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

> *(Pendiente de redactar los copys por pantalla×rol y de dibujarlo en cada wireframe — ver `Decisiones.md §1` y
> la prioridad de mañana en `§4`.)*

### 0.2 Cabecera global + Chat común siempre accesible

El **chat general** 🌐 deja de estar confinado al ajuste de cuentas: es un **canal persistente accesible
durante TODA la partida** desde la cabecera, en cualquier pantalla y fase *(decidido 2026-11-05; ver
`Decisiones.md §1`)*. La cabecera lleva un **icono de chat 💬** a la derecha, junto al `¿Cómo se juega?` y el
perfil.

**Apertura = overlay/drawer desde la derecha** (NO una vista nueva con botón de back). Razón **mobile-first**:
abrir el chat **no te saca de la fase** en la que estás (recon, bóveda, voto…); el drawer se desliza por
encima y, al cerrarlo (tap fuera, swipe a la derecha o **Esc**), **vuelves exactamente a tu sitio** sin perder
contexto ni estado de formulario. En móvil ocupa ~90 % del ancho; en pantallas anchas, ~380 px anclado a la
derecha.

```
CABECERA (todas las pantallas)
┌──────────────────────────────────────────────┐
│ Ronda 2 · La Bóveda      ⏱12:04  [?]  [💬²]  [●]│   ?=cómo se juega · 💬=chat (badge no leídos) · ●=perfil
└──────────────────────────────────────────────┘

CHAT ABIERTO (drawer sobre la derecha; el fondo se oscurece pero sigue ahí)
                        ┌───────────────────────────┐
                        │ Chat de la banda     [ ✕ ] │  ← General 🌐 (único canal visible aquí*)
                        │───────────────────────────│
                        │ Lola  12:01               │
                        │  yo no me fío de @Marco    │  ← @mención = chip resaltado, tocable
                        │ Marco 12:02   (detenido)   │  ← eliminado: etiqueta de estado junto al nick
                        │  oye que yo estaba limpio  │
                        │ El Perista 12:03 🎙        │  ← avisos del sistema caen aquí
                        │  Amanece. Alguien picoteó. │
                        │───────────────────────────│
                        │ [@] Escribe…        [▸]    │  ← [@] abre autocompletado de nicks
                        └───────────────────────────┘
   *El conclave 🙈 NO se abre desde aquí: tiene su propia pantalla (S13) y solo existe para buitres vivos.
```

- **No leídos:** **badge numérico** sobre el icono 💬 (1…9, luego `9+`); se pone a cero al abrir el drawer.
  El icono y el badge son el **único** indicador (no hay toasts intrusivos dentro de la partida).
- **Quién escribe (cambio 2026-11-05):** **todos escriben en el general durante toda la partida**, incluidos
  los **eliminados** (detenidos / expulsados / abandonos). Los eliminados **sí charlan** pero **NO votan** ni
  actúan (ni ajuste de cuentas ni conclave). Su nick se muestra con su **estado** (p. ej. `(detenido)`) para
  que nadie confunda su voz con la de un vivo. *(Ver `Flujo…` S20/S22 y la nota de balance en `Pendientes.md §5`.)*
- **Menciones:**
  - **`@nick`** — al teclear `@` se abre un **autocompletado** con los nicks de la sala (vivos y eliminados);
    al elegir, el nombre queda como **chip resaltado**. Envía una **notificación dirigida solo a ese jugador**
    (Web Push + email de respaldo).
  - **`@all`** — notifica a **todos** los jugadores de la sala. En el **MVP solo lo puede usar el host**
    (+ El Perista para avisos del sistema); al resto se le **deshabilita** en el autocompletado con un tooltip
    ("Solo el anfitrión puede avisar a toda la banda"). *(Throttle y posible apertura a todos = parámetro a
    calibrar, `Pendientes.md`.)*
  - Mención a un **jugador eliminado**: válida (la lee y puede responder). Mención a una **cuenta borrada**: el
    chip degrada a **texto plano** (sin enlace ni notificación).
- **Accesibilidad:** icono 💬 con `aria-label` + `aria-expanded`; drawer con foco atrapado mientras está
  abierto y devuelto al icono al cerrar; cierra con **Esc**; objetivos de toque **≥44×44 px**; el badge se
  anuncia con `aria-live="polite"`.
- **Implicación técnica (a confirmar con backend — NO implementada aquí):** que el general sea un canal vivo
  **toda** la partida roza el anti-objetivo "WebSockets solo en ajuste/conclave". Propuesta que respeta
  coste/escala-a-cero: el general funciona **por polling en frío** la mayor parte del tiempo y **solo sube a
  WebSocket en vivo durante el ajuste de cuentas** (y el conclave sigue siendo su propio WS de noche). Hay que
  **relajar `canSendToChannel('general')`** para permitir envío de vivos **y eliminados** en cualquier fase.
  Detalle en `tecnico/Traidores-Online-Diseno.md §8`.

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
La pantalla de **la decisión central del juego**: cuánto picotear. El **único rastro que se muestra enfrente
y reactivo al dial** es el **duro** — el **olfato del confidente** (riesgo matemático, depende del calor).

> **Actualizado 2026-10-29 (maqueta):** se **retira** el rastro **blando** como medidor aparte. El riesgo
> social (que el déficit se vea) **se da por supuesto** y ya lo comunican el **banner de recon** (BÓVEDA
> CLARA / A CIEGAS) y la línea **"entregas"** (entregar de menos = déficit). No hace falta duplicarlo como un
> segundo medidor reactivo. *(Antes la pantalla mostraba los dos rastros; se simplificó a uno.)*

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
   ▸ Olfato del confidente 🔒:  28 %  ▲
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
4. **Rastro que dejas — olfato del confidente** 🔒, **reactivo al dial** (único medidor): el de §2.3 —
   **% de esta noche** (sube con el dial), **línea de pronóstico** ("si no robas → mañana Z %") y **rastro
   con iconos** (🪙 tajada / · tranquila). *(El riesgo "blando" del déficit ya lo dan el banner de recon y la
   línea "entregas" — no se duplica aquí.)*
5. **[Confirmar aportación y tajada]** → guarda `aportacion` + `tajada` 🙈.
6. **‹Abrir el conclave›** → S13 (chat secreto + delación; o reclutamiento si queda 1 buitre).

### B.4 Estados y variantes
- **Dial a 0 (agazaparse):** déficit 0; el bloque "duro" **destaca el enfriamiento** ("mañana 9 %"); copy:
  *"Noche tranquila. El rastro se enfría."*
- **Bóveda a ciegas (recon malo):** lo marca el **banner de recon** ("A CIEGAS: puede no notarse lo que te
  lleves") → invita a picotear más; el **olfato del confidente sigue igual de vivo** (recordatorio de que el
  confidente no se engaña con un mal recon).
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
  grandes; objetivos táctiles; el rastro etiquetado con texto, no solo iconos.

### B.6 Por qué así (nota de diseño)
Una **sola palanca (el dial)** y **un solo medidor reactivo (el olfato del confidente)** mantienen el dilema
que define al buitre sin recargar la pantalla: *"el confidente me pone al 28 %; ¿piso el dial o me enfrío?"*.
El riesgo social (que el déficit se vea) **ya está en contexto** —el banner dice si la bóveda va clara o a
ciegas y "entregas" baja con la tajada—, así que no necesita un segundo medidor que lo repita. *(Se simplificó
desde el diseño original de "dos rastros juntos" tras la maqueta del 2026-10-29.)*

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
  **Build-up del reveal (2026-11-08):** recuento de El Perista en dos frases (`ajuste-recuento`) → tarjeta
  boca abajo con el **nombre** del expulsado (fundido) → *toca para ver su bando* → la tarjeta **se voltea** y
  muestra el bando + copy `ajuste-expulsado-*`. "Continuar" solo tras voltear; reduced-motion va directo a la tarjeta.
- **Empate:** El Perista lanza **2ª vuelta** — el panel se **re-restringe a los empatados**, countdown corto
  (`ajuste-empate-segunda-vuelta`); si persiste, **azar entre los empatados** (`ajuste-empate-azar`). Siempre
  cae alguien.
- **No aparece** si el confidente ya cazó a alguien en S16 (el día elimina máx. 1) → el Hub salta al Vigía/recon.

### D.5 Accesibilidad y bordes (comunes)
- **Voto con icono + texto** (no solo color/hilo); recuentos numéricos; objetivos táctiles grandes.
- **Chat:** burbujas con nick + hora; el stream respeta `prefers-reduced-motion` (sin autoscroll brusco).
- **Countdown accesible** (texto "quedan 4:12", no solo barra); aviso sonoro/vibración opcional en últimos 30 s.
- **Selector de objetivo = desplegable (dropdown), no chips** (actualizado 2026-10-29, maqueta): con salas de
  hasta 20 jugadores, listar ~17 chips no es práctico. Aplica al conclave (honrados vivos) y al ajuste (vivos).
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

---

## E. Reveal de rol (S8) ⚡

### E.1 Propósito y principio rector
El **primer golpe emocional** de la partida: cada jugador descubre **quién es** al **entrar en la primera
noche**. Debe sentirse **íntimo, ceremonioso y de un solo acto** — una carta que es **solo tuya**. El reparto
es 🙈 en el servidor; `serializeFor` **envía a cada cliente únicamente su carta** (y, si eres buitre, la lista
de aliados). El push que la anuncia **no lleva el rol** (`push-mensaje-rol`).

> **Cuándo se muestra (decidido 2026-10-28):** el reveal **NO se dispara en el instante en que el host pulsa
> *Empezar*** — en asíncrono no hay garantía de que los demás estén mirando. Los roles se asignan al empezar
> (`roleAssignment`, instantánea) pero la carta se muestra **al inicio de la 1ª noche**, como **caso especial
> solo de la ronda 1**: el servidor marca el paso `reveal` (en noche, `round === 1`) y cada cliente enseña S8
> la primera vez que abre esa noche, antes del recon. *(Ver `Decisiones.md §1` "Asignación de roles (capa 2)".)*

- **Reveal animado, una sola vez · NO revisitable** (decisión 2026-10-27): carta **boca abajo → tap para
  voltear**. Tras **[Entendido]** la pantalla se cierra y **no se vuelve**; a partir de ahí tu rol vive en el
  **HUD (S9)/perfil**, y los buitres reconsultan a sus cómplices en el **Conclave (S13)**, no aquí. El
  "memoriza" de los copys es **sabor, no obligación** (no hay examen).
- **Buitre en DOS TIEMPOS** (§E.5); **Vigía en una sola carta** donde el **ojo de vigilancia destaca**
  (§E.4, actualizado 2026-10-29).
- Respeta `prefers-reduced-motion`: con movimiento reducido, la carta aparece **ya volteada** (sin la
  animación de giro), conservando el **2.º tiempo del buitre** como **transición de desvanecido**.

### E.2 Layout — el acto en tres momentos
Pantalla a pantalla completa, fondo oscuro de "sobre lacrado". Un solo elemento central (la carta) y un CTA.

```
┌ EL PERISTA reparte ···················· ¿Cómo se juega? ┐
│                                                          │
│                   ╔══════════════╗                       │
│                   ║              ║                        │
│                   ║   ✶  H·L  ✶   ║   ← carta BOCA ABAJO   │
│                   ║   (dorso)    ║     (sello del Perista) │
│                   ║              ║                         │
│                   ╚══════════════╝                        │
│                                                           │
│              « Tu papel en el golpe. »                    │
│                 ‹ toca para girar ›                       │
└───────────────────────────────────────────────────────────┘
```

Al **tap** → la carta gira (flip) y revela la **cara** según rol. CTA final **[Entendido]** abajo.

### E.3 Variante — HONRADO (no Vigía)
Un solo beat: carta → cara honrada → [Entendido].

```
┌ TU CARTA ···························· ¿Cómo se juega? ┐
│                   ╔══════════════╗                    │
│                   ║   HONRADO    ║  🛡                 │
│                   ║              ║                     │
│                   ╚══════════════╝                    │
│  «Eres honrado. Das el golpe, cobras tu parte…        │
│   y encuentras al que mete el pico.»   (rol-honrado)  │
│                                                        │
│  Tu jugada: dar golpes limpios y cazar carroña.        │
│                                     [ Entendido ]  →S9 │
└────────────────────────────────────────────────────────┘
```

### E.4 Variante — VIGÍA (una sola carta, un solo tap; el ojo destaca)
**Actualizado 2026-10-29 (maqueta):** el Vigía NO va en dos tiempos. Es **una sola carta de un solo tap**
donde **el ojo de vigilancia es el protagonista** (emblema en azul *intel*, con un **sello de escudo
honrado** que confirma el bando). Lo que resalta es **"VIGÍA"**; **"Honrado"** queda como subtítulo. Así el
rol especial **destaca** sin convertirse en un tercer bando. *(Antes se definía como carta honrada + 2.º
tap con una coletilla; se descartó porque el Vigía quedaba apagado.)*

```
tap → cara VIGÍA
   ◉ ojo (mira/retícula) + sello 🛡 honrado
   VIGÍA
   Honrado                                   (subtítulo)
   «Eres honrado — y además, el Vigía. Das el golpe
    y cobras tu parte; y cada noche miras a uno para
    saber si picoteó.»                       (rol-vigia)
                                     [ Entendido ]  →S9
```
- El reveal del Vigía **habilita** la tarjeta *[Elegir a quién vigilar]* al inicio de cada RECON (S15).
- El sub-rol Vigía es 🔒 **solo del Vigía**; **nunca** se serializa a nadie más (ni siquiera a buitres).
- El **buitre sigue en dos tiempos** (§E.5); solo el Vigía pasa a carta única.

### E.5 Variante — BUITRE (reveal en DOS TIEMPOS)
El momento más tenso. **1.er beat**: te enteras de que eres buitre. **2.º beat** (segundo tap): descubres
**con quién** vuelas (o que vas solo).

```
1.er tap → cara BUITRE  🦅
   «Eres BUITRE. Picotea del botín, delata, y que
     no te huelan.»                           (rol-buitre)
                          ‹ toca otra vez ›
2.º tap (según nº de buitres):
  ── ≥2 buitres ──────────────────────────────────────
   «No estás solo: La Viuda · El Chófer.
     Fíate lo justo — el botín también es suyo.»
                                     (rol-buitre-companeros)
   + lista de aliados (chips tocables → van al Conclave)
  ── 1 buitre (solitario) ───────────────────────────
   «Esta vez vuelas solo. Nadie más mete el pico
     contigo… de momento.»              (rol-buitre-solo)
   (sin lista; el Conclave existe pero vacío hasta reclutar)
  ────────────────────────────────────────────────────
   ‹ Entrar al conclave ›           [ Entendido ]  →S9
```
- **No-filtración crítica (🙈→🔒):** la **lista `{aliados}` solo** se serializa a los buitres; ningún
  honrado recibe nada del segundo beat buitre. El "de momento" del solitario anticipa el reclutamiento
  (comeback-only) **sin prometerlo**.
- ‹Entrar al conclave› es un **acceso**, no obligatorio aquí; el chat del conclave vive en S13/S20.
- **Más evidente (REVEAL-05, 2026-11-10 — feedback de playtest: con ≥2 buitres, cada uno no se enteraba de
  que había más):** (1) el 1.er tiempo ya lo anuncia — *«…y que no te huelan. **Y no vuelas solo.**»*; (2) el
  CTA del 1.er tiempo es **[Ver a mis cómplices]** (antes, un [Entendido] desactivado sin explicación junto a
  un ‹toca otra vez› pequeño); (3) el 2.º tiempo es un **recuadro destacado "Tus cómplices"** con los nombres
  en grande y *«Sois N buitres en la mesa.»*; (4) después, al destapar el rol oculto del **HUD**, el buitre ve
  **«Buitre · con {aliados}»** (consulta en cualquier momento, no solo en el conclave).

### E.6 Qué muestra / qué NUNCA muestra (por rol)
| | Honrado | Vigía | Buitre |
|---|---|---|---|
| **🌐 público** | — (nada es público en S8) | — | — |
| **🔒 propio** | su carta "honrado" | carta **Vigía** (ojo destacado) **+** sello honrado 🛡 | carta buitre **+** `{aliados}` (si ≥2) |
| **🙈 nunca al cliente** | el reparto completo, roles ajenos, nº de buitres, sub-rol Vigía ajeno | roles ajenos, quiénes son los buitres | roles de los honrados, **quién es el Vigía**, el reparto global |

> El **nº de buitres no se deduce** del reveal: el buitre ve a sus aliados (sabe cuántos son los suyos) pero
> **no** el total de la sala; el honrado no ve nada. (Coherente con "no se muestra el nº de buitres en el
> lobby", S7.)

### E.7 Mini "¿Cómo se juega?" por rol (transversal §0)
Chip plegado junto al título. Strings por rol: **honrado** `ayuda-reveal-honrado` · **vigía** 🔒
`ayuda-reveal-vigia` · **buitre** 🔒 `ayuda-reveal-buitre`. El servidor entrega **solo** la variante del rol
de quien mira (la de buitre/vigía no existe en el cliente de un honrado).

### E.8 Estados, interacciones y accesibilidad
- **Estados:** carta sin voltear (espera tap) · volteada beat 1 · beat 2 (**solo buitre**) · cerrada tras
  [Entendido] (ya no revisitable — reentrar en la sala te lleva a S9).
- **Un solo paso por tap:** cada tap avanza exactamente un beat; para el **buitre**, [Entendido] solo se
  habilita en el **2.º** beat (que no cierre antes de ver a sus cómplices). Honrado y Vigía: un solo tap.
- **Accesibilidad:** la carta es un **botón** con `aria-label` ("Tu carta, toca para girar") y foco; el rol
  se anuncia por **texto** (no solo por icono/color 🛡/🦅); `prefers-reduced-motion` → sin flip (aparece
  revelada); objetivo táctil grande; [Entendido] alcanzable por teclado.

### E.9 Por qué así (nota de diseño)
Un **acto único e irrepetible** hace el reparto solemne y evita que el jugador "repase su carta" como
chuleta (el rol ya vive en el HUD). El **doble tiempo del buitre** separa dos emociones distintas —"soy el
malo" y "¿con quién cuento?"— y da al solitario su gancho de remontada sin spoilearlo. En el **Vigía**, el
**ojo de vigilancia** (emblema protagonista, con el sello de escudo honrado) hace que el rol especial
**destaque** —es el gancho del reveal— mientras el escudo confirma de un vistazo que **su bando es el de los
buenos**: un poder extra, no un tercer bando. *(Antes era la carta honrada + coletilla; quedaba apagado.)*

---

## F. Recon / El Plano (S10) ⏱

### F.1 Propósito y principio rector
La fase de **reconocimiento del golpe**: todos (honrados y buitres) leen el **mismo dossier** ("El Plano") y
responden **5 preguntas por jugador** derivadas de esos datos (`Recon-El-Plano-Generacion.md`). Mide
**comprensión bajo presión**, no cultura general. Diseño en **dos fases** (decisión 2026-10-27):

1. **Estudio — SIN reloj:** El Plano **visible y completo**; lo estudias a tu ritmo y pulsas **[Empezar]**.
2. **Test — con reloj por pregunta:** **5 preguntas seguidas, ~10 s cada una, SIN pausa** entre ellas.
   Durante el test, El Plano pasa a ser un **CAJÓN pull-up** sobre la pregunta a pantalla completa.

El **suelo de ruido** (que honrados fallen ~20–30 %) depende de este ritmo: por eso el test no se pausa y el
feedback **no revela la respuesta** — si pudieras parar a buscar el dato, el sabotaje del buitre quedaría
siempre expuesto.

### F.2 Reveal del golpe — poner en ambiente (antes de estudiar)
**Primer contacto de la ronda** (decisión 2026-10-29): antes de soltar el dossier, una pantalla corta que
**mete en situación** — dice **de qué va el golpe de esta noche**, **qué se busca** y por qué estudiar el
Plano. Es puro ambiente (voz de El Perista), **sin datos que memorizar todavía**: al pulsar
**[Preparar el golpe]** se pasa a la fase de estudio (F.3).

```
┌ Ronda 3 · EL GOLPE DE ESTA NOCHE ····· ¿Cómo se juega? ┐
│                                                        │
│   🌙  EL SERENA IV                                     │
│                                                        │
│  «Mar abierto, un magnate dormido y una caja en el     │
│   camarote de proa. Dentro, el botín de esta noche.»   │
│                          (objetivoDelGolpe, en voz)    │
│                                                        │
│  Lo que buscamos: esa caja. Para llegar hay que        │
│  conocer a la tripulación — quién entra, cuándo y con  │
│  qué llave. Eso es lo que vas a estudiar en El Plano.  │
│                                 (recon-reveal, en voz) │
│                                                        │
│  La banda entra junta: lo que no sepas, lo paga todo   │
│  el mundo.                                             │
│                                                        │
│            [ Preparar el golpe ]  →  F.3               │
└────────────────────────────────────────────────────────┘
```
- **Contenido = por pack + fijo:** el titular y la línea atmosférica salen del **`objetivoDelGolpe` del pack**
  (ya redactado por pack en `../ideation/Contenido-Recon-Packs.md` §4–§5, voz en `Voz-El-Perista.md §5`); la
  línea de "qué buscamos / por qué estudiar" es **copy fijo** `recon-reveal` (5 variantes).
- **Sin dossier aquí:** ni fichas de empleados ni el reloj; **no hay nada que memorizar** — solo tono. El dato
  llega en F.3. (Así el reveal no "regala" estudio ni presiona: estudiar sigue siendo asíncrono.)
- **CTA única:** **[Preparar el golpe]** → F.3 (estudio). No hay [Elegir a quién vigilar] aquí (esa tarjeta
  del Vigía vive en la fase de estudio, F.3, justo antes de [Empezar]).
- **🙈 nada secreto:** el reveal es idéntico para honrado, buitre y vigía; no revela rol, coartada ni nitidez.
- Copy: `recon-reveal`. El botón, `ui.recon.prepararGolpe`.

### F.3 Fase de estudio — El Plano a pantalla completa (sin reloj)
El dossier es **dato estructurado**: 8 empleados con atributos (depto, horarios, planta, talla, clave,
coche, relaciones…) + algunas salas. Se presenta como **fichas tipo dossier** (no párrafo), navegable.

```
┌ EL PLANO · Ronda 3 ·················· ¿Cómo se juega? ┐
│ «El Serena IV. Mar abierto, un magnate dormido y una   │
│  caja en el camarote de proa.»      (objetivoDelGolpe) │
│ Estudia el dossier. Cuando lo tengas, empieza.         │
├─────────────────────────────────────────────────────────┤
│ 👤 Karen Cuilla     Finanzas · planta 4 · entra 06:00   │
│    talla L · clave vantor22 · Seat León gris …7KD        │
│    hija: Lucía · jefa de: Roberto                        │
│ 👤 Roberto Salas    IT · planta 2 · entra 09:00 · …      │
│ 👤 (… 8 empleados …)                                     │
│ 🚪 Salas: Servidores (planta 2) · Archivo (planta 5)     │
├─────────────────────────────────────────────────────────┤
│  [ Elegir a quién vigilar ]   ← SOLO Vigía 🔒 (antes de empezar) │
│  [ Empezar ]  ·  ⏱ deadline para empezar: 5 h 12 m      │
└─────────────────────────────────────────────────────────┘
```
- **[Elegir a quién vigilar]** (tarjeta Vigía 🔒) aparece **antes** de [Empezar] y abre **S15**
  (desplegable). Si no está activado el Vigía, o no eres tú, **no existe** esta tarjeta.
- El **deadline en horas** (asíncrono) es para *empezar*; el reloj por pregunta solo corre **dentro del test**.
- Copy de apertura: `recon-abrir`.

### F.4 Fase de test — pregunta a pantalla completa + cajón del Plano
Cada pregunta ocupa la pantalla; **El Plano se tira hacia arriba** (cajón) para consultarlo **sin salir** de
la pregunta. **5 seguidas, ~10 s c/u, sin pausa.**

```
┌ Pregunta 3/5 · ⏱ 0:07 ·············· ¿Cómo se juega? ┐
│                                                        │
│  ¿Quién conduce el Seat León gris?                     │
│                                                        │
│   ( A )  Karen Cuilla                                  │
│   ( B )  Roberto Salas                                 │
│   ( C )  Marta Venta                                  │
│   ( D )  Luis Prado                                    │
│                                                        │
│  ●●●○○   (progreso de la tanda)                        │
├─────────────────────────────────────────────────────────┤
│  ▲▲▲  tirar para ver EL PLANO  ▲▲▲   ← cajón pull-up    │
└─────────────────────────────────────────────────────────┘
```
- **Selección:** tocar una opción la **bloquea** y da **feedback solo de COLOR** — ✓ **verde** / ✗ **rojo**,
  **sin texto** y **sin revelar la correcta** — y **auto-avanza** a la siguiente (no frena el flujo).
- **Autoenvío:** al contestar/agotar la **5.ª** (o al vencer el deadline) la tanda **se envía sola** —
  **sin botón de envío manual**. Si se agota el timer de una pregunta sin responder → cuenta **fallo** y
  avanza.
- ~~Pregunta especial de la coartada~~ — *retirada 2026-11-08:* la coartada se sortea por **papeletas =
  aciertos** (nada que marcar en el cliente). Algunas noches el recon es **La Combinación** (teclado de alarma
  0–9, feedback por casilla, reloj de 60 s **en la fila de los botones** («[reloj] [Borrar] [Probar]») para
  que no se pierda de vista al acumular intentos; `apps/web/src/screens/game/CodeLockRecon.tsx`). Otras noches
  es **La Huida** (carretera de 3 carriles en canvas, puntos de control arriba, botones ◀ ▶ grandes abajo,
  cuenta atrás de 3 s; `GetawayRecon.tsx` → `Getaway.tsx`).
- Copys: `recon-en-marcha` (al arrancar el test) · `recon-enviar` (al cerrar la tanda).

### F.5 Buitre y Vigía — misma UI, distinto dilema
- **Misma interfaz para todos.** El buitre **no** tiene indicadores extra: su dilema (acertar da botín/
  coartada pero **nitidez** que delata su tajada; fallar esconde pero deja rastro en el Tablón) es **decisión
  suya**, se juega con el dial en S12 — **no aquí**.
- El **Vigía** usa la misma UI de test; lo único propio es la tarjeta **[Elegir a quién vigilar]** de la fase
  de estudio (S15).

### F.6 Qué muestra / qué NUNCA muestra (por rol)
| | Todos (honrado/buitre/vigía) |
|---|---|
| **🌐 / compartido** | El Plano (dossier), idéntico para toda la sala; las **preguntas son por jugador** (misma base, tandas distintas → anti-copia) |
| **🔒 propio** | tu progreso/aciertos de la tanda; (Vigía) la tarjeta de vigilar |
| **🙈 NUNCA al cliente** | `correctAnswer` de cada pregunta · el flag de **pregunta especial** · `reconTeamScore`/umbral de bóveda · el sorteo de coartada (todo se calcula en el servidor y se ve en S16/S19) |

> **No-filtración:** el cliente recibe solo `texto + opcionesBarajadas + timer` (`Recon §8, Paso 4`). El
> feedback de color **no** implica conocer la respuesta correcta: marca únicamente *tu* opción como acierto/
> fallo, y como no revela cuál era la buena, **no se puede filtrar por chat** la solución.

### F.7 Mini "¿Cómo se juega?" por rol (transversal §0)
**honrado** `ayuda-recon-honrado` · **buitre** 🔒 `ayuda-recon-buitre` (habla del dilema nitidez/rastro) ·
**vigía** 🔒 `ayuda-recon-vigia` (recuerda elegir a quién vigilar antes de entrar).

### F.7 Estados, interacciones y accesibilidad
- **Estados:** estudio (sin reloj) · test en curso (pregunta N/5, cajón consultable) · tanda enviada
  (*(auto)*) · **no entró a tiempo** (deadline) → cuenta como fallos esa ronda (copy `error-timeout-recon`).
- **Cajón del Plano:** se abre/cierra con gesto o toque; mientras está abierto, el **timer sigue corriendo**
  (consultar cuesta segundos — por diseño).
- **Accesibilidad:** feedback **nunca solo color** para el estado de respuesta accesible — se refuerza con
  **icono ✓/✗** y `aria-live` ("respuesta registrada"); timer con **texto** ("quedan 7 s"), no solo barra;
  opciones como botones grandes navegables por teclado; el cajón respeta foco y cierra con Esc.

### F.8 Por qué así (nota de diseño)
Separar **estudio (sin reloj)** de **test (contrarreloj, seguido)** respeta "comprensión, no memoria" y a la
vez conserva el **suelo de ruido**: el estudio cubre la lectura, pero el test seguido con 10 s impide
resolver cada pregunta con calma buscando el dato. El **feedback solo-color** da la satisfacción de
saber si acertaste **sin regalar** la respuesta (que en async se filtraría por chat). El **cajón** evita el
split vertical (inútil en móvil) manteniendo el Plano a un gesto.

---

## G. Oferta de reclutamiento (S14) ⚡

### G.1 Propósito y principio rector
La pantalla **privada** que recibe el **honrado objetivo** cuando el **único buitre vivo** decide **reclutar**
en vez de delatar (S13 rama B, jugada **comeback-only y de un solo uso**). Es un **dilema seco**: cambiar de
bando o atenerse a las consecuencias. Llega por push (`push-mensaje-rol`, sin revelar nada).

- **Información mínima (crítico):** el objetivo **solo sabe que le invitan a cambiar de bando**. **No**
  revela **quién** ofrece ni **cuántos buitres** quedan. (Al aceptar, descubre al otro buitre; es natural.)
- **Ventana = hasta el amanecer** de esa ronda (decisión 2026-10-27), **sin contador de minutos**: el
  resultado de la noche solo puede ser *+1 buitre* o *el tentado delatado*. **Sin responder = RECHAZO**.
- Se resuelve en el **amanecer** (S16, paso 2–3 del orden de resolución).

### G.2 Layout — la carta y sus dos consecuencias
Pantalla íntima (eco del reveal de rol), fondo de "mano tendida desde la sombra". **La oferta llega como una
carta sellada (un sobre) que giras con un tap** —mismo lenguaje que el reveal de rol (S8)— y al voltearla
aparece **la invitación** (sin revelar quién ofrece ni cuántos buitres quedan; §G.5). Tras abrirla, las **dos
salidas** y sus consecuencias deben quedar nítidas antes de decidir. *(Flip añadido 2026-10-29, maqueta.)*

```
┌ UNA PROPUESTA ····················· ¿Cómo se juega? ┐
│                                                       │
│  «Alguien de la banda te quiere dentro. Únete…        │
│   o atente a lo que venga.»        (reclutamiento-oferta) │
│                                                        │
│  ── Si ACEPTAS ───────────────────────────────────    │
│   · Te vuelves BUITRE (conclave, picoteas, cobras      │
│     como buitre).                                      │
│   · Esta noche NO cae nadie.                           │
│  ── Si RECHAZAS ──────────────────────────────────    │
│   · Te delatan (salvo que tengas coartada esta noche). │
│   · Sigues cobrando tu parte si ganan los honrados.    │
│                                                        │
│   Tienes hasta el amanecer para decidir.               │
│   (sin respuesta = rechazas)                           │
│                                                        │
│   [ Aceptar — unirme ]        ‹ Rechazar ›             │
└─────────────────────────────────────────────────────────┘
```
- **No hay reloj de minutos**; solo la nota "hasta el amanecer". **[Aceptar]** es la acción primaria;
  ‹Rechazar› secundaria (seca, sin dramatismo).

### G.3 Transición al ACEPTAR — mini-reveal ⚡
Al pulsar **[Aceptar — unirme]** se reproduce un **mini-reveal privado** (eco del reveal de rol): el HUD pasa
a **buitre** y se te muestra tu nuevo compañero.

```
┌ AHORA ERES… ·········································· ┐
│                   ╔══════════════╗                    │
│                   ║   BUITRE     ║  🦅                 │
│                   ╚══════════════╝                    │
│  «Ahora eres un buitre. Tu compañero es El Chófer.     │
│   A partir de esta noche, se pica en equipo.»          │
│                                   (reclutamiento-aceptado) │
│   ‹ Entrar al conclave ›           [ Entendido ] →S9   │
└─────────────────────────────────────────────────────────┘
```
- Revela **al otro buitre** (`{nick}`) porque ya comparten conclave. El HUD queda en modo buitre; en
  próximas noches ve S12/S13.

### G.4 Transición al RECHAZAR — pantalla seca
```
┌ HAS ELEGIDO ··········································· ┐
│  «Has elegido tu bando. Que sea lo que tenga que ser.» │
│                                   (reclutamiento-rechazado) │
│   La delación se resuelve en el amanecer                │
│   (salvo coartada).                     [ Entendido ]  │
└─────────────────────────────────────────────────────────┘
```
- **Sin spoiler de resultado:** no se le dice si tiene o no coartada; lo sabrá (o no) en el amanecer
  (si la coartada bloquea, le llega el beat privado "intentaron incriminarte", S16).

### G.5 Qué muestra / qué NUNCA muestra
| | El honrado objetivo (🔒 — solo él ve esta pantalla) |
|---|---|
| **🔒 propio** | la oferta, las dos consecuencias, el CTA; al aceptar, el `{nick}` del compañero |
| **🙈 NUNCA al cliente** | **quién** ofrece · **cuántos buitres** quedan · si tiene **coartada** esta noche · que es una jugada de "último buitre" · el estado `Reclutamiento` (offered/accepted/rejected) de cara a terceros |

> La pantalla **no existe** en el cliente de nadie más (ni del buitre que ofrece: él ve su propio conclave).
> Nada de esto es público durante la partida; **todo** (incluidos los **intentos rechazados**) va al
> Expediente (§C.5 "La verdad").

### G.6 Mini "¿Cómo se juega?" (transversal §0)
Variante única del objetivo: **`ayuda-reclutamiento-honrado`** (explica las dos salidas y que cobra igual si
los honrados ganan). No hay variante buitre/vigía aquí: solo el honrado objetivo ve S14.

### G.7 Estados, interacciones y accesibilidad
- **Estados:** oferta pendiente (abierta) · aceptada (→ mini-reveal → HUD buitre) · rechazada (pantalla
  seca) · **sin respuesta al amanecer** → se trata como rechazo (*(auto)*; el jugador puede no haber abierto
  la pantalla — el resultado le llega en S16).
- **Decisión irreversible:** una vez aceptas o rechazas, no hay vuelta (coherente con "un solo uso" y con la
  resolución de la noche).
- **Accesibilidad:** las dos consecuencias etiquetadas con **texto** (no solo color); CTA primario/secundario
  con jerarquía clara; el mini-reveal respeta `prefers-reduced-motion`; bando por **icono + texto** (🦅
  "buitre").

### G.8 Por qué así (nota de diseño)
Dar **solo la elección y sus consecuencias**, sin decir quién ofrece ni cuántos quedan, mantiene la paranoia
intacta (el objetivo no puede deducir el estado de la partida desde la oferta). La **ventana hasta el
amanecer** quita el estrés de un cronómetro que no aporta (el resultado no cambia por llegar antes) y encaja
con el ritmo asíncrono. El **mini-reveal al aceptar** reusa el lenguaje visual del S8 para que el cambio de
bando **se sienta** tan ceremonioso como el reparto original.

---

## H. Amanecer / Resultado (S16) ⚡

### H.1 Propósito y principio rector
El **momento de mayor carga dramática**: El Perista cuenta la noche. Mezcla **verdad pública (🌐)** con
**beats privados (🔒)** si te tocan. Diseño de **narración híbrida** (decisión 2026-10-27):

- **Reveal por fases la 1.ª vez** (tap para avanzar): "Amanece…" → **Bloque 1** (botín/déficit) → **⚡ Bloque
  2** (quién cayó y su bando) → **Bloque 3** (tus beats privados 🔒, al cierre). En **revisitas** del mismo
  amanecer, **parte estático** (sin animación) para consultar rápido.
- **Catch-up asíncrono:** el amanecer en vivo es **siempre el de la ronda actual**; los anteriores **no se
  re-dramatizan** → se consultan en el **Tablón (§A, Línea del tiempo)**. Si te saltaste rondas, aviso
  `amanecer-resumen-perdido`.
- **El servidor resuelve la noche en precedencia fija** (confidente → reclutamiento → resultado del
  reclutamiento → delación) antes de componer el relato; el jugador solo ve el **resultado narrado**.

### H.2 Estructura — tres bloques en secuencia
```
┌ AMANECE · Ronda 3 ················· ¿Cómo se juega? ┐
│  «Amanece. Recuento.»            (amanecer-abrir)      │
│                              ‹ toca para seguir ›      │
├─────────────────────────────────────────────────────────┤
│ ▌ BLOQUE 1 — EL BOTÍN  (🌐 igual para TODOS)           │
│   nítida:  «Faltan 240 del botín. Alguien metió        │
│            el pico — y con este plano, se nota.»        │
│            (amanecer-deficit-visible)                   │
│   a ciegas: «Falta ▓¿?▓. Con ese plano, cualquiera     │
│            sabe cuánto.»    (amanecer-deficit-a-ciegas) │
│   Botín acumulado: ~3.300                               │
│                              ‹ toca para seguir ›  ⚡    │
├─────────────────────────────────────────────────────────┤
│ ▌ BLOQUE 2 — ¿QUIÉN CAYÓ?  (🌐)   ⚡ reveal de bando    │
│   (una de las variantes de la tabla H.4)                │
│                              ‹ toca para seguir ›       │
├─────────────────────────────────────────────────────────┤
│ ▌ BLOQUE 3 — SOLO PARA TI  🔒  (sobre lacrado)         │
│   (0, 1 o varios beats privados según te toque — H.5)   │
├─────────────────────────────────────────────────────────┤
│  [ Ir al tablón ]   [ Al ajuste ]  (si hay)   ⏱ ack     │
└─────────────────────────────────────────────────────────┘
```

### H.3 Bloque 1 — El botín y el déficit (🌐, idéntico para todos)
- **Bóveda nítida (recon bueno):** magnitud **exacta** — "faltan {n}" (`amanecer-deficit-visible`).
- **Bóveda a ciegas (recon malo):** el hueco se pinta **EMBORRONADO / con interrogante** — "falta **▓¿?▓**",
  no un número (`amanecer-deficit-a-ciegas`). Se *ve* que la bóveda guardó el secreto.
- **Nunca por persona**, en ninguno de los dos casos (línea roja).
- **El buitre ve exactamente este mismo Bloque 1** (magnitud, nunca por persona): **no** recibe beat privado
  extra sobre su tajada — su riesgo lo lee en el **medidor de calor** (S12/S9), no aquí.

### H.4 Bloque 2 — ¿Quién cayó? (🌐) — variantes
Toda eliminación **revela el bando** del caído (regla uniforme); **nunca** el sub-rol Vigía (sigue 🙈 hasta
el Expediente) ni los **autores** de la delación.

| Caso | Qué se muestra (🌐) | Copy |
|---|---|---|
| **Delación con éxito** | "La poli se llevó a {nick}: era **HONRADO**. Alguien habló." (siempre honrado) | `amanecer-delacion-exito` |
| **Delación bloqueada por coartada** | "Hoy no cae nadie." (+ beat privado al objetivo en Bloque 3) | `amanecer-coartada-bloquea-publico` |
| **Confidente caza a un buitre** ⚡ | "El confidente cantó: {nick} era **BUITRE**." → **se SALTA el AJUSTE (S17)** | `amanecer-confidente-caza-buitre` |
| **Reclutamiento aceptado** | "Noche tranquila, no cayó nadie." (nadie sabe que hubo captación) | `amanecer-nadie-cae` |
| **Reclutamiento rechazado** | igual que delación con éxito (cae quien rechazó) o bloqueada (si tenía coartada) | `amanecer-delacion-exito` / `-coartada-bloquea-*` |
| **Noche en blanco** | "Nadie cayó esta noche." | `amanecer-nadie-cae` |

### H.5 Bloque 3 — Beats privados 🔒 (intercalados al cierre)
Se abren **al cierre del relato**, como **sobre lacrado que solo tú ves** (no en tarjeta aparte). El público
puede leer "no cayó nadie" mientras tú lees "casi te cantan". Pueden aparecer **0, 1 o varios** según te toque:

| Beat | Para quién | Copy |
|---|---|---|
| **Te detienen** | el detenido (honrado o buitre) → estado "fuera" en S9/S22. Si buitre cazado por **confidente**, pierde fracción `f` del alijo; por delación/voto conserva alijo íntegro | `amanecer-te-detienen` |
| **Por los pelos** | buitre cuya tirada del confidente acertó **pero se cazó a otro** (máx. 1/ronda); empuja a enfriarse | `amanecer-confidente-por-los-pelos` |
| **Coartada te salvó** | objetivo de una delación bloqueada por coartada ("intentaron incriminarte, no sabes quién") | `amanecer-coartada-bloquea-privado` |
| **Informe del Vigía** (ex-S18) | el Vigía 🔒: **"{nick} PICOTEÓ"** (culpa fiable) · **"{nick} no picoteó"** (no descarta) · **"n/a"** (el objetivo cayó/abandonó antes) | `vigia-informe-picoteo` / `vigia-informe-limpio` / (n/a) |

> **S18 eliminada:** el informe del Vigía **es** este beat, ya no una pantalla aparte. El Vigía decide **si**
> y **cómo** usarlo en el ajuste (S17), asumiendo el riesgo de que lo delaten. Todo va al Expediente.

### H.6 Qué muestra / qué NUNCA muestra (por rol)
| | Honrado | Vigía | Buitre |
|---|---|---|---|
| **🌐 público** | Bloque 1 (magnitud) + Bloque 2 (quién cayó + bando) | igual | **mismo** Bloque 1 y 2 que todos |
| **🔒 propio** | beats que le tocan (detenido, coartada) | + **informe de vigilancia** | beats que le tocan (detenido, **por los pelos**) |
| **🙈 NUNCA al cliente** | déficit **por persona**, tajada de nadie, roles de vivos, sub-rol Vigía ajeno, autores de delación, el conclave | ídem (su informe es solo del suyo) | ídem; y **no** recibe su tajada "cantada" ni déficit por persona |

### H.7 Mini "¿Cómo se juega?" por rol (transversal §0)
**honrado** `ayuda-amanecer-honrado` · **buitre** 🔒 `ayuda-amanecer-buitre` · **vigía** 🔒
`ayuda-amanecer-vigia` (**incluye** la pista de revisar el informe de vigilancia; es el anclaje del antiguo
`ayuda-informe-vigia`).

### H.8 Estados, interacciones y accesibilidad
- **Estados:** 1.ª vista = **reveal por fases** (tap avanza bloque a bloque) · revisita = **estático** ·
  catch-up = aviso `amanecer-resumen-perdido` + enlace al Tablón · tras el amanecer, **comprobación de fin**
  (auto) → puede saltar a S23.
- **Acciones:** **[Ir al tablón]** (S19) · **[Al ajuste]** (solo si hay S17 esta jornada — **no** aparece si
  el confidente cazó) · ⏱ ack / temporizador corto → siguiente fase.
- **Accesibilidad:** el déficit "a ciegas" **no** se comunica solo por el emborronado visual — lleva el
  **texto "falta ¿?"** (`aria`); bando por **icono + texto** (🦅/🛡); el reveal por fases respeta
  `prefers-reduced-motion` (aparecen los tres bloques sin animación de transición); los beats privados son
  región `aria-live` al abrirse.

### H.9 Por qué así (nota de diseño)
La **narración híbrida** exprime el golpe dramático la primera vez sin castigar las revisitas (juego async: se
vuelve mucho al amanecer). El **déficit emborronado** comunica "a ciegas" *mostrándolo*, sin filtrar magnitud.
Los **beats privados intercalados** crean la asimetría que define el juego —todos leen lo mismo en público,
pero cada uno guarda su sobre— y meter ahí el **informe del Vigía** (en vez de una pantalla aparte) refuerza
que es información **tuya y arriesgada**, no un parte oficial. Que el **buitre no reciba susurro extra** evita
sobre-informar: que ate el cabo él solo con su medidor de calor.
