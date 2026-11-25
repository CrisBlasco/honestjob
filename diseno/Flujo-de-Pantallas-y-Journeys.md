# Flujo de pantallas y journeys — *An Honest Job*

> **Qué es esto:** el mapa completo de pantallas de la PWA, los botones/opciones de cada una y
> **todas las bifurcaciones de flujo** (logeado/no logeado, con/sin Vigía, con/sin delación, con/sin
> reclutamiento, reclutamiento aceptado/fallado, recon bueno/malo, confidente que caza, etc.).
>
> **Para:** el frente de diseño (`diseno-marca`) y luego `frontend-pwa`. Es el guion de UX previo a
> los wireframes de arte (briefing §8). **No** es arte final ni copy final: marca **estructura, estados y
> transiciones**. El copy de ejemplo está en la voz de **El Perista** solo como orientación.
>
> **Fuentes:** `../Decisiones.md` (verdad), `../ideation/Guia-Rapida-Como-Se-Juega.md`,
> `../ideation/Mecanica-Huella-Confidente.md`, `../tecnico/Traidores-Online-Diseno.md §6.3–6.6`
> (máquina de estados, entidades, `serializeFor`), `./Briefing-Identidad-y-Marca.md` (tono/pantallas).
>
> Fecha: 2026-10-26.

---

## 0. Convenciones de este documento

- **Visibilidad** (del modelo de datos, `tecnico §6.4`): 🌐 público · 🔒 privado (solo su dueño) ·
  🙈 secreto de servidor (no se serializa a ningún cliente hasta el Expediente). **Regla de oro:** si un
  dato es 🙈, la pantalla del cliente **no lo recibe** (`serializeFor`), no es que esté oculto en el DOM.
- **[Botón]** = acción primaria · **‹Botón›** = secundaria/enlace · *(auto)* = lo hace el servidor sin UI.
- **⚡** = momento emocional de alta carga (briefing §8). **⏱** = pantalla con cuenta atrás de fase.
- **Async:** el juego va por **dos ventanas por ronda** —**NOCHE** (recon → golpe) y **DÍA** (amanecer →
  ajuste)—, 30 min–1 día cada una. Casi todas las pantallas se alcanzan desde el **Hub "¿Qué me toca
  AHORA?"** y por **notificación** (push/email). Cada ventana se cierra cuando **todos actúan** o **vence
  la DO Alarm**. El **tablón** se puede consultar siempre (salvo en el lobby).
- **Mini "cómo se juega" por rol (en TODAS las pantallas):** un ayudante breve y plegable, **role-aware**
  (`serializeFor`), que recuerda qué es la pantalla y qué busca tu bando aquí. Spec en
  `Wireframes-Pantallas-Clave.md §0`; decisión en `Decisiones.md §1`.

### Configuración del ejemplo (partida de 8 jugadores)

Para poder mostrar **todos** los casos, la partida de ejemplo usa:

- **8 jugadores**, **Vigía: ACTIVADO** → por la tabla de equilibrio (N=8) hay **2 Buitres** y **6
  Honrados** (uno de los honrados es el Vigía). *(Con Vigía desactivado serían 1 Buitre / 7 Honrados;
  ese caso se anota como variante.)*
- **Duración de fase:** 8 h por **ventana** (una ronda = NOCHE + DÍA). **Cuadrillas:** desactivadas (MVP →
  una sola cuadrilla = toda la banda; el déficit es solo **magnitud**, nunca por persona).

---

## 1. Mapa de pantallas (índice)

```
ONBOARDING
  S0  Landing / Entrada (El Perista)
  S1  Crear partida — configuración (wizard)
  S2  Identidad del host (email + nick)
  S3  "Revisa tu correo" (magic link enviado)
  S4  Verificación del magic link (al abrir el enlace)
  S5  Unirse por enlace/código (invitado)
  S6  Identidad del invitado (según tenga cuenta o no)

SALA
  S7  Sala de espera (lobby)
  S8  Asignación de rol (reveal privado)  ⚡

NÚCLEO (se repite cada ronda)
  S9  Hub "¿Qué me toca AHORA?"
  S10 Recon / El Plano (trivia)
  S11 La Bóveda — aportar (honrado)        ⚡
  S12 La Bóveda — aportar + picotear (buitre) + Conclave  ⚡
  S13 Conclave: elegir delación / reclutar
  S14 Oferta de reclutamiento (al honrado objetivo)  ⚡
  S15 Vigía: elegir a quién vigilar
  S16 Amanecer / Resultado  ⚡  (incluye el informe privado del Vigía 🔒)
  S17 Ajuste de cuentas (debate en vivo + voto público)  ⚡
      (S18 eliminada: el informe del Vigía es ahora un beat privado de S16)

TRANSVERSALES
  S19 Tablón del detective
  S20 Chat (general / conclave)
  S21 Perfil / ajustes / notificaciones
  S22 Estados de borde (detenido, expulsado, abandono, reconexión)

CIERRE
  S23 Fin de partida  ⚡
  S24 Expediente (el gran reveal + ranking)  ⚡
```

Diagrama global de estados (coincide con `tecnico §6.3`):

```
S0 Landing
  ├─ Crear → S1 config → S2 identidad → S3 correo → S4 verifica → S7 Lobby (host)
  └─ Unirse → S5 código → S6 identidad → S7 Lobby (invitado)

S7 Lobby ──[host: Empezar]──> (roles asignados en secreto) ──> ciclo:

   ┌────────────────────────────────────────────────────────┐
   │  [1ª noche] S8 Reveal de rol ─> S10 RECON ─> S11/S12 NOCHE ─> (resolución) ─> S16 AMANECER │
   │                                        │                  │
   │           ┌── confidente cazó a alguien ─> (se SALTA S17) ─┤
   │           └── si no ───────────────────> S17 AJUSTE ──────┘
   └───────────────────────── (bucle) ──────────────────────────┘
                              │
       fin (no quedan buitres · todos vivos buitres · quedan 2 vivos)
                              ▼
                        S23 Fin ─> S24 Expediente
```

---

## 2. ONBOARDING

### S0 — Landing / Entrada

