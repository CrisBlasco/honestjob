# CLAUDE.md — `mockups/`

Maquetas navegables de las pantallas clave, servidas en **`/mockups`** (índice en `MockupsIndex.tsx`, rutas
en `App.tsx`). Son **referencia visual** del diseño: usan datos ficticios (`mock.ts`) y una barra propia
(`MockShell.tsx` → `MockTopBar`), **no** el estado real del juego ni `GameHud`.

## Regla — mantener las maquetas en sync con el front (obligatoria)

**Siempre que se cambie la UI de una pantalla de juego, hay que actualizar también su maqueta** (y al revés,
si se prototipa aquí, trasladarlo al front). Si no, `/mockups/` miente sobre cómo es el juego. Esto está en la
**Definición de HECHO** (`tecnico/Convenciones-Desarrollo.md §8`).

- **Forzado por el hook `.githooks/pre-commit`:** bloquea el commit si incluye una pantalla de juego con
  maqueta (lista `mocked` del hook = la columna "Front real" del mapa de abajo) y ninguna maqueta. Si añades
  una pantalla con maqueta, **añádela también a esa lista**. Escape para cambios sin UI: `SKIP_MOCKUP_CHECK=1`.
- **Preferible: que la maqueta monte el componente REAL** con una `RoomView` de ejemplo
  (`game/testFixtures` → `makeRoomView`), como `HudMock`, `CodeLockPoc` o `ExpulsionRevealMock`: así se
  mantiene en sync sola.
- Aplica a: layout, copy, estados, y **elementos transversales** como la **tira de pasos del HUD**
  (`GameHud` → `StepStrip`, que `MockTopBar`/`MockWindowSteps` **monta tal cual** vía la prop `steps`, con su
  ficha `StepSheet` al tocar un paso o el «?») y el **chat general** (botón 💬 + drawer, ver abajo). La ficha
  depende del **rol** y la **situación**: pasa `viewer` (p. ej. `VaultMock` y el Conclave, buitre) y
  `context` (minijuego de la noche) a `MockTopBar`. *(El chip «¿Qué hago aquí?» ya no existe: 2026-11-12.)*
- **Las maquetas no gastan las «primeras partidas»:** todas las rutas `/mockups/*` van dentro de
  `AutoIntroContext.Provider value={false}` (en `App.tsx`), así el HUD y las ayudas reales no abren solos la
  tarjeta de entrada a fase ni registran la sala como partida de aprendizaje.
- Si el elemento es transversal, cambiarlo en el componente compartido (p. ej. `MockShell`) y comprobar
  todas las maquetas de fase, no solo una.

### Chat general transversal (`ChatMock` → `MockChatButton` / `ChatPanel`)

El **chat general** 🌐 es accesible **toda la partida** desde la cabecera (decisión 2026-11-05 — ver
`Decisiones.md §1` y `diseno/Wireframes-Pantallas-Clave.md §0.2`). En las maquetas vive en `ChatMock.tsx`:
- `MockChatButton` (botón 💬 con **badge de no leídos**) va dentro de `MockTopBar`, así que **aparece en
  TODAS** las maquetas de fase. Abre el `ChatPanel` como **drawer desde la derecha** (`Sheet side="right"`).
- `ChatPanel` pinta el río del general: escriben **vivos y eliminados** (estos con etiqueta de estado;
  escriben pero **no votan**), avisos de **El Perista**, y **@menciones** resaltadas (`renderWithMentions`:
  azul = `@nick` dirigida; oro = `@all`). La nota recuerda que **`@all` es solo del host** en el MVP.
- La maqueta autónoma `ChatMock` (índice `S20`, `/mockups/chat`) muestra el panel abierto.
- El **ajuste** (`DeliberationMock` skin `reckoning`) ya **no** tiene chat en pantalla (2026-11-12): solo el voto
  y una invitación [Abrir el chat de la banda] que abre el panel lateral (`MockChatButton`, controlable desde
  `MockTopBar chatOpen/onChatOpenChange`), igual que `Reckoning.tsx`. El Conclave sí conserva su chat.

## Mapa pantalla (real) ↔ maqueta

| Fase · paso | Front real | Maqueta | `steps=` |
|---|---|---|---|
| night · reveal | `Reveal`/reparto | `RevealMock` (monta el componente REAL) | — (el HUD real no muestra pasos en el reveal) |
| night · recon | `Recon` | `ReconMock` (reveal→estudio→test) | `recon` (salvo el reveal del golpe) |
| night · recon (Vigía) | selector de vigilado | `LookoutMock` | — (sub-vista) |
| night · vault (buitre) | `Vault` | `VaultMock` | `vault` |
| night · vault (honrado) | `Vault` (honrado) | `LoyalVaultMock` | `vault` |
| night · conclave | `Conclave`/deliberación | `DeliberationMock skin="conclave"` | `conclave` |
| night · conclave (reclutamiento) | oferta | `RecruitmentMock` | `conclave` |
| day · amanecer | `Dawn` | `DawnMock` (monta el componente REAL con su HUD; variantes: delación nítida · a ciegas · sin caídas · Confidente; + Vigía) | — (la pone el HUD real) |
| day · reckoning | ajuste/deliberación | `DeliberationMock skin="reckoning"` | `reckoning` |
| night · reveal expulsión | `ExpulsionReveal` (REVEAL-04) | `ExpulsionRevealMock` (monta el componente REAL; variantes buitre · honrado · tú) | — |
| (transversal) tablón | `Board` (lleva el `GameHud` real en ronda) | `BoardMock` (con el `GameHud` REAL: día de la ronda 3, votación) | — (la pone el HUD real) |
| caído (noche/día) | `Fallen` (S22) | `FallenMock` (monta el componente REAL; rol × causa) | — (la pone el HUD real) |
| (transversal) chat general | `Chat`/drawer (S20) | `ChatMock` + `MockChatButton` en `MockTopBar` | — (accesible toda la partida) |
| fin · secuencia | `FinaleSequence` (FIN-01) | `FinaleMock` (monta el componente REAL; noche/votación) | — |
| fin | `Dossier`/Expediente | `DossierMock` | — |
| night · recon (La Combinación) | `CodeLockRecon` → `CodeLock` | `CodeLockPoc` (`/mockups/codelock`) | `recon` |
| night · recon (La Huida) | `GetawayRecon` → `Getaway` | `GetawayPoc` (`/mockups/getaway`) | `recon` |

> **`CodeLockPoc`** usa el componente REAL `game/CodeLock` con un adaptador local de `@repo/rules` (la
> combinación vive en memoria) y diales editables. El teclado/feedback/reloj se mantienen en sync solos; el
> reveal previo (`CodeLockRecon`) no está maquetado aparte.
>
> **`GetawayPoc`** igual: monta el componente REAL `game/Getaway` y re-simula los toques con `runGetaway`
> como hace el servidor; diales editables + simulación del conductor medio para calibrar. El reveal previo
> (`GetawayRecon`) no está maquetado aparte.

> No-filtración: las maquetas también deben respetar qué es público vs privado. El `BoardMock` solo muestra
> eventos **públicos** (caídas, votos); nunca reclutamiento ni coartada (ver `Decisiones.md §1` "Tablón · fuga
> de secretos").
