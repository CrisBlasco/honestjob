# Contenido del recon — packs de contexto, datos y plantillas de pregunta

> **Qué es:** el **contenido** que alimenta el recon procedural (`Recon-El-Plano-Generacion.md`): el
> **catálogo de contextos del golpe** (banco, museo, yate…), los **pools de datos** y las **plantillas de
> texto** de cada operador de pregunta. Pensado como **datos editables** (hoy en tablas; mañana JSON/D1).
>
> **Para:** subagente `contenido` (autoría/ampliación de pools y copys) y `motor-reglas`/`backend` (que
> los consumen). Terminología y mecánica: `../CLAUDE.md`, `Recon-El-Plano-Generacion.md`.
>
> **Estado:** catálogo de **22 contextos** + plantillas + **20 packs en código** compatibles con el motor
> (contrato §7): 1–20. Faltan 21, 22. Fecha: 2026-10-28.

---

## 1. Principio: pools compartidos + capa temática por pack

Cada pack (contexto) es un **reskin** sobre el **mismo esquema de entidades/atributos** y los **mismos
operadores** (`Recon-El-Plano-Generacion.md §3–4`). Para no autorar 22× los datos:

- **Pools UNIVERSALES (se escriben una vez, valen para todos):** nombres, apellidos, horas de
  entrada/salida, tallas, modelos y colores de vehículo, matrículas parciales, antigüedad, niveles de
  acceso, patrones de código, tipos de relación (familiar / jefe / compañero).
- **Capa TEMÁTICA por pack (lo único propio de cada contexto):**
  1. **`objetivoDelGolpe`** — qué se roba (la "bóveda" de esa noche).
  2. **`roles`** — la lista de puestos de ese sitio (reemplaza a "departamento").
  3. **Etiqueta de `planta`** — cómo se llama el eje vertical/zonal (cubierta, galería, vagón…).
  4. **1 pool temático propio** — nombres de salas/piezas/zonas (galerías, camarotes, cámaras…).

→ Un contexto nuevo ≈ una lista de roles + una etiqueta + un pool de nombres temáticos. Barato y rápido.

---

## 2. Catálogo de contextos del golpe (22)

> ✅ = pack #1, con pools completos en §4. Los packs **1–20** están ya en código (`content/packs.ts`,
> compatibles con el contrato §7); faltan **21, 22**. El resto hereda los pools universales y solo necesita su
> capa temática (roles + etiqueta de planta + pool propio), que aquí queda esbozada.

| # | Escenario | Objetivo del golpe | Roles (cast) | Eje "planta" | Pool temático propio |
|---|---|---|---|---|---|
| 1 ✅ | **Torre corporativa "Grupo Vantor"** | Caja fuerte de Dirección / criptollaves del CPD | Dirección, Finanzas, IT, Seguridad, RRHH, Legal, Recepción, Limpieza, Mantenimiento | planta (1–12) | salas (Juntas, CPD, Archivo…) |
| 2 | **Banco "Arístides"** | Lingotes de la cámara acorazada | Director, gestores, cajeros, vigilantes jurados, personal de cámara | nivel (sótanos −3…planta 4) | cámaras y cajones (Cámara A, Cajón 214) |
| 3 | **Museo "Pinacoteca Oriol"** | Cuadro/pieza estrella | Conservadores, vigilantes de sala, restauradores, taquilla, limpieza nocturna | galería / ala | obras y salas (Sala Goya, "La dama del velo") |
| 4 | **Yate "Serena IV"** | Caja fuerte del camarote principal | Capitán, oficiales, marineros, chef, azafatas, guardaespaldas | cubierta (puente/principal/inferior) | camarotes y pañoles |
| 5 | **Joyería "Castellane"** | El diamante de la cámara | Gemólogo, vendedores, director, tasador, seguridad | planta / trastienda | piezas (collar "Medianoche") |
| 6 | **Casino "Montecarlo Real"** | Recaudación de la jaula (*cage*) | Crupieres, jefe de sala, cajeros de jaula, seguridad, anfitriones VIP | sala de juego | salas y mesas VIP |
| 7 | **Casa de subastas "Hensley & Roe"** | Lote estrella en el depósito | Tasadores, catalogadores, martillero, recepción, seguridad | sala / depósito | lotes y piezas (Lote 88) |
| 8 | **Gran Hotel "Lumière"** | Caja de la suite presidencial | Conserjes, botones, gobernanta, recepción, seguridad, chef | piso / suite | suites (Suite Imperial) |
| 9 | **Tren "Expreso del Norte"** | Envío en el vagón blindado | Revisor, maquinista, personal de servicio, chef, seguridad | vagón | vagones y compartimentos |
| 10 | **Biotech "NovaGen"** | Fórmula/muestra en la cámara fría | Investigadores, técnicos, dirección, seguridad, bioseguridad | nivel / ala (BSL) | proyectos y muestras |
| 11 | **Estudio de cine "Astoria"** | Props/premios o recaudación de gala | Productores, técnicos, vestuario, catering, seguridad | plató / nave | platós y producciones |
| 12 | **Mansión "Villa Sforza"** | Colección privada / caja de la biblioteca | Mayordomo, servicio, cocinera, jardinero, chófer, seguridad privada | ala / planta | estancias y colecciones |
| 13 | **Estadio "Coliseo Atlántico"** (día de final) | Recaudación de taquilla/VIP | Taquilleros, azafatas, mantenimiento, seguridad, directivos | grada / nivel / palco | palcos y puertas |
| 14 | **Terminal de carga "Hangar 7"** | Cargamento de oro/diamantes en tránsito | Operarios de pista, aduaneros, logística, seguridad, pilotos | nave / zona | vuelos y contenedores |
| 15 | **Casa de la Moneda "Real Fábrica"** | Planchas/billetes nuevos | Operarios de imprenta, grabadores, control de calidad, dirección, seguridad | nave / nivel | series y planchas |
| 16 | **Gala "Noche de los Astros"** | Joyas prestadas de la alfombra roja | Organizadores, estilistas, prensa, catering, seguridad | zona (backstage/photocall/salón) | celebridades y joyas prestadas |
| 17 | **Crucero "Odisea"** | Caja del casino de a bordo / joyería | Capitán, oficiales, animación, servicio, seguridad | cubierta | cubiertas y locales |
| 18 | **Bodega "Pagos de Lúculo"** | Añadas de culto en la cava | Enólogo, bodegueros, sumiller, dirección, seguridad | sala / nivel de cava | añadas y parcelas |
| 19 | **Startup "Quantia"** | Prototipo / cartera de criptomonedas | Ingenieros, dirección, soporte, diseño, seguridad | planta / zona (open space, server room) | proyectos y repos |
| 20 | **Tesoro de la catedral "San Cristóbal"** | Reliquia / custodia del tesoro | Sacristán, guías, restauradores, coro, seguridad | capilla / nave / cripta | reliquias y capillas |
| 21 | **Centro de datos "Nodo Ártico"** | Discos/llaves criptográficas de la sala segura | Operadores, mantenimiento, dirección, seguridad, limpieza | sala / pasillo frío | racks y salas |
| 22 | **Penthouse "Ático Meridian"** | Caja del vestidor / arte del ático | Conserje, servicio, chófer, entrenador personal, seguridad privada | nivel del dúplex | estancias del ático |

