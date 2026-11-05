# Diales del motor — valores de ARRANQUE (a calibrar con datos)

> **Qué es:** la **fuente única** de los valores de partida de todos los diales de balance para
> `motor-reglas`/`backend`. **Son puntos de partida, no verdades**: se recalibran con el histórico que
> registra El Perista (≥30 partidas por configuración, estándar de los estudios).
>
> **Base:** `Balance-Economia-Recompensa.md` (matemática), `Mecanica-Huella-Confidente.md` (curva del
> confidente), `Configuracion-Equilibrio-MVP.md` (tabla de buitres) y
> `investigacion/Equilibrio-Deduccion-Social-Investigacion.md` (evidencia). Decisión en `Decisiones.md §1`.
> Nombres de código en inglés (ver glosario en `../CLAUDE.md`).
>
> Fecha: 2026-10-27.

---

## 0. La lógica que lo guía (de la investigación)

1. **Lo que pasa "solo" ≠ la diana.** Sin coordinación, el bando informado gana **~65 %**. Pero por la
   **tajada garantizada**, la justicia económica pide Buitres ganando **~40 %** (`p_T = (1−a)/2`, `a=0.2`).
2. **El empujón no se amaña:** lo dan el **confidente** (matemático, funciona en grupos caóticos), el
   **Vigía** y **pocos buitres**. Por eso los arranques se **inclinan pro-Honrado** (el caso casual es el
   por defecto) y se **aflojan con datos** para lobbies expertos.

---

## 1. Escala de la economía

| Dial (código) | Arranque | Razón |
|---|---|---|
| `lootPerAlivePlayer` (c) | **10 000** | **Potencial máx. por jugador y noche**, incluido el quinto del recon → sensación de **gran golpe** y premia grupos grandes (N=8 ⇒ bote potencial 80 000; N=20 ⇒ 200 000). El balance es de *ratios*, así que la escala es libre. |
| `reconLootFraction` (ρ) | **0.20** | El recon completa el último quinto: asegurado `(1−ρ)·V`, el recon aporta hasta `ρ·V·R`. Por jugador: 8 000 asegurado + hasta 2 000 por recon. |

Por ronda con N vivos: `V_ronda = c · N` (potencial). Botín de la ronda `= (1−ρ)·V_ronda + ρ·V_ronda·R`.

### 1.1 Cómo el recon afecta al bote — DOS efectos

Ambos dependen del **rendimiento del equipo** esa ronda. Sea `R = aciertos_equipo / preguntas_equipo ∈ [0,1]`
(tasa de acierto del equipo; `failRate = 1 − R`). *(Distinto del `Rᵢ` por jugador del reparto por mérito, §4.)*

1. **Efecto BOTÍN (premio — continuo).** El recon completa el último quinto:
   `roundLoot = (1−ρ)·V_ronda + ρ·V_ronda·R`. Con R=1 se cobra el `V_ronda` entero; con R=0, solo el 80 %.
   **Mal recon = bote más pobre** (además de cámara a ciegas).
2. **Efecto DETECCIÓN (cámara — binario).** `failRate ≥ U = m·T/N` → **bóveda A CIEGAS** (no se revela el déficit
   exacto → la tajada se esconde); `< U` → **bóveda CLARA** (déficit exacto visible → la tajada canta).

Son **independientes**: el botín escala **suave** con R; la detección es un **corte binario** sobre el failRate.
Buen recon = cobráis más **y** veis mejor; mal recon = cobráis menos **y** entráis a ciegas (terreno de buitres).

### 1.2 Números ORGÁNICOS (no redondos) — realismo + cierre del hueco de la detección

**Los valores de bote/aportación/déficit NUNCA se muestran redondos.** Mecanismo: un **jitter determinista
sembrado por ronda** sobre el potencial — `potentialPerPlayer = round(c · (1 + jitterₙ))` con `jitterₙ` pequeño
(~±5 %) y **resolución fina** (nada de múltiplos de 100/1.000), que **solo el servidor conoce exacto**. Así
`V_ronda` ronda los 80.000 (N=8) pero es un número "sucio" tipo **78.431** o **82.117**.

**Por qué importa (no es solo estético):**
- **Realismo** de atraco (un botín real no es un 80.000 clavado).
- **Camufla el skim y CIERRA un hueco de la detección:** si el esperado fuese un `c·N` redondo y público,
  cualquiera restaría *"esperado − entregado"* y **cazaría toda tajada con aritmética, saltándose la mecánica
  clara/a ciegas**. Con el esperado orgánico y **solo en el servidor**, el **único** canal que revela la magnitud
  de la tajada es la **revelación gated por el recon** (bóveda clara). En *a ciegas*, no se puede back-computar.
- **No toca el balance:** el jitter es de **media cero** y sembrado → se promedia entre rondas; los ratios
  (`a`, `ρ`, etc.) no cambian.

---

## 2. Tajada y confidente (el autoequilibrador)

