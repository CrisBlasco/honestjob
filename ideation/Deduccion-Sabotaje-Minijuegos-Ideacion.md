# Deducción, sabotaje y minijuegos — Ideación

> ⚠️ **Vigencia (documento de ideación):** varias ideas de aquí evolucionaron. El **"dado de
> exposición"** (§3.2) se formalizó como la **tirada del confidente**; el **"objetivo / suma ≥ X"**
> de La Bóveda (§4–5) se sustituyó por **"rendimiento esperado vs. entregado"** (la caja **siempre**
> se abre). El estado actual manda en [`Mecanica-Huella-Confidente.md`](./Mecanica-Huella-Confidente.md)
> y [`PENDIENTES-y-Decisiones.md`](../PENDIENTES-y-Decisiones.md). **Sigue vigente:** el **tablón del
> detective** (§2.3) y los **motores de minijuego** (§4). Términos genéricos (fieles/traidores,
> vidente) = **Honrados / Codiciosos / El Vigía**.

> Cómo evitar que *Traidores Online* sea puro azar: dar a los Fieles **señales reales para
> deducir**, diseñar una **economía de puntos con sabotaje** que premie el juego traidor sin
> romper la tensión, y elegir **minijuegos reutilizables** baratos de desarrollar y que
> funcionen en asíncrono.
>
> Complementa: [`Traidores-Online-Diseno.md`](../tecnico/Traidores-Online-Diseno.md) ·
> [`Equilibrio-Deduccion-Social-Investigacion.md`](./investigacion/Equilibrio-Deduccion-Social-Investigacion.md)
>
> Fecha: 2026-10-25

---

## 1. El problema central: azar vs. deducción

En la mesa física la deducción nace de la cara, el tono, la duda, la discusión en vivo. En
asíncrono y con poco texto, eso se pierde. **Si la única información es "quién votó a quién",
la partida tiende al azar.**

**Principio de diseño rector:**
> *Cada mecánica del juego debe dejar un rastro observable que recompense prestar atención.*

Es decir, no dependemos de que la gente "lea caras": **fabricamos pistas** con las propias
reglas. Lo que online perdemos en lenguaje no verbal lo ganamos en **registro perfecto y
mecánicas diseñadas para filtrar información**. La partida pasa a ser un puzzle lógico
montado sobre lectura social — jugable incluso en asíncrono.

---

## 2. Fuentes de deducción para los Fieles

Dividimos en **señales gratis** (subproductos de mecánicas que ya existen) y **herramientas
explícitas** (features que damos al jugador).

### 2.1 Señales "gratis" (de mayor a menor valor)

| Señal | Qué revela | Coste de implementar |
|-------|-----------|----------------------|
| **Registro público de votos** (histórico completo) | Coaliciones: los traidores tienden a no votarse entre sí y a proteger al compañero. Cruzar varias rondas destapa bloques. **La señal más rica y barata.** | Muy bajo (ya se registra). |
| **Patrón de asesinatos** | A quién matan los traidores: suelen eliminar al que se acerca a la verdad, al Vidente, o a líderes de opinión. "¿Por qué murió justo él?" | Muy bajo. |
| **Déficit en las pruebas** (ver §3) | Que una misión "falle" indica que **alguien saboteó**; cruzar quién participó estrecha el cerco. | Bajo-medio. |
| **Consistencia de declaraciones** | Contradicciones entre lo que alguien dijo en rondas distintas (texto queda registrado). | Bajo. |
| **Metadatos de voto** | Quién vota el último, quién cambia su voto tras ver a otros, tiempos de respuesta. Pistas sutiles. | Medio. |

### 2.2 Herramientas explícitas que damos al Fiel

- **Vidente** (rol opcional): cada noche comprueba el bando de 1 jugador. Es la **información
  dura** principal. Su dilema: usar la info sin delatarse (si habla, los traidores lo matan).
- **Dossier de sospechas** (privado): notas por jugador + "medidor de sospecha" personal que
  el jugador ajusta. Ayuda a jugar en asíncrono sin recordarlo todo de memoria.
- **Acusación estructurada**: cada ronda, cada jugador debe emitir públicamente *(a)* una
  declaración, *(b)* una acusación con motivo, *(c)* una defensa. **Obliga a todos —incluidos
  los traidores— a generar texto**, y de ahí salen las contradicciones. Es el sustituto
  asíncrono del debate en vivo.
- **Voto con justificación revelada** (como en el programa): al votar, se revela a quién y
  por qué — alimenta el registro público.

> Clave para el modo asíncrono: una **ventana de "Mesa Redonda" breve y síncrona** (p. ej.
> 15–30 min a una hora fijada) por cada día de juego, aunque el debate sea asíncrono el resto
> del tiempo. Concentra la interacción donde más valor aporta.

