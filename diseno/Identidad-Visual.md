# Identidad visual — *Honor entre Ladrones*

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

*(Asset del favicon: `diseno/assets/logo-favicon.png` — **pendiente de copiar**, necesito la ruta del PNG.)*

**Estado: APROBADO v1 (2026-10-27)**; se iterarán las variantes. Pendiente:
- **Variantes restantes:** horizontal con *wordmark*, app-icon recortado, monocromo (1 tinta). *(Favicon: ✅ speccado.)*
- **Nombre internacional** que acompañe al isotipo (`Briefing §10`, aún por decidir).
- **Tokens de color** derivados (oro + carbón) → alimentan el sistema de diseño (Tailwind/shadcn).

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
| `destructive` | `#F19A8D` | Error / entrega irrevocable |
| `border` | `#46504D` | Separadores no interactivos |
| `input` | `#68766F` | Contorno de controles |
| `ring` | `#F1D59B` | Foco visible de 2 px |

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

> **Nota de convención:** estos tokens propios están en **inglés** (`--loot/--stash/--loyal/--intel`), pero la
> convención del repo es **dominio en español** en código (`botin`, `alijo`, `honrado`, `recon`). A reconciliar
> al implementar (p. ej. mapear a `--botin/--alijo/--honrado/--recon`). *(Ver `tecnico/Convenciones-Desarrollo.md`.)*

### Ritmo, relieve y accesibilidad

- **Espaciado:** 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64.
- **Radios:** 8 control · 12 tarjeta · 24 app. · **Sombra:** `0 8px 24px #00000033`. · **Borde:** 1 px. ·
  **Icono:** 24 px, trazo 1,7 px.
- **Accesibilidad (objetivo AA):** texto ≥ 4,5:1, controles ≥ 3:1. Referencias: hueso/tinta 15,7:1, texto
  secundario/card 8,1:1. Táctil ≥ 48×48 px, margen móvil 24 px. **Siempre rótulo + icono además del color**;
  **sin texto sobre trama**. Validar al sol, con lector de pantalla, al 200 % y **sin color** antes de aprobar.
