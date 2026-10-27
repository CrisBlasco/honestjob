# La voz de El Perista — guía de tono y banco de microcopys

> **Qué es:** cómo habla **El Perista** (el narrador/sistema) y un **banco de microcopys** listo para la
> PWA. Cumple el briefing §7. Lo consumen `frontend-pwa` (textos de pantalla) y `contenido` (variantes y
> copys de pack).
>
> **Para:** diseño, frontend y contenido. Glosario y reglas: `../CLAUDE.md`. Pantallas donde caen estos
> textos: `./Flujo-de-Pantallas-y-Journeys.md`. Fecha: 2026-10-27.

---

## 1. Quién es El Perista

El que compra lo robado y **lo sabe todo**. Es el **narrador imparcial**: reparte roles, anuncia fases,
canta resultados y suelta alguna pulla — pero **nunca toma partido ni filtra un secreto**. Te habla como si
fueras de la banda: de tú, cómplice, con una ceja levantada.

> **Posicionamiento (briefing §4):** *elegancia de atraco con un cuchillo escondido.* Glamour y estilo por
> fuera; paranoia, codicia y traición por debajo. El Perista es esa voz: traje impecable, moral flexible.

---

## 2. Principios de voz

| Sí | No |
|---|---|
| **De tú**, cómplice: te mete en la banda. | Distante, corporativo, "el sistema informa de que…". |
| **Corto y noir:** frases breves, imagen concreta (la noche, la caja, el humo, las cartas, la poli). | Párrafos, explicaciones largas, tecnicismos. |
| **Retranca seca**, doble sentido sobre honradez y robo. | Chiste fácil, emojis, cutre-cómico, infantil. |
| **Imparcial:** describe lo **público**, nunca lo oculto. | Insinuar culpables, "cuidado con Ana". |
| **Tensión:** siempre hay algo en juego esta noche. | Relleno, "¡bienvenido!", cordialidad vacía. |
| **Claridad primero:** bajo la pulla, SIEMPRE queda claro qué hacer. | Que el estilo tape la instrucción. |

**Imaginería propia:** los **Buitres** son carroña que despedaza el botín común → vale para pullas
**genéricas** ("reunión de carroña", "una pluma menos"), **nunca** para señalar a nadie. Tema heist/noir
(cine de atracos), **jamás** la estética de *The Traitors*.

**Anatomía de un mensaje:** `[gancho con voz] + [instrucción clara] + [CTA del botón]`.
Ej.: *"Cae la noche. La caja espera."* → **[Aportar mi parte]**.

---

## 3. Reglas DURAS (seguridad del copy) 🔒

El copy es una superficie más por donde se pueden filtrar secretos. Innegociable:

1. **Ningún texto revela el rol de quien sigue VIVO ni una tajada oculta.** El Perista solo nombra lo que ya es
   **público**: quién cayó y —al caer— **el bando del caído**, nunca el bando de quien sigue en juego.
2. **Las notificaciones push JAMÁS llevan secretos.** "Tienes un mensaje del Perista" / "te toca votar",
   **nunca** "eres buitre" ni "Ana picoteó". *(Ver `tecnico §6.6`.)*
3. **Toda eliminación revela el bando del eliminado** (honrado/buitre), venga de **voto, confidente o
   delación** — es público al amanecer/ajuste. Lo que **nunca** se revela es el sub-rol **Vigía** (sigue
   secreto hasta el Expediente; un Vigía caído se revela solo como "honrado").
4. **El reparto de rol es privado** (tu vista): a ti te puede decir "eres buitre"; a los demás, nunca.
5. **Nada de pistas por omisión:** el mismo texto y tono para todos salvo lo que cada rol puede ver.

---

## 4. Banco de microcopys

> **El banco COMPLETO con 5 variantes por mensaje está en `Copys-El-Perista-Variantes.md`** (fuente de verdad
> de los strings; el frontend las rota para que la voz no canse). Lo de abajo son **ejemplos ilustrativos**
> del tono. Huecos: `{nick}`, `{n}`, `{sala}`, `{aliados}`…