### 2.3 El tablón del detective (la visualización que lo junta todo)

En asíncrono nadie recuerda diez rondas de pistas de memoria. El Perista las **agrega en un tablón
consultable**: es lo que hace **jugable la deducción por días** (lección de werewolv.es: *el voto es
prueba permanente*). Reúne **todo lo que da pistas**:

- **Histórico de votos** (quién votó a quién, ronda a ronda).
- **Patrón de delaciones** (a quién han ido entregando los Codiciosos).
- **Déficit por ronda y por cuadrilla** (dónde faltó dinero — la "escena del crimen").
- **Resultado del recon**: extras de botín ganados/perdidos por ronda; y, si se decide, aciertos/
  fallos por jugador (ver nota).
- **Estado de la banda**: vivos, detenidos, coartadas usadas, rol revelado de los expulsados.

> **La línea roja (esto ES el juego):** el tablón muestra solo **las huellas que el Perista ha
> revelado**, y **con la nitidez que permitió el recon** (un golpe "a ciegas" da un déficit borroso).
> **Nunca** muestra la **verdad oculta** —quién sisó de verdad, los roles, el alijo de cada uno—
> hasta el **"parte del golpe"** final. El tablón es el expediente, no la confesión.
>
> **Vistas filtradas por rol:** lo privado es solo tuyo —tu **medidor de calor**, tu **sisa**, el
> resultado de tu **Vigía**—; nunca viaja al cliente de otro.

**A decidir — granularidad del recon por jugador:** publicar aciertos/fallos exactos por persona es
una señal **débil** (un fallo no distingue ignorancia de sabotaje), pero hace visibles los patrones.
Decidir si se muestra por jugador, solo agregado, o nada.

---

## 3. Economía de puntos y sabotaje

> Decisión de partida (confirmada): **todo en base a puntos.** El "bote" es un marcador
> compartido; las miniaportaciones reales y premios se dejan para más adelante.

### 3.1 Tu pregunta: ¿premiamos a los traidores si las pruebas salen mal?

**Sí — y es el mejor motor de deducción que tenemos**, pero con una condición: el sabotaje
debe ser **opcional y arriesgado**, no gratis. Si saboteara siempre sin coste, los traidores
tanquearían todo y la tensión del bote compartido muere.

### 3.2 Modelo recomendado: "robar del bote" (Opción C)

Dos marcadores:

- **Bote compartido**: crece cuando las misiones salen bien. Es el premio que todos
  persiguen; se lo lleva el bando que sobreviva al final (si queda algún traidor, se lo
  llevan ellos).
- **Botín de los traidores** (privado): cuando un traidor **sabotea** una misión, **convierte
  parte del valor del bote en botín privado** — literalmente *roba del bote*. Temáticamente
  perfecto.

El dilema que esto crea (el bueno):

