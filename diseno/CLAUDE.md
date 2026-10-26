# CLAUDE.md — `diseno/`

Carpeta del **frente de marca y diseño** (frente 6.2 de `PENDIENTES`). Aquí vive la identidad visual y
verbal del juego: briefing, guía de marca/tono, sistema de diseño (tokens), avatares, iconografía y la
dirección de arte de las pantallas.

> Nombre de carpeta **sin acento** (`diseno/`) para igualar la convención de `tecnico/` y evitar problemas en
> CLI/git.

## Contenido

- **`Briefing-Identidad-y-Marca.md`** — encargo al equipo de diseño: contexto del producto, posicionamiento,
  personalidad, universo de inspiración (con libertad creativa), tono de *El Perista*, pantallas a dirigir,
  restricciones y naming/dominio. **Punto de partida de este frente.**
- **`Flujo-de-Pantallas-y-Journeys.md`** — guion de UX previo al arte: mapa de todas las pantallas, botones/
  opciones de cada una, journeys de onboarding (host sin cuenta, invitado con/sin cuenta) y **todas las
  bifurcaciones** del ciclo (con/sin Vigía, delación, coartada, confidente, reclutamiento aceptado/fallado,
  recon bueno/malo), con una partida de ejemplo de 8 jugadores de principio a fin. Base para los wireframes.

## Reglas locales

- La **temática y el glosario** mandan: usar los términos canónicos (botín, tajada, bóveda, coartada,
  delación, confidente…; ver `CLAUDE.md` raíz). *Coartada* nunca es "escudo".
- **IP propia:** prohibido evocar la marca/estética de *The Traitors*.
- **Móvil + modo oscuro primero**; tokens compatibles con Tailwind + shadcn/ui.
- Toda decisión de marca que se cierre se anota en `PENDIENTES-y-Decisiones.md` (con fecha + porqué + docs
  afectados), como el resto del repo.
