# Tabla de configuración de equilibrio — *Honor entre Ladrones* (MVP)

> Preajustes concretos de **nº de buitres y roles por tamaño de sala**, derivados de la
> evidencia en [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md).
> Pensado para implementarse tal cual en el MVP y recalibrarse después con datos reales.
>
> **Términos:** esta tabla usa el genérico (traidores/fieles/vidente) = **Buitres / Honrados /
> El Vigía**. Nota clave: **El Vigía ve si el objetivo *picoteó esa noche*** (no su "bando") — ver
> `PENDIENTES §1`.
>
> Fecha: 2026-10-25

---

## 1. Principio de cálculo

El nº base de traidores sigue la regla **√N** (redondeada), que es el punto de equilibrio
teórico *sin* roles de investigación. Al activar un **Vidente**, se permite **+1 traidor**
sobre el base, porque el rol investigador desplaza el equilibrio a favor de los Fieles.

```
traidores_base   = round(sqrt(N))
traidores_max    = traidores_base + (vidente_activo ? 1 : 0)
```

Regla de seguridad: **1 solo traidor hasta 8 jugadores** (el salto 1→2 en grupos pequeños
desploma a la mayoría: 70% → 37% de victoria).

---

## 2. Tabla de preajustes

| Jugadores (N) | Traidores (base) | Fieles | Vidente recomendado | Traidores si hay Vidente | Equilibrio estimado |
|:-:|:-:|:-:|:-:|:-:|:--|
| 5 | 1 | 4 | No | 1 | Fieles ligeramente favorecidos |
| 6 | 1 | 5 | No | 1 | Equilibrado |
| 7 | 1 | 6 | No | 1 | Equilibrado |
| 8 | 1 | 7 | Opcional | 2 | Equilibrado |
| 9 | 2 | 7 | Opcional | 2–3 | Equilibrado |
| 10 | 2 | 8 | Opcional | 2–3 | Equilibrado |
| 12 | 2 | 10 | Sí | 3 | Equilibrado |
| 15 | 3 | 12 | Sí | 3–4 | Equilibrado |
| 16 | 3 | 13 | Sí | 4 | Equilibrado |
| 18 | 3 | 15 | Sí | 4 | Equilibrado |
| 20 | 3 | 17 | Sí | 4 | Equilibrado |
| 24 | 4 | 20 | Sí | 5 | Equilibrado |

> Nota: a partir de ~12 jugadores conviene activar el Vidente; si no, la mayoría se diluye
> y tiende a repartir votos (la coordinación cae con el tamaño del grupo).

---

## 3. Roles del MVP

| Rol | Bando | Activo en MVP | Efecto |
|-----|:-----:|:-------------:|--------|
| **Traidor** | Traidores | Sí | Conoce a los demás traidores; vota el asesinato nocturno. |
| **Fiel** | Fieles | Sí | Sin información; debe deducir y coordinar el voto. |
| **Vidente / El Vigía** | Honrados | Sí (opcional por sala) | Vigila a **1** jugador y ve **si picoteó esa noche** (picotear es exclusivo de buitre → "picoteó" = culpa fiable; "no picoteó" no descarta). **Elige objetivo tras el ajuste de cuentas** (ronda 1: en el recon); **recibe el resultado en privado tras la Bóveda**. Palanca principal de equilibrio. |
| **Coartada** (ítem, no rol) | — | Sí | Se **sortea** entre quienes aciertan una **pregunta especial** (secreta) del recon. **Inmunidad a la DELACIÓN** de esa noche (no al Confidente ni a la expulsión del día). Si te delatan con coartada, falla y **no cae nadie**; el objetivo se entera del intento. Coartadas e intentos **no son públicos**. |

Roles para iteraciones posteriores (no MVP): Médico/Protector, Cazador, Reclutamiento de
traidores, roles de bando neutral.

---

## 4. Ajustes finos (diales de dificultad)

Cuando los datos muestren desvío respecto al 50%, ajustar **en este orden** (de mayor a
menor impacto), un paso cada vez:

1. **±1 traidor** (impacto alto; usar solo si el desvío es grande).
2. **Activar/desactivar Vidente** (impacto alto a favor de Fieles).
3. **Frecuencia de la coartada** (p. ej. 1 coartada por ronda vía pregunta especial, o cada N rondas;
   impacto medio; más coartadas → frena a traidores). *(Mecánica en Reglas §9 / PENDIENTES §1.)*
4. **Frecuencia de "noches en blanco"** (sin víctima; frena a traidores).
5. **Límite de tiempo del debate de la Mesa Redonda** (más tiempo → mejor coordinación de Fieles).

---

## 5. Especificación para implementar

```json
{
  "roomSizePresets": [
    { "min": 5,  "max": 5,  "traitors": 1, "seerRecommended": false, "traitorsWithSeer": 1 },
    { "min": 6,  "max": 7,  "traitors": 1, "seerRecommended": false, "traitorsWithSeer": 1 },
    { "min": 8,  "max": 8,  "traitors": 1, "seerRecommended": "optional", "traitorsWithSeer": 2 },
    { "min": 9,  "max": 11, "traitors": 2, "seerRecommended": "optional", "traitorsWithSeer": 3 },
    { "min": 12, "max": 14, "traitors": 2, "seerRecommended": true, "traitorsWithSeer": 3 },
    { "min": 15, "max": 17, "traitors": 3, "seerRecommended": true, "traitorsWithSeer": 4 },
    { "min": 18, "max": 20, "traitors": 3, "seerRecommended": true, "traitorsWithSeer": 4 },
    { "min": 21, "max": 24, "traitors": 4, "seerRecommended": true, "traitorsWithSeer": 5 }
  ],
  "rules": {
    "soloTraitorMaxPlayers": 8,
    "formula": "traitorsBase = round(sqrt(N)); traitorsMax = base + (seerActive ? 1 : 0)",
    "difficultyDials": ["traitorCount", "seerActive", "shieldsPerGame", "blankNights", "roundtableTimer"]
  },
  "balancing": {
    "target": "winRate(Faithful) ≈ 0.50",
    "method": "registrar bando ganador por configuración y recalibrar presets con datos reales"
  }
}
```

---

## 6. Validación con datos (bucle de recalibrado)

1. El servidor registra, por partida: `{ N, traidores, seerActivo, coartadas, bandoGanador }`.
2. Agregar por configuración → **tasa de victoria real de cada bando**.
3. Si |winRate(Fieles) − 0,50| > 0,10 de forma sostenida → aplicar un dial (§4) y re-medir.
4. Sustituir los preajustes teóricos por los **empíricos** cuando haya muestra suficiente
   (p. ej. ≥30 partidas por configuración, como en los estudios de referencia).