> Más adelante se pueden añadir (crucero fluvial, viñedo, zoo privado, fort tipo depósito de oro, circo…);
> cada uno es solo una fila + su pool propio.

---

## 3. Plantillas de pregunta por operador (texto con huecos)

Cada plantilla usa **huecos** que el generador rellena con la entidad/atributo sorteados. Las etiquetas
entre `{…}` se adaptan al pack (p. ej. `{rolLabel}` = "departamento" en oficinas, "sección" en museo).
**Distractores:** otros valores del **mismo atributo** del dossier, **mismo formato**. **Respuesta única:
garantizada por la guarda del operador** (`Recon-El-Plano-Generacion.md §4`).

### 3.1 MVP

**Lookup** (entidad → atributo):
- Clave: *"¿Cuál es la clave de **{persona}**?"*
- Hora: *"¿A qué hora sale **{persona}**?"* / *"…entra…"*
- Vehículo: *"¿Qué coche conduce **{persona}**?"* · Color: *"¿De qué color es el coche de **{persona}**?"*
- Talla: *"¿Qué talla de uniforme usa **{persona}**?"*
- Rol: *"¿En qué {rolLabel} trabaja **{persona}**?"* · Planta: *"¿En qué {plantaLabel} está **{persona}**?"*

**Lookup inverso** (atributo → entidad) · *guarda: valor único en el dossier*:
- *"¿Quién conduce el **{modelo} {color}**?"*
- *"¿De quién es la clave **{valor}**?"*
- *"¿Quién entra a las **{hora}**?"*
- *"¿Quién es el/la **{rol único}**?"* (p. ej. director, capitán, gemólogo)

**Comparar** (orden entre dos, atributo ordenable) · *guarda: sin empate*:
- *"¿Quién sale antes, **{A}** o **{B}**?"*
- *"¿Quién está en una {plantaLabel} más alta, **{A}** o **{B}**?"*
- *"¿Quién lleva más tiempo aquí, **{A}** o **{B}**?"* (antigüedad)
- *"¿Quién tiene más nivel de acceso, **{A}** o **{B}**?"*

**Salto relacional** (entidad → relación → valor) · *guarda: relación existe y es única*:
- *"¿Cómo se llama la **{hija/hijo/cónyuge}** de **{persona}**?"*
- *"¿Quién es el jefe de **{persona}**?"*

### 3.2 Post-MVP (plantillas listas para cuando se añadan los operadores)

- **Superlativo/recuento:** *"¿Quién sale el último?"* · *"¿Cuántos usan talla **{X}**?"*
- **Filtro/conjunción:** *"¿Qué **{rol}** conduce un coche **{color}**?"*
- **Excepción/negación:** *"¿Quién **no** entra a las **{hora}**?"*
- **Multi-salto:** *"¿Qué coche tiene el jefe de **{persona}**?"*
- **Derivado/temporal:** *"¿Cuántas horas trabaja **{persona}**?"* (salida − entrada)
- **Espacial:** *"¿En qué {plantaLabel} está la **{sala}**?"*

---

## 4. Pools de datos — pack #1 "Torre corporativa Grupo Vantor" (completo)

### 4.1 Pools universales (compartidos por TODOS los packs)

- **Nombres:** Karen, Roberto, Carmen, Lucía, Diego, Marta, Iván, Nuria, Sergio, Paula, Óscar, Elena,
  Rubén, Beatriz, Álvaro, Noa, Hugo, Valeria, Mateo, Irene, Bruno, Carla.
- **Apellidos:** Cuilla, Méndez, Ávila, Serrano, Gil, Vidal, Ferrer, Lorca, Pardo, Ibáñez, Soler, Rueda,
  Nieto, Bravo, Prieto, Cano, Vega, Mora.
- **Hora de entrada:** 06:00, 06:30, 07:00, 07:30, 08:00, 08:30, 09:00.
- **Hora de salida:** 14:00, 15:00, 15:30, 16:30, 17:00, 18:00, 18:30, 19:00, 20:00.
- **Tallas:** S, M, L, XL (ordinal).
- **Vehículo — modelo:** Seat León, Renault Clio, VW Golf, BMW Serie 3, Audi A4, Toyota Yaris,
  Tesla Model 3, Dacia Sandero, Peugeot 308, Mini Cooper.
- **Vehículo — color:** gris, negro, blanco, azul marino, rojo, verde oliva, plata.
- **Matrícula parcial (3 últimos):** 7KD, 2RL, 9MX, 4TB, 1ZP, 6NC, 8JF, 3WH.
- **Nivel de acceso:** 1, 2, 3.
- **Antigüedad (años):** 1–20.
- **Patrones de código** (para que todos tengan el mismo formato → sin "soplo"): `{apellido-min}{2díg}`
  (`mendez05`), `{nombre-min}!{1díg}` (`carmen!7`), `{marca}{2díg}` (`vantor22`), `{nombre}_{año}`
  (`gil_1988`).
