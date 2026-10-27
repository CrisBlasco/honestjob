# Tutorial de conceptos (para no técnicos)

> **Para qué es este documento.** Cristina (dueña del proyecto) está aprendiendo los conceptos de
> desarrollo (servidores, ramas, CI/CD, CLIs…) para **entender y decidir**, no para teclear comandos.
> Aquí se van recogiendo, en lenguaje llano y con analogías, las explicaciones que van surgiendo en las
> sesiones. **Es un documento vivo:** se amplía cuando aparece un concepto nuevo.
>
> Cómo leerlo: no hace falta de corrido. Busca el concepto que te interese. Cada sección responde
> "¿qué es?", "¿con qué analogía lo entiendo?" y "¿dónde aparece en *nuestro* proyecto?".

---

## 0. El mapa de piezas de nuestro juego

Antes de los conceptos sueltos, la foto completa de qué hablamos cuando hablamos de "la app":

```
  NAVEGADOR DEL JUGADOR               INTERNET            SERVIDOR (Cloudflare)
 ┌───────────────────────┐                        ┌──────────────────────────────┐
 │  la app web (React)    │  ── petición API ──▶   │  "El servidor con autoridad"  │
 │  lo que se ve y se toca │  ◀── respuesta ────    │  reglas · estado · base datos │
 └───────────────────────┘                        └──────────────────────────────┘
        apps/web                                      apps/server (Worker + DO + D1)
```

- **Cliente** = lo que corre en el móvil/navegador del jugador (la interfaz).
- **Servidor** = el ordenador remoto que manda: guarda la verdad de la partida y aplica las reglas.
- Se hablan por **una API** (mensajes de ida y vuelta por internet).

---

## 1. Cliente vs. servidor (y por qué "React vs Node" es una pregunta mal planteada)

Es la confusión más común, porque todo es "JavaScript". Pero **resuelven cosas distintas y no compiten**:

- **React** → librería para construir la **interfaz** (lo que se ve). Corre **en el navegador**.
- **Node** → un entorno para ejecutar código **en un servidor**. Corre **en el servidor**.

No eliges "uno u otro": normalmente usas **los dos**, uno en cada lado. Lo que *sí* compite con Node son
otros backends — y nosotros, en vez de Node, usamos **Cloudflare Workers** (ver §3).

| | Cliente (front) | Servidor (back) |
|---|---|---|
| Dónde corre | navegador del jugador | ordenador remoto |
| Qué hace | pinta pantallas, recoge toques | aplica reglas, guarda estado |
| En el proyecto | `apps/web` (React) | `apps/server` (Workers) |

---

## 2. Qué es un "servidor"

Un **servidor** es, literalmente, **un ordenador encendido esperando peticiones** y respondiendo a ellas
("sírveme la pantalla de inicio", "guarda este voto"). No es una caja mágica: es un programa que escucha.

En nuestro proyecto el servidor es **"el que tiene la autoridad"**: es quien decide la verdad del juego
(quién es buitre, cuánto hay en el botín…), para que un jugador no pueda hacer trampas desde su móvil.

---

## 3. Cloudflare Workers y "escala a cero"

En vez de un servidor tradicional (una máquina encendida 24/7 que cuesta aunque no juegue nadie), usamos
**Cloudflare Workers**: pequeños programas que **se ejecutan solo cuando llega una petición** y se apagan
cuando no hay nada que hacer.

- **Escala a cero** = si nadie juega, **no cuesta nada** (no hay máquina encendida de fondo).
- Clave para nuestro caso: muchas salas casi siempre **dormidas** → coste casi nulo.

---

## 4. Durable Objects (DO) — explicado sencillo

Imagina que **cada partida tiene su propio "encargado" encerrado en una sala con una libreta**:

- **Hay exactamente UNO por partida.** No hay dos copias dando versiones distintas de la verdad.
- **Atiende de uno en uno.** Aunque cinco jugadores voten a la vez, los procesa **en fila** → nunca se
  lía el estado (esto evita las "condiciones de carrera").
- **Tiene una libreta que no se pierde.** Ahí apunta todo el estado; aunque se duerma, al despertar sigue.
- **Si no hay nadie, se duerme** (no cuesta); al llamar a la puerta, **despierta al instante**.
- **Puede ponerse un despertador** ("despiértame a medianoche para cerrar la noche"): son las **DO Alarms**,
  que hacen avanzar las fases del juego solas.

Un **Durable Object = ese encargado**: código con **estado propio, único, ordenado, que recuerda, se
duerme y tiene despertador**. En el juego: **1 sala = 1 Durable Object**.

¿Hay algo así en Node? El **patrón** existe (modelo de "actores": Microsoft Orleans, Dapr), pero no como
una sola pieza integrada. En Node lo montarías con **varias**: un proceso + enrutado pegajoso + Redis +
locks + un orquestador que **no escala a cero**. El DO te lo da todo junto y gestionado.

---

## 5. Wrangler — el "mando a distancia" de Cloudflare

