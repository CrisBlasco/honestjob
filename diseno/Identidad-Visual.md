# Identidad visual — *An Honest Job*

> **Qué es:** recopila los **assets de marca entregados** (logo, paleta, tipografía, iconos) a medida que se
> cierran — a diferencia del **encargo/dirección**, que vive en `Briefing-Identidad-y-Marca.md`.
> Los ficheros están en `./assets/`. Fuente de verdad de decisiones: `../PENDIENTES-y-Decisiones.md`.
>
> Fecha: 2026-10-27.

---

## Logo

### v1 — APROBADA (2026-10-27)

![Logo v1](./assets/logo-v1.png)

Fichero: `diseno/assets/logo-v1.png`.

**Lectura del símbolo (isotipo):**
- Sobre fondo **carbón** muy oscuro, emblema en **oro cálido**.
- Glifo cuadrado tipo **bóveda / ojo de cerradura**: marco cuadrado **abierto por abajo** con un **cuadrado
  macizo centrado** → el **botín** (o el **ojo** que vigila). Lee como caja fuerte y cerradura; de refilón,
  una letra cuadrada.
- **Ocho marcas radiales** (cardinales + diagonales) a modo de **mira / retícula / rosa de los vientos** →
  el motivo de **reconocimiento y vigilancia** ("El Plano", casar el sitio).
- Encerrado en un **aro fino dorado** (la mira/objetivo), con un segundo aro tenue y un **marco cuadrado**.

**Por qué encaja:** **bóveda + mira de vigilancia + brújula** = atraco, planificación y el **ojo de El
Perista** que todo lo ve; **oro sobre carbón** es el neo-noir del briefing (§6). Composición centrada y de
alto contraste → funciona en **monocromo** y como **app-icon**.

### Favicon / app-icon (entregado 2026-10-27)

Usa **solo el glifo núcleo** (marco cuadrado + cuadrado interior + **corte inferior**), **sin** las 8 marcas
radiales ni los aros. Spec:
- **A 16 px:** **alinear a píxel** y **abrir el corte inferior a 3 px** (si no, se cierra y pierde el motivo de
  bóveda). Tamaños de referencia: **16 · 32 px**.
- **No incluir la palabra** (wordmark) en el favicon/app-icon.
- **Firma horizontal** (isotipo + wordmark): **ancho mínimo 120 px**.

**Ficheros entregados (2026-10-27)** en `diseno/assets/`: favicon/sello `Sello de caja abierta_16x16.png` ·
`…_32x32.png` · `…_64x64.png`; app icon `Icono de aplicación.ico` / `.png`; emblema completo
`Emblema del golpe.png`. *(Recomendación técnica: renombrar a nombres **web-safe** sin espacios ni acentos —
p. ej. `favicon-16.png`, `app-icon.ico`, `heist-emblem.png` — antes de cablearlos en el build.)*

**Estado: APROBADO v1 (2026-10-27)**; se iterarán las variantes. **Entregado:** favicon/app-icon ✅ e
iconografía ✅ (ver abajo). Pendiente:
- **Variantes de logo restantes:** horizontal con *wordmark* y monocromo (1 tinta).

**Nombre de marca — RESUELTO (2026-10-29):** *An Honest Job* (ver `Briefing §10`). **El isotipo v1 se
mantiene**; solo cambia el *wordmark*. Wordmark en **dos líneas**: `An Honest` / **`Job`** (2.ª línea en
oro — jerga *heist*: "a job" = el golpe). Marca única, **igual en ES y EN** (no se traduce). Pendiente de
diseñar el lockup horizontal isotipo + wordmark con el nuevo texto.

---

## Sistema de diseño (APROBADO v1 — "oscuro primero")

> **Estado: APROBADO como v1 (2026-10-27).** Tokens para **Tailwind + shadcn/ui**, **modo oscuro primero**.
> *(La lámina de origen se rotuló "dirección propuesta / no aprobada"; la autora la aprueba como versión 1.)*

### Paleta — tokens semánticos (hex)

| Token | Hex | Uso |
|---|---|---|
| `background` | `#101313` | Fondo general / tinta |
| `foreground` | `#F1EBDD` | Texto principal / hueso |
| `card` | `#1A1E1E` | Superficie de expediente |
| `popover` | `#242929` | Capas flotantes |
| `primary` | `#DBB975` | Acción principal / latón |
| `secondary` | `#303737` | Acción secundaria |
| `muted` | `#242929` | Superficie atenuada |
| `muted-foreground` | `#AEB6B0` | Texto secundario |
| `accent` | `#DBB975` | Selección / foco editorial |
| `destructive` | `#F19A8D` | Error / entrega irrevocable · **fallo** del recon (✗) |
| `success` | `#A8C6B2` | **Acierto** del recon (✓) / confirmación — mismo valor que `--loyal`, token aparte |
| `border` | `#46504D` | Separadores no interactivos |
| `input` | `#68766F` | Contorno de controles |
| `ring` | `#F1D59B` | Foco visible de 2 px |