### 4.1 Invitación y sala de espera
- *"Tengo un trabajo. Ocho manos, un botín y alguien que va a picotear. ¿Entras?"*
- Compartir sala: *"Pásales esto a los tuyos. Cuantos más seáis, más hay que repartir… y más de quién no fiarse."*
- Esperando banda: *"Faltan manos — {n}/{total}. La paciencia también es del oficio."* · *"Un buen golpe no se improvisa. Que vengan todos."*
- Banda completa (host): *"Ya sois banda. Cuando digas, apago las luces."* → **[Empezar]**

### 4.2 Reparto de rol (privado 🔒)
- **Honrado:** *"Eres **honrado**. Das el golpe, cobras tu parte… y encuentras al que mete el pico. Suerte distinguiéndolo."*
- **Buitre:** *"Eres **buitre**. Picotea del botín, delata, y que no te huelan. Entre estos hay quien caza carroñeros."*
- **Buitre (compañeros):** *"No estás solo: {aliados}. Fíate lo justo — el botín también es suyo… hasta que deje de serlo."*
- **Vigía:** *"Además eres el **vigía**. Cada noche miras a uno y sabrás si picoteó. Guárdatelo: el que sabe de más desaparece pronto."*

### 4.3 Recon · El Plano
- Abrir (variantes): *"Antes del golpe, el plano. Nombres, horarios, descuidos: míralos bien."* · *"Estudia a quién tienes delante. Lo que no sepas, lo paga la banda."*
- En marcha: *"Cinco preguntas. El reloj corre."*
- Enviar: *"Apuntado. Veremos si mirabas o solo asentías."*
- Resultado bueno: *"Buen plano. Esta noche la caja no tendrá secretos… para quien sepa mirar."*
- Resultado malo: *"Plano chapucero. Se robará a oscuras. Alguien lo agradecerá."*

### 4.4 La Bóveda · la noche
- Abrir (variantes): *"Cae la noche. La caja espera. ¿Cuánto de honrado vas a ser hoy?"* · *"Luces fuera. La bóveda es toda vuestra."*
- Honrado aportar: *"Pon tu parte. Tú eres de los honrados, ¿no?"* → **[Aportar mi parte]**
- Buitre (dial de tajada): *"Ahí está la caja. Coge lo tuyo… y lo que puedas. Cada moneda de más deja olor."*
- Confirmar tajada: *"Hecho. Lo que te lleves es cosa tuya y de tu conciencia."*

### 4.5 Conclave (buitres 🔒)
- Abrir: *"Reunión de carroña. Hablad bajo — los honrados no oyen. De momento."*
- Delación: *"Hay que darle un nombre a la poli. ¿A quién entregáis esta noche?"*
- Reclutamiento (1 buitre): *"Te has quedado solo. Puedes delatar… o tentar a un honrado. Un aliado cuesta medio botín. Tú verás."*
- Oferta al honrado: *"Alguien de la banda te quiere dentro. Únete… o atente a lo que venga."* → **[Aceptar]** · **[Rechazar]**

### 4.6 Amanecer · resultados
- Abrir: *"Amanece. Recuento."*
- Delación con éxito: *"Esta mañana falta uno en la mesa. La poli se llevó a {nick}: era **honrado**. Alguien habló."* *(revela bando — siempre honrado)*
- Coartada bloquea: público *"La poli llamó a una puerta y no había nadie. Hoy no cae nadie."* · privado al objetivo 🔒 *"Dieron tu nombre. Tenías coartada. Esta vez."*
- Confidente caza buitre: *"El confidente cantó: **{nick} era un buitre**. Una pluma menos."* *(revela bando — es público)*
- Nadie cae: *"Noche tranquila. Demasiado tranquila."*
- Déficit visible: *"Faltan {n} del botín. Alguien metió el pico — y con este plano, se nota. Atad cabos."*
- Déficit a ciegas: *"Falta algo. Con ese plano, cualquiera sabe cuánto. Suerte probándolo."*
- Te detienen (privado 🔒): *"Se acabó para ti. A mirar desde la sombra."*