- **Relaciones:** `familiar` (hija/hijo/cónyuge → un nombre del pool), `reportaA`/`jefeDe` (jerarquía),
  `compañeroDe` (mismo rol).

### 4.2 Capa temática del pack #1

- **`objetivoDelGolpe`:** la caja fuerte de Dirección (planta 12) / los servidores con criptollaves (CPD).
- **`roles`:** Dirección, Finanzas, IT, Seguridad, RRHH, Legal, Marketing, Recepción, Limpieza,
  Mantenimiento. *(Roles únicos para lookup inverso: Director/a, Jefe de Seguridad.)*
- **Etiqueta de `planta`:** "planta" (1–12).
- **Pool temático propio (salas):** Sala de Juntas, CPD (servidores), Archivo, Sala de Control, Office,
  Recepción, Vestuarios, Almacén.

### 4.3 Ejemplo de dossier generado (6 empleados)

| Nombre | Rol | Entra | Sale | Planta | Talla | Clave | Coche | Nivel | Antig. | Relación |
|---|---|---|---|---|---|---|---|---|---|---|
| **Karen Cuilla** | Dirección (Directora) | 08:30 | 18:30 | 12 | M | `vantor22` | Audi A4 negro | 3 | 11 | hija: **Lucía** |
| **Roberto Méndez** | Seguridad (Jefe) | 06:00 | 14:00 | 1 | L | `mendez05` | VW Golf gris | 3 | 8 | reporta a: Karen |
| **Carmen Ávila** | IT | 09:00 | 19:00 | 7 | S | `carmen!7` | Seat León azul marino | 2 | 4 | compañera: Diego |
| **Diego Gil** | IT | 08:00 | 17:00 | 7 | M | `gil_1988` | Toyota Yaris blanco | 2 | 3 | jefe: Carmen |
| **Marta Soler** | Finanzas | 07:30 | 16:30 | 9 | M | `soler!3` | Mini Cooper rojo | 1 | 6 | — |
| **Iván Pardo** | Limpieza | 20:00* | 06:00 | — (todas) | XL | `pardo44` | Dacia Sandero plata | 1 | 2 | — |

*(turno de noche — útil para preguntas de "quién NO entra de día", post-MVP).* El generador garantiza
que los valores consultados sean **únicos** (p. ej. no dos personas con la misma hora de salida si va a
preguntarse por ella).

### 4.4 Ejemplo de tanda de preguntas (5) derivada del dossier

1. *(Lookup)* **¿Cuál es la clave de Carmen?** → `carmen!7` · distractores: `vantor22`, `mendez05`, `gil_1988`.
2. *(Comparar)* **¿Quién sale antes, Roberto o Karen?** → Roberto (14:00 < 18:30).
3. *(Salto relacional)* **¿Cómo se llama la hija de Karen?** → Lucía · distractores: otros nombres del pool.
4. *(Lookup inverso)* **¿Quién conduce el Seat León azul marino?** → Carmen · distractores: otros empleados.
5. *(Lookup — marcada 🙈 como PREGUNTA ESPECIAL de la coartada)* **¿En qué planta está el CPD?** → 7.

> La **pregunta especial** no se señala en el cliente; quien la acierte entra en el sorteo de la coartada
> (`Mecanica §2`, `Reglas §9`). El `correctAnswer` de todas vive solo en el servidor (🙈).

---

## 5. Packs 3 · 6 · 16 — capa temática (museo, casino, gala)

> Cada uno hereda los **pools universales** (§4.1) y solo define su capa temática. Nota: los tres estrenan
> un **atributo temático propio** (muy jugable para lookups/relacionales) y la gala añade una **entidad
> secundaria** (estrellas) para enseñar que el modelo lo admite.

### 5.1 Pack 3 — Museo "Pinacoteca Oriol"
- **`objetivoDelGolpe`:** el óleo estrella *"La dama del velo"* (Sala Goya). *(alt.: la vitrina de la joya arqueológica.)*
- **`roles`:** Dirección (**Director/a — único**), Conservación, Vigilancia de sala, Restauración, Taquilla, Limpieza nocturna, **Jefe de Seguridad (único)**.
- **Etiqueta `planta`:** "galería/planta" (0–3).
- **Atributo temático extra:** **`salaAsignada`** (qué galería vigila/atiende cada uno).
- **Pool salas/zonas:** Sala Goya, Sala Flamenca, Galería de Escultura, Sala Egipcia, Gabinete de Dibujos, Taller de Restauración, Almacén de Obra, Control de Seguridad.
- **Pool piezas** (para "¿dónde está…?"): "La dama del velo", "Retrato del cardenal", "Ánfora de Cnosos", "El jardín rojo", "Tríptico de la Anunciación".
- **Sabor de `clave`:** "código de alarma de su sala".
- **Preguntas temáticas:** *¿Qué sala vigila Roberto?* · *¿Quién tiene el código de alarma de la Sala Egipcia?* (único) · *¿En qué galería está "La dama del velo"?*

### 5.2 Pack 6 — Casino "Montecarlo Real"
- **`objetivoDelGolpe`:** la recaudación de la **jaula** (*cage*). *(alt.: la caja de la sala VIP.)*
- **`roles`:** **Gerente (único)**, **Jefe de sala / pit boss (único)**, Crupieres, Cajeros de jaula, **Jefe de Seguridad (único)**, Anfitriones VIP, Vigilancia (sala de cámaras).
- **Etiqueta `planta`:** "sala/planta" (0–2).
- **Atributo temático extra:** **`mesaAsignada`** (qué mesa lleva un crupier).
- **Pool zonas:** Sala Principal, Sala VIP "Mónaco", la Jaula, Sala de Póker, Sala de Cámaras, Bar Central, Guardarropa, Office.
- **Pool mesas/objetivos:** Ruleta 3, Bacará VIP, Blackjack 7, la Jaula, el cajón del turno.
- **Sabor de `clave`:** "combinación del turno de la jaula".
- **Preguntas temáticas:** *¿Qué mesa lleva Carmen?* · *¿Quién tiene la combinación de la jaula?* (único) · *¿A qué hora cierra su turno Diego?*

