# Tabla de configuración de equilibrio — *An Honest Job* (MVP)

> Preajustes concretos de **nº de buitres y roles por tamaño de sala**, derivados de la
> evidencia en [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md).
> Pensado para implementarse tal cual en el MVP y recalibrarse después con datos reales.
>
> **Términos:** esta tabla usa el genérico (traidores/fieles/vidente) = **Buitres / Honrados /
> El Vigía**. Nota clave: **El Vigía ve si el objetivo *picoteó esa noche*** (no su "bando") — ver
> `Decisiones.md §1`.
>
> Fecha: 2026-10-25

---

## 1. Principio de cálculo

Los preajustes son una **tabla a mano** (sección 2), **más conservadora** que `round(√N)`: en estos juegos
asíncronos los ladrones ganan de más sin ayuda (~65 %), así que arrancamos con **pocos Buitres** y empujamos
hacia la diana con el **confidente** y el **Vigía**. La tabla —no la fórmula— es la **fuente de verdad**;
`round(√N)` queda solo como referencia histórica.

Reglas que generan la tabla (rango MVP **5–20**):

```
// base: +1 Buitre cada ~4 jugadores
buitresBase = 1 (N 5–8) · 2 (9–12) · 3 (13–16) · 4 (17–20)

// el Vigía solo existe desde N≥8 y, donde se permite, añade +1 Buitre
vigiaPermitido      = (N >= 8)
buitresConVigia     = vigiaPermitido ? buitresBase + 1 : (no aplica)
```

- **Regla de seguridad (grupos pequeños):** **1 solo Buitre hasta 8 jugadores** (el salto 1→2 en grupos
  pequeños desploma a la mayoría: 70 % → 37 % de victoria).
- **El Vigía NO se permite en 5–7** (con 1 solo Buitre, un investigador fiable lo destroza): el selector del
  wizard queda **desactivado** por debajo de 8.

> **El host NO elige el nº de Buitres (decidido 2026-10-28).** En el MVP **asíncrono**, la única elección de
> balance del host es el **Vigía On/Off**; el **nº de Buitres se DERIVA de esta tabla** (N + Vigía) y se
> muestra **solo lectura**. El host también fija la **duración de fase** (presets). Los demás diales usan los
> defaults del motor (`Diales-Motor-Arranque.md`), ocultos. Una futura versión **síncrona** podrá permitir
> afinar más en función de la gente del lobby. *(Ver `Decisiones.md §1` "Asignación de roles (capa 2)".)*

---

## 2. Tabla de preajustes

Rango **MVP: 5–20 jugadores**. Los Honrados son el resto (`N − Buitres`); si el Vigía está activo, **uno de
los Honrados** es el Vigía.

| Jugadores (N) | Buitres (sin Vigía) | Buitres (con Vigía) | Vigía |
|:-:|:-:|:-:|:--|
| 5 | 1 | — | **no permitido** |
| 6–7 | 1 | — | **no permitido** |
| 8 | 1 | 2 | opcional |
| 9–11 | 2 | 3 | opcional |
| 12 | 2 | 3 | recomendado |
| 13–16 | 3 | 4 | recomendado |
| 17–20 | 4 | 5 | recomendado |

> **Lectura:** base de Buitres **+1 cada ~4 jugadores** (1 → 2 → 3 → 4). El **Vigía** solo se permite
> **desde N=8** y, donde se permite, **añade +1 Buitre** (compensa la ventaja que da a los Honrados). En
> **5–7 el Vigía está prohibido**: con un solo Buitre, un investigador fiable desnivela demasiado.
> A partir de ~12 se **recomienda** activarlo: la mayoría se diluye y tiende a repartir votos.

---

## 3. Roles del MVP

