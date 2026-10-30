# Registro de testeo — mejoras y correcciones

> Bitácora de los pequeños ajustes y bugs detectados probando el juego, para seguir el testeo.
> Novedades arriba. Estados: 🔧 en curso · ✅ hecho (y desplegado a dev) · 🕒 pendiente · 🤔 necesita decisión.
> La fuente de verdad de las DECISIONES sigue siendo `Decisiones.md`; esto es seguimiento de testeo.

## 2026-10-30 · Lote 4 (feedback de testeo)

> Gate en verde: lint + typecheck + tests (142 reglas · 128 web · 84 server) + build. Decisión completa en
> `Decisiones.md §1` ("Lote de feedback de testeo, 2026-10-30").

| # | Área | Qué | Estado |
|---|------|-----|--------|
| RECON-02 | Recon | +5 s por pregunta (`RECON_TIMER_SECONDS` 10→15, único dial). | ✅ |
| VOTO-01 | Ajuste | No autovoto: el motor lo rechaza y el front no ofrece al propio jugador. | ✅ |
| EXP-01 | Expediente | Crónica COMPLETA con secretos revelados (tajadas, confidente, coartada, delación, reclutamiento, voto) + motivo del fin. Nueva pestaña «La verdad». | ✅ |
| BUG-03 | Reglas | Fin con 4 jug. tras noche 1 = CORRECTO (confidente cazó al único buitre → ganan honrados). Añadido `endReason` al Expediente; fix: un buitre cazado ya no delata. | ✅ |
| DEV-01 | Dev | Ventana de 2 min solo en dev/staging (`/auth/config`), nunca en producción (validado también en el server). | ✅ |
| CONC-01 | Cónclave | Con 1 solo buitre no se muestra el chat, solo la selección de a quién delatar. | ✅ |
| REVEAL-01 | Reveal | Buitre en solitario en un solo paso + tagline «En este golpe trabajas sin cómplices.» | ✅ |
| REVEAL-02 [UX] | Reveal | Animación con impacto por bando (temblor/halo/anillo/parpadeo), respeta `prefers-reduced-motion`. | ✅ |
| REVEAL-03 [UX] | Reveal | Icono del rol más grande (`h-28 w-28`, carta `h-[22rem]`). | ✅ |
| UX-01 [UX] | HUD | Banda superior a dos filas → sin solapamientos a 360px con textos ES largos. | ✅ |
| UX-02 [UX] | Tablón | Iconos reales + jerarquía invertida (info primero, «Volver» secundario). | ✅ |
| BUG-04 | Recon | Recarga a mitad del test: reanuda misma pregunta, respuestas guardadas y reloj coherente (localStorage). | ✅ |
| BUG-01 | Amanecer | «Continuar» no avanzaba: fix (cancelar polls en vuelo antes de volcar la vista). CONFIRMADO en vivo por la dueña. | ✅ |
| BUG-02 | Chats | Chat auditado + CONC-01 (buitre solitario). CONFIRMADO en vivo por la dueña (envío/recepción en tiempo real). | ✅ |
| RECON-01 [UX] | Recon | Feedback ✅/❌: decidido mostrarlo AL TERMINAR el test (pantalla de repaso). Seguro: el servidor revela la correcta solo tras enviar (y el reenvío se rechaza → sin trampa). Implementado. | ✅ |

> **Nota (2026-10-30) · Push activado en STAGING.** Cargado un par VAPID propio de staging (independiente de
> producción) en el Worker `honor-server-dev` (`VAPID_PUBLIC_KEY`/`VAPID_PRIVATE_KEY`/`VAPID_SUBJECT =
> mailto:ops@honestjob.app`). `/auth/push/key` ya devuelve la clave → el botón «Activar notificaciones»
> aparece y se puede probar la push. Avisos: en iOS exige PWA instalada; el **email de respaldo sigue OFF**
> en staging (sin `RESEND_API_KEY`). Los secretos viven en Cloudflare, no en el repo.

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
| 6 | Flujo (noche) ⭐ | El jugador que termina el Reconocimiento se queda en "Plano enviado" y no avanza a la Bóveda. **Rediseño:** la noche debe ser UNA ventana con UN cronómetro y cada jugador fluye por sus jugadas independientemente (lo pide el diseño, `Guia-Rapida §4` líneas 53/66). La implementación actual hace sub-pasos globales en lockstep → hay que refactorizar la máquina de estados de la noche (recoger jugadas por jugador, resolver al cierre). Pendiente de confirmar enfoque y registrar en `Decisiones.md`. | 🤔 |
| 7 | i18n (contenido) | Con el navegador en inglés, el contenido generado del recon sale en español ("azul marino Tesla Model 3", textos de pregunta). El dossier y las preguntas se generan en el servidor SIN idioma por sala. Requiere decidir enfoque (idioma por sala vs. localizar en cliente). | 🤔 |

> **Maquetas (2026-10-29):** actualizadas en `/mockups` para revisar el carril A sin jugar — nueva maqueta **HUD** (`/mockups/hud`) con la barra real en los 3 roles; el **Reconocimiento** reutiliza ya el `DossierList` real (dossier con etiquetas); renombrado "Plano"→"Reconocimiento" en todas las maquetas.

> **Nota (2026-10-29):** el punto 6 destapó un desajuste de fondo entre el diseño (1 cronómetro por ventana noche/día, jugadas por-jugador asíncronas) y la implementación (sub-pasos globales en lockstep). Se para el parche de "bots auto-juegan" y se replantea el modelo de fases. Cambios de código ya empezados en el tree (sin desplegar): `isBot` en PlayerState, `onlyBotsPending`, rename/HUD/dossier a medio hacer.

### Notas de la nº 7 (decisión pendiente)
El dossier es una **verdad compartida** generada una vez en el servidor (`packages/rules/src/recon.ts`) a partir de pools de contenido en español y plantillas de pregunta en español. No hay idioma por sala, y jugadores con navegadores en idiomas distintos leerían el mismo dossier. Opciones:
- **(a)** Fijar el idioma de la sala al crearla (del host) y generar contenido + preguntas en ese idioma → requiere pools y plantillas EN paralelas.
- **(b)** Localizar en el cliente mapeando tokens conocidos (colores, etiquetas) → frágil con nombres propios y plantillas.
Recomendación inicial: (a). A decidir con la dueña.