### 5.3 Pack 16 — Gala de premios "Noche de los Astros"
> **Compatible con el motor (contrato §7):** en código (`id: "gala"`) se usa `floorLabel: "zona"` con eje **numérico** `[1, 6]`, se **mantiene el coche** (staff con coche en tierra) y se **prescinde** de las estrellas (entidad secundaria) y de `zonaAsignada`. El sabor pleno (estrellas, joya prestada, estilista↔estrella) vuelve con el *PR de contenido temático*. Lo de abajo es la capa temática de referencia.
- **`objetivoDelGolpe`:** las **joyas prestadas** de la alfombra roja (del camerino de una estrella). *(alt.: la caja de la recaudación benéfica.)*
- **En voz de El Perista:** *"La Noche de los Astros. Alfombra roja, flashes… y en los camerinos, joyas prestadas que nadie va a echar de menos hasta mañana."* · *"Toda la ciudad mira a las estrellas; nosotros miramos lo que llevan puesto."* · *"Una gala de gala. Entramos de etiqueta y salimos con el premio gordo."*
- **Entidad secundaria — `estrellas`** (invitadas): no responden, pero son objetivo de relacionales → muestra que el modelo admite una 2ª entidad.
- **`roles`** (staff = entidad principal): **Directora de gala (única)**, Estilistas, **Jefe de Seguridad (único)**, Prensa/acreditaciones, Catering, Protocolo/azafatas, Técnicos de backstage.
- **Etiqueta `planta`:** "zona" (Backstage, Photocall, Salón de gala, Camerinos, Control, Acceso VIP, Sala de prensa).
- **Atributos temáticos extra:** **`zonaAsignada`** (staff); para estrellas, **`joyaPrestada`**, **`camerino`** y la relación **estilista↔estrella**.
- **Pool estrellas:** Vera Lindqvist, Marco Fonti, Dahlia Reyes, Cé Navarro, Tomás Bâle.
- **Pool joyas:** collar "Aurora", pendientes "Zafiro Real", pulsera "Dinastía", broche "Cometa", diadema "Niebla".
- **Sabor de `clave`:** "código de acreditación/camerino".
- **Preguntas temáticas:** *¿Qué estrella atiende la estilista Marta?* · *¿Quién lleva el collar "Aurora"?* · *¿En qué camerino está Vera Lindqvist?* · *¿Quién tiene acceso a la zona VIP?*

### 5.4 Pack 2 — Banco "Arístides"
- **`objetivoDelGolpe`:** los lingotes de la cámara acorazada (nivel −3). *(alt.: el contenido de un cajón de seguridad concreto.)*
- **`roles`:** **Director/a (único)**, Subdirector, Gestores de cuenta, Cajeros, **Jefe de Seguridad (único)**, Vigilantes jurados, Personal de cámara, Limpieza.
- **Etiqueta `planta`:** "nivel" (−3 a 4; la cámara en −3).
- **Atributo temático extra:** **`llaveDe`** (qué cámara/cajón custodia cada uno).
- **Pool zonas:** Cámara A, Cámara B, Antecámara, Sala de Cajas, Ventanillas, Despacho de Dirección, Sala de Control, Recibidor.
- **Pool objetivo:** Cámara A (lingotes), Cajón 214, Cajón 77, el blindado del sótano.
- **Sabor de `clave`:** "código de su ventanilla / de la antecámara".
- **Preguntas temáticas:** *¿Quién tiene la llave de la Cámara A?* (único) · *¿En qué nivel está la Sala de Cajas?* · *¿A qué hora abre su ventanilla Marta?*
- **En voz de El Perista** (objetivo, rotar): *"El Arístides. Bajo tierra, lingotes que aún no saben que tienen dueño nuevo."* · *"Tres pisos bajo la calle, una cámara acorazada y nosotros con prisa."* · *"El banco más serio de la ciudad. Esta noche le bajamos los humos… y el oro."*

### 5.5 Pack 4 — Yate "Serena IV"
> **Compatible con el motor (contrato §7):** en código (`id: "yate"`) las cubiertas se **numeran** (`floorLabel: "cubierta"`, `floorRange: [0, 5]`: sentina 0 … cubierta de sol 5) y se **mantiene el coche** (la tripulación lo tiene en tierra). Se **descartan** por ahora el `armador` (entidad secundaria), el `turnoGuardia` y el `camarote` como atributos propios; vuelven con el *PR de contenido temático*. Lo de abajo es la capa temática de referencia.
- **`objetivoDelGolpe`:** la caja fuerte del camarote principal (cubierta puente). *(alt.: un cuadro del salón.)*
- **`roles`:** **Capitán (único)**, Oficiales, Marineros, **Jefe de escolta (único)**, Chef, Azafatas/servicio, Maquinista.
- **Entidad secundaria opcional — `armador`** (el magnate dueño): objetivo de relacionales ("¿en qué cubierta está el camarote del armador?").
- **Etiqueta `planta`:** "cubierta" (puente / principal / inferior / sentina).
- **Atributos — nota de flexibilidad:** **se quita `vehículo`** (en alta mar no aplica) y se añade **`turnoGuardia`** (ordenable, como una hora) y **`camarote`** (dónde duerme/atiende cada uno).
- **Pool zonas:** Puente, Camarote Principal, Camarotes de Invitados, Salón, Cocina, Sala de Máquinas, Pañol, Cubierta de Sol.
- **Pool objetivo:** caja del Camarote Principal, el pañol blindado, el cuadro del salón.
- **Sabor de `clave`:** "código del pañol / del camarote".
- **Preguntas temáticas:** *¿Quién hace la guardia de medianoche?* · *¿En qué cubierta está el Camarote Principal?* · *¿Quién tiene acceso al pañol?* (único)
- **En voz de El Perista:** *"El Serena IV. Mar abierto, un magnate dormido y una caja en el camarote de proa."* · *"Un yate, champán caro y una caja fuerte meciéndose con las olas. Subimos a bordo."* · *"El Serena IV zarpó con todo el lujo del mundo. Bajará con bastante menos."*

