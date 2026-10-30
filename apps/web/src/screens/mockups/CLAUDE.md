# CLAUDE.md — `mockups/`

Maquetas navegables de las pantallas clave, servidas en **`/mockups`** (índice en `MockupsIndex.tsx`, rutas
en `App.tsx`). Son **referencia visual** del diseño: usan datos ficticios (`mock.ts`) y una barra propia
(`MockShell.tsx` → `MockTopBar`), **no** el estado real del juego ni `GameHud`.

## Regla — mantener las maquetas en sync con el front (obligatoria)

**Siempre que se cambie la UI de una pantalla de juego, hay que actualizar también su maqueta** (y al revés,
si se prototipa aquí, trasladarlo al front). Si no, `/mockups/` miente sobre cómo es el juego. Esto está en la
**Definición de HECHO** (`tecnico/Convenciones-Desarrollo.md §8`).

- Aplica a: layout, copy, estados, y **elementos transversales** como la **tira de pasos del HUD**
  (`GameHud` → `WindowSteps`, espejada aquí en `MockTopBar`/`MockWindowSteps` vía la prop `steps`).
- Si el elemento es transversal, cambiarlo en el componente compartido (p. ej. `MockShell`) y comprobar
  todas las maquetas de fase, no solo una.

## Mapa pantalla (real) ↔ maqueta

| Fase · paso | Front real | Maqueta | `steps=` |
|---|---|---|---|
| night · reveal | `Reveal`/reparto | `RevealMock` | — (el HUD real no muestra pasos en el reveal) |
| night · recon | `Recon` | `ReconMock` (reveal→estudio→test) | `recon` (salvo el reveal del golpe) |
| night · recon (Vigía) | selector de vigilado | `LookoutMock` | — (sub-vista) |
| night · vault (buitre) | `Vault` | `VaultMock` | `vault` |
| night · vault (honrado) | `Vault` (honrado) | `LoyalVaultMock` | `vault` |
| night · conclave | `Conclave`/deliberación | `DeliberationMock skin="conclave"` | `conclave` |
| night · conclave (reclutamiento) | oferta | `RecruitmentMock` | `conclave` |
| day · amanecer | `Dawn` | `DawnMock` | `amanecer` |
| day · reckoning | ajuste/deliberación | `DeliberationMock skin="reckoning"` | `reckoning` |
| night · reveal expulsión | `ExpulsionReveal` (REVEAL-04) | `ExpulsionRevealMock` | — |
| (transversal) tablón | `Board` | `BoardMock` | — (no es pantalla de fase) |
| fin · secuencia | `FinaleSequence` (FIN-01) | `FinaleMock` | — |
| fin | `Dossier`/Expediente | `DossierMock` | — |

> No-filtración: las maquetas también deben respetar qué es público vs privado. El `BoardMock` solo muestra
> eventos **públicos** (caídas, votos); nunca reclutamiento ni coartada (ver `Decisiones.md §1` "Tablón · fuga
> de secretos").
