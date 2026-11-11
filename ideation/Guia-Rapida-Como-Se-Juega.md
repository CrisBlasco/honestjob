# An Honest Job — Guía rápida: cómo se juega

> Para jugadores que no han jugado nunca. Se explica todo desde cero, en el orden en
> que ocurren las cosas en una partida.
>
> Doc **de jugador, cronológico**. Complementa a `Reglas-del-Juego.md` (mismo juego,
> organizado por temas). Fuente de verdad de las decisiones: `Decisiones.md`.

---

## 1. El objetivo: llevarte la pasta

Todos jugáis por **dinero** (de momento, puntos). Hay dos formas de ganarlo, y cuál tienes depende del bando que te toque.

Cada partida tiene un **ganador de bando**, y eso decide quién cobra el botín. Además, dentro de la partida se lleva un **marcador individual** por pasta total, para ver quién fue el mejor ladrón. Y entre partidas hay un **ranking persistente** (la **Clasificación**): un top 10 público por **ingresos acumulados** (lo que sacas como honrado y como buitre, todo cuenta) y una **ficha de ladrón** con tus estadísticas. *(Ver `Decisiones.md §1 "Ranking general"`.)*

| Bando | ¿Cómo gana la partida? | ¿De dónde saca el dinero? |
|---|---|---|
| **Honrado** (la mayoría) | **Expulsa o detiene a todos los Buitres.** | **Solo de una forma:** repartirse el botín final entre todos los honrados, menos los que abandonaron la banda. |
| **Buitre** (minoría oculta) | **Sobrevive hasta que caen todos los honrados** o **hasta que solo quedan dos jugadores** (basta que quede un buitre), sin ser detenido ni expulsado. *(La partida no se corta por ser mayoría: mientras quede un honrado y haya más de dos vivos, seguís picoteando.)* | **De dos formas:** el botín final (si gana) y/o el **alijo** (lo que picotea por el camino). |

El Honrado juega a una sola carta: ganar. El Buitre puede ganar o asegurarse un pellizco sin ganar.

---

## 2. Las dos bolsas de dinero

- **El botín** es la caja común. Crece con cada golpe que da la banda. Se reparte **al final**, solo entre el bando ganador.
- **El alijo** es tu bolsillo privado, y solo lo tiene el Buitre. Es lo que **tajada** (roba) del botín cada noche. Es **dinero seguro**: te lo quedas aunque tu bando pierda. Pero sale del botín de todos y deja rastro. Ojo: si te pilla el Confidente pierdes una parte del alijo, pero siempre te quedas algo. Si te expulsan en la votación, te quedas con todo el alijo. La única excepción es abandonar la partida, que lo pierde todo.

---

## 3. Tu papel

### Si eres Honrado
- No sabes quién es quién.
- Das el golpe a tope cada noche. No tienes nada que decidir ahí.
- Tu trabajo es **detectar quién tajada** y votar para expulsarlo.

### Si eres Buitre
- Conoces a los demás Buitres (habláis en un canal secreto).
- Cada noche decides cuánto tajadas con tu **dial de tajada**, de 0 al máximo permitido.
- Cada noche, con tus compañeros, eliges a un honrado para **delatarlo a la policía**.
- Si eres el único Buitre, decides tú solo — y, en vez de delatar, puedes **reclutar** a un honrado (ver 4.2).

### El Perista
Es el sistema (la web). Lleva las cuentas, revela resultados y hace cumplir las reglas. No se equivoca y nunca filtra lo que no debe.

---

## 4. Una ronda, en orden

Se juega **por fases, no en tiempo real**, agrupadas en **dos ventanas por ronda: la NOCHE y el DÍA**. El anfitrión decide cuánto dura **cada ventana** (de 30 minutos a un día). Entras cuando puedes, haces tus jugadas (en orden) y el Perista pasa a la siguiente ventana cuando todos han actuado o se acaba el plazo.

Cada ronda tiene cuatro momentos, siempre en este orden, repartidos en las dos ventanas:

```
NOCHE ┌ 1. EL RECONOCIMIENTO    (trivia)                → prepara el golpe
      └ 2. EL GOLPE             (tajada, delación, dado) → se da el golpe
DÍA   ┌ 3. EL RESULTADO         (amanecer)              → se cuenta qué pasó
      └ 4. EL AJUSTE DE CUENTAS (votación)              → se expulsa a alguien
                 ↓
            Vuelta a empezar
```