> **Feedback del recon (2026-10-27):** ✓ acierto = `success` (verde salvia, mismo valor que `--loyal`) · ✗ fallo
> = `destructive` (coral). **Siempre con el glifo ✓/✗**, no solo color: verde/coral es el par de riesgo para
> daltónicos, así que el icono manda y el color refuerza.

### Colores de dominio (bando / visibilidad)

| Concepto | Hex | Uso / regla |
|---|---|---|
| ✓ **Honrado** (`--loyal`) | `#A8C6B2` | Bando: **texto + círculo**, no deducible del avatar |
| ◇ **Privado** (`--stash`) | `#D6B2CD` | **Buitre, tajada y alijo**: candado + etiqueta local |
| ☰ **Público** (`--intel`) | `#B7CADA` | Tablón, recon, voto y estado de fase |
| ! **Delación** | `#F19A8D` | Alerta **con rótulo**; sin destello ni gore |

> ⚠️ **Terminología:** la lámina original rotula el privado como *"Codicioso, Sisa y Alijo"* — términos
> **obsoletos**; los vigentes son **Buitre** y **Tajada** (ver glosario de `CLAUDE.md`). Corregido en la tabla.

### Tipografía

- **Big Shoulders Display** (700–800) — **titulares / cartel**. 44/45 móvil · 62/62 lámina · 126/120 cartel.
  *(Ej.: "NADIE SALE DEL TODO LIMPIO.")*
- **Inter** (400 / 500 / 650) — **cuerpo**. Texto 16/24, apoyo 14/21. **Nunca condensar** instrucciones, cifras
  de juego ni controles.
- **IBM Plex Mono** (400 / 500) — **metadatos y números** (contadores, botín). Metadatos 11–12/16; cuenta atrás
  28/36. Subconjuntos latinos con ñ y tildes.

### Contrato CSS → Tailwind → shadcn/ui

```css
:root.dark / .dark
--background: #101313;
--primary: #DBB975;
--primary-foreground: #171913;
@theme inline: --color-primary: var(--primary);
```

- Usar `bg-background`, `text-foreground`, `ring-ring`. `card`/`popover`/`secondary` → foreground `#F1EBDD`;
  `muted-foreground` `#AEB6B0`. `accent`/`destructive` → foreground `#171913`.
- **Tokens propios de dominio:** `--loot` = `primary` (botín/latón) · `--stash` = `#D6B2CD` (privado) ·
  `--loyal` = `#A8C6B2` (honrado) · `--intel` = `#B7CADA` (público/recon).

> **Nota de convención:** estos tokens propios (`--loot/--stash/--loyal/--intel`) están en **inglés** — y ahora
> **coinciden con la convención del repo** (el código va en inglés desde 2026-10-27; ver `PENDIENTES §1` y
> `../CLAUDE.md`). Ya no hace falta reconciliarlos.

### Ritmo, relieve y accesibilidad

- **Espaciado:** 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- **Radios:** 8 control · 12 tarjeta · 24 app. · **Sombra:** `0 8px 24px #00000033`. · **Borde:** 1 px. ·
  **Icono:** 24 px, trazo 1,7 px.
- **Accesibilidad (objetivo AA):** texto ≥ 4,5:1, controles ≥ 3:1. Referencias: hueso/tinta 15,7:1, texto
  secundario/card 8,1:1. Táctil ≥ 48×48 px, margen móvil 24 px. **Siempre rótulo + icono además del color**;
  **sin texto sobre trama**. Validar al sol, con lector de pantalla, al 200 % y **sin color** antes de aprobar.

---

## Iconografía de mecánicas y roles (entregada 2026-10-27)

Set de iconos nombrados con el **glosario EN de código** (ver `../CLAUDE.md`). En `diseno/assets/`:

| Icono (fichero) | Dominio (ES) | Icono (fichero) | Dominio (ES) |
|---|---|---|---|
| `loot.png` | botín | `tipoff.png` | delación |
| `stash.png` | alijo | `reckoning.png` | ajuste de cuentas |
| `skim.png` | tajada / picotear | `informant.png` | confidente |
| `vault.png` | bóveda | `lookout.png` | vigía |
| `recon.png` | recon / El Plano | `crew.png` | cuadrilla |
| `alibi.png` | coartada | `recruitment.png` | reclutamiento |
| `file.png` | expediente *(código: `dossier`; copy: "The File")* | | |

**Logo / marca:** `logo-v1.png` (isotipo + mira + aros) · `Emblema del golpe.png` (emblema completo) ·
`Icono de aplicación.ico`/`.png` (app icon) · `Sello de caja abierta_{16,32,64}.png` (favicon por tamaño).

**Spec de icono** (del sistema de diseño): **24 px**, trazo **1,7 px**; siempre **rótulo + icono además del
color**, nunca solo color. *(Faltaría, si se quiere: iconos de bando `vulture`/`loyal` y de `conclave`/`heat`.)*