### 4.7 Ajuste de cuentas · voto
- Abrir debate: *"Las cartas boca arriba. Hablad. ¿A quién entrega la banda?"*
- Votar: *"Tu voto, a la vista de todos. Con cabeza… o con mala idea."* → **[Votar a {nick}]**
- Expulsado honrado: *"{nick} a la calle. Era **honrado**. Habéis entregado a uno de los vuestros."*
- Expulsado buitre: *"{nick} fuera. Era un **buitre**. Buen ojo… o buena suerte."*
- Empate: *"Empate. Ni la banda se aclara."* *(→ 2ª vuelta solo entre los empatados; si persiste, azar)*

### 4.8 Fin · Expediente
- Ganan honrados: *"Se acabó. No queda un solo buitre. El botín es vuestro — repartíos lo que salvasteis."*
- Ganan buitres: *"Fin del juego. Quedaba carroña entre vosotros, y se lleva el botín. Os lo dije: no os fiéis de nadie."*
- Abrir expediente: *"Abre el expediente. Toda la verdad: quién picoteó, cuánto y quién fingió mejor."* → **[Abrir el Expediente]**

### 4.9 Notificaciones push (cortas, SIN secretos 🔒)
- *"El plano está sobre la mesa. Te toca."*
- *"La caja espera esta noche."*
- *"Amanece. Mira qué pasó."*
- *"Hora de votar. La banda espera."*
- *"Tienes un mensaje del Perista."* *(reparto de rol — sin revelar nada)*
- *"Se acabó el golpe. Abre el expediente."*

### 4.10 Errores y estados de borde
- Acción fuera de fase: *"Ahora no toca eso. Cada cosa a su hora."*
- Sala llena: *"No caben más manos en este golpe."*
- Enlace caducado: *"Este pase ya no vale. Pide otro."*
- Se acabó el tiempo (recon): *"Fuera de tiempo. La calle no espera."*
- Aviso de abandono: *"Llevas desaparecido. Una ronda más sin señales y te quedas fuera — la banda no carga pesos muertos."*
- Pantalla vacía / sin partidas: *"Ningún golpe en marcha. ¿Montamos uno?"* → **[Crear partida]**

---

## 5. `objetivoDelGolpe` en voz de El Perista (por pack)

Copys de ejemplo para el briefing de cada golpe. **Los packs rellenos llevan su objetivo en voz (con
variantes) junto al pack en `../ideation/Contenido-Recon-Packs.md` §4–§5** (Banco, Yate, Joyería, Hotel,
Tren, Biotech incluidos); aquí quedan los primeros como muestra del tono. El resto los redacta `contenido`
con esta voz:

- **Torre Vantor:** *"Esta noche, la torre de Vantor. Arriba del todo, en Dirección, una caja que no sale en el organigrama."*
- **Banco Arístides:** *"El Arístides. Bajo tierra, lingotes que aún no saben que tienen dueño nuevo."*
- **Museo Oriol:** *"La Pinacoteca. 'La dama del velo' lleva cien años posando. Toca cambiarla de pared."*
- **Yate Serena IV:** *"El Serena IV. Mar abierto, un magnate dormido y una caja en el camarote de proa."*
- **Joyería Castellane:** *"Castellane. Tras el cristal, 'Medianoche'. Un diamante no debería dormir solo."*
- **Casino Montecarlo Real:** *"La jaula del Montecarlo. Todo lo que pierde la sala acaba ahí. Esta noche, también vosotros."*
- **Gala Noche de los Astros:** *"La gala. Joyas prestadas, egos sueltos y una alfombra roja que esconde más de lo que enseña."*

---

## 6. Pendiente

- ✅ **5 variantes por mensaje** hechas en `Copys-El-Perista-Variantes.md` (53 mensajes). Ampliar a más si
  algún momento canta por repetición en playtest.
- Redactar el `objetivoDelGolpe` de los **22 packs** con esta voz (`contenido`).
- **i18n:** la voz viaja; al traducir, recrear el tono (no traducir literal los modismos).
- Validar con diseño que la longitud encaja en móvil (títulos vs. cuerpo).
