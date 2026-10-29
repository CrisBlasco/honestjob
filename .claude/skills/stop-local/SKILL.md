---
name: stop-local
description: >-
  Cierra el entorno de pruebas LOCAL de "An Honest Job" que levanta /test-local: para el
  backend (`wrangler dev` en `:8787`, el Durable Object y la D1 local) y el front (Vite en `:5173`),
  además de cualquier tarea en background de esta sesión que los lanzara. Úsalo cuando la usuaria
  diga cosas como "cierra los servidores", "para todo", "apaga el entorno local", "mata el server y
  el front", "stop local".
argument-hint: ""
---

# /stop-local — Parar el entorno local

Objetivo: dejar libres los puertos **8787** (backend) y **5173** (front) y terminar los procesos que
levantó `/test-local`. No borra estado ni datos (la D1 local de `.wrangler/state` se conserva).

Sigue estos pasos.

## 1. Terminar las tareas en background de ESTA sesión

- Si en esta sesión lanzaste el server y/o el front en background (p. ej. con `/test-local`), páralas
  con la herramienta de gestión de tareas en background (TaskStop) por su ID. Esa es la vía limpia.

## 2. Matar lo que siga ocupando los puertos

Algunos procesos los pudo lanzar otra sesión o quedaron huérfanos. Libera los puertos por si acaso:

```
lsof -ti tcp:8787 | xargs -r kill   ; echo "8787 liberado"
lsof -ti tcp:5173 | xargs -r kill   ; echo "5173 liberado"
```

Si tras ~1 s algún puerto sigue ocupado, repite con `kill -9` sobre el PID que devuelva `lsof`.
No mates PIDs que claramente no sean `wrangler`/`vite`/`node` del proyecto: compruébalo con
`lsof -i tcp:8787 -i tcp:5173` y, si hay dudas, **avisa** en vez de matar a ciegas.

## 3. Confirmar que está todo caído

```
curl -s -o /dev/null -w "8787:%{http_code}\n" http://localhost:8787/ ; echo "(sin salida/conn refused = caído)"
lsof -ti tcp:8787 tcp:5173 || echo "puertos libres"
```

## 4. Informar

Dile a la usuaria, corto: qué paraste (server/front), que los puertos quedan libres y que **los datos
locales se conservan** (`apps/server/.wrangler/state`) — la próxima vez que haga `/test-local` sigue
donde lo dejó. Si quiere empezar de cero, puede borrar `apps/server/.wrangler/state` (eso sí vacía la
D1 y los Durable Objects locales).

## Notas

- Esto es solo para el entorno **local**. No afecta a nada desplegado en Cloudflare.
- Es idempotente: si no había nada corriendo, simplemente reporta que ya estaba todo parado.