### 5.6 Pack 5 — Joyería "Castellane"
- **`objetivoDelGolpe`:** el diamante *"Medianoche"* de la cámara. *(alt.: una pieza de la vitrina principal.)*
- **`roles`:** **Director/a (único)**, **Gemólogo/a-tasador/a (único)**, Vendedores, **Jefe de Seguridad (único)**, Vigilantes, Engarzador (taller), Recepción.
- **Etiqueta `planta`:** "planta" (−1 cámara/taller, 0 tienda, 1 oficinas).
- **Atributo temático extra:** **`vitrinaACargo`** (qué vitrina atiende un vendedor).
- **Pool zonas:** Vitrina Principal, Salón Privado, Cámara (caja fuerte), Taller, Trastienda, Recepción, Sala de Control.
- **Pool piezas:** "Medianoche" (diamante), collar "Castellane", anillo "Zarina", gemelos "Oriente", tiara "Rocío".
- **Sabor de `clave`:** "código de la vitrina / de la cámara".
- **Preguntas temáticas:** *¿Qué vitrina atiende Nuria?* · *¿Quién tiene el código de la cámara?* (único) · *¿En qué planta está el Taller?*
- **En voz de El Perista:** *"Castellane. Tras el cristal, 'Medianoche'. Un diamante no debería dormir solo."* · *"La joyería más fina de la ciudad. Esta noche cambiamos el escaparate."* · *"Castellane cierra a las ocho. Nosotros abrimos a las tres."*

### 5.7 Pack 8 — Gran Hotel "Lumière"
- **`objetivoDelGolpe`:** la caja fuerte de la **Suite Imperial** (piso 10). *(alt.: la caja de Recepción.)*
- **`roles`:** **Director/a (único)**, Conserjes, Botones, **Gobernanta jefa (única)**, Recepción, **Jefe de Seguridad (único)**, Chef, Limpieza de pisos.
- **Etiqueta `planta`:** "piso" (0 recepción … 10 suites).
- **Atributos temáticos extra:** **`pisoACargo`** (gobernanta/limpieza) y **`llaveMaestra`** (booleano → "¿quién tiene la llave maestra?", único).
- **Pool zonas:** Recepción, Suite Imperial, Suites VIP, Restaurante, Spa, Cocina, Lencería, Sala de Seguridad, Garaje.
- **Pool objetivo:** Suite Imperial, caja de Recepción, suite "Ópera".
- **Sabor de `clave`:** "código de su pase / de la caja de la suite".
- **Preguntas temáticas:** *¿Qué piso atiende Carla?* · *¿Quién tiene la llave maestra?* (único) · *¿A qué hora entra el conserje de noche?*
- **En voz de El Perista:** *"El Lumière. Arriba del todo, la Suite Imperial, y una caja que ha visto cosas."* · *"Diez pisos de lujo y una llave maestra. El Lumière no sabe lo que le espera."* · *"Botones, champán y secretos. En la Suite Imperial hay uno que nos llevamos."*

### 5.8 Pack 9 — Tren de lujo "Expreso del Norte"
> **Compatible con el motor (contrato §7):** en código (`id: "tren"`) los vagones se **numeran** (`floorLabel: "vagón"`, `floorRange: [1, 8]`) y se **mantiene el coche**. Se **descartan** por ahora `vagonACargo` y `compartimento` como atributos propios; vuelven con el *PR de contenido temático*. Lo de abajo es la capa temática de referencia.
- **`objetivoDelGolpe`:** el envío del **furgón blindado** (valores en tránsito). *(alt.: las joyas de un pasajero en su compartimento.)*
- **`roles`:** **Jefe de tren / revisor (único)**, Maquinista, Camareros de servicio, **Jefe de Seguridad (único)**, Chef, Mozos, Encargado del furgón.
- **Etiqueta `planta`:** "vagón" (Locomotora, Restaurante, Coche-cama A/B, Salón, Furgón Blindado…).
- **Atributos temáticos extra:** **`vagonACargo`** (qué vagón atiende) y **`compartimento`**.
- **Pool zonas:** Locomotora, Vagón Restaurante, Coche-cama A, Coche-cama B, Salón, Furgón Blindado, Cocina, Compartimento 3.
- **Pool objetivo:** el Furgón Blindado, el envío sellado, las joyas del Compartimento 3.
- **Sabor de `clave`:** "código del furgón / de su vagón".
- **Preguntas temáticas:** *¿Qué vagón atiende Sergio?* · *¿Quién tiene la llave del Furgón Blindado?* (único) · *¿A qué hora empieza su turno el revisor?*
- **En voz de El Perista:** *"El Expreso del Norte. En marcha, con un furgón blindado que no baja en ninguna estación… hasta esta noche."* · *"Un tren de lujo cruzando la nada, y al final del convoy, un furgón pidiendo visita."* · *"Billete de primera, destino el furgón blindado. El tren no para por nosotros: habrá que darse prisa."*

### 5.9 Pack 10 — Laboratorio biotech "NovaGen"
- **`objetivoDelGolpe`:** la muestra sellada en la **cámara fría** (nivel BSL-3). *(alt.: el prototipo del proyecto estrella.)*
- **`roles`:** **Director/a científico/a (único)**, Investigadores, Técnicos de laboratorio, **Jefe de Seguridad (único)**, Bioseguridad, IT/sistemas, Limpieza de bioseguridad.
- **Etiqueta `planta`:** "nivel/ala" (−1 cámara fría, 0 recepción; alas BSL-1/2/3).
- **Atributos temáticos extra:** **`proyectoACargo`** (en qué proyecto trabaja) y **`nivelBioseguridad`** (ordenable, BSL-1..3; reemplaza a `nivelTarjeta`).
- **Pool zonas:** Cámara Fría, Laboratorio BSL-3, Laboratorio BSL-2, Sala de Cultivos, Sala de Servidores, Despacho de Dirección, Vestíbulo, Vestuarios de bioseguridad.
- **Pool objetivo/proyectos:** muestra "Quimera", prototipo "Ícaro", cultivo "V-9", la fórmula sellada.
- **Sabor de `clave`:** "clave de acceso al laboratorio / a la cámara fría".
- **Preguntas temáticas:** *¿En qué proyecto trabaja Elena?* · *¿Quién tiene acceso a la cámara fría?* (único) · *¿Quién trabaja en el BSL-3?*
- **En voz de El Perista:** *"NovaGen. En la cámara fría, bajo tierra, una muestra que vale más que el edificio entero."* · *"Batas blancas, puertas blindadas y una fórmula que alguien pagaría una fortuna."* · *"El laboratorio más vigilado de la ciudad guarda algo pequeño y carísimo. Vamos a por 'Quimera'."*