La primera ronda empieza directa en la NOCHE (el reconocimiento): nadie vota sin haber visto antes una noche. El **reconocimiento** lleva su propio cronómetro corto; el resto de jugadas las haces cuando quieras dentro de la ventana. Puedes consultar el **tablón** en cualquier momento, de día o de noche.

### 4.1 El reconocimiento (la trivia)

Preguntas sobre la ciudad: calles, rutas de huida, lo que haga falta. Todos contestan, honrados y buitres. Si lo hacéis bien **entre todos**:

- **El botín se incrementa.** Un buen plan rinde más. Parte del dinero de cada golpe depende de los aciertos, así que cada pregunta que aciertas suma.
- **Sabéis cuánto debería haber en la bóveda.** Con un buen plan, el Perista sabe exactamente cuánto tiene que rendir el golpe. Si alguien picotea, falta dinero y se nota. Con un mal plan, la bóveda queda "a ciegas": alguien puede meter la mano sin que os deis cuenta.
- **Puedes conseguir una coartada.** Cada acierto es una **papeleta**; entre **todos** (también los Buitres) se sortea **una** coartada para esa noche, con más opciones cuantas más papeletas tengas. Si nadie acierta nada, esa noche no hay coartada.
- **Algunas noches toca «La Combinación»** en vez de la trivia: descifrar el código de la alarma (4 dígitos, 60 s, máx. 8 intentos, feedback por casilla). Cuantos menos intentos, más cuenta; el resto funciona igual.
- **Otras noches toca «La Huida»**: una carrera en 3 carriles esquivando vallas con ◀ ▶ (acelera hasta un tope; un choque termina). Cada uno de los 5 puntos de control cuenta como un acierto. En salas «Mezcla», los tres minijuegos salen a partes iguales.

Hay que fijarse en dos cosas:

- La nitidez de la bóveda depende del resultado **de la banda entera**, no del tuyo. Un Buitre que falla adrede no basta para dejar la bóveda a ciegas. Hace falta que también fallen honrados. Y si falla demasiado, se nota en el tablón.
- **Quién quiere qué:** todos quieren más botín y a cualquiera le viene bien una coartada. Pero los Buitres no quieren que se sepa cuánto hay en la bóveda. Tienen que equilibrar contestar bien para tener más botín y coartada, o contestar mal para esconder lo que picotean.

### 4.2 El golpe (la noche)

**La Bóveda.** Cada ladrón aporta su parte.

- **Honrado:** aportas y confirmas. Si no entras a tiempo, el Perista aporta tu parte completa por ti, así que nunca perjudicas al golpe por despiste.
- **Buitre:** además eliges cuánto robar con el dial de tajada. Lo que picoteas va a tu alijo.
- La caja **siempre se abre**. No hay fracaso posible. Todo lo que falte respecto a lo esperado es exactamente lo que alguien ha picoteado.

**La delación.** Los Buitres eligen a un honrado y lo entregan a la policía. Cae detenido y queda fuera de la partida; en el amanecer **se revela su bando** (como en cualquier caída: siempre será "honrado", porque los Buitres solo delatan honrados). Si tenía coartada, la delación falla, esa noche no cae nadie, y el objetivo se entera de que alguien lo intentó (sin saber quién). La coartada no protege del Confidente ni de la votación del día siguiente.

**El reclutamiento (remontada: al QUEDAR un solo Buitre).** Si la partida empezó con dos o más Buitres y cae a uno solo vivo, esa noche el superviviente puede, en vez de delatar, **ofrecer a un honrado unirse a la banda**. *(En partidas que empiezan con un único Buitre —grupos pequeños— no está disponible.)* Es opcional. Si el honrado **acepta**, se vuelve Buitre y esa noche no cae nadie. Si **rechaza**, es delatado (salvo que tenga coartada esa noche, que también le protege; no responder cuenta como rechazo); aun detenido, cobra su parte si ganan los honrados. **El precio:** ahora sois dos Buitres, así que **si ganáis, el botín se parte entre los dos**. Un aliado para sobrevivir a cambio de medio pastel. **Es de un solo uso:** una vez lo intentas, se acabó; si vuelves a quedarte solo, solo te queda delatar.

**El dado del Confidente.** Cuanto más has picoteado en total, más fácil es que alguien te pille, aunque nadie se haya dado cuenta de tus tajadas. Tras cada golpe se tira un dado para cada Buitre. Cuanto más grande es su alijo acumulado, más probabilidades tiene de que el dado lo señale. Verás tu propia probabilidad, que sube con cada tajada. Si te toca, te detienen y todo el mundo se entera.