| Rol | Bando | Activo en MVP | Efecto |
|-----|:-----:|:-------------:|--------|
| **Traidor** | Traidores | Sí | Conoce a los demás traidores; vota el asesinato nocturno. |
| **Fiel** | Fieles | Sí | Sin información; debe deducir y coordinar el voto. |
| **Vidente / El Vigía** | Honrados | Sí (opcional por sala) | Vigila a **1** jugador y ve **si picoteó esa noche** (picotear es exclusivo de buitre → "picoteó" = culpa fiable; "no picoteó" no descarta). **Elige objetivo al inicio del RECON de cada ronda**; **recibe el resultado en privado tras la Bóveda**. Palanca principal de equilibrio. |
| **Coartada** (ítem, no rol) | — | Sí | Se **sortea** con **papeletas = aciertos del recon** (más aciertos, más opciones; cambio 2026-11-07, antes «pregunta especial»). **Inmunidad a la DELACIÓN** de esa noche (no al Confidente ni a la expulsión del día). Si te delatan con coartada, falla y **no cae nadie**; el objetivo se entera del intento. Coartadas e intentos **no son públicos**. |

Roles para iteraciones posteriores (no MVP): Médico/Protector, Cazador, Reclutamiento de
traidores, roles de bando neutral.

---

## 4. Ajustes finos (diales de dificultad)

Cuando los datos muestren desvío respecto al 50%, ajustar **en este orden** (de mayor a
menor impacto), un paso cada vez:

1. **±1 traidor** (impacto alto; usar solo si el desvío es grande).
2. **Activar/desactivar Vidente** (impacto alto a favor de Fieles).
3. **Frecuencia de la coartada** (p. ej. 1 coartada por ronda vía pregunta especial, o cada N rondas;
   impacto medio; más coartadas → frena a traidores). *(Mecánica en Reglas §9 / Decisiones.md §1.)*
4. **Frecuencia de "noches en blanco"** (sin víctima; frena a traidores).
5. **Límite de tiempo del debate de la Mesa Redonda** (más tiempo → mejor coordinación de Fieles).

---

## 5. Especificación para implementar

```json
{
  "minPlayers": 5,
  "maxPlayers": 20,
  "roomSizePresets": [
    { "min": 5,  "max": 7,  "buitres": 1, "vigia": "forbidden",   "buitresConVigia": null },
    { "min": 8,  "max": 8,  "buitres": 1, "vigia": "optional",    "buitresConVigia": 2 },
    { "min": 9,  "max": 11, "buitres": 2, "vigia": "optional",    "buitresConVigia": 3 },
    { "min": 12, "max": 12, "buitres": 2, "vigia": "recommended", "buitresConVigia": 3 },
    { "min": 13, "max": 16, "buitres": 3, "vigia": "recommended", "buitresConVigia": 4 },
    { "min": 17, "max": 20, "buitres": 4, "vigia": "recommended", "buitresConVigia": 5 }
  ],
  "rules": {
    "soloBuitreMaxPlayers": 8,
    "vigiaMinPlayers": 8,
    "vigiaAddsBuitreFromPlayers": 8,
    "note": "presets a mano (más conservadores que round(sqrt(N))): la TABLA es la fuente de verdad, no la fórmula. El Vigía solo se permite y añade +1 buitre desde N=8.",
    "difficultyDials": ["buitreCount", "vigiaActive", "coartadaFrequency", "blankNights", "ajusteTimer"]
  },
  "balancing": {
    "target": "winRate(Buitres) ≈ 0.40  (= winRate(Honrados) ≈ 0.60)",
    "method": "registrar bando ganador por configuración y recalibrar presets con datos reales"
  }
}
```

> *(Alineado 2026-10-27: la diana es **~40 % victoria Buitre** (= ~60 % Honrado), por la tajada garantizada —
> ver `Balance §3`, `Diales-Motor-Arranque.md`, `Decisiones.md §1 / Pendientes.md §3`. Antes decía ≈0,50.)*

---

## 6. Validación con datos (bucle de recalibrado)

1. El servidor registra, por partida: `{ N, traidores, seerActivo, coartadas, bandoGanador }`.
2. Agregar por configuración → **tasa de victoria real de cada bando**.
3. Si |winRate(Fieles) − 0,50| > 0,10 de forma sostenida → aplicar un dial (§4) y re-medir.
4. Sustituir los preajustes teóricos por los **empíricos** cuando haya muestra suficiente
   (p. ej. ≥30 partidas por configuración, como en los estudios de referencia).
