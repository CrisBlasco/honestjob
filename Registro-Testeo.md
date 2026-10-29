# Registro de testeo — mejoras y correcciones

> Bitácora de los pequeños ajustes y bugs detectados probando el juego, para seguir el testeo.
> Novedades arriba. Estados: 🔧 en curso · ✅ hecho (y desplegado a dev) · 🕒 pendiente · 🤔 necesita decisión.
> La fuente de verdad de las DECISIONES sigue siendo `PENDIENTES-y-Decisiones.md`; esto es seguimiento de testeo.

## 2026-10-29 · Lote 3

| # | Área | Qué | Estado |
|---|------|-----|--------|
| 10 | Flujo (NOCHE) ⭐ | Rediseño de la NOCHE al modelo por-jugador (como el día): UNA ventana, UN reloj. Cada jugador fluye recon → (buitre) bóveda → conclave a su ritmo, sin esperar al resto; la noche se resuelve al cierre (recon+bóveda+conclave de todos, o vence el reloj) corriendo el pipeline entero. El buitre fija su tajada SIN saber si la bóveda quedará a ciegas (apuesta). Chat del conclave abierto toda la noche (y el general todo el día). Con esto **el carril B (rediseño de fases noche+día) queda COMPLETO.** | ✅ |

## 2026-10-29 · Lote 2

| # | Área | Qué | Estado |
|---|------|-----|--------|
| 8 | Flujo (DÍA) ⭐ | Rediseño del DÍA al modelo por-jugador: una ventana con un reloj; cada jugador ve el amanecer y vota a su ritmo (sin esperar al resto); la ventana cierra al votar todos (o al reconocer todos, en día sin ajuste por caza del confidente) o al vencer el reloj. Quitado el paso global "reckoning"; el cliente enruta por `self.dawnAcked`/`reckoningToday`. **El rediseño de la NOCHE (recon→bóveda→conclave) sigue pendiente.** | ✅ |
| 9 | Auth (dev) | Reportado: "tengo que validar correo, no puedo continuar directamente con el enlace". Backend verificado OK (devuelve `devLink`, `verify` da 200 + cookie). No reproducido en navegador (extensión no conectada). Falta confirmar qué se ve en "revisa tu correo" (¿aparece el enlace azul de dev?). | 🤔 |

> El proyecto se renombró `getinside` → `honestjob` (carpeta y repo GitHub) durante esta sesión; nada se perdió.

## 2026-10-29 · Lote 1 (primer testeo en dev remoto)

| # | Área | Qué | Estado |
|---|------|-----|--------|
| 1 | HUD (juego) | El bloque de tiempo de fase / rol / acceso al Tablón es plano y poco llamativo; subir tamaño de letra y jerarquía. | ✅ |
| 2 | HUD (roles) | La diferencia visual entre roles (Buitre / Honrado / Vigía) es floja; reforzarla. Chips de rol RELLENOS por color + icono propio del Vigía (ojo). | ✅ |
| 3 | Copy | Renombrar la sección "El Plano" → "Reconocimiento" en la UI (ES) / "Recon" (EN). | ✅ |
| 4 | Recon (dossier) | La info del dossier no dice QUÉ es: muestra "Tesla Model 3 azul" sin titular "Modelo y color de coche". Añadidas etiquetas a cada dato. | ✅ |
| 5 | Recon (dossier) | Se preguntan datos que NO aparecen en el dossier mostrado (cónyuge/hijo, antigüedad, clave, talla, nivel de acceso, jefe). Ahora se pintan todos con su etiqueta. | ✅ |
| 6 | Flujo (noche) ⭐ | El jugador que termina el Reconocimiento se queda en "Plano enviado" y no avanza a la Bóveda. **Rediseño:** la noche debe ser UNA ventana con UN cronómetro y cada jugador fluye por sus jugadas independientemente (lo pide el diseño, `Guia-Rapida §4` líneas 53/66). La implementación actual hace sub-pasos globales en lockstep → hay que refactorizar la máquina de estados de la noche (recoger jugadas por jugador, resolver al cierre). Pendiente de confirmar enfoque y registrar en PENDIENTES. | 🤔 |
| 7 | i18n (contenido) | Con el navegador en inglés, el contenido generado del recon sale en español ("azul marino Tesla Model 3", textos de pregunta). El dossier y las preguntas se generan en el servidor SIN idioma por sala. Requiere decidir enfoque (idioma por sala vs. localizar en cliente). | 🤔 |

> **Maquetas (2026-10-29):** actualizadas en `/mockups` para revisar el carril A sin jugar — nueva maqueta **HUD** (`/mockups/hud`) con la barra real en los 3 roles; el **Reconocimiento** reutiliza ya el `DossierList` real (dossier con etiquetas); renombrado "Plano"→"Reconocimiento" en todas las maquetas.

> **Nota (2026-10-29):** el punto 6 destapó un desajuste de fondo entre el diseño (1 cronómetro por ventana noche/día, jugadas por-jugador asíncronas) y la implementación (sub-pasos globales en lockstep). Se para el parche de "bots auto-juegan" y se replantea el modelo de fases. Cambios de código ya empezados en el tree (sin desplegar): `isBot` en PlayerState, `onlyBotsPending`, rename/HUD/dossier a medio hacer.

### Notas de la nº 7 (decisión pendiente)
El dossier es una **verdad compartida** generada una vez en el servidor (`packages/rules/src/recon.ts`) a partir de pools de contenido en español y plantillas de pregunta en español. No hay idioma por sala, y jugadores con navegadores en idiomas distintos leerían el mismo dossier. Opciones:
- **(a)** Fijar el idioma de la sala al crearla (del host) y generar contenido + preguntas en ese idioma → requiere pools y plantillas EN paralelas.
- **(b)** Localizar en el cliente mapeando tokens conocidos (colores, etiquetas) → frágil con nombres propios y plantillas.
Recomendación inicial: (a). A decidir con la dueña.
