# Análisis de competidores — *Traidores Online*

> 📚 **DOCUMENTO DE INVESTIGACIÓN (archivado).** Análisis de mercado que fundamentó el posicionamiento;
> no cambia con las decisiones de diseño. El diseño vivo está en la raíz del proyecto; decisiones en
> [`../PENDIENTES-y-Decisiones.md`](../../PENDIENTES-y-Decisiones.md). El nombre de trabajo del juego es
> **"Honor entre Ladrones"** (aquí aparece el genérico "Traidores Online").

> ¿Hay competidores? Sí, varios, pero **ninguno ocupa exactamente nuestro hueco**. Qué hacen,
> qué podemos aprender de cada uno y dónde está la oportunidad.
>
> Complementa: [`Traidores-Online-Diseno.md`](../../tecnico/Traidores-Online-Diseno.md) ·
> [`Deduccion-Sabotaje-Minijuegos-Ideacion.md`](../Deduccion-Sabotaje-Minijuegos-Ideacion.md)
>
> Fecha: 2026-10-25

---

## 1. Conclusión

El mercado está poblado pero **segmentado**: el juego oficial de *The Traitors* es
**un solo jugador** (narrativo), las plataformas de Werewolf/Mafia online tienen multijugador
y deducción profunda **pero sin la temática ni la economía de bote/misiones**, y *Among Us*
tiene misiones + sabotaje **pero en tiempo real y sin voto-deducción por datos**. Nuestro
hueco —**Traidores multijugador con amigos + economía de bote + sabotaje que genera deducción
+ asíncrono**— está relativamente libre.

---

## 2. Mapa de competidores

| Competidor | Qué es | Modelo | Fortaleza | Debilidad / hueco |
|-----------|--------|--------|-----------|-------------------|
| **The Traitors: Interactive Game** (Fusebox / Nazara) | Juego **oficial licenciado** de *The Traitors* | iOS/Android, **1 jugador**, narrativo de elecciones | Marca oficial, 22 personajes, 12 días, misiones+bote+escudos, "traits" (Leader/Chameleon/Wildcard) | **No es multijugador con amigos** — es una experiencia solitaria guionizada |
| **werewolv.es** | Plataforma de Werewolf **asíncrono** (play-by-day) | Web, multijugador, por días | Mejor referente de **asíncrono**: votos como prueba persistente, identidades nuevas por partida, chat + "casos" escritos | Sin temática Traitors; sin bote/misiones; nicho de aficionados duros |
| **Ultimafia** (sucesor de EpicMafia) | Comunidad Mafia en **tiempo real** | Web, multijugador | **Roles "enchufables"** y editor de setups; longevidad por comunidad | UI anticuada; **barrera de entrada alta** para novatos |
| **Among Us** | Deducción social con **tareas + sabotaje** | Multiplataforma, tiempo real | La fórmula **misión + sabotaje** probada a escala masiva; sabotaje como caos | Tiempo real; el sabotaje **no genera deducción por datos**, solo urgencia |
| **Apps casuales** (Wolf & Mafia, Werewolf Online, "one-phone") | Narrador digital / party game | Móvil, presencial o texto | Cero fricción, gratis, sin registro | Pensados para **jugar en persona** (un móvil que rota), no remoto |
| **Clubs por Zoom / Meetup** | Partidas organizadas (Traitors, The Mole, Decrypto) | Vídeo + humano | Comunidad fiel, prueban formatos | Requieren moderador humano y cita en vivo |
| **IA-agentes** (Linksouls.ai, Echo Chamber) | Deducción contra/junto a agentes IA | Web, experimental | Novedad; juegas solo cuando quieras | Aún nicho/experimental; no es social real |

---

## 3. Lecciones por competidor (y cómo las aplicamos)

### 3.1 Del juego oficial (Fusebox) — *el hueco grande*
- **Validación:** confirma que misiones→bote, escudos y la Mesa Redonda funcionan como
  producto digital; y que los **"traits" de personaje** (Leader/Chameleon/Wildcard) aportan
  identidad y color. → Podríamos añadir rasgos de jugador ligeros.
- **Oportunidad:** es **un jugador**. Toda la emoción de *The Traitors* es **jugar contra
  personas reales**. El multijugador-con-amigos bajo esta temática está **sin cubrir** por el
  licenciatario oficial. Ese es nuestro diferencial más claro.

### 3.2 De werewolv.es — *el manual del asíncrono*
Lecciones directamente aplicables a nuestro modo asíncrono:
- **El voto es prueba permanente.** Los patrones de voto de rondas anteriores se reutilizan
  como evidencia → obliga a los traidores a sostener una historia **a lo largo de días**.
  Valida nuestra "señal gratis" nº1 (registro público de votos).
- **Identidades nuevas por partida** (el mapeo a la cuenta real se revela al final): evita que
  la reputación contamine las lecturas. **Idea nueva a incorporar** a nuestro diseño.
- **Dos canales:** chat para discusión inmediata (conserva "tells" de tiempo para quien está
  presente) + **"casos" escritos** y compuestos. Valida nuestra *acusación estructurada* + la
  *ventana síncrona de Mesa Redonda*.
- **El asíncrono es más justo:** se juzga el argumento, no quién habla más rápido o con más
  aplomo. Buen argumento de marketing para nuestro modo por días.
