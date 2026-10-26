# Flujo de pantallas y journeys — *Honor entre Ladrones*

> **Qué es esto:** el mapa completo de pantallas de la PWA, los botones/opciones de cada una y
> **todas las bifurcaciones de flujo** (logeado/no logeado, con/sin Vigía, con/sin delación, con/sin
> reclutamiento, reclutamiento aceptado/fallado, recon bueno/malo, confidente que caza, etc.).
>
> **Para:** el frente de diseño (`diseno-marca`) y luego `frontend-pwa`. Es el guion de UX previo a
> los wireframes de arte (briefing §8). **No** es arte final ni copy final: marca **estructura, estados y
> transiciones**. El copy de ejemplo está en la voz de **El Perista** solo como orientación.
>
> **Fuentes:** `../PENDIENTES-y-Decisiones.md` (verdad), `../ideation/Guia-Rapida-Como-Se-Juega.md`,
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
- **Async:** el juego es por fases (30 min–1 día cada una). Casi todas las pantallas se alcanzan desde el
  **Hub "¿Qué me toca AHORA?"** y por **notificación** (push/email). Cada fase se cierra cuando **todos
  actúan** o **vence la DO Alarm**.

### Configuración del ejemplo (partida de 8 jugadores)

Para poder mostrar **todos** los casos, la partida de ejemplo usa:

- **8 jugadores**, **Vigía: ACTIVADO** → por la tabla de equilibrio (N=8) hay **2 Buitres** y **6
  Honrados** (uno de los honrados es el Vigía). *(Con Vigía desactivado serían 1 Buitre / 7 Honrados;
  ese caso se anota como variante.)*
- **Duración de fase:** 8 h (3 fases/día). **Cuadrillas:** desactivadas (MVP → una sola cuadrilla = toda
  la banda; el déficit es solo **magnitud**, nunca por persona).

---

## 1. Mapa de pantallas (índice)

```
ONBOARDING
  S0  Landing / Entrada (El Perista)
  S1  Crear partida — configuración (wizard)
  S2  Identidad del host (email + nick + alias)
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
  S16 Amanecer / Resultado                 ⚡
  S17 Ajuste de cuentas (debate en vivo + voto público)  ⚡
  S18 Vigía: informe privado

TRANSVERSALES
  S19 Tablón del detective
  S20 Chat (general / conclave)
  S21 Perfil / ajustes / notificaciones
  S22 Estados de borde (detenido, expulsado, abandono, espectador, reconexión)

CIERRE
  S23 Fin de partida  ⚡
  S24 Expediente (el gran reveal + ranking)  ⚡
```

Diagrama global de estados (coincide con `tecnico §6.3`):

```
S0 Landing
  ├─ Crear → S1 config → S2 identidad → S3 correo → S4 verifica → S7 Lobby (host)
  └─ Unirse → S5 código → S6 identidad → S7 Lobby (invitado)

S7 Lobby ──[host: Empezar]──> S8 Reveal de rol ──> ciclo:

   ┌────────────────────────────────────────────────────────┐
   │  S10 RECON ─> S11/S12 NOCHE ─> (resolución) ─> S16 AMANECER │
   │                                        │                  │
   │           ┌── confidente cazó a alguien ─> (se SALTA S17) ─┤
   │           └── si no ───────────────────> S17 AJUSTE ──────┘
   └───────────────────────── (bucle) ──────────────────────────┘
                              │
            fin (no quedan buitres  ó  quedan 2 jugadores)
                              ▼
                        S23 Fin ─> S24 Expediente
```

---

## 2. ONBOARDING

### S0 — Landing / Entrada

