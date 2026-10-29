# Briefing de Identidad y Marca — *An Honest Job*

> **Para:** equipo de diseño / subagente `diseno-marca`.
> **De:** dirección de producto.
> **Fecha:** 2026-10-26.
> **Objetivo:** crear la identidad visual y verbal del juego. Este documento da **contexto y dirección**, no
> impone soluciones: hay **libertad creativa** deliberada en el territorio visual (ver §6, universo de inspiración).

---

## 1. El producto en una cápsula

**An Honest Job** es un **juego web de deducción social** (familia de *The Traitors* / "el pueblo
duerme") con **temática atraco / heist**. Una cuadrilla de ladrones da **golpes** cada noche para llenar un
**botín común**; entre ellos se esconden unos **Buitres** que **picotean** del botín y **delatan** a los
**Honrados**. Todos juegan por descubrir quién traiciona antes de quedarse sin banda.

- **Plataforma:** PWA móvil (se juega sobre todo en el teléfono). Partidas **asíncronas por días** (una fase
  cada ~30 min a 1 día), con momentos **en vivo** puntuales (el *ajuste de cuentas* y el *cónclave*).
- **Es IP propia.** **Prohibido** usar la marca, el logotipo, la tipografía o la estética de *The Traitors*.
  Nos inspiramos en el **cine de atracos**, no en ese programa.
- **Solo puntos**, nada de dinero real.

## 2. Qué pedimos (entregables)

El equipo debe proponer un **sistema de marca**, no solo un logo:

1. **Nombre y logotipo** — el nombre internacional está por decidir (ver §10); entregar logotipo + variantes
   (horizontal, icónica/app-icon, monocromo, favicon).
2. **Identidad visual** — paleta, tipografías, iconografía, texturas/tramas, tratamiento de imagen/ilustración.
3. **Sistema de diseño** — tokens compatibles con **Tailwind + shadcn/ui** (colores, tipografía, espaciado,
   radios, sombras), pensados para **modo oscuro primero**.
4. **Avatares de ladrón** *(post-MVP / futuro)* — set de "máscaras" visuales para acompañar al nick. **No hay
   alias de ladrón:** cada jugador se identifica con su **nick**; ver `PENDIENTES §1` "Identidad: solo NICK".
5. **Iconografía de mecánicas y roles** — botín, alijo, tajada, bóveda, coartada, delación, confidente, vigía,
   recon/El Plano, reclutamiento (ver glosario §9).
6. **Wireframes + dirección de arte de pantallas clave** (ver §8) y de **notificaciones push**.
7. **Guía de tono y voz** del narrador **"El Perista"** (ver §7).

Formato de entrega: tablero/Figma + un documento resumen. Todo lo que se cierre se anotará en `PENDIENTES`.

## 3. Público y contexto de uso

- **Jugadores de juegos sociales/party** (tipo Among Us, Werewolf, Gartic) y fans de la ficción de atracos.
- **Adulto/joven-adulto** (age gate 14+). Tono con picardía, no infantil, pero **sin crudeza** (es un juego
  de salón, no gore).
- **Uso en el móvil, a ratos, durante varios días**: la identidad debe funcionar en **pantallas pequeñas**,
  de un vistazo, y sostener una partida larga sin cansar.
- Internacional: el nombre y los iconos deben leer **sin depender del español**.

## 4. Posicionamiento

> *Elegancia de atraco con un cuchillo escondido.* Glamour, planificación y estilo por fuera; **paranoia,
> traición y codicia** por debajo.

Dos polos que la marca debe sostener a la vez:
- **El golpe perfecto** — sofisticación, cuadrilla cómplice, planazo, estilo *cool*.
- **El honor roto** — la duda, el soplo, la mano en la caja, "no te fíes de nadie".

## 5. Personalidad de marca

- **Cómplice** — te mete en la banda, te habla de tú.
- **Astuta y con doble sentido** — juega con lo que se dice y lo que se oculta.
- **Elegante pero canalla** — traje impecable, moral flexible.
- **Tensa** — siempre hay algo en juego esta noche.
- *Evitar:* lo violento/explícito, lo cutre-cómico, lo infantil, el cliché de "ladrón con antifaz y saco de €".

## 6. Universo de inspiración (aquí está la libertad creativa)

No buscamos copiar ninguna de estas referencias: son **paletas de sensaciones** para destilar un territorio
propio. Tómense las que mejor compongan.

- **Cine de atracos clásico / "El Golpe" (*The Sting*)** — estafa elegante, estética de época, cartelería
  retro, tipografía con carácter, el placer del engaño bien ejecutado.
- **Ocean's Eleven (saga)** — banda carismática, *split-screen*, cool contemporáneo, ritmo, planificación con
  estilo, Las Vegas/casino, cada miembro con su rol.
- **Ahora me ves (*Now You See Me*)** — ilusionismo y misdirección: lo que ves no es lo que pasa; magia,
  cartas, simbología oculta, "mira aquí mientras robo allá". Encaja con el **farol** y la **información oculta**.
- **Estética *heist* moderna / atraco con monos y máscaras** — tensión de equipo, planos cenitales de la
  bóveda, cuenta atrás, cámaras de seguridad, planos del edificio ("El Plano" = nuestro recon).
- **Film noir / neo-noir** — claroscuro, humo, callejón, desconfianza; soporta el eje "honor roto".

**Claves transversales a explorar:** la **máscara** (identidad oculta), la **cara y la cruz** (dos bandos),
los **planos del golpe**, la **bóveda/caja fuerte**, las **cartas y el truco**, la **sombra que delata**.

## 7. Tono y voz — "El Perista"

El sistema/servidor se personifica como **El Perista** (el que compra lo robado y lo sabe todo). Es el
**narrador** que anuncia fases, resultados y pullas.

- **Voz:** cómplice, con retranca, un punto cínico; te trata de tú, como si fueras de la banda.
- **Nunca** revela secretos ni toma partido (es autoridad imparcial, pero con sorna).
- **Ejemplos de registro** (orientativos, a pulir por el equipo):
  - Abrir noche: *"Cae la noche. La caja espera. ¿Cuánto de honrado vas a ser hoy?"*
  - Tras una delación: *"Esta mañana falta uno en la mesa. La poli fue directa. Alguien habló."*
  - Ajuste de cuentas: *"Las cartas boca arriba. ¿A quién entrega la banda?"*
- Entregar: principios de voz + 15–20 microcopys tipo (fases, resultados, errores, notificaciones push,
  pantalla vacía, invitación a sala).

## 8. Pantallas y piezas a dirigir (PWA móvil)

Priorizar **móvil** y **modo oscuro**. Momentos emocionales marcados con ⚡.

- **Entrada / crear-unirse a sala** y pantalla de **sala de espera** (la banda reuniéndose).
- **Lobby de ronda / estado del día** — en qué fase estamos, cuenta atrás, qué se espera de ti.
- **Recon "El Plano"** — mini-trivia que prepara el golpe.
- ⚡ **La Bóveda** — momento de aportar al botín y (si eres buitre) **picotear**: el dial 0→tope, tenso y secreto.
- ⚡ **Ajuste de cuentas** — votación pública + **chat en vivo**.
- ⚡ **Amanecer / delación** — quién cayó; alta carga dramática.
- **Reclutamiento** — la "carta" que ofrece a un honrado unirse a los buitres.
- **Tablón del detective** — registros públicos (votos, delaciones, déficit, recon) para deducir.
- **Expediente final** — el gran reveal: roles, quién picoteó cuánto, ranking. Pieza de cierre memorable y
  compartible.
- **Notificaciones push / email** — identidad reconocible en una línea.
- **App icon / splash / PWA install**.

## 9. Glosario que la iconografía y los textos deben respetar

Términos canónicos (en español en producto; ver `CLAUDE.md` raíz):
**Botín** (caja común) · **Alijo** (mordida privada del buitre) · **Tajada** (meter mano) · **Bóveda** (el
golpe de la noche) · **Recon / El Plano** (la trivia) · **Coartada** (protege de la delación — *nunca* decir
"escudo") · **Delación** (entregar a un honrado) · **Ajuste de cuentas** (la votación, voto público) ·
**Confidente** (tirada del sistema que delata al que más picotea) · **Vigía** (rol honrado que ve si alguien
picoteó) · **Cuadrilla** (subgrupo del golpe) · **Reclutamiento** · **Expediente** (informe final) ·
**El Perista** (el sistema/narrador) · **Buitre / Honrado** (los dos bandos).

## 10. Naming y dominio

**Nombre DECIDIDO (2026-10-29): _An Honest Job_.** Nombre único de marca — **mismo en ES y EN** (los nombres
de marca no se traducen) — que **sustituye** al nombre interno histórico *Honor entre Ladrones*. Cumple lo
que pedía este briefing (**corto, en inglés, pronunciable e internacional**) y sostiene logotipo e icono con
el **isotipo v1** (bóveda/mira) ya aprobado, que se **mantiene**. Ironía *heist*: una banda de ladrones
llamando "trabajo honrado" a su golpe — conecta con el bando **Honrado/Loyal** y con "honor among thieves".
El research de nombres/dominios de §10.1 queda como **histórico** (candidatos previos descartados).

### 10.1 Research de dominios (2026-10-26)

Búsqueda de disponibilidad hecha vía **RDAP** (servidores autoritativos: Verisign para `.com`, Identity
Digital para `.io`). Método y caveats:

- **"Libre" = no registrado ese día.** Falta confirmar en un registrador el **precio real** (algunos `.io` y
  nombres "premium" cuestan más) y que **no pise una marca registrada** antes de comprar.
- Se exploraron tres vetas: palabras temáticas sueltas, nombres **acuñados/brandables**, y guiños al
  **glosario propio** (`perista`, `tajada`, `fence`, `mole`).

**Conclusión principal:** el espacio de **palabras cortas sueltas en `.com` está agotado** — ocupadas todas
las probadas (`heist`, `skim`, `snitch`, `greed`, `loot`, `vault`, `thecut`, `thefence`, `cahoots`, `fink`,
`getaway`, `themole`, `caper`, etc.). Las oportunidades están en **`.io`** y en **nombres compuestos/acuñados**.

**Candidatos LIBRES hoy (recomendados):**

| Dominio | Gancho temático | Nota |
|---|---|---|
| **themole.io** | "el topo" — el infiltrado; concepto clásico de deducción social | corto, fuerte, muy brandable |
| **heistly.io** | heist + sufijo de marca | moderno, suena a producto |
| **perista.io** | *El Perista* (narrador/servidor autoritativo) | guiño propio único, defendible como marca |
| **thefence.io** | "the fence" = el perista en inglés | claro para angloparlantes |
| **honorthieves.com** y **honorthieves.io** | "honor among thieves" — el corazón del concepto | libre en **ambos** TLD |
| **skimorsplit.com** | "tajada o reparte" — el dilema central | describe la mecánica |
| **loyalorgreedy.com** | "honrado o buitre" — los dos bandos | eslogan-dominio |
| **nocleanhands.com** | "nadie tiene las manos limpias" | tono noir, evocador |
| otros `.com` libres | `skimheist`, `sisagame`, `thievesgame`, `playthemole`, `getthemole`, `heistornot` | descriptivos, de reserva |

**Recomendación de dirección:** `themole.io` o `heistly.io` como marca corta e internacional;
`honorthieves.com` si se prefiere `.com` fiel al concepto; `perista.io` como la apuesta con **más
personalidad propia**. El equipo puede proponer nombre nuevo, pero conviene **validar disponibilidad antes de
enamorarse** de él (las palabras sueltas en `.com` ya no existen).

**Ocupados relevantes** (por si surgen en propuestas): `heist.*`, `skim.*`, `snitch.*`, `greed.*`, `loot.*`,
`vault.com`, `thefence.com`, `cahoots.*`, `fink.*`, `getaway.*`, `themole.com`, `heistly.com`, `perista.com`,
`tajada.io`, `ratfink.*`, `turncoat.com`, `doublecross(ed).com`.

**Pendiente:** registrar el dominio elegido en `PENDIENTES §6.5` una vez decidido el nombre y verificado el
precio.

### 10.2 Dominios de *An Honest Job* (2026-10-29)

Decidido el nombre, se comprobó disponibilidad del match exacto y variantes (RDAP, mismo método que §10.1):

- **`anhonestjob.com` — LIBRE** ✅ (match exacto de marca en `.com`; lo que §10.1 no logró con ningún
  candidato). También libres: `anhonestjob.io/.app/.game/.co/.net/.org/.gg`, `honestjob.io/.app`,
  `thehonestjob.com/.io`, `playanhonestjob.com`, `anhonest.io`.
- **Ocupado:** `honestjob.com` (con artículo "an" sí está libre).
- **Recomendación (original):** registrar **`anhonestjob.com`**.
- ✅ **Decisión final (2026-10-29): se compró `honestjob.app`** (Cloudflare Registrar), no `anhonestjob.com`.
  Es el **dominio canónico** del proyecto. Ver `PENDIENTES §1` "Dominio canónico = `honestjob.app`".

⚠️ **Antes de comprar:** confirmar **precio** en un registrador y hacer **búsqueda de marca registrada**
("An Honest Job" es una expresión común, con obras/medios homónimos) — RDAP solo dice si el dominio está
registrado, no si pisa una marca.

## 11. Restricciones y "qué NO hacer"

- ❌ **No** evocar *The Traitors* (marca, capa escocesa, castillo, tipografía del programa).
- ❌ **No** clichés baratos: antifaz negro + saco con "€", ladrón de dibajo animado.
- ❌ **No** violencia explícita ni armas como protagonista (el "asesinato" aquí es una **delación**, no sangre).
- ✅ **Sí** accesibilidad: contraste AA, no depender solo del color para distinguir bandos/estados, tamaños
  táctiles, legibilidad a pleno sol en móvil.
- ✅ **Sí** rendimiento: la identidad debe funcionar con **SVG/íconos ligeros** (es una PWA que escala a cero).
- ✅ **Sí** tokens listos para **Tailwind + shadcn/ui**, modo oscuro primero.

## 12. Preguntas abiertas para el equipo

1. ¿Una sola dirección o 2–3 **territorios** distintos para elegir (p. ej. "atraco elegante retro" vs.
   "neo-noir tenso" vs. "ilusionismo/misdirection")?
2. ¿Los avatares son **máscaras/iconos** o **personajes ilustrados**? ¿Cuántos en el set inicial?
3. ¿La marca es más **glamour del golpe** o más **paranoia del honor roto**? (Recomendación: equilibrio, con
   el glamour como piel y la paranoia como alma.)
4. Propuesta de **nombre comercial** (ver §10).

---

*Documento de encargo. Las decisiones que se cierren se registran en `PENDIENTES-y-Decisiones.md` (frente 6.2)
y los activos finales viven en esta carpeta `diseno/`.*