1. Sabotear encoge el bote que esperas ganar… pero el botín privado te compensa.
2. **Cada sabotaje tira un "dado de exposición":** cuanto más robas en una misión, más fuerte
   es la pista que el sistema filtra a los Fieles ("esta noche el bote no creció lo esperado;
   el robo vino del grupo azul"). Robar poco = casi invisible; robar mucho = codicia delatora.

Resultado: el traidor hábil **dosifica** su codicia. Los Fieles obtienen una fuente constante
de pistas (cada misión fallida es una "escena del crimen"). **Esto es exactamente lo que
convierte el azar en deducción.**

### 3.3 Variantes (para calibrar después)

- **Variante suave:** el sabotaje solo *impide* que el bote crezca (no roba), sin botín
  privado; motiva a sabotear solo por táctica (p. ej. para que un Fiel quede sin coartada).
- **Variante dura:** botín privado grande → traidores agresivos, más pistas, partidas más
  rápidas. Útil como "dial" de dificultad (ver doc de equilibrio §4).

### 3.4 Contrapartida para los Fieles

Las misiones también deben premiar a los Fieles con **poder**, no solo puntos:
misión superada → un Fiel (al azar o el mejor) gana una **coartada**, una **comprobación extra
del Vidente**, o **peso doble de voto** en la próxima Mesa Redonda. Así la misión importa a
ambos bandos y el sabotaje tiene un coste real para los traidores.

---

## 4. Minijuegos (pruebas): motores reutilizables

**Insight de desarrollo clave:** no construyas N minijuegos a medida. Construye **2–3 "motores"
genéricos** y **reskinéalos** con temática y arte distintos. La misma "Bóveda" puede ser
*construir el puente*, *remar el bote* o *encender las antorchas*: misma matemática, otra piel.

Criterios: **asíncrono** (sin coordinación en tiempo real), **barato** (cada prueba es un
minidesarrollo), y a ser posible **generador de señal** (permite sabotaje con rastro).

| Motor | Mecánica | Asíncrono | Coste dev | Sabotaje | Señal de deducción |
|-------|----------|:---------:|:---------:|----------|--------------------|
| **① La Bóveda** (contribución oculta) | Cada uno envía en secreto un nº (p. ej. 0–10 de "esfuerzo"). La suma debe alcanzar un objetivo. | ✅ Total | **Muy bajo** (input numérico + suma) | Enviar menos de lo pactado / negativo | **Alta** — el déficit prueba que alguien robó; cruzar participantes estrecha el cerco |
| **② Trivia/Quiz** | Banco de preguntas; aciertos colectivos llenan el bote. | ✅ Total | **Muy bajo** (banco en JSON) | Fallar a propósito (indistinguible de ignorancia → señal débil; se refuerza revelando respuestas) | Baja-media |
| **③ Consenso / "¿Quién es más probable?"** | Todos responden un prompt ("¿quién mentiría mejor?"); puntos por converger. | ✅ Total | **Bajo** | Poco relevante | **Media-alta como generador social**: las respuestas revelan quién sospecha de quién |
| **④ Cadena / Relevo** | Por turnos cada uno añade una pieza (palabra, eslabón) para construir algo. | ✅ Nativo (turnos) | Medio | Romper la cadena | Media (se ve quién la rompió) |
| **⑤ Predicción** | Predecir un dato/estadística; cercanía = puntos. | ✅ Total | Bajo | Desviar la predicción | Baja |

### 4.1 Recomendación para el MVP

- **Motor ① La Bóveda** → **la columna vertebral de la deducción.** Barato y con la señal más
  potente. Es donde vive el sabotaje de §3.
- **Motor ② Trivia** → variedad y diversión a coste casi nulo.
- (Opcional) **Motor ③ Consenso** → genera conversación y pistas sociales sin apenas código.

Con ① + ② ya tienes un bucle completo, variado y con deducción real. El resto son reskins o
iteraciones posteriores.

### 4.2 Por qué La Bóveda funciona tan bien en asíncrono

- No exige que nadie coincida en el tiempo: cada quien envía su número cuando entra.
- El resultado (suma vs. objetivo) **genera automáticamente la pista** sin moderación humana.
- Admite el "dado de exposición" de §3.2 sin esfuerzo: el sistema ya conoce cada contribución
  individual y solo decide **cuánta** de esa verdad revelar.

---

## 5. Ejemplo trabajado: deducir sin ver caras

9 jugadores, 2 traidores. Tres rondas de **La Bóveda** (objetivo: suma ≥ 50):

- **Ronda 1:** suma = 41 (déficit). El sistema filtra: *"el robo vino del grupo A"* →
  {A, C, F, H}.
- **Ronda 2:** suma = 44 (déficit). Filtra: *"grupo B"* → {A, D, F, G}.
- **Intersección** de sospechosos: **{A, F}**.
- **Cruce con el registro de votos:** A nunca ha votado a F, y ambos votaron juntos a expulsar
  al jugador que acusaba a F.
- **Conclusión de los Fieles:** A y F son los traidores — deducido **solo con mecánicas**, sin
  lenguaje no verbal.

Esto demuestra que el juego **no es azar**: la atención y el cruce de datos se premian.

---

## 6. Prioridad de desarrollo (resumen)

| Prioridad | Qué | Por qué |
|:---:|-----|---------|
| **P0** | Registro público de votos + patrón de asesinatos | Señal de deducción gratis, máxima relevancia. |
| **P0** | Motor ① La Bóveda + sabotaje "robar del bote" + dado de exposición | Columna vertebral de la deducción y del sabotaje. |
| **P1** | Acusación estructurada + dossier de sospechas | Sustituto asíncrono del debate en vivo. |
| **P1** | Vidente + recompensas de poder para Fieles | Información dura y contrapartida a la prueba. |
| **P2** | Motor ② Trivia y ③ Consenso (reskins) | Variedad barata. |
| **P2** | Ventana síncrona de Mesa Redonda | Concentra la interacción de alto valor. |

---

## 7. Decisiones abiertas (para la próxima iteración)

1. **Intensidad del sabotaje**: ¿variante suave, media o dura por defecto? (afecta al ritmo).
2. **Granularidad del "dado de exposición"**: ¿revelar por subgrupos, por rangos de respuesta,
   o probabilísticamente? Define cuánta deducción es posible.
3. **¿La Bóveda usa grupos fijos o aleatorios por ronda?** Grupos rotatorios hacen más potente
   la intersección (como en el ejemplo §5).
4. **Puntuación individual vs. solo de bando**: ¿llevamos también un marcador personal
   (MVP de la partida, ranking) además del bote compartido?