- **Riesgo real:** los **abandonos** arruinan la partida de los demás. Hay que diseñar contra
  ellos desde el día 1 (sustituciones, auto-skip, reputación de compromiso).

### 3.3 De Ultimafia / EpicMafia — *longevidad y su precio*
- **Aprender:** la extensibilidad (roles enchufables, editor de setups por la comunidad) da
  años de vida. Nuestro "motor de roles enchufables" (ver diseño §6.2) va en esa dirección.
- **Evitar:** su **barrera de entrada**. UI densa y jerga para iniciados. Nosotros debemos
  priorizar **onboarding sin fricción** (entrar con un código, sin cuenta).

### 3.4 De Among Us — *la fórmula misión+sabotaje a escala*
- **Validación potente:** tareas + sabotaje es una de las fórmulas sociales más exitosas de la
  historia. Nuestro motor **"La Bóveda" con robo del bote** bebe de aquí.
- **Nuestra mejora:** en Among Us el sabotaje crea **urgencia**, no **deducción por datos**.
  Nosotros hacemos que el sabotaje **deje rastro estadístico** (el "dado de exposición") →
  cada misión fallida es una pista. Es Among Us **menos frenético y más detectivesco**, y
  **asíncrono**.

### 3.5 De las apps casuales y los clubs por Zoom
- **Aprender:** la fricción cero (sin registro, código de sala) es un valor enorme; lo
  adoptamos.
- **Hueco:** están atados a **jugar en persona** (un móvil que rota) o a **una cita en vivo
  con moderador humano**. Nosotros cubrimos el **remoto automatizado**, en vivo *o por días*.

---

## 4. Matriz de posicionamiento

| | **Tiempo real** | **Asíncrono / por días** |
|---|---|---|
| **Werewolf/Mafia genérico** | Ultimafia, Plato, partyat.games | werewolv.es |
| **Among Us (misión+sabotaje)** | Among Us | — *(casi vacío)* |
| **Temática The Traitors (bote, escudos)** | — *(vacío en multijugador)* | **← AQUÍ: Traidores Online** |
| **The Traitors oficial** | — | Fusebox (pero **1 jugador**) |

El cuadrante **"temática Traitors + misión/sabotaje + multijugador"** —sobre todo en
**asíncrono**— está prácticamente vacío.

---

## 5. Nuestra propuesta de valor diferencial

1. **Lo que Fusebox no da:** *The Traitors* **jugado contra personas reales**, con amigos, vía
   código de sala.
2. **Lo que werewolv.es no da:** la **capa de bote + misiones + sabotaje-como-deducción** y la
   temática Traitors, manteniendo sus mejores ideas asíncronas (voto-prueba, identidades
   nuevas).
3. **Lo que Among Us no da:** sabotaje que **genera deducción por datos** (no solo caos),
   ritmo detectivesco y **modo asíncrono**.
4. **Lo que Ultimafia no da:** **onboarding sin fricción** y una experiencia moderna.

---

## 6. Riesgos competitivos y mitigación

| Riesgo | Mitigación |
|--------|-----------|
| Fusebox saca **modo multijugador** oficial | Movernos rápido en el nicho asíncrono + sabotaje-deducción; no competir por la licencia sino por la **mecánica**. |
| **Marca/IP:** "The Traitors" es una marca registrada | Usar **tema propio** ("Traidores" genérico, ambientación original) para evitar problemas de licencia. |
| **Abandonos** matan el asíncrono (lección werewolv.es) | Sustituciones, auto-skip, reputación de compromiso, partidas de duración acotada. |
| Mercado saturado de Werewolf | Diferenciarnos por **mecánica (bote/sabotaje/deducción por datos)**, no por "otro Werewolf más". |

---

## 7. Qué incorporar al diseño a raíz de esto

- **Identidades nuevas por partida** (de werewolv.es) — reduce contaminación por reputación.
- **Doble canal** chat inmediato + "casos" escritos (ya alineado con acusación estructurada).
- **Rasgos de jugador ligeros** (de Fusebox) — identidad/color sin complejidad.
- **Plan anti-abandono** desde el MVP (sustituciones / auto-skip).
- **Tema e IP propios** para evitar conflicto con la marca registrada.
- Mantener el **onboarding sin cuenta** como ventaja frente a Ultimafia.

---

## Fuentes

- [BBC launches The Traitors online game — Televisual](https://www.televisual.com/news/bbc-launches-the-traitors-online-game/)
- [The Traitors: Interactive Game (Fusebox/Nazara) — GamingOnPhone](https://gamingonphone.com/news/the-traitors-interactive-game-unveils-the-table-of-betrayal-and-mind-games-on-your-screen-now-available-on-android-and-ios/)
- [Asynchronous Social Deduction Games — werewolv.es](https://werewolv.es/asynchronous-social-deduction-games)
- [Ultimafia (vía Mafia GitHub topic / comunidad)](https://github.com/topics/mafia)
- [Mafia (party game) — Wikipedia](https://en.wikipedia.org/wiki/Mafia_(party_game))
- [Top web social-deduction games — itch.io](https://itch.io/games/platform-web/tag-social-deduction)
- [Werewolf (Mafia) free party game — partyat.games](https://partyat.games/games/werewolf/)
- [Wolf & Mafia app](https://wolfmafia.app/)