Primera pantalla. Marca + promesa en una línea (voz Perista: *"Una banda. Un botín. Ningún
amigo."*).

| Zona | Elementos / botones |
|---|---|
| Principal | **[Crear partida]** · **[Unirme con código]** · [Clasificación] · **[¿Cómo se juega?]** (→ guía `/como-se-juega`, 2026-11-12) |
| Si hay sesión activa | **[Mis partidas]** (lista de salas activas con "te toca a ti" destacado) · avatar/nick |
| Si NO hay sesión | ‹Ya tengo cuenta — entrar› (abre S6 modo login por email) |
| Pie | ‹Cómo se juega› (tutorial) · ‹Términos› · ‹Privacidad› (RGPD) · **sin selector de idioma** (auto por locale del navegador: `es*`→ES, resto→EN) |

**Ramas:** logeado → ve "Mis partidas"; no logeado → solo crear/unirse/entrar. Abrir un **enlace de sala**
directamente salta a **S5/S6** (no pasa por S0).

---

### S1 — Crear partida (configuración)

Wizard corto, móvil. El host configura la sala **antes** de identificarse.

| Campo / control | Opciones | Nota |
|---|---|---|
| Nombre de la sala | texto (p. ej. "El golpe del jueves") | opcional; default generado |
| Duración de fase ⏱ | **5 min · 10 min · 15 min · 1 h · 4 h · 8 h** (default **10 min**) | define la cadencia async; mín. 5 min (presets, no selector libre). En **dev** se añade un preset de **2 min** (nunca en producción). *(v2, 2026-11-05 — ver `Decisiones.md §1`.)* |
| **Vigía** | **On / Off**, **solo desde N≥8** (en 5–7 el control sale **desactivado**: "no disponible en bandas pequeñas"). Etiqueta por tramo: opcional (8–11) · recomendado (12–20) | al activarlo, el panel de buitres se actualiza (ver abajo) |
| Buitres | **(auto, solo lectura)** — de la tabla (`Configuracion-Equilibrio-MVP §2`) por N y Vigía | p. ej. N=8 sin Vigía → 1, con Vigía → 2; N=12 → 2 / 3; N=20 → 4 / 5 |
| Avanzado ‹desplegable› | diales de balance (ocultos por defecto) | valores por defecto del motor-reglas; el **desempate es regla fija** (2ª vuelta + azar), no configurable |

Botones: **[Crear sala]** · ‹Cancelar›. Nota informativa: *"Te pediremos un correo para guardarte la sala
y poder avisarte cuando te toque."*

> **Config del host en asíncrono (decidido 2026-10-28):** las únicas elecciones reales del host son
> **Duración de fase** y **Vigía On/Off**; el **nº de Buitres es automático** (tabla, solo lectura) y los
> diales avanzados usan defaults del motor. Una versión **síncrona** futura podrá exponer más control según el
> lobby. *(Ver `Decisiones.md §1` "Asignación de roles (capa 2)".)*

**Rama con/sin Vigía:** aquí se decide. Afecta a S8 (hay o no rol Vigía), a S15/S18 (pantallas de Vigía
existen o no) y al nº de buitres del ejemplo.

---

### S2 — Identidad del host

Tras **[Crear sala]**, si el host **no tiene sesión**:

| Campo | Nota |
|---|---|
| **Email** 🔒 | login sin contraseña (magic link) + avisos de respaldo |
| **Nickname** 🌐 | **nombre público en partida** (elegido al registrarse); no hay alias aparte. *(Avatar por jugador: futuro.)* |
| Casillas (**solo en el alta**) | ☑ Acepto términos y privacidad (RGPD) — **obligatoria**, bloquea **[Crear cuenta]** · ☑ (opcional) avísame por email. Se guardan en la **cuenta** (versión + fecha); quien ya tiene cuenta no las ve. *(Age gate / edad mínima: lo define `legal-privacidad`, también una sola vez en el alta.)* |

Botones: **[Crear cuenta]** · ‹Ya tengo cuenta› (si reconoce email → S4 login).

> **Verificación antes de entrar (unificada host/invitado, 2026-10-27):** al host se le **envía el magic link
> ANTES de** entregarle el enlace de la sala para compartir → va a **S3** y vuelve verificado (S4). Es el
> **mismo** principio que para los invitados: **nadie accede sin verificar** (ya no hay verificación diferible).

---

### S3 — "Revisa tu correo" (magic link enviado)

Pantalla de espera. Voz Perista: *"Te mandé un sobre. Ábrelo y la sala es tuya."*

| Elemento | Acción |
|---|---|
| Texto | "Enlace enviado a **c\*\*\*@gmail.com**. Ábrelo para activar tu sala." |
| **[Abrir mi correo]** | deep-link al cliente de correo |
| ‹Reenviar enlace› | con cooldown (p. ej. 60 s) |
| ‹Cambiar de correo› | vuelve a S2 |

**Estado de la sala:** creada en `RoomIndex` (status `lobby`), pero **el enlace de compartir aún no se
muestra** hasta verificar (per decisión §S2). Si el host cierra, al volver a S0 y re-entrar por el magic link
retoma aquí/lobby.

---

### S4 — Verificación del magic link

Se llega **al abrir el enlace del correo** (host o invitado con cuenta). El servidor valida el token
(un solo uso, caducidad corta — formato a fijar en `Pendientes.md §6.5`).

- **Éxito (host):** `emailVerified = true`, sesión creada → **S7 Lobby** del host, **ya con el enlace/código
  de compartir visible**. Toast: *"Verificado. Reparte el código."*
- **Éxito (invitado con cuenta):** → **S7 Lobby** de esa sala (o S6→join si el enlace era de login genérico).
- **Enlace caducado/usado:** pantalla de error con **[Enviar uno nuevo]**.
- **Multi-dispositivo:** verificar desde otro móvil añade dispositivo; desbloquea Web Push allí.

---

### S5 — Unirse por enlace / código (invitado)

Dos entradas: abrir el **enlace de sala** (trae el código embebido) o **[Unirme con código]** desde S0.

| Elemento | Nota |
|---|---|
| Campo **código de sala** | 6 caracteres; si vino por enlace, precargado y validado |
| Tarjeta de sala | nombre, nº jugadores actuales/esperados, duración de fase, Vigía sí/no, host (nick) |
| **[Entrar a la sala]** | valida que esté en `lobby` y no llena |
| Errores | "sala llena" · "la partida ya empezó" · "código no existe" (errores secos; sin lista de espera, sustituciones ni acceso de mirones externos en el MVP) |

Tras validar → **S6**.

---

### S6 — Identidad del invitado

Se adapta a si **ya tiene cuenta** o no. El servidor detecta por sesión activa o por email introducido.

**Rama B — invitado CON cuenta y TOKEN VÁLIDO (sesión activa):**
- Reconocido: muestra su nickname guardado (**global**, el de su cuenta; no se cambia por partida).
- **[Unirme como ‹Nick›]** → **S7** en **un toque**. Sin fricción.

**Rama B' — tiene cuenta pero el TOKEN CADUCÓ / sin sesión aquí (otro móvil):**
- Introduce **email** → **magic link** → **S4** (verifica) → entra a **S7**. **Verifica antes de entrar**
  (no hay acceso en diferido).

**Rama C — invitado SIN cuenta (alta nueva):**

| Campo | Nota |
|---|---|
| **Nickname** 🌐 | obligatorio; es el **nombre público en partida** |
| **Email** 🔒 | obligatorio; **se verifica ANTES de entrar** (magic link → S4) |
| Casillas (**solo en el alta**) | ☑ términos/privacidad (**obligatoria**) · ☑ (opc.) avisos email. Ligadas a la **cuenta**, no a la partida. |

Botón: **[Crear cuenta y verificar]** → se envía el magic link → **S3 "revisa tu correo"** → al abrirlo
(**S4**) entra a **S7**. **Nadie juega sin verificar.**

> **Flujo unificado host/invitado (decidido 2026-10-27):** **todos verifican el correo ANTES de entrar** al
> juego (primero reciben el mail, luego acceden). Quien ya tiene **token válido** entra directo; quien lo
> tiene **caducado** (o no tiene cuenta) verifica primero. **Se descarta la verificación diferible**
> ("jugar ya, confirmar luego"): dejaba jugadores sin validar dentro de una partida en curso.

---

## 3. SALA

### S7 — Sala de espera (Lobby) ⏱(no)

El punto de reunión. Se refresca por polling (y push cuando entra gente).

| Zona | Elementos |
|---|---|
| Barra superior | «Sala de espera» · **«?»** que reabre la **intro del juego** (2026-11-12) |
| **Intro del juego** | Hoja **«Cómo funciona el juego»** con 4 puntos, que se **abre sola al entrar** salvo «No volver a mostrar» (por dispositivo). Neutra, igual para todos. Detalle: `Explicar-El-Juego.md §5.9` |
| Cabecera | Nombre de la sala · **código grande** · **[Compartir enlace]** (copia/na­tivo share) · estado "Esperando banda (5/8)" |
| Lista de jugadores | avatar + nick de cada uno; marca **(host)**; "conectado/esperando"; placeholders para huecos libres |
| Resumen de reglas | duración de fase, Vigía sí/no. **El nº de buitres NO se muestra** (MVP): solo "la banda tendrá topos" — mantiene la intriga y no simplifica la deducción |
| **Acciones del host** | **[Empezar partida]** (habilitado desde **5 jugadores**; aviso si faltan) · **‹Cerrar la sala›** (discreto; **confirmación** porque afecta a toda la banda) — cierra la sala en el lobby y **libera a todos** |
| Acciones del jugador | **‹Salir del lobby›** (no-host): abandona; **la sala sigue** para el resto y él queda libre para crear/unirse a otra. *(El nick se edita en el perfil S21, es global.)* |
| Pie | ‹Cómo se juega› |

**Notificación** al pulsar Empezar: a todos *"La sala va a empezar"*. El aviso real (Web Push + email) es la
capa transversal de notificaciones; **unirse y ser avisado del arranque están desacoplados** (modelo async):
el invitado se une cuando quiere (aparece en la lista por polling) y recibe el aviso cuando el host empieza.

**Ramas:** host vs jugador (botonera distinta). El host **siempre juega** (no hay modo árbitro).

**Diálogo "El Vigía necesita más manos" (D-S7-vigia, decidido 2026-10-30).** El Vigía solo es válido con
**`LOOKOUT_MIN_PLAYERS` = 8** jugadores (con 5–7 la tabla de roles lo prohíbe). Si el host configuró el
**Vigía ON** y pulsa **[Empezar partida]** teniendo **menos de 8** (hoy 5–7), en vez del error rojo salta un
**Dialog** (shadcn) en voz de El Perista que le deja elegir:
- **[Seguir esperando]** (primario, seguro) → cierra el diálogo, **no** empieza, mantiene el Vigía y sigue
  esperando a que entre más gente.
- **[Quitar el Vigía y empezar]** (secundario, `variant="outline"`) → **desactiva el Vigía** (`lookout = off`)
  y **arranca la partida** ya.
- **Copy** (`ui.lobby.vigiaDialogo*`, ver `i18n-Strings.md §13.4`):
  - Título: *"El Vigía necesita más manos"*.
  - Cuerpo: *"El Vigía solo tiene ojo con una banda de **{min}** o más; ahora sois {n}. O esperas a que
    lleguen los que faltan, o lo dejas fuera y damos el golpe ya."* (`{min}` = 8; `{n}` = manos actuales).
- **No-filtración:** el texto solo habla de **tamaño de banda**; no menciona ni insinúa buitres, ni el nº de
  topos, ni nada de roles ocultos (igual que el resto de S7).
- **Primario = esperar** por ser la opción **no destructiva** que respeta la intención original (jugar con
  Vigía); quitar el Vigía es un cambio de reglas, por eso va en secundario `outline` (destructivo-suave, no
  un borrado irreversible → no justifica `destructive`). *Wireframe de componente: reusa el patrón de
  `Account.tsx` (título + descripción + footer de dos botones), invirtiendo el énfasis.*

> **Nota (2026-10-28):** se retiran del lobby **‹Editar configuración›, ‹Expulsar jugador›, ‹Cerrar sala›** y
> **‹Salir de la sala›**, y el **slider de "Nº de jugadores"** de S1. Son afordancias de gestión *en vivo* que
> no encajan en el juego **asíncrono** de este MVP; el backend (DO) solo expone `create/join/start/view`. La
> config del host se fija **solo al crear** (duración + Vigía) y el **N real se deriva** de quién se une. La
> gestión de **abandonos post-arranque** sigue abierta (ver `Pendientes.md §5`), aparte de esto.
>
> **Actualización (2026-11-05):** se **reintroducen, SOLO en el lobby** (antes de arrancar), **‹Cerrar la sala›**
> (host) y **‹Salir del lobby›** (jugador no-host). No contradice la nota anterior: lo que se retiró era gestión
> *en vivo* (editar config / expulsar / cerrar *con la partida empezada*); esto es **ciclo de vida del lobby**
> para cuando no se junta gente. El DO ahora expone además `leave`/`close` (solo en `lobby`). **Cerrar** libera
> a toda la banda (índice D1 → `closed`, estado del DO borrado; el resto lo detecta por polling → vuelve al
> inicio y olvida la sala activa). **Salir** quita solo a ese jugador (la sala sigue). *(Ver `Decisiones.md §1`
> "Lobby: cerrar sala / abandonar".)*

---

### S8 — Asignación de rol (reveal privado) ⚡

Transición `ROLE_ASSIGNMENT` (automática). Cada jugador ve **solo su** carta. El reparto es 🙈 en el servidor;
`serializeFor` solo envía a cada uno su rol.

**Puesta en escena (decidido 2026-10-27):**
- **Reveal animado, una sola vez:** carta **boca abajo → tap para voltear** (pequeño suspense). **No
  revisitable:** tras **[Entendido]** tu **rol vive en el HUD (S9)/perfil**; los buitres re-consultan a sus
  cómplices en el **Conclave (S13)**, no aquí. (El "memoriza" de los copys es sabor, no obligación.)
- **Reveal en DOS TIEMPOS para el buitre** (ver rama abajo).
- **El Vigía es UNA sola carta de honrado** con un 2.º beat *"y además… el Vigía"* (no carta aparte): refuerza
  que su bando es honrado.
- **No-filtración (crítico):** `serializeFor` envía a cada uno **solo su** carta; la lista de aliados **solo** a
  buitres; el push es privado y **sin el rol**.

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §E` (layout del acto, las tres variantes de carta,
> el reveal en dos tiempos del buitre y la no-filtración por rol).

**Rama Honrado (no Vigía):**
- Carta: *"Eres **HONRADO**. Da el golpe, cobra tu parte… y descubre quién **picotea**."*
- Objetivo, cómo ganar, recordatorio de que no sabe quién es quién.
- **[Entendido]** → S9.

**Rama Honrado + Vigía:**
- Carta de honrado + **2.º beat** (tap): *"y además eres el **VIGÍA**. Cada noche vigilas a alguien y sabrás si picoteó."*
- Avisa del timing: *"Elegirás a quién vigilar al inicio de cada reconocimiento."*
- **[Entendido]** → S9 (habilita S15 al inicio de la fase RECON de cada ronda).

**Rama Buitre (reveal en dos tiempos):**
- **1.er beat** — carta: *"Eres **BUITRE**. Tajada del botín, delata honrados y no caigas."* ⚡ (`rol-buitre`)
- **2.º beat** (tap):
  - **≥2 buitres:** *"Tus cómplices: {aliados}"* + lista de aliados (aquí, La Viuda y El Chófer se ven) (`rol-buitre-companeros`).
  - **1 buitre (solitario):** *"Esta vez estás solo… de momento."* (sin lista; el Conclave existe pero vacío hasta que recluten) (`rol-buitre-solo`).
- Acceso al **Conclave** (chat secreto) → botón ‹Entrar al conclave›.
- **[Entendido]** → S9.

**Notificación:** privada a cada uno ("tienes un mensaje del Perista"), **sin filtrar el rol** en el push.

---

## 4. NÚCLEO DEL CICLO

### S9 — Hub "¿Qué me toca AHORA?"

**Pantalla ancla** de la experiencia async. Es lo que ve el jugador al abrir la app o tras un push.
Responde de un vistazo: en qué fase estamos, qué se espera de mí, cuánto queda.

| Zona | Elementos |
|---|---|
| Cabecera de ronda | "Ronda 2 · **La Bóveda**" · ⏱ cuenta atrás de la fase · estado banda (vivos/detenidos) · **icono de chat 💬 con badge de no leídos** (abre el chat general como drawer; ver Wireframes §0.2) |
| **Llamada a la acción** | tarjeta grande según fase y rol: **[Contestar el reconocimiento]** / **[Aportar al golpe]** / **[Votar]** / "Ya has actuado ✓ — esperando a la banda (4/7)" |
| Accesos | **Tablón del detective** (S19) — **acceso para todos** (honrados y buitres) · **Chat general** (S20) — **accesible toda la partida desde el 💬 de la cabecera** (overlay/drawer derecho; no saca de la fase) · tu **alijo/mérito** (si buitre ves alijo 🔒; honrado ve su mérito) · tu **probabilidad del confidente** 🔒 (solo buitre) |
| Estado personal | **Vivo** · **Fuera** — con el motivo: *Detenido* (delación/confidente) / *Expulsado* (voto) / *Abandono*. Quien está fuera **sigue viendo la partida** hasta el final (no se le llama "espectador") |
| Pie | perfil/ajustes (S21) |

**Clave de diseño:** el Hub cambia su CTA según el estado de la máquina. Si ya actuaste en esta fase, el
CTA pasa a "esperando" + acceso al Tablón para seguir deduciendo.

---

### S10 — Recon / El Plano (trivia) ⏱

Fase `RECON`. Todos (honrados y buitres) contestan la misma tanda de preguntas sobre el golpe.

**Puesta en escena (decidido 2026-10-27; reveal añadido 2026-10-29):**
- **Reveal del golpe (sin reloj, sin datos):** primer contacto de la ronda — una pantalla corta que **pone
  en ambiente**: de qué va el golpe de esta noche (el `objetivoDelGolpe` del pack) y qué se busca, en voz de
  El Perista. **Nada que memorizar aún.** **[Preparar el golpe]** → fase de estudio. (Wireframe §F.2.)
- **Fase de estudio (sin reloj):** El Plano se abre **visible y completo**; estudias el dossier a tu ritmo y
  pulsas **[Empezar]** cuando quieras. (El *cuándo* sigue siendo asíncrono: hay un deadline en horas para
  empezar; el reloj por pregunta solo corre dentro del test.)
- **Fase de test:** las **5 preguntas van seguidas**, cada una con **~10 s** (sin pausa entre ellas; si
  pudieras parar, buscarías datos con calma y se rompe el suelo de ruido). La pregunta ocupa la pantalla y
  **El Plano queda como cajón** (se tira hacia arriba para consultarlo sin salir de la pregunta).
- **Feedback por pregunta = solo COLOR** (✓ verde / ✗ rojo): **sin texto** y **sin revelar la correcta** (el
  dato está en el plano; revelarla regalaría aprendizaje y se filtraría por chat en async). No frena el flujo.

| Elemento | Nota |
|---|---|
| Progreso | "Pregunta 3/5" + cuenta atrás ~10 s |
| Pregunta + opciones | respuesta única. *(Desde 2026-11-08 no hay pregunta especial: la coartada se sortea por **papeletas = aciertos**; y algunas noches el recon es **La Combinación** o **La Huida** en vez de la trivia — `Decisiones.md §1`.)* |
| Selección | tocar una opción la **bloquea** (feedback de color) y **auto-avanza**; el resumen de aciertos por jugador va al Tablón/amanecer |
| Envío | **automático** al contestar/agotar la 5ª (o al vencer el deadline) — sin botón de envío manual |
| Si no entra a tiempo | *(auto)* cuenta como fallos esa ronda (afecta a su mérito-recon y al umbral de visibilidad) |

**Tensión de rol (no es UI distinta, es decisión del jugador):**
- **Honrado:** quiere acertar (más botín, opción a coartada, bóveda nítida).
- **Buitre:** dilema — acertar da botín/coartada pero **nitidez** delata su tajada; fallar esconde pero
  deja rastro en el tablón si se pasa. El dial de ese dilema lo vive en S12, no aquí.

**Vigía:** el Vigía **elige a quién vigilar al inicio del RECON de cada ronda** (misma mecánica en todas las
rondas, sin caso especial) → aquí aparece la tarjeta **[Elegir a quién vigilar]** (abre S15).

**Resolución (auto):** el servidor calcula `reconTeamScore` 🌐, el incremento de botín, si la **bóveda queda
a ciegas** (`bovedaBlind` según `umbral = m·T/N`) y **sortea la coartada** 🙈 entre quienes acertaron la
especial. Nada de esto se muestra aún (va al Amanecer/Tablón).

#### Variantes de resultado del recon (se ven en S16/S19)
- **Recon BUENO** (pocos fallos < umbral) → **bóveda nítida**: el déficit del Amanecer será casi exacto → la
  tajada se nota.
- **Recon MALO** (fallos ≥ umbral) → **bóveda a ciegas**: el Amanecer mostrará el déficit como incierto/oculto
  → se pudo picotear sin que se note.
- **Coartada:** o bien **alguien** recibió una coartada para esta noche (🙈, ni el agraciado sabe que "era la
  especial"; solo sabe que **tiene** coartada), o **nadie la acertó → esta noche no hay coartada**.

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §F` (fase de estudio sin reloj, test de 5
> preguntas seguidas con el cajón del Plano, feedback solo-color y autoenvío).

---

### S11 — La Bóveda: aportar (HONRADO) ⚡ ⏱

Fase `NOCHE`, vista de honrado.

| Elemento | Nota |
|---|---|
| Escena | la caja/bóveda; tu parte a aportar (fija) |
| **[Aportar mi parte]** | confirma; el honrado no decide cantidad |
| Si no entra a tiempo | *(auto)* el Perista aporta su parte **completa** por él → nunca perjudica el golpe |
| Tras aportar | "Hecho. Vuelve al amanecer." → S9 en modo espera |

No hay dial de tajada, ni conclave, ni delación. El honrado **no ve** nada 🙈 (ni quién tajada, ni el conclave).

---

### S12 — La Bóveda: aportar + PICOTEAR (BUITRE) + Conclave ⚡ ⏱

Fase `NOCHE`, vista de buitre. Reúne tres acciones.

| Elemento | Nota |
|---|---|
| **Dial de tajada** 🔒 | control 0 → **tope** (el tope sale de la matemática del balance). Muestra tu **alijo acumulado** y el **medidor del olfato del confidente** 🔒 (detalle en `Wireframes §B`) |
| **Medidor del confidente** 🔒 | tres piezas (`Mecanica-Huella-Confidente §2.3`): (1) **la probabilidad de esta noche sube en vivo con el dial** (*"si te llevas X → Y %"*); (2) **línea de pronóstico del enfriamiento** (*"si no robas → mañana baja al Z %"*) — el **calor se enfría −50 % por noche** sin picotear; (3) **rastro de iconos** de las últimas noches (🪙 tajada · · tranquila). **Clave:** picotear **sube** el riesgo, agazaparse lo **baja** (el alijo ya cobrado nunca baja) |
| Aviso de huella | recordatorio: "a más tajada, más fácil que el confidente te pille — y más déficit visible si la bóveda quedó nítida; **ninguna tajada es 100 % segura**, pero enfriándote reduces el riesgo" |
| **[Confirmar aportación y tajada]** | guarda `aportacion` + `tajada` 🙈 |
| **Conclave** | botón ‹Abrir conclave› → S13 (chat secreto + elegir objetivo) |
| Estado del golpe | ve el déficit que su tajada va generando **solo si la bóveda es nítida** (si está a ciegas, ni él sabe cómo se verá) |

**Rama "bóveda a ciegas" (recon malo):** el dial sigue igual pero el aviso cambia a *"Esta noche la caja está
a ciegas: pueden no notar lo que te lleves."*

**Si no entra a tiempo:** *(auto)* tajada = 0 (aporta su parte como un honrado) y **no participa en el conclave**
(delación se decide con los buitres presentes; ver S13).

---

### S13 — Conclave: elegir delación / reclutar ⏱

Dentro de la noche, **solo buitres vivos** (autorización por rol en el servidor; 🙈). Chat en vivo
(WebSocket + Hibernation) + la decisión de la noche.

**Rama A — hay ≥2 Buitres vivos → DELACIÓN:**

| Elemento | Nota |
|---|---|
| Chat del conclave | mensajes 🙈 solo entre buitres vivos |
| **Selector de objetivo** | lista de honrados vivos; **mayoría** entre buitres vivos (votos visibles dentro del conclave). **Empate o sin acuerdo al cerrar:** el Perista toma la opción mayoritaria y, si hay empate, **elige al azar entre las más votadas** (sin ceremonia) → siempre sale una delación. *(Detalle en `Wireframes §C`.)* |
| **[Delatar a ‹Nick›]** | registra `DelacionEvent` 🙈 (objetivo se revelará en el amanecer) |
| Aviso | "si tiene **coartada** esta noche, la delación falla y no cae nadie (os enteraréis en el amanecer)" |

**Rama B — queda EXACTAMENTE 1 Buitre vivo → se DESBLOQUEA RECLUTAMIENTO (opcional):**

| Elemento | Nota |
|---|---|
| Elección | **[Delatar a un honrado]** · **[Reclutar a un honrado]** (nuevo) · ‹No hacer nada esta noche› |
| Si elige **Reclutar** | selector de honrado objetivo → envía **oferta** (S14 al objetivo). Sustituye a la delación de esa noche |
| Dilema mostrado | *"Si acepta, sois dos y el botín se parte. Si rechaza, cae delatado (salvo coartada)."* |
| **[Enviar oferta a ‹Nick›]** | registra `Reclutamiento` status `offered` 🙈 |

> **De un solo uso:** enviar la oferta marca `reclutamientoUsado` (flag de sala) → no se puede volver a reclutar
> en toda la partida; si el buitre se queda solo otra vez, solo le queda delatar. *(Copy: 3ª variante de
> `ayuda-conclave-buitre`.)*

> En el ejemplo, el reclutamiento se desbloquea en R3 (cuando el confidente ya cazó a un buitre en R2).

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §D` (skin A). Comparte **esqueleto** (chat en
> vivo + votación contrarreloj) con el Ajuste de cuentas (S17); cambian aforo, clima (clandestino) y que el
> voto es **privado al conclave** 🙈.

---

### S14 — Oferta de reclutamiento (al HONRADO objetivo) ⚡ ⏱

Pantalla **privada** que recibe el honrado elegido. Llega por push ("el Perista tiene una propuesta para ti").

| Elemento | Nota |
|---|---|
| La "carta" | *"Alguien de la banda te quiere dentro. Únete a los Buitres… o atente a las consecuencias."* **Solo sabe que le invitan a cambiar de bando**: no revela **quién** ofrece ni **cuántos buitres** quedan |
| Explicación | si **aceptas**: te vuelves Buitre (conclave, puedes picotear, cobras como buitre); esta noche **no cae nadie**. Si **rechazas**: eres **delatado** (salvo coartada), pero **sigues cobrando** tu parte si ganan los honrados |
| **[Aceptar — unirme]** | ⚡ → mini-reveal privado *"Ahora eres un buitre. Tu compañero es {nick}"* (ve al otro buitre; su HUD pasa a buitre). Copy `reclutamiento-aceptado` |
| **[Rechazar]** | pantalla seca (copy `reclutamiento-rechazado`); la delación se resuelve en el amanecer, salvo coartada |
| Ventana de respuesta | **hasta el amanecer de esa ronda** (sin presión de minutos: el resultado de la noche solo puede ser +1 buitre o el tentado delatado). **Sin responder = RECHAZO** → delatado |

**Ramas de resultado:**
- **Aceptado:** `Reclutamiento = accepted` 🙈. El objetivo pasa a Buitre → en el amanecer **no cae nadie**;
  en próximas noches ve S12/S13. Ahora hay 2 buitres otra vez (alarga la partida).
- **Rechazado (o sin respuesta):** `rejected`/`noResponse` → se resuelve como **delación**:
  - **Sin coartada** → cae detenido (se ve en S16). Sigue cobrando si ganan honrados.
  - **Con coartada** esa noche → la delación **falla**, **no cae nadie**, y el objetivo se entera de que
    "intentaron incriminarle" (sin saber quién). *(La coartada también protege del reclutamiento-rechazo.)*

Nada de esto es público durante la partida; va al **Expediente** (intentos incluidos).

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §G` (la carta con sus dos consecuencias, el
> mini-reveal ⚡ al aceptar, la pantalla seca al rechazar y la no-filtración —no revela quién ofrece ni
> cuántos buitres—).

---

### S15 — Vigía: elegir a quién vigilar ⏱

Solo si **Vigía activado** y solo lo ve el Vigía (🙈). Timing: **al inicio del RECON de cada ronda** (misma
mecánica en todas; el resultado lo recibe **en el amanecer siguiente, como beat privado de S16**).

| Elemento | Nota |
|---|---|
| Selector | **desplegable** con los jugadores vivos (puede **repetir** objetivo de rondas anteriores) |
| **[Vigilar a ‹Nick›]** | confirma el objetivo elegido en el desplegable 🙈 |
| Aviso | "sabrás **si picoteó** esa noche; 'no picoteó' no descarta que sea buitre. Si hablas de más, te delatan" |
| Si no elige | *(auto)* repite el último objetivo, o "n/a" si no tenía |

Si el objetivo **cae o abandona** antes de esa noche → el informe (en el amanecer, S16) dirá **"n/a"**.

---

### S16 — Amanecer / Resultado ⚡

Fase `AMANECER`. El Perista cuenta la noche. **Vista pública** (🌐) + mensajes **privados** (🔒) si te toca.
Es el momento de mayor carga dramática.

**Puesta en escena (decidido 2026-10-27):**
- **Narración híbrida:** la **1ª vez** que ves este amanecer se reproduce como **reveal por fases** (tap para
  avanzar): "Amanece…" → **Bloque 1** (botín/déficit) → **⚡ Bloque 2** (quién cayó y su bando) → **Bloque 3**
  (tus beats privados 🔒). En **revisitas**, se muestra como **parte estático** (sin animación) para consultar
  rápido.
- **Catch-up asíncrono:** el amanecer en vivo es **siempre el de la ronda actual**; los anteriores **no se
  re-dramatizan** → se consultan en el **Tablón (S19, Línea del tiempo)**. Si te saltaste rondas, el amanecer
  lleva un aviso del tipo *"mientras no estabas pasaron cosas — repásalas en el Tablón"* (copy
  `amanecer-resumen-perdido`, pendiente en `Copys`).
- **Beats privados 🔒 intercalados** (Bloque 3), al **cierre del relato**, como sobre lacrado que solo tú ves
  (no en tarjeta aparte): el público puede leer "no cayó nadie" mientras tú lees "casi te cantan".

**Orden de resolución de la noche (auto, decidido 2026-10-27):** el servidor resuelve en esta precedencia:
1. **Confidente** — tira primero (por cada buitre contra su `c(s)`); caza **como mucho a 1 buitre por ronda**
   (si aciertan varias tiradas, uno **al azar**; los demás reciben el aviso "por los pelos" 🔒). *(Si caza,
   sustituye al ajuste del día: se salta S17.)*
2. **Reclutamiento** *(no siempre)* — si el **único buitre vivo** eligió **reclutar** en el conclave (S13) y el
   reclutamiento **no se había usado** (es de un solo uso), aquí se **resuelve** la oferta: el objetivo tuvo
   **hasta este amanecer** para responder (sin presión de minutos). *(Caso borde: si es el **confidente** quien
   deja 1 buitre en el paso 1 de ESTA resolución, el conclave ya pasó → la opción de reclutar se abre en el
   **conclave de la ronda siguiente**, no con una ventana cramped aquí.)*
3. **Resultado del reclutamiento** *(no siempre)* — **aceptado** → +1 buitre y no cae nadie; **rechazado /
   sin respuesta** → una baja **sin selección** (cae quien rechazó, salvo coartada).
4. **Delación** — **solo si no hubo reclutamiento**; cae el honrado elegido (salvo coartada esa noche).

**Bloque 1 — El botín y el déficit (🌐):**
- **Bóveda nítida (recon bueno):** "El golpe rindió **X**. Faltan **Y** → **alguien picoteó Y**." (magnitud
  exacta, nunca por persona).
- **Bóveda a ciegas (recon malo):** "El plan iba flojo: no sabemos con certeza cuánto falta." (déficit
  incierto/oculto → la tajada pudo colarse). **Visual:** el hueco se pinta **emborronado / con interrogante**
  ("falta **¿?**"), no un número — se *ve* que la bóveda guardó el secreto.
- Botín acumulado total hasta ahora.
- **El buitre ve exactamente este mismo Bloque 1 público** (magnitud, **nunca** por persona): no recibe beat
  privado extra en el amanecer sobre su tajada; su riesgo lo lee en el **medidor de calor** (S12/S9).

**Bloque 2 — ¿Quién cayó? (🌐) — variantes:**

| Caso | Qué se muestra |
|---|---|
| **Delación con éxito** | "La poli se llevó a **‹Nick›**: era **HONRADO**. Alguien habló." (objetivo + **bando 🌐**; **autores 🙈**). **Toda eliminación revela el bando** → la delación siempre destapa un **honrado** (los buitres solo delatan honrados). Se revela **bando**, no el sub-rol Vigía (sigue 🙈 hasta el Expediente). |
| **Delación bloqueada por coartada** | "Esta noche no cayó nadie." Y **en privado** al objetivo (🔒): "Intentaron incriminarte, pero tenías coartada." (no sabe quién) |
| **Confidente caza a un buitre** | ⚡ "El confidente cantó: **‹Nick›** era **BUITRE**." (revela bando 🌐). → **esta jornada se SALTA el AJUSTE (S17)**. **Máx. 1 buitre por ronda:** si la tirada acierta a varios, se **caza a uno al azar** y a los demás les llega aviso privado (🔒, ver Bloque 3) |
| **Reclutamiento aceptado** | "Noche tranquila, no cayó nadie." (nadie sabe que hubo captación) |
| **Reclutamiento rechazado** | igual que delación con éxito (cae el que rechazó) o bloqueada (si tenía coartada) |
| **Noche en blanco** | "Nadie cayó esta noche." |

**Bloque 3 — Mensajes privados (🔒):**
- Al **detenido**: "Te han trincado. Quedas fuera, pero sigues viendo la partida." → estado en S9/S22. (Si buitre y fue por
  **confidente**, pierde fracción del alijo `f`; si fue por delación/voto, conserva alijo íntegro.)
- Al **buitre que se salvó por los pelos** (🔒, si su tirada acertó pero el confidente cazó a otro):
  *"El confidente estuvo a punto de cantar tu nombre. Esta vez no… igual deberías enfriarte."*
- Al **Vigía** (🔒, beat privado — **ya no hay pantalla S18 aparte**): el **informe de la noche vigilada**:
  **"‹Nick› PICOTEÓ esta noche"** (culpa fiable, picotear es exclusivo de buitre) · **"‹Nick› no picoteó"** (no
  descarta: pudo ser buitre que no robó) · **"n/a"** (el objetivo cayó/abandonó antes). El Vigía decide **si** y
  **cómo** usarlo en el ajuste (S17), asumiendo el riesgo de que lo delaten. Va al Expediente.

**Acciones:** **[Ir al tablón]** (S19) · **[Al ajuste]** (si hay) · ⏱ ack o temporizador corto → siguiente fase.

**Comprobación de fin (auto):** tras el amanecer se chequea el fin (no quedan buitres / todos vivos buitres / quedan 2) → puede
saltar a S23.

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §H` (narración híbrida en tres bloques, el déficit
> emborronado "a ciegas", las variantes de "quién cayó" y los beats privados 🔒 —incluido el informe del
> Vigía, ex-S18—).

---

### S17 — Ajuste de cuentas (debate + voto público) ⚡ ⏱

Fase `AJUSTE`. **Se omite** si el confidente cazó a alguien en S16 (el día elimina máx. 1).

| Fase interna | Elementos |
|---|---|
| **Debate** | **chat en vivo** (WebSocket + Hibernation) ⏱ (el Tablón se consulta aparte, en S19) |
| **Voto** 🔒→🌐 | selector de a quién entregar. **Durante la fase el voto es secreto** (nadie ve los votos ajenos mientras se debate); **al cerrar se revelan todos a la vez** 🌐 → se ve a quién votó cada uno **de verdad** (más allá de lo que dijera en el debate). **[Votar a ‹Nick›]** · ‹Cambiar voto› (hasta cerrar, sigue siendo secreto) |
| Si no vota | *(auto)* se cuenta como abstención (no suma a su mérito-voto) |
| **Resultado** ⚡ | el más votado es **expulsado** y **se revela su rol** (honrado/buitre) 🌐. Animación de reveal |
| **Empate** | El Perista da **una segunda vuelta** (ventana corta ⏱, *runoff* **solo entre los empatados**, debate relámpago + voto). Si **sigue el empate**, **la policía elige al azar** (uniforme entre los empatados) → expulsa y revela rol. Siempre sale alguien |

Tras el ajuste: se actualiza **mérito-voto** 🔒; se comprueba el **fin**; si sigue, **vuelta a S10 (RECON)**,
donde el Vigía elige a quién vigilar al inicio (S15).

**Notificaciones:** "hora de votar" + recordatorio; al cerrar: "Expulsado: ‹Nick› — era HONRADO/BUITRE".

> **Wireframe detallado** en `Wireframes-Pantallas-Clave.md §D` (skin B). Comparte **esqueleto** con el
> Conclave (S13); aquí el aforo es **todos los vivos**, el clima es la **plaza pública** y el voto es
> **público y en vivo** 🌐 (eco de la lente *Votos* del Tablón).

---

### S18 — (eliminada: integrada en S16) 🔒

El informe privado del Vigía **ya no es una pantalla independiente**: se muestra como **beat privado 🔒 del
amanecer (S16, Bloque 3)**, en coherencia con "beats privados intercalados" (ver `Decisiones.md §1`, amanecer).
Contenido y reglas sin cambio (PICOTEÓ / no picoteó / n/a; el Vigía decide si y cómo usarlo en el ajuste S17,
asumiendo el riesgo; va al Expediente).

---

## 5. PANTALLAS TRANSVERSALES

### S19 — Tablón del detective 🌐

El registro público consultable (imprescindible para deducir en async). **Solo huellas reveladas; nunca la
verdad oculta.** `serializeFor` nunca manda 🙈 aquí.

| Sección | Contenido (🌐) |
|---|---|
| Historial de **votos** | ronda a ronda, quién votó a quién (coaliciones, quién salva a quién) |
| **Delaciones / capturas** | quién cayó, por qué vía (delación vs. **confidente** — en el 2º caso, que era buitre) |
| **Déficit por ronda** | magnitud (nunca por persona), con la **nitidez** que dio el recon (exacto / a ciegas) |
| **Recon por jugador** | aciertos/fallos de cada uno por ronda |
| Estado de la banda | vivos / detenidos / expulsados / abandonaron |

Filtros por ronda y por jugador. Vista **idéntica por rol** salvo lo que cada uno ya sabe por su cuenta (el
buitre no ve aquí su conclave; eso está en S20). **No** muestra alijos, tajada por persona, roles, coartadas
ni Vigía.

---

### S20 — Chat

| Canal | Quién ESCRIBE | Cuándo "en vivo" |
|---|---|---|
| **General** 🌐 | **todos**: vivos **y eliminados** (detenidos/expulsados/abandonos) — *cambio 2026-11-05* | en vivo (WebSocket) en el **ajuste**; **polling** el resto de la partida |
| **Conclave** 🙈 | solo buitres vivos | en vivo en la **noche** |
| (futuro) Fantasmas | — *(absorbido por el general: los eliminados ya escriben ahí)* | — |

- **Accesible toda la partida** desde el **💬 de la cabecera** (abre como **drawer sobre la derecha**, no vista
  nueva con back; ver Wireframes §0.2). Badge de no leídos en el icono.
- **Los eliminados escriben pero NO votan ni actúan** (ni en el ajuste de cuentas ni en el conclave): siguen la
  conversación y opinan, pero el voto/acción está vetado por el servidor. Su nick se muestra con su **estado**
  (`(detenido)`, `(fuera)`…). *(Decisión de la dueña 2026-11-05; posible efecto en el meta → `Pendientes.md §5`.)*
- **Menciones:** **`@nick`** notifica solo a ese jugador; **`@all`** notifica a toda la sala y en el **MVP solo
  lo usa el host** (+ El Perista). Autocompletado al teclear `@`; chip resaltado. (Detalle en Wireframes §0.2;
  contrato de notificaciones para backend en `tecnico §8`.)

Controles: **enviar** (en el MVP **sin** "citar tablón" ni "reportar mensaje" — no hay mecanismo de
moderación, así que un reporte no llevaría a ninguna acción). **Rate limiting** (anti-spam) + **filtro de
toxicidad** automático (`tecnico §6.5`). El servidor **filtra por conexión**: un honrado **nunca** recibe el
conclave.

---

### S21 — Perfil / ajustes / notificaciones

- **Identidad:** nickname (nombre público), email (y estado **verificado / sin verificar** con CTA a verificar).
- **Notificaciones:** activar **Web Push** (requiere PWA instalada en iOS — banner "instala la app"),
  preferencias de email de respaldo, por tipo de evento (te toca, resultado, expulsión…).
- **Instalar PWA:** instrucciones add-to-home-screen.
- **Cuenta (RGPD):** exportar mis datos, **borrar cuenta** (borrado real), ver términos/privacidad.
- **Mis partidas:** activas e históricas (acceso a Expedientes pasados).

---

### S22 — Estados de borde

| Estado | Pantalla / comportamiento |
|---|---|
| **Detenido** (preso) | Hub en modo "Estás fuera (detenido)". **Sigue viendo la partida** y **puede escribir en el chat general** (su nick sale con estado `(detenido)`), pero **no vota ni actúa** (desde 2026-11-05 el general lo permite a los eliminados; ya no hace falta un chat de fantasmas aparte). Puede leer el Tablón. Si gana su bando y le corresponde, **cobra** (honrado detenido cobra; buitre detenido por confidente pierde fracción `f`). |
| **Expulsado** (por voto) | Igual que detenido en UI; su rol ya se reveló en S17. Buitre expulsado conserva alijo íntegro. |
| **Abandono** | inactivo **una ronda entera** → *(auto)* fuera. Aviso previo: "Llevas sin aparecer; si no actúas esta ronda, quedas fuera." Buitre que abandona **pierde todo** (alijo incluido). **Esa ronda SÍ se vota.** |
| **Reconexión** | al volver, el Hub reconstruye el estado por `serializeFor`; si perdió fases, resumen "qué pasó mientras no estabas" (solo público). |
| **Poderes del host empezada la partida** | Una vez iniciada, **la config NO se puede modificar** y **no se puede expulsar**; el único poder que queda es **cerrar la sala**. |
| **Host se va** | el host **siempre juega**; si abandona, el poder de **cerrar la sala** pasa al **jugador con más pasta en ese momento** (cabeza del ranking de botín+alijo), por estar más "invested" en que la partida termine. La partida sigue con la config fija (las DO Alarms avanzan las fases). |
| **Sala sin nadie activo** | si pasa **una ronda entera sin ninguna acción de nadie** (todos muertos o ausentes) → *(auto)* **la sala se cierra sola**. |
| **Fuera (sigue mirando)** | todo el que queda fuera (detenido/expulsado/abandono) **ve la partida** hasta el final y **puede escribir en el chat general** (sin voto ni acción); mantiene el enganche. No se le llama "espectador". *(Nota: al poder opinar, un eliminado puede influir en el debate aunque no vote — efecto a vigilar en playtest, `Pendientes.md §5`.)* |

---

## 6. CIERRE

### S23 — Fin de partida ⚡

Se dispara (auto) cuando ocurre una de estas:
- **No queda ningún Buitre** → ganan los **Honrados**.
- **Todos los vivos son Buitres** (no queda ningún honrado) → ganan los **Buitres**.
- **Quedan 2 jugadores vivos** → ganan los **Buitres** (si la condición de los honrados no saltó antes, **al
  menos uno de los 2 es buitre**).

Comprobado tras S16 **y** tras S17. **No se termina por paridad a propósito:** mientras quede algún honrado y
haya **más de 2 vivos**, la partida continúa — es la oportunidad de los buitres de **picotear más y engordar
su ranking**.

- **Si acaba en la noche** (delación o confidente): primero el **último amanecer, igual que cualquier otro**
  (S16: botín/déficit, calidad del plano, quién cayó y los beats privados 🔒, incluido el informe del Vigía).
  **Nada del Expediente** (quién picoteó, quién tenía coartada) asoma ahí. *(Corregido 2026-11-10: la
  secuencia pintaba la crónica desclasificada y destapaba al buitre antes del desenlace.)*
- Pantalla de desenlace: *"Se acabó el golpe."* → (si acabó de noche, **tarjeta de llamada entrante**
  (2026-11-10): teléfono vibrando a golpes con ondas + vibración real del móvil; *"Suena el teléfono. Alguien
  ha dado el último nombre…"* → *"…y eso solo puede significar una cosa."* → *‹ toca para descolgar ›*) →
  **bando ganador** ⚡ + **quiénes eran los buitres** (sus nombres).
- **[Abrir el Expediente]** → S24.

---

### S24 — Expediente (el gran reveal + ranking) ⚡

`FIN → EXPEDIENTE`. Se vuelca a D1. **Ahora SÍ** se revela toda la verdad (🙈 → 🌐).

| Sección | Contenido |
|---|---|
| **Roles** | quién era Buitre / Honrado / **Vigía** |
| **Vigía** | a quién vigiló cada noche y **si esa persona picoteó** |
| **Coartadas** | quién tuvo coartada cada noche |
| **Reclutamientos** | consumados **y los intentos rechazados** (con quién, qué noche) |
| **Tajada** | cuánto picoteó cada buitre por noche (déficit real, ahora sí por persona) |
| **El dinero** | **cuánto se llevó cada uno** (alijo + botín) = **ranking final** / marcador individual |
| **Reparto** | cómo se repartió el botín: 50% base igual + 50% mérito (recon + puntería de voto) |
| **Timeline** | el `eventLog` completo como narración compartible |

> **Wireframe detallado** (layout, pestañas, estados y qué se desclasifica) en `Wireframes-Pantallas-Clave.md §C`.
> La pantalla **reutiliza el Tablón del detective (§A)**: las 4 lentes se "desclasifican" (🙈→🌐) y se suman
> 3 pestañas nuevas — **El reparto** (ranking + dinero), **La verdad** (hoja de revelaciones) y **Tu partida**
> (recap personal + compartir).

Acciones: **[Compartir resultado]** (viralidad), **[Revancha]** (crea sala con misma config), **[Ir al inicio]**.

---

## 7. Partida de ejemplo — 8 jugadores, de principio a fin

Recorre **todos** los casos pedidos. Config: **8 jugadores, Vigía ON → 2 Buitres**, fase 8 h.

**Reparto (🙈 hasta el Expediente):** *(los nombres son **nicks de ejemplo** elegidos por cada jugador; ya no
hay "alias de ladrón" del sistema — ver `Decisiones.md §1` "Identidad: solo NICK".)*
- Buitres: **La Viuda**, **El Chófer**.
- Honrados: **El Cerebro**, **El Relojero** (*= Vigía*), **La Sombra**, **La Gata**, **El Nene**, **El Fontanero**.

**Onboarding (antes de empezar):**
- **El Cerebro** crea la sala (no tenía cuenta): S1 config (8 jug., Vigía ON, fase 8 h) → S2 email+nick
  → **S3 "revisa tu correo"** → abre el **magic link** (S4) → **S7 Lobby con el enlace de compartir**.
- **La Viuda** ya tenía cuenta → abre el enlace, sesión activa → **S6 rama B** → **S7 en un toque**.
- **El Nene** no tiene cuenta → abre el enlace → **S6 rama C**: nick + email → recibe el **magic link**,
  lo **verifica** (S4) y **entra a S7** (nadie juega sin verificar).
- El resto se une igual (B o C). Al llegar a 8, El Cerebro pulsa **[Empezar]** → **S8 reveal**: cada honrado
  ve su carta; El Relojero ve además que es **Vigía**; La Viuda y El Chófer se ven mutuamente y entran al
  **Conclave**.

### Ronda 1 — recon BUENO · delación con éxito · voto fallido · Vigía

| Fase | Qué pasa | Pantallas / casos |
|---|---|---|
| **RECON** (S10) | La banda acierta mucho → **bóveda NÍTIDA**. Se sortea **coartada** entre quienes aciertan la especial → le toca a **La Gata** (🙈, ella solo sabe que "tiene coartada"). **El Relojero (Vigía)** elige al inicio del recon: **vigila a La Viuda** (S15). | recon OK; coartada otorgada; Vigía R1 |
| **NOCHE** (S12/S13) | La Viuda y El Chófer picotean (dial). En el **Conclave** acuerdan **delatar a El Fontanero**. El confidente tira el dado por cada buitre → **no caza** a nadie. | tajada; delación elegida |
| **AMANECER** (S16) | Bóveda nítida → "faltan Y → alguien picoteó Y" (magnitud). **El Fontanero cae detenido** (delación con éxito; **revela bando: era HONRADO**). **El Relojero** recibe informe (S18): **"La Viuda PICOTEÓ"** → sabe que es Buitre. | déficit visible; **delación OK** |
| **AJUSTE** (S17) | Debate en vivo. El Relojero insinúa sin quemarse. Voto público → la banda se equivoca y **expulsa a El Nene (HONRADO)**. Reveal: honrado. | **voto fallido** |

Vivos: El Cerebro, El Relojero, La Sombra, La Gata, La Viuda, El Chófer (6). *(En el recon de R2, El Relojero
elegirá nuevo objetivo en S15.)*

### Ronda 2 — recon MALO · coartada bloquea delación · confidente CAZA · se salta el ajuste

| Fase | Qué pasa | Pantallas / casos |
|---|---|---|
| **RECON** (S10) | Fallan bastante → **bóveda A CIEGAS**. Nadie acierta la especial → **esta noche NO hay coartada**… salvo que a La Gata le durara — no: la coartada es por noche, así que R2 sin coartada para nadie. *(Variante alterna: si alguien la acierta, otro recibe coartada.)* | **recon MALO**; sin coartada |
| **NOCHE** (S12/S13) | Los buitres picotean "a ciegas". Delatan a **La Gata**. El confidente tira el dado: el alijo acumulado de **La Viuda** dispara su probabilidad → **¡la caza!** | tajada a ciegas; delación elegida |
| **AMANECER** (S16) ⚡ | Déficit **incierto** (a ciegas). **El confidente canta: La Viuda era BUITRE** (revela bando 🌐). La delación a La Gata: *(en el ejemplo R2 no hay coartada)* → habría caído… **pero la regla del día:** como el **confidente ya se llevó a uno**, resolvemos la noche y **esta jornada se SALTA el AJUSTE**. *(Para ilustrar la coartada que bloquea, ver variante abajo.)* | **confidente caza buitre**; **se omite el ajuste** |

> **Variante "coartada bloquea delación" (para no perderla):** si en R2 **La Gata hubiera tenido coartada**,
> el amanecer diría "no cayó nadie por la vía de la delación" y **a La Gata** le llegaría el aviso privado
> "intentaron incriminarte". En el ejemplo la coartada cayó en R1; aquí mostramos el confidente. Ambos casos
> conviven en el diseño; el orden de resolución de la noche los arbitra el servidor.

Tras R2: cae La Viuda → **queda 1 Buitre (El Chófer)** → **se desbloquea el reclutamiento**. No hubo ajuste.
Vivos: El Cerebro, El Relojero, La Sombra, La Gata, El Chófer (5).

### Ronda 3 — reclutamiento (ACEPTADO) · voto acertado

| Fase | Qué pasa | Pantallas / casos |
|---|---|---|
| **RECON** (S10) | Recon normal. El Relojero elige al inicio del recon (S15): **vigila a El Chófer**. | — |
| **NOCHE** (S13 rama B) | El Chófer, **único buitre**, elige **RECLUTAR** en vez de delatar. Envía **oferta a La Sombra** (S14). | **reclutamiento ofrecido** |
| **S14** ⚡ | La Sombra recibe la carta. **[Aceptar]** → se vuelve Buitre. Esta noche **no cae nadie**. Ahora hay **2 buitres** otra vez (El Chófer + La Sombra). | **reclutamiento ACEPTADO** |
| **AMANECER** (S16) | "Noche tranquila, nadie cayó." (nadie sabe que hubo captación). Confidente: no caza. | noche en blanco |
| **AJUSTE** (S17) | La banda cruza datos (El Relojero empuja contra El Chófer). Voto público → **expulsan a El Chófer (BUITRE)** ✓. Reveal: buitre. | **voto ACERTADO** |

Queda **1 Buitre: La Sombra** (la recién reclutada). Vivos: El Cerebro, El Relojero, La Sombra, La Gata (4).

> **Variante "reclutamiento FALLADO":** si La Sombra hubiera pulsado **[Rechazar]** (o no responder a tiempo):
> sería **delatada** → al no tener coartada esa noche, **cae detenida** en el amanecer (pero cobra su parte si
> ganan los honrados). Seguirían siendo **1 buitre** (El Chófer) y la partida continuaría distinta. Si
> hubiera tenido **coartada**, la delación-por-rechazo **falla** y no cae nadie.

### Ronda 4 — delación · cierre y victoria honrada

| Fase | Qué pasa | Pantallas / casos |
|---|---|---|
| **NOCHE** (S13 rama B) | La Sombra, **única Buitre**, podría reclutar de nuevo, pero **delata a El Cerebro**. Confidente: no caza. | delación elegida |
| **AMANECER** (S16) | **El Cerebro cae detenido**. Vivos: El Relojero, La Gata, La Sombra (3). | delación OK |
| **AJUSTE** (S17) ⚡ | Tres jugadores. El Relojero (Vigía) y La Gata presionan. Voto público → **expulsan a La Sombra (BUITRE)** ✓. Reveal: Buitre. | voto acertado |
| **FIN** (S23) | **No queda ningún Buitre → ganan los HONRADOS.** | fin por "no quedan buitres" |
| **EXPEDIENTE** (S24) ⚡ | Se revela todo: roles, que El Relojero era el Vigía y vigiló a La Viuda/El Chófer y qué vio, la coartada de La Gata en R1, la **captación de La Sombra en R3**, cuánto picoteó cada buitre, el **reparto** (50% base + 50% mérito; mejor detective cobra más) y el **ranking**. El Fontanero y El Nene (detenido/expulsado honrados) **cobran** su parte igual. | reveal + ranking |

**Variante de cierre alterna:** si los honrados **no** hubieran cazado al último buitre y la banda se
reduce a **2 jugadores** con un buitre dentro → **ganan los Buitres** (S23 lo resuelve por el mismo
chequeo). Y si en algún punto hubiera quedado **1 buitre que recluta con éxito repetidamente**, la partida
se alarga (cada reclutamiento aceptado = noche sin baja).

---

## 8. Matriz de casos cubiertos

| Caso | Pantalla(s) | Dónde en el ejemplo |
|---|---|---|
| No logeado crea sala | S1–S4, S7 | El Cerebro |
| Magic link **antes** del enlace de compartir | S2→S3→S4→S7 | El Cerebro |
| Invitado **con cuenta** | S5–S6 (rama B) | La Viuda |
| Invitado **sin cuenta** (verifica antes de entrar) | S5–S6 (rama C) → S3/S4 | El Nene |
| Con Vigía / sin Vigía | S8, S15, S18 | con Vigía (variante sin Vigía anotada) |
| Recon bueno / malo | S10, S16 | R1 bueno · R2 malo |
| Coartada otorgada / ninguna | S10, S14, S16 | R1 La Gata · R2 ninguna |
| Delación con éxito | S13, S16 | R1 El Fontanero · R4 El Cerebro |
| Delación bloqueada por coartada | S16 | variante R2 |
| Confidente caza a un buitre | S16 | R2 La Viuda |
| Se salta el ajuste (confidente) | S16→(sin S17) | R2 |
| Voto acertado / fallido | S17 | R1 fallido · R3/R4 acertado |
| Reclutamiento ofrecido | S13 (rama B), S14 | R3 |
| Reclutamiento **aceptado** | S14, S16 | R3 La Sombra |
| Reclutamiento **fallado** (rechazo/sin respuesta) | S14, S16 | variante R3 |
| Abandono | S22 | caso transversal |
| Detenido/expulsado cobra o no | S22, S24 | Expediente |
| Fin por "no quedan buitres" | S23 | R4 |
| Fin por "quedan 2 jugadores" | S23 | variante de cierre |

---

## 9. Decisiones de flujo — RESUELTAS (2026-10-27)

Todas cerradas en esta revisión (ver `Decisiones.md §1`):

1. ✅ **Magic link — verificar ANTES de entrar (unificado host/invitado).** Quien tiene **token válido** entra
   directo; quien lo tiene caducado o no tiene cuenta **verifica primero** (recibe el mail → accede). **Se
   descarta la verificación diferible** (dejaba jugadores sin validar dentro de la partida). *(S2–S4, S6.)*
2. ✅ **El detenido por delación SÍ revela bando.** Regla uniforme — **toda eliminación revela el bando**
   (voto, confidente y delación). La delación siempre destapa un **honrado**. Se revela bando, no el sub-rol
   Vigía (sigue 🙈 hasta el Expediente).
3. ✅ **No se muestra el nº de buitres en el lobby** (S7): mantiene la intriga; solo "la banda tendrá topos".
4. ✅ **Orden de resolución de la noche** (S16): **1)** confidente · **2)** reclutamiento (si queda 1 buitre,
   ventana corta) · **3)** resultado del reclutamiento · **4)** delación (solo si no hubo reclutamiento).
5. ✅ **Feedback del recon inmediato** (S10): acierto/fallo pregunta a pregunta.
6. ✅ **Host abandona** (S22): empezada la partida no se puede editar config ni expulsar, solo cerrar sala; ese
   poder pasa al **jugador con más pasta**; y si pasa **una ronda entera sin acciones de nadie**, la sala se
   **cierra sola**.

> Todo lo cerrado aquí queda anotado en `Decisiones.md §1` (fecha + porqué + docs) y, si toca
> mecánica, reflejado en `../ideation/`.
