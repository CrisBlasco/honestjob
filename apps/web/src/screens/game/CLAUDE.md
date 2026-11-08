# CLAUDE.md — `screens/game/`

Pantallas del juego vivo (las enruta `Game.tsx` según fase/paso y la vista `RoomView`).

- **Regla — maquetas en sync:** casi todas estas pantallas tienen maqueta en `../mockups/`. **Si cambias una,
  actualiza su maqueta en el mismo commit** (mapa pantalla ↔ maqueta en `../mockups/CLAUDE.md`). El hook
  `.githooks/pre-commit` bloquea el commit si no lo haces (escape para cambios sin UI: `SKIP_MOCKUP_CHECK=1`).
- Textos con `mt(es, en)` de `gameCopy.ts`; el copy canónico vive en `diseno/i18n-Strings.md`.