Primera pantalla. Marca + promesa en una línea (voz Perista: *"Una banda. Un botín. Alguien está
picoteando."*).

| Zona | Elementos / botones |
|---|---|
| Principal | **[Crear partida]** · **[Unirme con código]** |
| Si hay sesión activa | **[Mis partidas]** (lista de salas activas con "te toca a ti" destacado) · avatar/alias |
| Si NO hay sesión | ‹Ya tengo cuenta — entrar› (abre S6 modo login por email) |
| Pie | ‹Cómo se juega› (tutorial) · ‹Términos› · ‹Privacidad› (RGPD) · selector idioma (ES en MVP) |

**Ramas:** logeado → ve "Mis partidas"; no logeado → solo crear/unirse/entrar. Abrir un **enlace de sala**
directamente salta a **S5/S6** (no pasa por S0).

---

### S1 — Crear partida (configuración)

Wizard corto, móvil. El host configura la sala **antes** de identificarse.

| Campo / control | Opciones | Nota |
|---|---|---|
| Nombre de la sala | texto (p. ej. "El golpe del jueves") | opcional; default generado |
| Nº de jugadores | rango **5–12** (slider o selector) | el ejemplo usa 8 |
| Duración de fase ⏱ | **30 min · 1 h · 4 h · 8 h · 24 h** | define la cadencia async |
| **Vigía** | **On / Off** (con recomendación "Opcional" para N=8) | al activarlo, el panel de buitres se actualiza (ver abajo) |
| Buitres | **(auto, solo lectura)** — se deriva de N y del Vigía | N=8 sin Vigía → 1; con Vigía → 2 |
| ¿El host juega? | **Sí / No** | si "No", es solo árbitro (no recibe rol) |
| Avanzado ‹desplegable› | reglas de empate (repetir voto / azar / nadie sale), diales de balance (ocultos por defecto) | valores por defecto del motor-reglas |

Botones: **[Crear sala]** · ‹Cancelar›. Nota informativa: *"Te pediremos un correo para guardarte la sala
y poder avisarte cuando te toque."*

**Rama con/sin Vigía:** aquí se decide. Afecta a S8 (hay o no rol Vigía), a S15/S18 (pantallas de Vigía
existen o no) y al nº de buitres del ejemplo.

---

### S2 — Identidad del host

Tras **[Crear sala]**, si el host **no tiene sesión**:

| Campo | Nota |
|---|---|
| **Email** 🔒 | login sin contraseña (magic link) + avisos de respaldo |
| **Nickname** 🔒→🌐 | identidad real; se revela al final (Expediente) |
| **Alias de ladrón** 🌐 | elige de un set (El Fontanero, La Viuda…) o aleatorio; visible en partida |
| Casillas | ☑ Acepto términos y privacidad (RGPD) · ☑ (opcional) avísame por email |

Botones: **[Crear mi banda]** · ‹Ya tengo cuenta› (si reconoce email → S4 login).

> **Decisión de flujo del host (a petición del producto):** al host se le **envía el magic link ANTES de
> entregarle el enlace de la sala para compartir** → va a **S3**. *(Nota: difiere del flujo de invitado, que
> es de verificación **diferible**; ver abierta en §9. Alternativa a validar: permitir compartir ya y verificar
> en diferido también para el host.)*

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
(un solo uso, caducidad corta — formato a fijar en `PENDIENTES §6.5`).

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
| Tarjeta de sala | nombre, nº jugadores actuales/esperados, duración de fase, Vigía sí/no, host (alias) |
| **[Entrar a la sala]** | valida que esté en `lobby` y no llena |
| Errores | "sala llena" · "la partida ya empezó" (ofrece ‹avísame si hay hueco›/espectador si aplica) · "código no existe" |

Tras validar → **S6**.

---

### S6 — Identidad del invitado

Se adapta a si **ya tiene cuenta** o no. El servidor detecta por sesión activa o por email introducido.

**Rama B — invitado CON cuenta (sesión activa en el dispositivo):**
- Reconocido: muestra su nickname/alias guardados.
- Solo pide (opcional) **cambiar alias** para esta partida.
- **[Unirme como ‹Alias›]** → **S7** en **un toque**. Sin fricción.

**Rama B' — tiene cuenta pero SIN sesión aquí (otro móvil):**
- Introduce **email** → magic link → **S4** → vuelve a **S7** de la sala.
- Variante rápida: *"¿reconoces este correo?"* permite entrar en diferido y verificar luego.

**Rama C — invitado SIN cuenta:**

| Campo | Nota |
|---|---|
| **Nickname** 🔒→🌐 | obligatorio |
| **Alias de ladrón** 🌐 | elegir del set o aleatorio |
| **Email** 🔒 | pedido pero con **verificación DIFERIBLE** (juega ya, confirma luego) |
| Casillas | ☑ términos/privacidad · ☑ (opc.) avisos email |

Botones: **[Entrar a la banda]** → **S7 inmediatamente** (no espera al correo). En segundo plano se envía el
magic link (al verificarlo, desbloquea Web Push y multi-dispositivo). Banner persistente suave:
*"Verifica tu correo para que no se te escape ningún golpe (y recuperar la sala en otro móvil)."*

> **Diferencia clave host vs invitado:** el host **espera** al magic link (S3) antes de ver el enlace de
> compartir; el invitado **entra en diferido** y verifica después. Es una asimetría a validar (§9).

---

## 3. SALA

### S7 — Sala de espera (Lobby) ⏱(no)

El punto de reunión. Se refresca por polling (y push cuando entra gente).

| Zona | Elementos |
|---|---|
| Cabecera | Nombre de la sala · **código grande** · **[Compartir enlace]** (copia/na­tivo share) · estado "Esperando banda (5/8)" |
| Lista de jugadores | avatar + alias de cada uno; marca **(host)**; "conectado/esperando"; placeholders para huecos libres |
| Resumen de reglas | duración de fase, Vigía sí/no, nº buitres oculto solo como "la banda tendrá topos" (no revela cuántos si se quisiera ocultar; en MVP se puede mostrar el nº) |
| **Acciones del host** | **[Empezar partida]** (habilitado solo al llegar al **mínimo**; aviso si faltan) · ‹Editar configuración› (mientras sea lobby) · ‹Expulsar jugador› · ‹Cerrar sala› |
| Acciones del jugador | ‹Cambiar mi alias› · ‹Salir de la sala› |
| Pie | ‹Cómo se juega› |

**Notificación** al pulsar Empezar: a todos *"La sala va a empezar"*.

**Ramas:** host vs jugador (botonera distinta). Si el host configuró "no juego", no aparece en la lista de
jugadores pero sí manda. Si un jugador se va en lobby, libera hueco.

---

### S8 — Asignación de rol (reveal privado) ⚡

Transición `ROLE_ASSIGNMENT` (automática). Cada jugador ve **solo su** carta. El reparto es 🙈 en el servidor;
`serializeFor` solo envía a cada uno su rol.

**Rama Honrado (no Vigía):**
- Carta: *"Eres **HONRADO**. Da el golpe, cobra tu parte… y descubre quién tajada."*
- Objetivo, cómo ganar, recordatorio de que no sabe quién es quién.
- **[Entendido]** → S9.

**Rama Honrado + Vigía:**
- Como honrado + sección extra: *"Además eres el **VIGÍA**. Cada noche vigilas a alguien y sabrás si picoteó."*
- Avisa del timing: *"Elegirás a tu primer objetivo durante el reconocimiento."*
- **[Entendido]** → S9 (y en R1 habilita S15 en la fase RECON).

**Rama Buitre:**
- Carta: *"Eres **BUITRE**. Tajada del botín, delata honrados y no caigas."* ⚡
- **Revela a sus compañeros buitres** (aquí, La Viuda y El Chófer se ven): lista de aliados.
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
| Cabecera de ronda | "Ronda 2 · **La Bóveda**" · ⏱ cuenta atrás de la fase · estado banda (vivos/detenidos) |
| **Llamada a la acción** | tarjeta grande según fase y rol: **[Contestar el reconocimiento]** / **[Aportar al golpe]** / **[Votar]** / "Ya has actuado ✓ — esperando a la banda (4/7)" |
| Accesos | **Tablón del detective** (S19) · **Chat** (S20) · tu **alijo/mérito** (si buitre ves alijo 🔒; honrado ve su mérito) · tu **probabilidad del confidente** 🔒 (solo buitre) |
| Estado personal | "Vivo" / "Detenido" / "Expulsado" / "Espectador" |
| Pie | perfil/ajustes (S21) |

**Clave de diseño:** el Hub cambia su CTA según el estado de la máquina. Si ya actuaste en esta fase, el
CTA pasa a "esperando" + acceso al Tablón para seguir deduciendo.

---

### S10 — Recon / El Plano (trivia) ⏱

Fase `RECON`. Todos (honrados y buitres) contestan la misma tanda de preguntas sobre el golpe.

| Elemento | Nota |
|---|---|
| Progreso | "Pregunta 3/5" |
| Pregunta + opciones | respuesta única; una de ellas es la **pregunta especial** de la coartada — **🙈 nadie sabe cuál es** (no se marca en el cliente) |
| Feedback | configurable: inmediato (acierto/fallo) o al cerrar la fase; el MVP puede revelar aciertos en el amanecer/tablón |
| **[Enviar respuestas]** | confirma la tanda |
| Si no entra a tiempo | *(auto)* cuenta como fallos esa ronda (afecta a su mérito-recon y al umbral de visibilidad) |

**Tensión de rol (no es UI distinta, es decisión del jugador):**
- **Honrado:** quiere acertar (más botín, opción a coartada, bóveda nítida).
- **Buitre:** dilema — acertar da botín/coartada pero **nitidez** delata su tajada; fallar esconde pero
  deja rastro en el tablón si se pasa. El dial de ese dilema lo vive en S12, no aquí.

**Vigía en R1:** como el Vigía elige objetivo *tras el ajuste* y en R1 no hubo ajuste previo, en la **ronda 1
elige durante el RECON** → aquí aparece además la tarjeta **[Elegir a quién vigilar]** (abre S15).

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
| **Dial de tajada** 🔒 | control 0 → **tope** (el tope sale de la matemática del balance). Muestra tu **alijo acumulado** y tu **probabilidad del confidente** 🔒, que **sube** según mueves el dial (feedback en vivo) |
| Aviso de huella | recordatorio: "a más tajada, más fácil que el confidente te pille — y más déficit visible si la bóveda quedó nítida" |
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
| **Selector de objetivo** | lista de honrados vivos; se vota/acuerda a quién delatar (acuerdo o mayoría entre buitres) |
| **[Delatar a ‹Alias›]** | registra `DelacionEvent` 🙈 (objetivo se revelará en el amanecer) |
| Aviso | "si tiene **coartada** esta noche, la delación falla y no cae nadie (os enteraréis en el amanecer)" |

**Rama B — queda EXACTAMENTE 1 Buitre vivo → se DESBLOQUEA RECLUTAMIENTO (opcional):**

| Elemento | Nota |
|---|---|
| Elección | **[Delatar a un honrado]** · **[Reclutar a un honrado]** (nuevo) · ‹No hacer nada esta noche› |
| Si elige **Reclutar** | selector de honrado objetivo → envía **oferta** (S14 al objetivo). Sustituye a la delación de esa noche |
| Dilema mostrado | *"Si acepta, sois dos y el botín se parte. Si rechaza, cae delatado (salvo coartada)."* |
| **[Enviar oferta a ‹Alias›]** | registra `Reclutamiento` status `offered` 🙈 |

> En el ejemplo, el reclutamiento se desbloquea en R3 (cuando el confidente ya cazó a un buitre en R2).

---

### S14 — Oferta de reclutamiento (al HONRADO objetivo) ⚡ ⏱

Pantalla **privada** que recibe el honrado elegido. Llega por push ("el Perista tiene una propuesta para ti").

| Elemento | Nota |
|---|---|
| La "carta" | *"Alguien de la banda te quiere dentro. Únete a los Buitres… o atente a las consecuencias."* (no revela **quién** ofrece) |
| Explicación | si **aceptas**: te vuelves Buitre (conclave, puedes picotear, cobras como buitre); esta noche **no cae nadie**. Si **rechazas**: eres **delatado** (salvo coartada), pero **sigues cobrando** tu parte si ganan los honrados |
| **[Aceptar — unirme]** | ⚡ |
| **[Rechazar]** | |
| ⏱ Sin responder a tiempo | *(auto)* cuenta como **RECHAZO** → delatado |

**Ramas de resultado:**
- **Aceptado:** `Reclutamiento = accepted` 🙈. El objetivo pasa a Buitre → en el amanecer **no cae nadie**;
  en próximas noches ve S12/S13. Ahora hay 2 buitres otra vez (alarga la partida).
- **Rechazado (o sin respuesta):** `rejected`/`noResponse` → se resuelve como **delación**:
  - **Sin coartada** → cae detenido (se ve en S16). Sigue cobrando si ganan honrados.
  - **Con coartada** esa noche → la delación **falla**, **no cae nadie**, y el objetivo se entera de que
    "intentaron incriminarle" (sin saber quién). *(La coartada también protege del reclutamiento-rechazo.)*

Nada de esto es público durante la partida; va al **Expediente** (intentos incluidos).

---

### S15 — Vigía: elegir a quién vigilar ⏱

Solo si **Vigía activado** y solo lo ve el Vigía (🙈). Timing: **tras el AJUSTE** (elige para la noche
siguiente); **en R1, durante el RECON** (no hubo ajuste previo).

| Elemento | Nota |
|---|---|
| Lista | jugadores vivos (puede **repetir** objetivo de rondas anteriores) |
| **[Vigilar a ‹Alias›]** | registra objetivo 🙈 |
| Aviso | "sabrás **si picoteó** esa noche; 'no picoteó' no descarta que sea buitre. Si hablas de más, te delatan" |
| Si no elige | *(auto)* repite el último objetivo, o "n/a" si no tenía |

Si el objetivo **cae o abandona** antes de esa noche → el informe (S18) dirá **"n/a"**.

---

### S16 — Amanecer / Resultado ⚡

Fase `AMANECER`. El Perista cuenta la noche. **Vista pública** (🌐) + mensajes **privados** (🔒) si te toca.
Es el momento de mayor carga dramática.

**Bloque 1 — El botín y el déficit (🌐):**
- **Bóveda nítida (recon bueno):** "El golpe rindió **X**. Faltan **Y** → **alguien picoteó Y**." (magnitud
  exacta, nunca por persona).
- **Bóveda a ciegas (recon malo):** "El plan iba flojo: no sabemos con certeza cuánto falta." (déficit
  incierto/oculto → la tajada pudo colarse).
- Botín acumulado total hasta ahora.

**Bloque 2 — ¿Quién cayó? (🌐) — variantes:**

| Caso | Qué se muestra |
|---|---|
| **Delación con éxito** | "La poli se llevó a **‹Alias›**. Alguien habló." (objetivo 🌐; **autores 🙈**). Revela si era honrado/buitre **no** — el rol del detenido por delación **no** se revela (solo por voto o confidente). *(Ajuste: el detenido por delación NO revela bando; sí lo hace el expulsado por voto y el cazado por confidente.)* |
| **Delación bloqueada por coartada** | "Esta noche no cayó nadie." Y **en privado** al objetivo (🔒): "Intentaron incriminarte, pero tenías coartada." (no sabe quién) |
| **Confidente caza a un buitre** | ⚡ "El confidente cantó: **‹Alias›** era **BUITRE**." (revela bando 🌐). → **esta jornada se SALTA el AJUSTE (S17)** |
| **Reclutamiento aceptado** | "Noche tranquila, no cayó nadie." (nadie sabe que hubo captación) |
| **Reclutamiento rechazado** | igual que delación con éxito (cae el que rechazó) o bloqueada (si tenía coartada) |
| **Noche en blanco** | "Nadie cayó esta noche." |

**Bloque 3 — Mensajes privados (🔒):**
- Al **detenido**: "Te han trincado. Pasas a espectador." → estado en S9/S22. (Si buitre y fue por
  **confidente**, pierde fracción del alijo `f`; si fue por delación/voto, conserva alijo íntegro.)
- Al **Vigía**: aparece el acceso a **S18** (informe de la noche vigilada).

**Acciones:** **[Ir al tablón]** (S19) · **[Al ajuste]** (si hay) · ⏱ ack o temporizador corto → siguiente fase.

**Comprobación de fin (auto):** tras el amanecer se chequea el fin (no quedan buitres / quedan 2) → puede
saltar a S23.

---

### S17 — Ajuste de cuentas (debate + voto público) ⚡ ⏱

Fase `AJUSTE`. **Se omite** si el confidente cazó a alguien en S16 (el día elimina máx. 1).

| Fase interna | Elementos |
|---|---|
| **Debate** | **chat en vivo** (WebSocket + Hibernation) ⏱; se puede citar el Tablón |
| **Voto PÚBLICO** 🌐 | selector de a quién entregar; **todos ven quién vota a quién** en vivo. **[Votar a ‹Alias›]** · ‹Cambiar voto› (hasta cerrar) |
| Si no vota | *(auto)* se cuenta como abstención (no suma a su mérito-voto) |
| **Resultado** ⚡ | el más votado es **expulsado** y **se revela su rol** (honrado/buitre) 🌐. Animación de reveal |
| **Empate** | según regla elegida en S1: repetir votación / azar / "nadie sale" |

Tras el ajuste: se actualiza **mérito-voto** 🔒; se comprueba el **fin**; si sigue, el Vigía elige objetivo
(S15) para la noche siguiente, y vuelta a S10.

**Notificaciones:** "hora de votar" + recordatorio; al cerrar: "Expulsado: ‹Alias› — era HONRADO/BUITRE".

---

### S18 — Vigía: informe privado 🔒

Solo el Vigía, en el amanecer siguiente a su vigilancia.

- **"‹Alias› PICOTEÓ esta noche."** → culpa fiable (picotear es exclusivo de buitre).
- **"‹Alias› no picoteó."** → no descarta (pudo ser un buitre que no robó esa noche).
- **"n/a"** → el objetivo cayó/abandonó antes.

Botón **[Entendido]**. El Vigía decide **si** y **cómo** usar esto en el debate (S17) — y asume el riesgo de
que lo delaten si habla de más. Va al Expediente (quién era el Vigía, a quién vigiló, qué vio).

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

| Canal | Quién | Cuándo "en vivo" |
|---|---|---|
| **General** 🌐 | todos los vivos (eliminados → ver S22) | en vivo en el **ajuste**; polling el resto |
| **Conclave** 🙈 | solo buitres vivos | en vivo en la **noche** |
| (futuro) Fantasmas | eliminados/espectadores | — |

Controles: enviar, citar tablón, reportar mensaje (antiabuso/moderación básica). Rate limiting + filtro de
toxicidad (`tecnico §6.5`). El servidor **filtra por conexión**: un honrado **nunca** recibe el conclave.

---

### S21 — Perfil / ajustes / notificaciones

- **Identidad:** nickname, alias actual, email (y estado **verificado / sin verificar** con CTA a verificar).
- **Notificaciones:** activar **Web Push** (requiere PWA instalada en iOS — banner "instala la app"),
  preferencias de email de respaldo, por tipo de evento (te toca, resultado, expulsión…).
- **Instalar PWA:** instrucciones add-to-home-screen.
- **Cuenta (RGPD):** exportar mis datos, **borrar cuenta** (borrado real), ver términos/privacidad.
- **Mis partidas:** activas e históricas (acceso a Expedientes pasados).

---

### S22 — Estados de borde

| Estado | Pantalla / comportamiento |
|---|---|
| **Detenido** (preso) | Hub en modo "Estás fuera (detenido)". Pasa a **espectador**: puede leer el Tablón y (post-MVP) chat de fantasmas. Si gana su bando y le corresponde, **cobra** (honrado detenido cobra; buitre detenido por confidente pierde fracción `f`). |
| **Expulsado** (por voto) | Igual que detenido en UI; su rol ya se reveló en S17. Buitre expulsado conserva alijo íntegro. |
| **Abandono** | inactivo **una ronda entera** → *(auto)* fuera. Aviso previo: "Llevas sin aparecer; si no actúas esta ronda, quedas fuera." Buitre que abandona **pierde todo** (alijo incluido). **Esa ronda SÍ se vota.** |
| **Reconexión** | al volver, el Hub reconstruye el estado por `serializeFor`; si perdió fases, resumen "qué pasó mientras no estabas" (solo público). |
| **Host se va** | si el host juega y abandona, el rol de árbitro pasa (o la sala sigue con config fija). *(Detalle a cerrar en `PENDIENTES §6.3`.)* |
| **Espectador** | ve partida (público) sin influir; mantiene el enganche. |

---

## 6. CIERRE

### S23 — Fin de partida ⚡

Se dispara (auto) cuando: **no queda ningún Buitre** (ganan Honrados) **o** **quedan 2 jugadores**
(se revelan roles → gana el bando según queden). Comprobado tras S16 **y** tras S17.

- Pantalla de desenlace: *"Se acabó el golpe."* + **bando ganador** ⚡.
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

Acciones: **[Compartir resultado]** (viralidad), **[Revancha]** (crea sala con misma config), **[Ir al inicio]**.

---

## 7. Partida de ejemplo — 8 jugadores, de principio a fin

Recorre **todos** los casos pedidos. Config: **8 jugadores, Vigía ON → 2 Buitres**, fase 8 h.

**Reparto (🙈 hasta el Expediente):**
- Buitres: **La Viuda**, **El Chófer**.
- Honrados: **El Cerebro**, **El Relojero** (*= Vigía*), **La Sombra**, **La Gata**, **El Nene**, **El Fontanero**.

**Onboarding (antes de empezar):**
- **El Cerebro** crea la sala (no tenía cuenta): S1 config (8 jug., Vigía ON, fase 8 h) → S2 email+nick+alias
  → **S3 "revisa tu correo"** → abre el **magic link** (S4) → **S7 Lobby con el enlace de compartir**.
- **La Viuda** ya tenía cuenta → abre el enlace, sesión activa → **S6 rama B** → **S7 en un toque**.
- **El Nene** no tiene cuenta → abre el enlace → **S6 rama C**: nick + alias + email (diferible) → **entra ya**
  a S7; el magic link le llega en segundo plano.
- El resto se une igual (B o C). Al llegar a 8, El Cerebro pulsa **[Empezar]** → **S8 reveal**: cada honrado
  ve su carta; El Relojero ve además que es **Vigía**; La Viuda y El Chófer se ven mutuamente y entran al
  **Conclave**.

### Ronda 1 — recon BUENO · delación con éxito · voto fallido · Vigía

| Fase | Qué pasa | Pantallas / casos |
|---|---|---|
| **RECON** (S10) | La banda acierta mucho → **bóveda NÍTIDA**. Se sortea **coartada** entre quienes aciertan la especial → le toca a **La Gata** (🙈, ella solo sabe que "tiene coartada"). **El Relojero (Vigía)**, al ser R1, elige durante el recon: **vigila a La Viuda** (S15). | recon OK; coartada otorgada; Vigía R1 |
| **NOCHE** (S12/S13) | La Viuda y El Chófer picotean (dial). En el **Conclave** acuerdan **delatar a El Fontanero**. El confidente tira el dado por cada buitre → **no caza** a nadie. | tajada; delación elegida |
| **AMANECER** (S16) | Bóveda nítida → "faltan Y → alguien picoteó Y" (magnitud). **El Fontanero cae detenido** (delación con éxito; no revela bando). **El Relojero** recibe informe (S18): **"La Viuda PICOTEÓ"** → sabe que es Buitre. | déficit visible; **delación OK** |
| **AJUSTE** (S17) | Debate en vivo. El Relojero insinúa sin quemarse. Voto público → la banda se equivoca y **expulsa a El Nene (HONRADO)**. Reveal: honrado. | **voto fallido** |

Vivos: El Cerebro, El Relojero, La Sombra, La Gata, La Viuda, El Chófer (6). El Relojero elige nuevo objetivo
(S15): **vigila a El Chófer**.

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
| **RECON** (S10) | Recon normal. El Relojero (S15, elegido tras… no hubo ajuste en R2, así que mantiene/renueva objetivo): **vigila a El Chófer**. | — |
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
| Invitado **sin cuenta** (diferible) | S5–S6 (rama C) | El Nene |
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

## 9. Decisiones de flujo a confirmar (antes de wireframes de arte)

1. **Asimetría host/invitado en el magic link:** el host **espera** la verificación (S3) antes de ver el
   enlace de compartir; el invitado entra en **diferido**. ¿Se mantiene (a petición actual) o se unifica a
   diferible también para el host? *(Afecta a S2–S4, S7.)*
2. **¿El detenido por delación revela bando en el amanecer?** Propuesta aquí: **no** (solo el expulsado por
   voto y el cazado por confidente revelan rol). Validar contra `Guia-Rapida` / `Reglas`.
3. **Mostrar el nº de buitres en el lobby** (S7) sí/no.
4. **Orden de resolución de la noche** cuando coinciden confidente + delación + coartada + reclutamiento
   (quién "gasta" la baja del día). Lo arbitra el servidor; conviene fijar la precedencia explícita.
5. **Feedback del recon** (S10): inmediato por pregunta vs. al amanecer.
6. **Host que juega y abandona** (S22): traspaso de arbitraje.

> Todo lo que se cierre de aquí se anota en `PENDIENTES-y-Decisiones.md §1` (fecha + porqué + docs) y, si
> toca mecánica, se refleja en `../ideation/`.