### 5.10 Pack 7 — Casa de subastas "Hensley & Roe"
> Autorado directamente al contrato §7 (`id: "subastas"`). Eje numérico, coche heredado, sin atributos temáticos.
- **`objetivoDelGolpe`:** el **lote estrella** del depósito (Lote 88). *(alt.: una pieza catalogada de la sala.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "planta" (`[-1, 4]`; depósito en el sótano).
- **`departments`:** Dirección, Tasación, Catalogación, Martillo, Recepción, Seguridad, Logística.
- **`rooms`:** Sala de Subastas, Depósito, Sala de Tasación, Catalogación, Recepción, Almacén Blindado, Sala de Control.
- **En voz de El Perista:** *"Hensley & Roe. Esta noche el Lote 88 cambia de dueño sin pasar por el martillo."* · *"Caballeros de guante blanco subastando a precios de locura; nosotros pujamos con ganzúa."* · *"En el depósito duerme la pieza del siglo. Vamos a adjudicárnosla."*

### 5.11 Pack 11 — Estudio de cine "Astoria"
> Autorado directamente al contrato §7 (`id: "estudio"`). Eje numérico (platós), coche heredado.
- **`objetivoDelGolpe`:** los **premios y la recaudación** de la gala (caja del plató 1). *(alt.: props de valor del almacén.)*
- **`roleLabel`:** "departamento". **`floorLabel`:** "plató" (`[1, 6]`).
- **`departments`:** Producción, Dirección, Técnicos, Vestuario, Catering, Seguridad, Iluminación.
- **`rooms`:** Nave de Decorados, Sala de Montaje, Vestuario, Almacén de Attrezzo, Camerinos, Control, Caja Fuerte.
- **En voz de El Perista:** *"Estudios Astoria. Luces, cámara… y una caja en el plató 1 esperando su primer plano."* · *"Aquí se fabrican sueños caros. Nos llevamos el más caro de todos."* · *"Acción: entramos entre focos y salimos antes de los créditos."*

### 5.12 Pack 12 — Mansión "Villa Sforza"
> Autorado directamente al contrato §7 (`id: "mansion"`). Eje numérico (plantas), coche heredado.
- **`objetivoDelGolpe`:** la **colección privada** de la biblioteca (caja de la planta −1). *(alt.: las joyas del dormitorio principal.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "planta" (`[-1, 3]`; bodega/colección en el sótano).
- **`departments`:** Mayordomía, Servicio, Cocina, Jardinería, Chófer, Seguridad privada, Mantenimiento.
- **`rooms`:** Biblioteca, Galería de Arte, Despacho, Bodega, Dormitorio Principal, Cocina, Garaje, Sala de Control.
- **En voz de El Perista:** *"Villa Sforza. Mármol, servicio de librea y una colección en el sótano que vale más que la casa."* · *"El viejo Sforza colecciona lo que no se puede comprar. Nosotros también."* · *"Entramos por la puerta de servicio y salimos por la de atrás, con la biblioteca más ligera."*

### 5.13 Pack 13 — Estadio "Coliseo Atlántico" (día de final)
> Autorado directamente al contrato §7 (`id: "estadio"`). Eje numérico (niveles/gradas), coche heredado.
- **`objetivoDelGolpe`:** la **recaudación** de taquilla y palcos VIP el día de la final. *(alt.: la caja de un palco concreto.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "nivel" (`[0, 5]`).
- **`departments`:** Dirección, Taquilla, Azafatas, Mantenimiento, Seguridad, Limpieza, Megafonía.
- **`rooms`:** Taquilla Central, Palco VIP, Sala de Prensa, Vestuarios, Sala de Control, Almacén, Caja de Recaudación, Grada Norte.
- **En voz de El Perista:** *"El Coliseo Atlántico, día de final. Noventa mil gargantas gritando y una caja llena hasta arriba."* · *"Mientras el estadio ruge, nosotros vaciamos la taquilla en el descanso."* · *"Todos miran el marcador. El único resultado que nos importa está en la recaudación."*

### 5.14 Pack 14 — Terminal de carga "Hangar 7"
> Autorado directamente al contrato §7 (`id: "terminal"`). Eje numérico (naves), coche heredado.
- **`objetivoDelGolpe`:** el **cargamento de oro y diamantes** en tránsito (Hangar 7). *(alt.: un contenedor sellado concreto.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "nave" (`[1, 5]`).
- **`departments`:** Pista, Aduana, Logística, Seguridad, Pilotaje, Carga, Mantenimiento.
- **`rooms`:** Pista, Aduana, Almacén Blindado, Torre de Control, Zona de Carga, Oficinas, Hangar 7, Sala de Control.
- **En voz de El Perista:** *"Hangar 7. Un cargamento que aterrizó hace una hora y no llegará a despegar con su dueño."* · *"Oro en tránsito, aduaneros medio dormidos y una ventana de diez minutos. Vamos."* · *"Entre contenedores y motores a reacción, el nuestro lleva el sello que buscamos."*

### 5.15 Pack 15 — Casa de la Moneda "Real Fábrica"
> Autorado directamente al contrato §7 (`id: "moneda"`). Eje numérico (niveles), coche heredado.
- **`objetivoDelGolpe`:** las **planchas y los billetes nuevos** de la cámara. *(alt.: una serie numerada concreta.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "nivel" (`[-1, 3]`).
- **`departments`:** Dirección, Imprenta, Grabado, Control de calidad, Seguridad, Vigilancia, Mantenimiento.
- **`rooms`:** Nave de Imprenta, Taller de Grabado, Cámara de Planchas, Control de Calidad, Almacén Blindado, Dirección, Sala de Control.
- **En voz de El Perista:** *"La Real Fábrica. Aquí se imprime el dinero; esta noche nos saltamos la cola del reparto."* · *"Planchas recién grabadas, billetes que aún huelen a tinta. Un clásico, pero irresistible."* · *"El sitio donde nace el dinero. Salimos con la primera tirada."*

### 5.16 Pack 17 — Crucero "Odisea"
> Autorado directamente al contrato §7 (`id: "crucero"`). Eje numérico (cubiertas), coche heredado.
- **`objetivoDelGolpe`:** la **caja del casino** de a bordo (cubierta principal). *(alt.: la joyería de a bordo.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "cubierta" (`[0, 8]`).
- **`departments`:** Capitanía, Oficialidad, Animación, Servicio, Seguridad, Cocina, Máquinas.
- **`rooms`:** Puente, Casino de a Bordo, Joyería, Salón Principal, Camarotes VIP, Cocina, Sala de Máquinas, Sala de Control.
- **En voz de El Perista:** *"El Odisea. Un hotel flotante de catorce cubiertas y un casino que no cierra… hasta esta noche."* · *"Mar abierto, ni una comisaría en mil millas y la caja del casino hasta los topes."* · *"Buen viaje a todos. Nosotros bajamos en la próxima escala, con la caja."*

### 5.17 Pack 18 — Bodega "Pagos de Lúculo"
> Autorado directamente al contrato §7 (`id: "bodega"`). Eje numérico (niveles de cava), coche heredado.
- **`objetivoDelGolpe`:** las **añadas de culto** de la cava (nivel −2). *(alt.: una colección de botellas numeradas.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "nivel" (`[-2, 2]`).
- **`departments`:** Dirección, Enología, Bodegueros, Sumillería, Seguridad, Vigilancia, Mantenimiento.
- **`rooms`:** Cava de Añadas, Sala de Barricas, Sala de Cata, Embotellado, Despacho de Dirección, Almacén, Sala de Control.
- **En voz de El Perista:** *"Pagos de Lúculo. Dos pisos bajo tierra, unas añadas que cotizan como lingotes."* · *"Vino que vale una fortuna por botella. Nos llevamos la cava entera, de bajada."* · *"En la penumbra de la cava duermen las mejores cosechas del siglo. Hora de despertarlas."*

### 5.18 Pack 19 — Startup "Quantia"
> Autorado directamente al contrato §7 (`id: "startup"`). Eje numérico (plantas), coche heredado.
- **`objetivoDelGolpe`:** el **prototipo y la cartera de criptomonedas** (sala de servidores). *(alt.: el repositorio del proyecto estrella.)*
- **`roleLabel`:** "departamento". **`floorLabel`:** "planta" (`[0, 6]`).
- **`departments`:** Dirección, Ingeniería, Soporte, Diseño, Seguridad, Operaciones, Datos.
- **`rooms`:** Open Space, Sala de Servidores, Sala de Juntas, Laboratorio, Despacho de Dirección, Office, Sala de Control.
- **En voz de El Perista:** *"Quantia. Futbolines, café de barista y una cartera de cripto que no cabe en ningún bolsillo."* · *"Valen mil millones y guardan la llave en un servidor. Vamos a por la llave."* · *"Disruptores, ellos. Nosotros también: esta noche les disrumpimos la caja fuerte digital."*

### 5.19 Pack 20 — Tesoro de la catedral "San Cristóbal"
> Autorado directamente al contrato §7 (`id: "catedral"`). Eje numérico (niveles), coche heredado.
- **`objetivoDelGolpe`:** la **reliquia y la custodia** del tesoro de la cripta. *(alt.: una pieza de orfebrería del tesoro.)*
- **`roleLabel`:** "puesto". **`floorLabel`:** "nivel" (`[-1, 3]`; cripta en el sótano).
- **`departments`:** Cabildo, Sacristía, Guías, Restauración, Coro, Seguridad, Mantenimiento.
- **`rooms`:** Capilla Mayor, Nave Central, Cripta, Tesoro, Sacristía, Claustro, Sala de Control.
- **En voz de El Perista:** *"San Cristóbal. Bajo el altar, en la cripta, una custodia de oro que lleva siglos sin cambiar de manos."* · *"Silencio, incienso y una reliquia que no reza por su seguridad. Deberían."* · *"Entre santos de piedra guardan un tesoro muy terrenal. Amén, y a por él."*

---

## 6. Pendiente / a cerrar con `contenido`

> **En código (2026-10-28):** **20 packs** viven ya en `packages/rules/src/content/` a nivel **reskin
> universal** (atributos universales + eje vertical numérico): **1–20** del catálogo. El generador elige uno
> por ronda con la semilla (`pickPack`); `packs.test.ts` valida que los 20 generan tandas válidas. Yate (4),
> Tren (9) y Gala (16) se **reescribieron al contrato §7** (eje categórico → numérico, coche mantenido, sin
> estrellas/atributos temáticos). **Faltan en código:** 21, 22. El **sabor temático pleno** (cubiertas/vagones
> reales, estrellas de la gala, atributos propios como `llaveMaestra`/`salaAsignada`) sigue esperando al *PR
> de contenido temático* (soporte de atributos temáticos en el generador).

- **Ampliar pools universales** (más nombres, horas, vehículos…) para que un dossier de 8 no "roce" repetición.
- **Rellenar la capa temática** de los packs restantes, uno a uno. **Hechos:** 1 (§4), 3·6·16 (§5.1–5.3),
  2·4·5·8·9·10 (§5.4–5.9), **7·11·12·13·14·15·17·18·19·20 (§5.10–5.19)**. **Faltan:** 21, 22.
- **`objetivoDelGolpe` en voz de El Perista:** hecho para todos los packs rellenos (va con cada pack en §4–§5);
  pendiente solo 21, 22. *(Voz y reglas en `../diseno/Voz-El-Perista.md`.)*
- Fijar, con `Recon-El-Plano-Generacion.md §8`, **nº de empleados/atributos/preguntas por ronda** (el ratio
  que garantiza que hay que leerlo todo).
- **Tarea viva para `contenido` (ver §7 — contrato de pack):** ✅ **hecho (2026-10-28):** reescritos **4 Yate,
  9 Tren, 16 Gala** al contrato §7 y autorados **10 nuevos** (7, 11–15, 17–20). Pendiente: autorar **21, 22** al
  contrato §7. Entregable doble en cada caso: capa temática en §5 **y** el objeto `ReconPack` en
  `packages/rules/src/content/packs.ts`, añadido a `RECON_PACKS`.

---

## 7. Contrato de pack compatible con el motor (MVP) — para `contenido`

> **Por qué existe esta sección.** El generador (`packages/rules/src/recon.ts`) solo entiende los **atributos
> universales** (§7.2) y **un único tipo de pack** (`ReconPack`, §7.1). Los **atributos temáticos propios**
> (`salaAsignada`, `mesaAsignada`, `llaveMaestra`, `turnoGuardia`, `nivelBioseguridad`…), las **entidades
> secundarias** (estrellas de la gala, armador del yate) y **quitar un atributo base** (el yate sin coche)
> **NO están soportados todavía** — esperan al *PR de contenido temático*. Hasta entonces, **todo pack se
> autora a este contrato** para que funcione ya. El sabor temático pleno (preguntas tipo "¿qué sala vigila
> X?", estrellas, llave maestra) vuelve cuando el motor soporte atributos temáticos.

### 7.1 Forma del pack (`ReconPack`) — las ÚNICAS palancas por pack

| Campo | Tipo | Regla de validez | Ejemplo |
|---|---|---|---|
| `id` | `string` | slug único en minúsculas, sin espacios | `"banco"` |
| `name` | `string` | nombre legible (UI/narración) | `"Banco Arístides"` |
| `roleLabel` | `string` | sustantivo singular que encaje en *"¿En qué **{roleLabel}** trabaja X?"* | `"puesto"`, `"departamento"`, `"sección"` |
| `floorLabel` | `string` | sustantivo singular de eje vertical con **valor NUMÉRICO** (*"¿En qué **{floorLabel}** está X?"*) | `"planta"`, `"nivel"`, `"piso"`, `"cubierta"`, `"vagón"` |
| `floorRange` | `[number, number]` | enteros `[min,max]`, `min` puede ser negativo; **amplitud ≥ 5 enteros** recomendado | `[-3, 4]`, `[0, 10]` |
| `departments` | `string[]` | **6–10** sustantivos cortos y singulares, respuesta a *"¿En qué {roleLabel} trabaja X?"* | `["Dirección","Caja","Seguridad",…]` |
| `rooms` | `string[]` | **≥ 5** nombres de salas/zonas (hoy **decorativas**: el operador espacial es post-MVP) | `["Cámara A","Antecámara",…]` |
| `heistTarget` | `string` | el objetivo del golpe, en una frase | `"los lingotes de la cámara (−3)"` |

### 7.2 Atributos universales (FIJOS y obligatorios — no se tocan por pack)

Cada empleado del dossier SIEMPRE tiene estos (de los pools universales §4.1), y el tema **debe tolerarlos**:
`name`, `lastName`, `department` (del pack), `entryTime`, `exitTime`, `floor` (número de `floorRange`), `size`,
`clave`, `carModel` + `carColor` + `plate` (**coche**), `accessLevel` (1–3), `seniority` (1–20), y a veces
`familiar` (hija/hijo/cónyuge) y `managerId` (jefe). **El coche es obligatorio**: si un tema no admite coche
(p. ej. alta mar), o se le da sabor que sí lo admita (el personal tiene coche en tierra) o espera al motor
temático. Los operadores MVP (`lookup`, `lookupInverse`, `compare`, `relational`) solo preguntan por estos.

### 7.3 Adaptar un eje categórico → numérico (los 3 a reescribir)

- **4 Yate:** numerar cubiertas → `floorLabel: "cubierta"`, `floorRange: [0, 3]` (sentina 0 … puente 3).
  **Mantener el coche** (tripulación con coche en tierra) o cambiar el sabor.
- **9 Tren:** numerar vagones → `floorLabel: "vagón"`, `floorRange: [1, 8]`.
- **16 Gala:** numerar zonas → `floorLabel: "zona"`, `floorRange: [1, 6]`; **prescindir** de las estrellas
  (entidad secundaria) y de `zonaAsignada` hasta el motor temático.

### 7.4 Plantilla lista para copiar (a `content/packs.ts`)

```ts
const PACK_XXX: ReconPack = {
  id: "slug",
  name: "Nombre legible",
  roleLabel: "puesto",            // encaja en "¿En qué {roleLabel} trabaja X?"
  floorLabel: "nivel",            // valor NUMÉRICO; "¿En qué {floorLabel} está X?"
  floorRange: [min, max],         // enteros, amplitud ≥ 5 recomendado
  departments: [/* 6–10 sustantivos cortos */],
  rooms: [/* ≥ 5 salas/zonas */],
  heistTarget: "el objetivo, en una frase",
};
// …y añadirlo a RECON_PACKS.
```

### 7.5 Checklist de validez antes de añadir un pack

- `departments` tiene **≥ 6** valores distintos (así hay ≥ 4 distintos entre 8 empleados → opciones del lookup).
- `floorRange` abarca **≥ 5** enteros (si es menor, el motor simplemente usa menos las preguntas de planta;
  sigue siendo válido).
- `roleLabel` y `floorLabel` **se leen bien** en sus plantillas y el `floorLabel` combina con un número.
- **Sin** atributos/entidades temáticos ni eliminación de universales (incluido el coche).
- `id` único; añadido a `RECON_PACKS`; `pickPack` sigue cubriéndolos a todos.