### 4.3 El resultado (el amanecer)

El Perista cuenta:

- **El botín** de esta noche y **cuánto se picoteó**. Si falta dinero, alguien metió la mano. Pero si no hicisteis bien el reconocimiento, pudieron picotear sin que lo sepáis.
- **Quién fue descubierto por la policía.** Puede ser porque lo delataron los Buitres o porque lo pilló el Confidente. En el segundo caso se sabe que era Buitre.
- Si el Confidente cazó a alguien, **ese día no hay votación**: la policía ya se ha llevado a uno.

### 4.4 El ajuste de cuentas (la votación)

Se debate y se vota a quién entregar. **Mientras se decide, tu voto es secreto**; cuando se acaba el tiempo **se revelan todos a la vez** y veis a quién votó cada uno **de verdad** (más allá de lo que dijera en el debate). El más votado queda fuera y se revela si era honrado o buitre.

Si hay **empate**, no hay segunda vuelta: **la policía elige al azar** entre los empatados. Y si **nadie vota**, el sorteo es entre **todos los que siguen en la banda**. Siempre cae alguien.

El déficit dice que *alguien* robó y *cuánto*, pero no quién (en el golpe estáis todos). Para señalar, mira:

- **Los votos pasados.** Como son públicos, puedes ver con quién vota cada cual, ronda tras ronda. Quien salva siempre al mismo, o ataca siempre a quien acaba siendo honrado, da pistas.
- **Los resultados del reconocimiento.** Cómo le fue a cada uno.
- **A quién han ido delatando** los Buitres.
- **Las contradicciones.**
- **Lo que cuentan los demás.** Algunos dirán que intentaron delatarlos pero tenían coartada. Nadie puede comprobarlo, así que decidís si les creéis.

Y vuelta a empezar.

---

## 5. Cómo termina la partida y quién cobra

La partida termina cuando **quedan dos jugadores** en la banda. Entonces se revelan los roles:

- **Si ninguno de los dos es Buitre** → ganan los **Honrados**.
- **Si alguno de los dos es Buitre** → ganan los **Buitres**.

Por eso los Honrados tienen que cazar a todos los Buitres **antes** de que la banda se reduzca a dos.

Si en algún momento ya no queda ningún Buitre, la partida se da por ganada para los Honrados sin esperar a llegar a dos.

### El reparto
- **Los alijos ya están cobrados** por quien los picoteó, ganen o pierdan (menos el porcentaje perdido si te pilló el Confidente; si te expulsaron por votación, lo conservas entero).
- **El botín que quede:**
  - Si ganan los **Honrados**: **la mitad** del botín se reparte **igual entre todos los honrados** (incluidos los detenidos o expulsados: que te hayan delatado no te quita tu parte) y **la otra mitad según tu mérito** —cuánto acertaste en el reconocimiento y cuántos de tus votos cayeron en un Buitre—. El mejor detective se lleva más. Y si te delataron pronto **no te penaliza**: cuenta **lo bien que jugaste**, no cuántas rondas duraste.
  - Si gana algún **Buitre**: se lo lleva(n) el/los Buitres que sigan en la banda. Los Buitres pillados no cobran botín, solo lo que les quede de alijo.

---

## 6. El dilema del Buitre (el corazón del juego)

| Tu jugada | Qué ganas seguro | Qué puedes ganar | El riesgo |
|---|---|---|---|
| **Picotear mucho** | Un pellizco garantizado | Poco más | Dejas huellas y encoges el botín |
| **Picotear poco y apostar** | Casi nada | **El botín entero** | Tienes que sobrevivir y que los honrados se queden sin gente |

Es decir: **pájaro en mano o dos volando**.

- Puedes "jugar a perder": picotear sobre seguro y desentenderte del resultado.
- Pero si te pilla **el Confidente**, **pierdes una parte del alijo** (un porcentaje fijo, calibrado para que el juego quede equilibrado). Siempre te queda algo, pero ni el que juega a perder está del todo a salvo.
- Si en cambio te **expulsan en el ajuste de cuentas**, **conservas todo el alijo**. Perderás la opción al botín, pero no lo picoteado.
- Como la tajada sale del bolsillo común, **un Buitre avaricioso también roba a sus compañeros Buitres**. Ni entre ladrones hay honor.