**Wrangler** es la **herramienta de línea de comandos (CLI)** de Cloudflare: el programa con el que se
construye, prueba, publica y administra todo lo que vive en Cloudflare. Es el equivalente a la CLI de
Vercel que ves en el curso.

Analogía: Cloudflare es un **edificio con muchas salas** (servidor, base de datos, secretos, despliegues);
Wrangler es el **mando** desde el que das órdenes sin entrar a cada sala a mano.

| Quieres… | Orden (aprox.) | Qué hace |
|---|---|---|
| Probar en local | `wrangler dev` | Enciende el servidor **en tu ordenador** para probar sin publicar |
| Publicar | `wrangler deploy` | Sube la versión a producción |
| Crear base de datos | `wrangler d1 create` | Crea la D1 (SQLite) |
| Guardar un secreto | `wrangler secret put` | Mete una clave **sin** escribirla en el código |
| Ver qué pasa en vivo | `wrangler tail` | Muestra los mensajes del servidor en tiempo real |

**No vas a teclear esto tú** — lo hace el agente cuando se lo pides en lenguaje normal. Saber qué es te da
el mapa mental para entender qué hace por debajo.

---

## 6. Git: ramas, commit/push y Pull Request (PR)

**Git** es el sistema que guarda el **historial** del código (quién cambió qué y cuándo), y **GitHub** es
la web donde vive ese historial en la nube.

- **Rama (*branch*)** → una **copia paralela** para trabajar sin romper lo estable. Lo estable vive en la
  rama `main`; los cambios se hacen en una rama aparte (p. ej. `scaffold/cloudflare-monorepo`).
- **Commit** → **guardar** un cambio en el historial, con un mensaje que lo describe.
- **Push** → **subir** esos commits a GitHub.
- **Pull Request (PR)** → **proponer** meter una rama en `main`, para revisarla antes de mezclarla. Al
  abrir un PR se genera una **preview** (ver §7) y se ejecuta la **CI** (ver §8).

Flujo típico: rama → commits → push → PR → (preview + CI en verde) → *merge* a `main`.

---

## 7. Entornos: dev / preview / producción

Separar "lo que pruebo" de "lo real":

- **dev (local)** → en tu ordenador (`wrangler dev` / `vite`). Para experimentar sin afectar a nadie.
- **preview** → una versión temporal con **su propia URL**, que se crea por cada rama/PR. Para enseñar y
  probar un cambio antes de publicarlo.
- **producción (prod)** → lo que usan los jugadores de verdad (al mezclar en `main`).

Cada entorno tiene **sus propias variables, secretos y base de datos** → nunca mezclas datos de prueba con
los reales.

---

## 8. CI/CD: pruebas y publicación automáticas

- **CI (integración continua)** → en cada cambio, un robot **ejecuta las pruebas** y comprueba que el
  código no se rompe (en nuestro caso, con GitHub Actions: tests + "typecheck").
- **CD (despliegue continuo)** → cuando todo pasa y se aprueba, **se publica solo** (no hay que subir nada
  a mano).

Idea de fondo: que **nadie publique algo roto** y que publicar sea **aburrido y seguro**, no un evento.

---

## 9. Monorepo

Un **monorepo** es **un solo repositorio** que contiene varias piezas del proyecto juntas (el cliente, el
servidor, el motor de reglas, los tipos compartidos). Ventaja en nuestro caso: como todo es **TypeScript**,
el cliente y el servidor pueden **compartir los mismos tipos** → es lo que garantiza que los secretos nunca
se escapen (hay un tipo "verdad" y un tipo "vista").

Nuestra estructura:

```
apps/web/        el cliente (React)
apps/server/     el servidor (Worker + Durable Object + D1)
packages/rules/     el motor de reglas puro (funciones testeables)
packages/contract/  los tipos compartidos + las vistas serializeFor
```

---

## 10. TypeScript (y por qué un solo lenguaje)

**TypeScript** es JavaScript con **tipos**: etiquetas que dicen de qué es cada dato (un número, un texto,
un jugador…). El beneficio: el ordenador **avisa de muchos errores antes** de que el juego se ejecute.

Usamos **el mismo lenguaje en cliente y servidor** para poder **compartir tipos** entre ambos — clave para
la seguridad (verdad vs. vista) y para tener una sola caja de herramientas que mantener.

---

## Mapa rápido: curso (Vercel) → nuestro proyecto (Cloudflare)

| En el curso (Vercel) | Aquí (Cloudflare) |
|---|---|
| `vercel dev` / `next dev` | `wrangler dev` (+ `vite` para el front) |
| Vercel CLI | **Wrangler** |
| Git integration (auto-deploy) | Pages Git + Workers Builds, o GitHub Actions |
| Preview Deployments | Preview de Pages / preview URLs de Workers |
| Env vars por entorno | `vars` + `secret` por entorno en `wrangler.toml` |
| Serverless/Edge Functions | Workers |
| Vercel KV / Postgres | **D1** (SQLite) + **DO Storage** + R2 |

Los **conceptos son los mismos**; solo cambian los nombres de las herramientas.

---

*Última ampliación: 2026-10-27. Pídeme que añada cualquier concepto nuevo que quieras fijar.*
