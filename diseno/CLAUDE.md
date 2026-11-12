# CLAUDE.md — `diseno/`

Carpeta del **frente de marca y diseño** (frente 6.2 de `Pendientes.md`). Aquí vive la identidad visual y
verbal del juego: briefing, guía de marca/tono, sistema de diseño (tokens), avatares, iconografía y la
dirección de arte de las pantallas.

> Nombre de carpeta **sin acento** (`diseno/`) para igualar la convención de `tecnico/` y evitar problemas en
> CLI/git.

## Contenido

- **`Briefing-Identidad-y-Marca.md`** — encargo al equipo de diseño: contexto del producto, posicionamiento,
  personalidad, universo de inspiración (con libertad creativa), tono de *El Perista*, pantallas a dirigir,
  restricciones y naming/dominio. **Punto de partida de este frente.**
- **`Identidad-Visual.md`** — **assets de marca entregados** (logo, favicon, paleta/tokens, tipografía,
  accesibilidad) a medida que se cierran; ficheros en **`./assets/`**. Complementa al Briefing (que es el
  encargo). *(Identidad v1 **aprobada** 2026-10-27; variantes a iterar.)*
- **`Flujo-de-Pantallas-y-Journeys.md`** — guion de UX previo al arte: mapa de todas las pantallas, botones/
  opciones de cada una, journeys de onboarding (host sin cuenta, invitado con/sin cuenta) y **todas las
  bifurcaciones** del ciclo (con/sin Vigía, delación, coartada, confidente, reclutamiento aceptado/fallado,
  recon bueno/malo), con una partida de ejemplo de 8 jugadores de principio a fin. Base para los wireframes.
- **`Como-Se-Juega-Jugador.md`** — **guía "Cómo se juega" de cara al JUGADOR**, reescrita el 2026-11-11
  tras el playtest. Dos partes: **Lo imprescindible** (1 Qué es · 2 Cómo se gana · 3 Las fases, con dibujo
  de la ronda y qué pasa al cierre · 4 Cómo se cae y qué cobras si caes · 5 Cómo se descubre a un buitre y usar el chat), en frase llana y con **los mismos
  textos que la app** (fuente: `Explicar-El-Juego.md §3`); y **A fondo + consulta** (6 mecánicas: botín y
  alijo, Confidente y calor, coartada, Vigía, reclutamiento, reparto, minijuegos — con la capa narrativa 🎭
  de El Perista y la llana 🎮 — y 7 glosario). Verificada contra el código.
  **Versión EN espejo en `Como-Se-Juega-Jugador.en.md`** (glosario EN de `i18n-Strings.md`; el ES manda).
  **Página pública:** `apps/web/public/como-se-juega.html` — HTML autocontenido (CSS + JS vanilla inline,
  sin build), bilingüe ES/EN con conmutador por `localStorage`, buscador en vivo, índice pegajoso agrupado
  (imprescindible / a fondo / consulta), secciones 1–4 destacadas y la atmósfera/tokens de marca copiados de
  `apps/web/src/index.css`. Iconos en `apps/web/public/como-se-juega/`. *(Página: 2026-10-30; nueva
  estructura: 2026-11-11.)*
- **`Explicar-El-Juego.md`** — **implementado (fase 1, 2026-11-11)** para que el juego se entienda: diagnóstico del
  playtest, **textos canónicos compartidos** (el juego en 3 frases, cómo se gana, las fases, cómo se cae,
  pantalla del caído) que reutilizan la **guía reescrita** y el **HUD**, bocetos de interfaz y desajustes
  docs↔código. En revisión; al cerrarse, sus textos pasan a `i18n-Strings.md` y reescriben `Como-Se-Juega-Jugador`.
- **`Voz-El-Perista.md`** — guía de **tono y voz** del narrador (El Perista): quién es, principios de voz,
  **reglas duras de no-filtración** en el copy, y un **banco de microcopys** por momento del juego
  (invitación, reparto de rol, recon, bóveda, conclave, amanecer, voto, fin, push, errores) + los
  `objetivoDelGolpe` en voz. Cumple el briefing §7.
- **`Copys-El-Perista-Variantes.md`** — **banco completo de copys**: **5 variantes por mensaje** (53
  mensajes: onboarding, reparto de rol, recon, bóveda, conclave, amanecer, voto, fin, push, errores).
  **Fuente de verdad de los strings**; el frontend las rota. Depende de la guía de voz.
- **`i18n-Strings.md`** — **inventario completo de cadenas de cara al usuario** (ES↔EN), cada texto como
  **key** con su traducción. Cubre el banco de copys de El Perista (5 variantes), los tooltips `ayuda-*` y los
  textos de interfaz (`ui.<area>.<elemento>`). Incluye la **regla de locale** (bilingüe por `navigator.language`,
  sin selector) y el **glosario EN** de dominio. Directamente convertible a `es.json`/`en.json`. Depende del
  banco de copys y de los docs de pantallas/wireframes.
- **`Wireframes-Pantallas-Clave.md`** — detalle de interfaz (layout, componentes, estados, qué datos se
  muestran y cuáles no) de las pantallas densas; un nivel por debajo del guion de `Flujo…`. Hechas: **el
  Tablón del detective (§A)**, **la Bóveda del buitre (§B)**, **el Expediente final (§C)** — reutiliza el
  Tablón desclasificado (🙈→🌐) + 3 pestañas nuevas (Reparto, La verdad, Tu partida)—, la **Sala de
  deliberación (§D)** —un esqueleto compartido (chat en vivo + votación contrarreloj) con dos pieles, el
  **Conclave** (S13, 🙈) y el **Ajuste de cuentas** (S17, 🌐 voto público)—, el **Reveal de rol (§E, S8)**
  (carta de un solo acto; buitre en dos tiempos; Vigía en **carta única** con el ojo destacado), el **Recon / El Plano (§F, S10)**
  (reveal del golpe para poner en ambiente → estudio sin reloj → test de 5 preguntas seguidas con cajón del Plano y feedback solo-color), la **Oferta
  de reclutamiento (§G, S14)** (dilema privado del honrado objetivo + mini-reveal al aceptar) y el **Amanecer
  (§H, S16)** (narración híbrida en 3 bloques, déficit emborronado "a ciegas", beats privados 🔒 incl. el
  informe del Vigía).

## Reglas locales

- La **temática y el glosario** mandan: usar los términos canónicos (botín, tajada, bóveda, coartada,
  delación, confidente…; ver `CLAUDE.md` raíz). *Coartada* nunca es "escudo".
- **IP propia:** prohibido evocar la marca/estética de *The Traitors*.
- **Móvil + modo oscuro primero**; tokens compatibles con Tailwind + shadcn/ui.
- Toda decisión de marca que se cierre se anota en `Decisiones.md` (con fecha + porqué + docs
  afectados), como el resto del repo.