### Cómo te pillan: dos niveles de huella

**Huella blanda: te deducen tus compañeros.** El déficit es público. Combinado con la trivia, el historial de votos y las delaciones, la banda va estrechando el cerco.

**Huella dura: el Confidente.** No depende de que te vean. Mide lo que has picoteado en total. **No hay tajada 100 % segura.**

---

## 7. Reglas importantes

- **Abandonar:** si no participas durante una ronda entera, quedas **fuera**. (Detenido o expulsado no es lo mismo que abandonar: el detenido sigue cobrando su parte si ganan los honrados.)
  - Si eras Buitre, **pierdes todo**, incluido tu alijo.
  - Con menos manos, los golpes siguientes rinden menos.
  - Esa ronda **sí se vota**, para que un abandono no castigue doblemente a los honrados.
- **Tu nombre:** juegas con el **nick** que elegiste al registrarte, visible para todos desde el inicio. (No hay alias de ladrón aparte.)

---

## 8. Variantes (las activa el anfitrión)

### Con cuadrillas *(variante futura — todavía no disponible)*
Más adelante el golpe podrá hacerse **por cuadrillas** de 2–3 jugadores. El Perista sabría cuánto debe traer cada una, y siguiendo **dónde falta dinero** noche tras noche sería más fácil identificar al culpable. Con pocos jugadores dejan de tener sentido, porque el grupo es demasiado pequeño para cruzar datos. *(En la versión actual no hay cuadrillas: dais el golpe toda la banda junta y el déficit solo dice **cuánto** se picoteó, no quién.)*

### El Vigía
Uno de vosotros tiene el rol secreto de **Vigía** (es honrado). **Al inicio del reconocimiento de cada ronda** elige a una persona a la que vigilar, y **tras el golpe de esa noche se entera, en privado, de si picoteó**. Puede repetir persona.

- Si dice "picoteó", es culpable.
- Si dice "no picoteó", puede ser un Buitre que esa noche no robó.
- Otra cosa es que los demás le crean cuando lo cuenta. Y si habla de más, los Buitres lo delatan.

---

## 9. Estrategia en una línea

- **Honrado:** contesta bien la trivia, vota con cabeza y fíjate en quién se contradice o a quién nunca delatan.
- **Buitre:** roba con cabeza. El que se pasa, cae.

---

## 10. Glosario

| Palabra | Significado |
|---|---|
| **Botín** | La caja común, que se reparte al final. |
| **Alijo** | Tu mordida privada. Segura, pero deja rastro. |
| **Picotear** | Meter la mano en el golpe y quedarte con parte. |
| **Dial de tajada** | El control con el que el Buitre decide cuánto roba esa noche. |
| **El Plano / reconocimiento** | La trivia que prepara el golpe. |
| **La Bóveda / el golpe** | El golpe de la noche. |
| **Delatar** | Entregar a un honrado a la policía; queda detenido. |
| **Ajuste de cuentas** | La votación del día (secreta mientras se decide; **al cerrar** se revela a quién votó cada uno). |
| **Coartada** | Protege de la delación de los Buitres esa noche. |
| **Reclutamiento** | Con un solo Buitre vivo, ofrecer a un honrado unirse a la banda en vez de delatarlo. |
| **El Confidente** | El chivato que, tras cada golpe, tira un dado contra quien más ha picoteado; si sale, te delata. |
| **El Vigía** | Rol honrado que comprueba si alguien picoteó esa noche. |
| **El Perista** | El sistema que lleva las cuentas. |
| **Mérito** | Lo bien que jugaste de honrado (aciertos en trivia + puntería al votar); decide tu parte extra del botín. |
| **Expediente** | El informe completo que se abre al final: toda la verdad oculta y cuánto ganó cada uno. |

---

## 11. Durante la partida vs. al final

- **Mientras jugáis** solo podéis consultar lo **público**: el historial de votos, las delaciones, cuánto faltó en cada golpe, cómo le fue a cada uno en el reconocimiento y **quién cayó y de qué bando era** (toda caída revela el bando: delación→honrado, confidente→buitre, voto→el que sea). Nunca la verdad oculta de quien sigue vivo (ni quién es el Vigía).
- **Al terminar** se abre el **expediente** con todo: quiénes eran los Buitres, quién tuvo coartada cada noche, si hubo reclutamiento (o un intento rechazado), quién era el Vigía y a quién vigiló, y **cuánto se llevó cada uno** (el ranking).