| Dial | Arranque | Razón |
|---|---|---|
| `a` (ratio tajada A/B) | **0.20** | Ancla de diseño → diana `p_T = 40 %`. **Emerge** del juego + la curva; no se fija directo. |
| `cutMaxPerNight` (tope de tajada/noche) | **10 000** (= c; opción 0.9·c = 9 000) | Una "parte ganadora" de ronda. Sale de `s_máx = w·W/(1−f)`. Bajarlo a ~0.9·c premia la ambición (apostar al botín entero). |
| `w` (prob. base victoria buitre si no lo pillan) | **0.5** | 50/50 en el enfrentamiento. |
| `W` (parte ganadora en la curva) | **10 000** (= c) | Una parte de ronda. |
| `f` (`confiscatedFraction`) | **0.5** | Dentro de 0.4–0.5; con `w=0.5` hace `s_máx = W`. Deterrente intercambiable con la tasa de captura. |
| `heatCooldownRate` | **0.5** (−50 %/noche sin robar) | Contrajugada con coste (agazaparse = renunciar a tajada). |

**Curva de captura** (probabilidad de delación esa noche según el **calor reciente** `s`):

```
c(s) = s / (w·W + f·s) = s / (5000 + 0.5·s)
```

| `s` (calor) | 1 000 | 2 000 | 3 000 | 5 000 | 10 000 (tope) |
|---|---|---|---|---|---|
| **c(s)** | 18 % | 33 % | 46 % | 67 % | 100 % |

Picotear poco y enfriarse (s≈1 000 → ~9 % si te agazapas) es sostenible; vaciar la caja en una noche
(s→tope) = caza casi segura. ⚠️ **Estas probabilidades por noche salen altas** (es la curva teórica que
aplana la EV); **primer candidato a suavizar con datos** (bajar `f`/`w` o acelerar el enfriamiento).

---

## 3. Recon (El Plano)

| Dial | Arranque | Razón |
|---|---|---|
| `reconTimerPerQuestionSec` | **10 s** | Calibrado a **tasa de fallo honrado 20–30 %** (ventana 17–37 %) → el buitre puede sabotear a cubierto. |
| `skimVisibilityThresholdMultiplier` (m) | **1.5** | `U = m·T/N`; los buitres fuerzan 2/3 del camino a cegar, nunca solos. |
| `numEmployees` / `questionsPerPlayer` / `optionsPerQuestion` | **8 / 5 / 4** | (comparar = 2 opciones). |

---

## 4. Reparto del botín honrado

| Dial | Arranque | Razón |
|---|---|---|
| `meritFraction` (μ) | **0.5** | Mitad base igual + mitad mérito → ranking nítido (~1.25:1) sin arruinar al último. |
| `reconMeritWeight` (β) | **0.5** | Mérito = mitad recon, mitad voto. |
| `meritSmoothing` (k) | **3** | Suavizado Laplace: mata al "genio de 2 noches" y al que infla la tasa jugando poco. |

---

## 5. Bono de golpe limpio

| Dial | Arranque | Razón |
|---|---|---|
| `escapePremium` (primaFuga) | **0.30** | Paga en bruto las rondas ahorradas + 30 % → cazar pronto es estrictamente mejor; premia la **coordinación temprana** (lo que a los casuales les cuesta). |

---

## 6. Roster y fases

| Dial | Arranque | Razón |
|---|---|---|
| Nº de buitres / Vigía | **tabla 5–20** (1 hasta 8; +1 cada ~4; Vigía desde N≥8, recomendado 12+) | Más conservadora que √N: el salto 1→2 en grupos pequeños hunde a la mayoría (70 %→37 %). |
| `minPlayers` | **5** | Mínimo para empezar. |
| `phaseDuration` (default) | **10 min** (presets 5 min–8 h; v2 2026-11-05) | ritmo rápido por defecto (sesión corta); sigue habiendo presets lentos (4 h/8 h) para asíncrono de días. En dev, preset extra de 2 min. Dial de **retención** a validar. |

---

## 7. Protocolo de calibración

1. El Perista registra por partida `{N, T, vigiaActivo, B, A, bandoGanador, reparto, tajadas_por_jugador, fallo_recon}`.
2. Agregar por configuración → **tasa de victoria real** y `E[buitre]` vs `E[honrado]`.
3. Si el desvío respecto a la diana (**40 % victoria Buitre**) es sostenido (>0.10), mover **un dial cada vez**.
4. **Primeros candidatos a mover:** la curva `c(s)` (sale agresiva) · `cutMaxPerNight` · `m` (si la bóveda
   acaba "a ciegas" demasiado por despiste, no por sabotaje) · nº de buitres / Vigía por tramo de nivel.

> **Nota:** los ejemplos de `Balance-Economia-Recompensa.md` §6/§7 usan números pequeños (B=1.000;
> `botinPorJugadorYRonda=5`) **por legibilidad**; la escala real de arranque es **c = 10 000**.
