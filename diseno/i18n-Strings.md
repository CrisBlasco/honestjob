# i18n — Strings ES ↔ EN (*An Honest Job*)

> **Qué es:** el **inventario completo de cadenas de cara al usuario** del juego, cada una como **key** con su
> traducción **ES** (español) e **EN** (inglés). Cubre el banco de copys de El Perista (con sus 5 variantes),
> los tooltips `ayuda-*`, y los textos de interfaz (`ui.*`). **Directamente convertible a `es.json`/`en.json`**
> por el frontend.
>
> **Fuentes:** `Copys-El-Perista-Variantes.md` (fuente de verdad de los copys; reusamos sus keys tal cual),
> `Voz-El-Perista.md` (tono), `Flujo-de-Pantallas-y-Journeys.md` y `Wireframes-Pantallas-Clave.md` (texto de
> interfaz). Glosario y reglas duras de no-filtración: `../CLAUDE.md` y `Voz-El-Perista.md §3`.
>
> Fecha: 2026-10-27.

---

## 0. Regla de idioma (decidida — no cambiar)

**El MVP es bilingüe ES/EN**, elegido por **locale del navegador**:

- `navigator.language` **empieza por `es`** (`es`, `es-ES`, `es-419`, `es-MX`…) → **español**.
- **cualquier otro valor** (incluido `undefined`/vacío) → **inglés** (idioma por defecto / fallback).

**Sin selector manual** en el MVP (el selector de idioma del menú S0 queda como placeholder de futuro). La
decisión está registrada en `Decisiones.md §1`. El frontend resuelve el locale **una vez al arrancar** y carga
`es.json` o `en.json`.

**Convenciones de este doc:**
- **Placeholders idénticos** en ambos idiomas y sin traducir: `{nick}`, `{n}`, `{total}`, `{aliados}`, `{sala}`.
- **🔒** = cadena privada o con regla de secreto. Las traducciones **respetan las mismas reglas**: no filtran
  rol/tajada; el **push jamás lleva secretos** (ver `Voz-El-Perista.md §3`).
- **Transcreación, no traducción literal:** el EN conserva la **voz noir** de El Perista (seca, con retranca).
- **5 variantes ES → 5 variantes EN** siempre, para que el frontend rote igual en ambos idiomas.
- Los `ayuda-*` y los `ui.*` **no son rotables**: un string por key (y por rol, en los `ayuda-*`).

---

## 1. Glosario EN de dominio (decisiones de marca — cerradas)

Equivalente inglés de cada término canónico. **Usado de forma consistente en todo el doc.** El universo heist
noir inglés ofrece vocabulario natural para cada pieza:

| ES (canónico) | EN propuesto | Nota de transcreación |
|---|---|---|
| **El Perista** (fence del hampa) | **The Fence** | "Fence" = perista literal en jerga criminal inglesa. Mantiene el doble sentido (compra lo robado, lo sabe todo). |
| **An Honest Job** (título) | **An Honest Job** | **Nombre de marca: no se traduce** — idéntico en ambos idiomas (decidido 2026-10-29). Ironía heist ("un trabajo honrado"); sin colisión con *The Traitors*. |
| **Buitre** (bando oculto) | **Vulture** | Carroña literal; conserva la imaginería "pluma / nido / carroña". |
| **Honrado** (bando limpio) | **Loyal** | Lealtad a la banda y al reparto limpio; noir sin ambigüedad. (Se descartó *Straight* por su lectura de orientación sexual; también *Honest*, más plano.) |
| **Botín** (caja común) | **The Haul** | "The haul" = el botín de un golpe. (Alt.: *The Take*, reservado para evitar choque con tajada.) |
| **Alijo** (mordida privada del buitre) | **Stash** | Lo que el buitre esconde para sí. |
| **Tajada** (lo que se queda del golpe) / **picotear** (verbo) | **Cut** / **to skim** | "Cut" = tu parte/tajada; "skim" = sisar de la caja (skimming = exactamente picotear del botín común). |
| **Bóveda** (el golpe de la noche) | **The Vault** | Literal y noir. |
| **Recon / El Plano** (trivia de preparación) | **Recon / The Blueprint** | "Recon" ya es inglés; "The Blueprint" = el plano del golpe. |
| **Coartada** (protege de la delación) | **Alibi** | Literal; **nunca** "shield". |
| **Delación** / **delatar** | **The Tip-off** / **to rat out** | "Rat out" = delatar a la poli; "tip-off" = el chivatazo. |
| **Ajuste de cuentas** (votación del día) | **The Reckoning** | Doble sentido ajuste/juicio; noir. |
| **Confidente** (tirada del servidor) | **The Informant** | No es jugador; el soplón que delata al que más sisa. |
| **Vigía** (rol honrado) | **The Lookout** | Rol clásico de banda; "ve si alguien picoteó". |
| **Cuadrilla** (subgrupo del golpe) | **Crew** | Post-MVP; término estándar de banda. |
| **Reclutamiento** | **The Recruitment** / **to recruit** | Literal. |
| **Expediente** (informe final) | **The File** | El dossier / caso cerrado. (Alt.: *The Case File*.) |
| **Conclave** (chat secreto de buitres) | **The Roost** | "Roost" = nido/percha de aves → coherente con Vulture; más atmosférico que "conclave". |
| **Déficit** (magnitud sisada, pública) | **The shortfall** | Lo que falta en la caja. |
| **Calor / olfato del confidente** (riesgo) | **Heat** | "Heat" = presión policial en jerga noir; encaja con "enfriarse". |
| **Mérito** (reparto) | **Merit** | Literal. |
| **Mejor detective** (medalla) | **Top Detective** | Medalla del Expediente. |
| **Mejor buitre** (medalla) | **Top Vulture** | Medalla del Expediente. |

> **Decisiones de marca cerradas (2026-10-27):** Honrado = **Loyal** · Conclave = **The Roost** · delatar =
> **tip-off / rat out** · El Perista = **The Fence**. El resto son equivalencias de bajo riesgo, ya fijadas.

---

## 2. Onboarding y sala

**`invitacion`**
| # | ES | EN |
|---|---|---|
| 1 | "Tengo un trabajo. Un botín, unas cuantas manos y alguien que va a picotear. ¿Entras?" | "I've got a job. One haul, a few hands, and someone who's going to skim. You in?" |
| 2 | "Se monta un golpe. Faltas tú. Trae cara de póker." | "A heist's coming together. You're the missing piece. Bring your poker face." |
| 3 | "Hay caja esta noche. ¿Te sientas a la mesa o te quedas mirando?" | "There's a haul tonight. Sit at the table, or watch from the curb?" |
| 4 | "Una banda, un botín, cero confianza. Justo como te gusta. ¿Dentro?" | "A crew, a haul, zero trust. Just how you like it. In?" |
| 5 | "El plan ya corre. Si quieres parte, es ahora." | "The plan's already moving. Want a cut? It's now or never." |

**`compartir-enlace`**
| # | ES | EN |
|---|---|---|
| 1 | "Pásales esto a los tuyos. Cuantos más seáis, más hay que repartir… y más de quién no fiarse." | "Pass this to your people. More hands, more to split… and more faces not to trust." |
| 2 | "Reparte el pase. La banda se hace sola; la desconfianza, también." | "Hand out the pass. The crew builds itself — so does the suspicion." |
| 3 | "Llama a tu gente. Un golpe sin testigos no es un golpe." | "Call your people. A heist with no witnesses isn't a heist." |
| 4 | "Manda el enlace. Trae a quien quieras… sabiendo que alguno te va a fallar." | "Send the link. Bring whoever you want… knowing one of them will sell you out." |
| 5 | "Comparte esto. Entre más caras, más fácil esconderse. Para todos." | "Share this. More faces, easier to hide. For everyone." |

**`sala-esperando`**
| # | ES | EN |
|---|---|---|
| 1 | "Faltan manos — {n}/{total}. La paciencia también es del oficio." | "Short a few hands — {n}/{total}. Patience is part of the trade too." |
| 2 | "Aún no estáis todos. Un buen golpe no se improvisa." | "Not everyone's here yet. A good heist isn't improvised." |
| 3 | "{n} de {total}. La caja no se va a ninguna parte; los que faltan sí deberían llegar." | "{n} of {total}. The haul isn't going anywhere; the stragglers should be." |
| 4 | "Esperando a la banda. Ve calentando la sonrisa falsa." | "Waiting on the crew. Start warming up that fake smile." |
| 5 | "Todavía no. Cuando estéis todos, apago las luces." | "Not yet. Once you're all here, I kill the lights." |

**`sala-completa-host`**
| # | ES | EN |
|---|---|---|
| 1 | "Ya sois banda. Cuando digas, empieza el baile." | "You're a crew now. Say the word and the dance begins." |
| 2 | "Están todos. Tú mandas: ¿abrimos el telón?" | "Everyone's in. Your call: shall we raise the curtain?" |
| 3 | "Completo. Una palabra tuya y repartimos papeles." | "Full house. One word from you and I deal out the roles." |
| 4 | "La mesa está llena. ¿Damos el primer golpe?" | "The table's full. Ready for the first job?" |
| 5 | "Listos. A partir de aquí, nadie es quien dice ser." | "All set. From here on, nobody is who they say they are." |

---

## 3. Reparto de rol (privado 🔒)

**`rol-honrado`**
| # | ES | EN |
|---|---|---|
| 1 | "Eres honrado. Das el golpe, cobras tu parte… y encuentras al que mete el pico." | "You're loyal. Pull the job, take your cut… and find whoever's skimming." |
| 2 | "Honrado. De los que reparten limpio. Ahora averigua quién no." | "Loyal. One of the ones who split it clean. Now figure out who doesn't." |
| 3 | "Te toca honrado. Tu única jugada es ganar. Y cazar carroña." | "You're loyal. Your only play is to win. And to hunt carrion." |
| 4 | "Eres de los honrados. El botín será lo que logréis salvar de los picos ajenos." | "You're one of the loyal ones. The haul is whatever you save from other people's beaks." |
| 5 | "Honrado. Juega limpio, vota con cabeza y no te fíes de las buenas caras." | "Loyal. Play clean, vote smart, and don't trust a kind face." |

**`rol-buitre`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Eres buitre. Picotea del botín, delata, y que no te huelan." | "You're a vulture. Skim the haul, rat them out, and don't get sniffed." |
| 2 | "Te toca buitre. Mete el pico con cabeza — el que se pasa, cae." | "You're a vulture. Dip your beak wisely — overdo it and you fall." |
| 3 | "Buitre. Dinero seguro en el bolsillo… si nadie te ve la pluma." | "Vulture. Easy money in your pocket… if nobody spots the feathers." |
| 4 | "Eres carroña, de la fina. Saca tajada y finge indignación con los demás." | "You're carrion — the classy kind. Take your cut and fake outrage with the rest." |
| 5 | "Buitre. Entre estos hay quien caza carroñeros. Que no sea a ti." | "Vulture. Some at this table hunt scavengers. Don't be the one they catch." |

**`rol-buitre-companeros`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "No estás solo: {aliados}. Fíate lo justo — el botín también es suyo." | "You're not alone: {aliados}. Trust them just enough — the haul is theirs too." |
| 2 | "Tu gente: {aliados}. Aliados hasta que el botín aprieta." | "Your people: {aliados}. Allies until the haul gets tight." |
| 3 | "Vais juntos en esto: {aliados}. Ni entre buitres hay honor, recuérdalo." | "You're in this together: {aliados}. There's no honor even among vultures — remember that." |
| 4 | "Compartes nido con {aliados}. Cada pico que meten sale también de tu parte." | "You share a roost with {aliados}. Every beak they dip comes out of your cut too." |
| 5 | "{aliados} pican contigo. Coordinaos… o repartíos las sospechas." | "{aliados} skim alongside you. Coordinate… or share the suspicion." |

**`rol-buitre-solo`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Esta vez vuelas solo. Nadie más mete el pico contigo… de momento." | "This time you fly solo. Nobody else dips a beak with you… for now." |
| 2 | "Eres el único buitre. Nadie sabe lo que tramas — ni tienes con quién repartir culpas." | "You're the only vulture. Nobody knows what you're up to — and there's no one to split the blame with." |
| 3 | "Sin cómplices, de momento. Tú contra todos: si te ves perdido, quizá puedas tentar a alguien." | "No accomplices, for now. You against the table: if you're cornered, maybe you can tempt someone in." |
| 4 | "Vas solo al nido. Por ahora. Un día podrías buscarte compañía." | "You head to the roost alone. For now. One day you might go looking for company." |
| 5 | "Único buitre en la mesa. Toda la carroña es tuya… y todo el riesgo también." | "Only vulture at the table. All the carrion is yours… and so is all the risk." |

**`rol-vigia`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Además eres el vigía. Cada noche miras a uno y sabrás si picoteó." | "You're also the lookout. Each night you watch one person and you'll know if they skimmed." |
| 2 | "Eres el vigía. Un par de ojos honrados. Úsalos y calla." | "You're the lookout. A loyal pair of eyes. Use them and keep quiet." |
| 3 | "Te toca vigía: elige a quién vigilar y sabrás si metió el pico esa noche." | "You're the lookout: pick who to watch and you'll know if they dipped a beak that night." |
| 4 | "Vigía. Ves lo que otros no. Pero el que sabe de más desaparece pronto." | "Lookout. You see what others don't. But those who know too much vanish early." |
| 5 | "Eres el vigía, el as honrado. Guárdate lo que veas para el momento justo." | "You're the lookout — the loyal crew's ace. Save what you see for the right moment." |

---

## 4. Recon · El Plano / Recon · The Blueprint

**`recon-reveal`** *(reveal del golpe, antes de estudiar; acompaña al `objetivoDelGolpe` del pack)*
| # | ES | EN |
|---|---|---|
| 1 | "Lo que buscamos ya lo sabes. Cómo llegar, no. Para eso está el plano: quién entra, cuándo y con qué llave." | "You know what we're after. Not how to reach it. That's what the blueprint's for: who goes in, when, and with which key." |
| 2 | "Ahí está el premio. Entre tú y él, una tripulación entera. Toca conocerla antes de entrar." | "There's the prize. Between you and it, a whole crew. Get to know them before you go in." |
| 3 | "El golpe es ese. Ahora lo aburrido: nombres, turnos, descuidos. La banda entra junta; lo que no sepas, lo paga todo el mundo." | "That's the job. Now the boring part: names, shifts, slip-ups. The crew goes in together; whatever you miss, everyone pays for." |
| 4 | "El objetivo está claro. El camino, no. Estudia a quién tienes delante antes de mover un dedo." | "The target's clear. The way in isn't. Study who you're up against before you lift a finger." |
| 5 | "Eso es lo que nos llevamos esta noche. Primero, el plano — un buen golpe empieza mirando." | "That's what we're walking out with tonight. First, the blueprint — a good job starts with looking." |

**`recon-abrir`**
| # | ES | EN |
|---|---|---|
| 1 | "Antes del golpe, el plano. Nombres, horarios, descuidos: míralos bien." | "Before the job, the blueprint. Names, schedules, slip-ups: look closely." |
| 2 | "Hora de casar el sitio. Estudia a quién tienes delante." | "Time to case the place. Study who you're up against." |
| 3 | "El plano está sobre la mesa. Lo que no sepas, lo paga la banda." | "The blueprint's on the table. Whatever you miss, the crew pays for." |
| 4 | "Primero el trabajo sucio: memorizar. Luego ya robaremos." | "First the dirty work: memorize. The stealing comes later." |
| 5 | "Repasa el plano. Un buen golpe empieza mirando, no corriendo." | "Go over the blueprint. A good job starts with looking, not rushing." |

**`recon-en-marcha`**
| # | ES | EN |
|---|---|---|
| 1 | "Cinco preguntas. El reloj corre." | "Five questions. The clock's running." |
| 2 | "El tiempo pasa. Responde." | "Time's ticking. Answer." |
| 3 | "No te duermas: cada pregunta, su cuenta atrás." | "Don't nod off: every question has its own countdown." |
| 4 | "Rápido. En la calle nadie espera a que te acuerdes." | "Fast. Out on the street nobody waits for you to remember." |
| 5 | "El cronómetro ya corre. A ver cuánto mirabas." | "The timer's already going. Let's see how hard you were looking." |

**`recon-enviar`**
| # | ES | EN |
|---|---|---|
| 1 | "Apuntado. Veremos si mirabas o solo asentías." | "Noted. We'll see if you were watching or just nodding along." |
| 2 | "Recibido. El plano ya no lo cambias." | "Got it. You can't change the blueprint now." |
| 3 | "Hecho. Tus respuestas, grabadas." | "Done. Your answers are on the record." |
| 4 | "Listo. Lo que pusiste, puesto queda." | "Set. What you put down stays down." |
| 5 | "Anotado. La banda sabrá cómo te fue." | "Logged. The crew will know how you did." |

**`recon-resultado-bueno`**
| # | ES | EN |
|---|---|---|
| 1 | "Buen plano. Esta noche la caja no tendrá secretos… para quien sepa mirar." | "Good blueprint. Tonight the haul will keep no secrets… from anyone who looks." |
| 2 | "Bien casado. La bóveda se abre clara: si alguien pica, se notará." | "Well cased. The vault opens clear: if someone skims, it'll show." |
| 3 | "Trabajo fino. Hoy el que meta el pico deja marca." | "Fine work. Tonight whoever dips a beak leaves a mark." |
| 4 | "Plano impecable. Mala noche para la carroña." | "Flawless blueprint. Bad night to be carrion." |
| 5 | "Os lo sabéis. La bóveda, nítida; los picos, a la vista." | "You've got it down. The vault's crystal clear; the beaks, in plain sight." |

**`recon-resultado-malo`**
| # | ES | EN |
|---|---|---|
| 1 | "Plano chapucero. Se robará a oscuras. Alguien lo agradecerá." | "Sloppy blueprint. You'll be robbing in the dark. Someone will be grateful." |
| 2 | "Mal casado. La bóveda va a ciegas — terreno de buitres." | "Badly cased. The vault goes in blind — vulture country." |
| 3 | "Flojo. Hoy se puede meter el pico sin que nadie lo vea." | "Weak. Tonight a beak can dip without anyone seeing." |
| 4 | "Menudo desastre de plano. La carroña os da las gracias." | "What a mess of a blueprint. The carrion thanks you." |
| 5 | "A oscuras entráis. Lo que falte esta noche, quién sabe cuánto fue." | "You're going in dark. Whatever goes missing tonight, who knows how much it was." |

---

## 5. La Bóveda · la noche / The Vault · nightfall

**`boveda-abrir`**
| # | ES | EN |
|---|---|---|
| 1 | "Cae la noche. La caja espera. ¿Cuánto de honrado vas a ser hoy?" | "Night falls. The haul's waiting. How honest are you feeling tonight?" |
| 2 | "Luces fuera. La bóveda es toda vuestra." | "Lights out. The vault is all yours." |
| 3 | "Es la hora. La caja está abierta; vuestra conciencia, ya veremos." | "It's time. The haul is open; your conscience, we'll see about that." |
| 4 | "Noche de golpe. Cada uno a lo suyo." | "Heist night. Everyone to their own business." |
| 5 | "Se abre la bóveda. Lo que pase ahí dentro, pasa a oscuras." | "The vault opens. Whatever happens in there, happens in the dark." |

**`boveda-honrado-aportar`**
| # | ES | EN |
|---|---|---|
| 1 | "Pon tu parte. Tú eres de los honrados, ¿no?" | "Put in your share. You're one of the loyal ones, aren't you?" |
| 2 | "Aporta lo tuyo. Limpio, como siempre." | "Chip in your share. Clean, like always." |
| 3 | "Deja tu parte en la caja. Sin florituras." | "Drop your share in the haul. No flourishes." |
| 4 | "Tu grano al montón. La banda cuenta contigo." | "Your bit to the pile. The crew's counting on you." |
| 5 | "Suma lo tuyo y a dormir. Hoy no tienes nada que esconder." | "Add your share and turn in. Tonight you've nothing to hide." |

**`boveda-buitre-dial`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Ahí está la caja. Coge lo tuyo… y lo que puedas. Cada moneda de más deja olor." | "There's the haul. Take your share… and then some. Every extra coin leaves a scent." |
| 2 | "El pico o la paciencia: ¿cuánto te llevas esta noche?" | "The beak or the patience: how much do you take tonight?" |
| 3 | "Mete la mano. Pero recuerda: el confidente huele los bolsillos llenos." | "Reach in. But remember: the informant smells a full pocket." |
| 4 | "Decide tu tajada. Poco y seguro, o mucho y con rastro." | "Decide your cut. Little and safe, or plenty and traceable." |
| 5 | "La bóveda no se chiva. El déficit, puede que sí. Tú eliges cuánto." | "The vault won't talk. The shortfall might. You choose how much." |

**`boveda-confirmar-tajada`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Hecho. Lo que te lleves es cosa tuya y de tu conciencia." | "Done. What you take is between you and your conscience." |
| 2 | "Guardado. Esa tajada ya es tuya… de momento." | "Saved. That cut is yours now… for now." |
| 3 | "Anotado. Esperemos que nadie estuviera contando." | "Noted. Let's hope nobody was counting." |
| 4 | "Listo. El pico, metido. A ver quién lo nota." | "Set. Beak dipped. Let's see who notices." |
| 5 | "Cerrado. Duerme tranquilo. O no." | "Closed. Sleep easy. Or don't." |

---

## 6. Conclave (buitres 🔒) / The Roost (vultures 🔒)

**`conclave-abrir`**
| # | ES | EN |
|---|---|---|
| 1 | "Reunión de carroña. Hablad bajo — los honrados no oyen. De momento." | "A gathering of carrion. Keep it low — the loyal ones can't hear. For now." |
| 2 | "Solo vosotros. Aquí no hay honrados… que sepáis." | "Just you lot. No loyal ones here… that you know of." |
| 3 | "El nido, a oscuras. Decidid rápido y sin dejar plumas." | "The roost, in the dark. Decide fast and leave no feathers." |
| 4 | "Conclave. Lo que se habla aquí, aquí se queda." | "The roost. What's said here stays here." |
| 5 | "Buitres a solas. Poneos de acuerdo antes de que amanezca." | "Vultures alone. Settle it before dawn." |

**`conclave-delacion`**
| # | ES | EN |
|---|---|---|
| 1 | "Hay que darle un nombre a la poli. ¿A quién entregáis esta noche?" | "The cops need a name. Who do you give up tonight?" |
| 2 | "Un honrado tiene que caer. Elegid." | "A loyal one has to fall. Choose." |
| 3 | "¿Quién duerme hoy en comisaría? Vosotros decidís." | "Who sleeps in a cell tonight? You decide." |
| 4 | "Toca señalar. Un dedo, un nombre, una cama libre mañana." | "Time to point. One finger, one name, one empty seat tomorrow." |
| 5 | "¿A quién le toca la redada? Pensadlo bien." | "Who's up for the raid? Think it through." |

**`conclave-reclutamiento`**
| # | ES | EN |
|---|---|---|
| 1 | "Te has quedado solo. Puedes delatar… o tentar a un honrado. Un aliado cuesta medio botín." | "You're on your own now. You can rat someone out… or tempt a loyal one in. An ally costs half the haul." |
| 2 | "Último buitre en pie. ¿Entregas a uno más, o compras a uno?" | "Last vulture standing. Give up one more, or buy one in?" |
| 3 | "Solo contra todos. Un pico más en el nido puede salvarte… por la mitad del botín." | "Alone against the table. One more beak in the roost could save you… for half the haul." |
| 4 | "Se te acaban los compañeros. ¿Reclutas o delatas esta noche?" | "You're running out of partners. Recruit or rat out tonight?" |
| 5 | "Estás solo. Ofrece la mano o señala a otro. Tú verás qué te conviene." | "You're alone. Offer a hand or point a finger. Your call what suits you." |

**`reclutamiento-oferta`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Alguien de la banda te quiere dentro. Únete… o atente a lo que venga." | "Someone in the crew wants you in. Join… or take what's coming." |
| 2 | "Tienes una oferta: deja de ser honrado y pica con los nuestros. ¿O prefieres a la poli?" | "You've got an offer: drop the clean act and skim with ours. Or would you rather the cops?" |
| 3 | "Un pico te hace sitio en el nido. Acepta y repartís; rechaza y ya veremos." | "A beak is making you room in the roost. Accept and you split; refuse and we'll see." |
| 4 | "Hay una mano tendida desde la sombra. Tómala… o mañana podrías faltar tú en la mesa." | "There's a hand reaching out of the dark. Take it… or you might be the empty seat tomorrow." |
| 5 | "Puerta abierta al nido. Dentro se pica; fuera, esta noche, se cae. Elige." | "The roost's door is open. Inside, you skim; outside, tonight, you fall. Choose." |

**`reclutamiento-aceptado`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Ahora eres un buitre. Tu compañero es {nick}. A partir de esta noche, se pica en equipo." | "You're a vulture now. Your partner is {nick}. From tonight, you skim as a team." |
| 2 | "Bienvenido al nido. Tu única compañía aquí es {nick}. Que no se os note." | "Welcome to the roost. Your only company here is {nick}. Don't let it show." |
| 3 | "Dentro. Ya no hay vuelta: tú y {nick} contra el resto. Repartíos con cabeza." | "You're in. No turning back: you and {nick} against the rest. Split it smart." |
| 4 | "Cambiaste de bando. {nick} es tu socio ahora — y el botín, si ganáis, se parte entre dos." | "You switched sides. {nick} is your partner now — and the haul, if you win, splits two ways." |
| 5 | "Eres carroña, como {nick}. Dos picos, un nido. Esta noche ya robáis juntos." | "You're carrion now, like {nick}. Two beaks, one roost. Tonight you rob together." |

**`reclutamiento-rechazado`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Has elegido tu bando. Que sea lo que tenga que ser." | "You've chosen your side. Let the chips fall where they may." |
| 2 | "Dijiste que no. Valiente. Ahora reza por que la noche sea corta." | "You said no. Brave. Now pray the night is short." |
| 3 | "Rechazado. Mantienes las manos limpias… y pintan bastos." | "Refused. Your hands stay clean… and it's looking grim." |
| 4 | "No. Respuesta de honrado. Veremos si te sale cara." | "No. A loyal answer. We'll see if it costs you." |
| 5 | "Cerraste la puerta del nido. Lo que venga esta noche, tú lo elegiste." | "You shut the roost's door. Whatever comes tonight, you chose it." |

---

## 7. Amanecer · resultados / Daybreak · results

**`amanecer-abrir`**
| # | ES | EN |
|---|---|---|
| 1 | "Amanece. Recuento." | "Daybreak. Headcount." |
| 2 | "Sale el sol. A ver qué queda de la banda." | "Sun's up. Let's see what's left of the crew." |
| 3 | "Buenos días. O no tanto, según para quién." | "Good morning. Or not so much, depending who you are." |
| 4 | "Amanece sobre la mesa. Contemos las sillas." | "Dawn breaks over the table. Let's count the chairs." |
| 5 | "Se hace de día. Hora de mirar quién sigue." | "Day's breaking. Time to see who's still here." |

**`amanecer-resumen-perdido`** *(catch-up asíncrono: NO revela secretos, solo apunta al Tablón)*
| # | ES | EN |
|---|---|---|
| 1 | "Mientras dormías, la banda siguió sin ti. Han pasado cosas — el Tablón te lo cuenta todo." | "While you slept, the crew carried on without you. Things happened — the Board tells you everything." |
| 2 | "Te ausentaste y el golpe no esperó. Pásate por el Tablón: ahí está lo que te perdiste." | "You stepped away and the job didn't wait. Drop by the Board: that's where what you missed is." |
| 3 | "Volviste tarde. La noche dio para mucho sin tu permiso — repásalo en el Tablón." | "You came back late. The night got up to plenty without your say-so — catch up on the Board." |
| 4 | "Ha corrido mucha agua desde la última vez que asomaste. Todo apuntado en el Tablón; échale un ojo antes de opinar." | "A lot has gone down since you last showed your face. It's all noted on the Board; take a look before you weigh in." |
| 5 | "La partida no te esperó. Hay movimiento que no viste — al Tablón, y ponte al día." | "The game didn't wait for you. There's action you didn't see — to the Board, and get up to speed." |

**`amanecer-delacion-exito`** *(revela bando — siempre honrado)*
| # | ES | EN |
|---|---|---|
| 1 | "Esta mañana falta uno en la mesa. La poli se llevó a {nick}: era honrado. Alguien habló." | "Someone's missing from the table this morning. The cops took {nick}: a loyal one. Somebody talked." |
| 2 | "{nick} amaneció en comisaría. Era de los vuestros, honrado. Lo señalaron bien." | "{nick} woke up in a cell. One of yours — loyal. Someone pointed well." |
| 3 | "Una silla vacía: {nick}, honrado. Perdéis a uno limpio y un buitre sigue suelto." | "One empty chair: {nick}, loyal. You lose a clean one and a vulture's still loose." |
| 4 | "Se llevaron a {nick} de madrugada. Era honrado. Alguien dio el nombre." | "They took {nick} before dawn. A loyal one. Somebody gave the name." |
| 5 | "{nick} fuera, y era honrado. La carroña os quita a los buenos uno a uno." | "{nick}'s gone, and loyal at that. The carrion is picking off the good ones, one by one." |

**`amanecer-coartada-bloquea-publico`**
| # | ES | EN |
|---|---|---|
| 1 | "La poli llamó a una puerta y no había nadie. Hoy no cae nadie." | "The cops knocked on a door and no one was home. Nobody falls today." |
| 2 | "Alguien tenía coartada. La redada se fue de vacío." | "Someone had an alibi. The raid came up empty." |
| 3 | "Noche en blanco: a quien buscaban, no lo pillaron." | "A blank night: whoever they were after, they didn't get." |
| 4 | "La poli falló el golpe. Esta mañana no falta nadie." | "The cops missed. This morning no one's missing." |
| 5 | "Intento fallido. Hoy la mesa sigue completa." | "A failed attempt. Today the table stays full." |

**`amanecer-coartada-bloquea-privado`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Dieron tu nombre. Tenías coartada. Esta vez." | "They gave your name. You had an alibi. This time." |
| 2 | "Alguien te señaló anoche. Te salvó la coartada — no preguntes quién fue." | "Someone pointed at you last night. The alibi saved you — don't ask who it was." |
| 3 | "Iban a por ti. La coartada aguantó. Duerme con un ojo abierto." | "They were coming for you. The alibi held. Sleep with one eye open." |
| 4 | "Te quisieron entregar. No coló: tenías coartada. Pero alguien va a por ti." | "They tried to give you up. It didn't stick: you had an alibi. But someone's after you." |
| 5 | "Esta noche te libraste por la coartada. Que no te acostumbres." | "Tonight the alibi got you off. Don't get used to it." |

**`amanecer-confidente-caza-buitre`** *(revela bando — es público)*
| # | ES | EN |
|---|---|---|
| 1 | "El confidente cantó: {nick} era un buitre. Una pluma menos." | "The informant sang: {nick} was a vulture. One feather fewer." |
| 2 | "Chivatazo. {nick} resultó ser carroña. La poli se lo llevó." | "A tip-off. {nick} turned out to be carrion. The cops hauled them in." |
| 3 | "Alguien sopló de más: {nick}, buitre confirmado. Fuera." | "Someone talked too much: {nick}, confirmed vulture. Gone." |
| 4 | "El confidente no falla: {nick} metía el pico. Caso cerrado." | "The informant doesn't miss: {nick} was dipping a beak. Case closed." |
| 5 | "{nick} cayó por el confidente. Era buitre. La banda respira… un poco." | "{nick} fell to the informant. A vulture. The crew breathes… a little." |

**`amanecer-nadie-cae`**
| # | ES | EN |
|---|---|---|
| 1 | "Noche tranquila. Demasiado tranquila." | "A quiet night. Too quiet." |
| 2 | "Nadie faltó esta mañana. Raro, ¿no?" | "No one's missing this morning. Strange, isn't it?" |
| 3 | "La mesa sigue completa. Alguien se guardó las uñas." | "The table's still full. Someone kept their claws in." |
| 4 | "Sin bajas. O hubo piedad, o hubo cálculo." | "No casualties. Either mercy, or calculation." |
| 5 | "Todos en su sitio. Por una noche." | "Everyone in their seat. For one night." |

**`amanecer-deficit-visible`**
| # | ES | EN |
|---|---|---|
| 1 | "Faltan {n} del botín. Alguien metió el pico — y con este plano, se nota." | "{n} missing from the haul. Someone dipped a beak — and with this blueprint, it shows." |
| 2 | "La caja cuadra mal: faltan {n}. Atad cabos." | "The haul doesn't add up: {n} short. Connect the dots." |
| 3 | "{n} de menos. La bóveda estaba clara: alguien picó a la vista." | "{n} short. The vault was clear: someone skimmed in plain sight." |
| 4 | "Hay un agujero de {n} en el botín. No se robó solo." | "There's a {n} hole in the haul. It didn't rob itself." |
| 5 | "Cuentas: faltan {n}. Pico limpio y rastro fresco." | "Do the math: {n} missing. A clean beak and a fresh trail." |

**`amanecer-deficit-a-ciegas`**
| # | ES | EN |
|---|---|---|
| 1 | "Falta algo. Con ese plano, cualquiera sabe cuánto. Suerte probándolo." | "Something's missing. With that blueprint, who knows how much. Good luck proving it." |
| 2 | "La caja no cuadra… o sí. A oscuras no hay forma de saberlo." | "The haul's off… or maybe not. In the dark there's no way to tell." |
| 3 | "Hubo pico, puede. O no. El plano era un desastre, ya os avisé." | "A beak dipped, maybe. Or not. The blueprint was a mess, I warned you." |
| 4 | "Algo baila en el botín. Imposible decir cuánto: entrasteis a ciegas." | "Something's off in the haul. Impossible to say how much: you went in blind." |
| 5 | "Quién sabe lo que falta. Esta noche la bóveda guardó bien el secreto." | "Who knows what's missing. Tonight the vault kept its secret well." |

**`amanecer-te-detienen`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "Se acabó para ti. A mirar desde la sombra." | "It's over for you. Watch from the shadows now." |
| 2 | "Te trincaron. A partir de ahora, solo puedes mirar." | "They nabbed you. From here on, all you can do is watch." |
| 3 | "Fin de tu golpe. La banda sigue sin ti." | "Your job's done. The crew carries on without you." |
| 4 | "A comisaría. Lo que pase ya no está en tus manos." | "Off to the cells. What happens next is out of your hands." |
| 5 | "Caíste. Te quedas mirando cómo acaba el baile." | "You're down. You watch how the dance ends." |

**`amanecer-confidente-por-los-pelos`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "El confidente estuvo a esto de cantar tu nombre. Te salvó la suerte, no la cabeza. Esta noche, quieto: nada de picotear." | "The informant came this close to singing your name. Luck saved you, not sense. Tonight, sit still: no skimming." |
| 2 | "Casi suenas tú anoche. La pluma se te vio asomar. Yo que tú guardaba el pico un rato — el confidente huele los repetidos." | "It was nearly you last night. A feather showed. If I were you I'd keep the beak down a while — the informant smells repeat offenders." |
| 3 | "Te libraste por los pelos: el confidente te tenía medio apuntado. No tientes a la suerte dos veces. Hoy, manos quietas." | "You got off by a hair: the informant had you half-marked. Don't push your luck twice. Hands still today." |
| 4 | "Ese chivatazo te rozó, {nick}. Una moneda más y amaneces en comisaría. Enfríate esta noche; ya habrá otras cajas." | "That tip-off grazed you, {nick}. One more coin and you'd wake up in a cell. Cool off tonight; there'll be other hauls." |
| 5 | "Anoche te salvaste de milagro — el confidente te tenía en la punta de la lengua. Baja las uñas una noche. Confía en mí." | "You dodged it by a miracle last night — the informant had you on the tip of their tongue. Keep your claws down for one night. Trust me." |

**`vigia-informe-picoteo`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "{nick} metió el pico esta noche. Culpa fiable. Ahora, ¿te creerán?" | "{nick} dipped a beak tonight. Rock-solid guilt. Now — will they believe you?" |
| 2 | "Lo viste: {nick} picoteó. Es carroña. Cuándo lo dices, cosa tuya." | "You saw it: {nick} skimmed. Carrion. When you say so is up to you." |
| 3 | "{nick} sacó tajada. No hay duda. Pero suéltalo con cuidado: hablar de más se paga." | "{nick} took a cut. No doubt. But let it out carefully: talking too much has a price." |
| 4 | "Confirmado: {nick} metió mano en la caja. Guárdatelo o quémalo, tú decides." | "Confirmed: {nick} had a hand in the haul. Sit on it or burn it — your call." |
| 5 | "{nick} picó esta noche. Lo sabemos tú y yo. Úsalo bien." | "{nick} skimmed tonight. You and I know it. Use it well." |

**`vigia-informe-limpio`** 🔒
| # | ES | EN |
|---|---|---|
| 1 | "{nick} no picó esta noche. Que no quiere decir que sea trigo limpio." | "{nick} didn't skim tonight. Which doesn't make them a saint." |
| 2 | "Nada por parte de {nick}… esta noche. Un buitre también sabe esperar." | "Nothing from {nick}… tonight. A vulture knows how to wait, too." |
| 3 | "{nick} se portó. O no le tocaba. No descartes nada." | "{nick} behaved. Or wasn't their turn. Rule nothing out." |
| 4 | "Esta noche, {nick} no metió el pico. Tenlo en cuenta, no como prueba." | "Tonight, {nick} didn't dip a beak. Keep it in mind — not as proof." |
| 5 | "{nick} limpio por hoy. Los buitres también tienen noches tranquilas." | "{nick}'s clean for today. Even vultures have quiet nights." |

---

## 8. Ajuste de cuentas · voto / The Reckoning · vote

**`ajuste-abrir-debate`**
| # | ES | EN |
|---|---|---|
| 1 | "Las cartas boca arriba. Hablad. ¿A quién entrega la banda?" | "Cards on the table. Talk. Who does the crew give up?" |
| 2 | "Hora del ajuste de cuentas. Acusad, defendeos, mentid." | "Time for the reckoning. Accuse, defend, lie." |
| 3 | "A debate. Alguien va a la calle hoy — decidid quién." | "Open the floor. Someone's out today — decide who." |
| 4 | "La mesa habla. Que empiece el circo." | "The table speaks. Let the circus begin." |
| 5 | "Toca señalar en voz alta. Sin miedo… o con mucho." | "Time to point out loud. Fearless… or very afraid." |

**`ajuste-votar`**
| # | ES | EN |
|---|---|---|
| 1 | "Tu voto, a la vista de todos. Con cabeza… o con mala idea." | "Your vote, in plain sight. Smart… or spiteful." |
| 2 | "Vota. Y que todos vean a quién." | "Vote. And let everyone see who." |
| 3 | "Pon tu dedo sobre uno. Público, como debe ser." | "Lay your finger on one. Public, as it should be." |
| 4 | "A votar. Aquí no hay urnas secretas." | "Time to vote. No secret ballots here." |
| 5 | "Elige a quién entregas. Todos lo verán." | "Choose who you give up. Everyone will see." |

**`ajuste-recuento`** *(build-up del reveal, antes de la tarjeta con el nombre; 2026-11-08)*
| # | ES | EN |
|---|---|---|
| 1 | "El Perista ha hecho el recuento… / …y habéis decidido expulsar a" | "The Fence has counted the votes… / …and you've decided to throw out" |
| 1-tú | "…y la banda ha decidido expulsarte a ti." | "…and the crew has decided to throw you out." |
| tarjeta | "Fuera de la banda" · "‹ toca para ver su bando ›" | "Out of the crew" · "‹ tap to see their side ›" |

**`ajuste-expulsado-honrado`** *(revela bando — público)*
| # | ES | EN |
|---|---|---|
| 1 | "{nick} a la calle. Era honrado. Habéis entregado a uno de los vuestros." | "{nick}'s out. Loyal. You gave up one of your own." |
| 2 | "Fuera {nick}. Honrado. Mal día para la banda limpia." | "{nick}'s gone. Loyal. Bad day for the clean crew." |
| 3 | "{nick} expulsado. Era honrado — la carroña sigue en la mesa, y riéndose." | "{nick} voted out. Loyal — the carrion's still at the table, and laughing." |
| 4 | "Os cargasteis a {nick}. Honrado. Alguien respira aliviado ahí dentro." | "You took out {nick}. Loyal. Someone in there breathes easier." |
| 5 | "{nick}, honrado, fuera. Un error que cuesta caro." | "{nick}, loyal, out. A mistake that costs dear." |

**`ajuste-expulsado-buitre`** *(revela bando — público)*
| # | ES | EN |
|---|---|---|
| 1 | "{nick} fuera. Era un buitre. Buen ojo… o buena suerte." | "{nick}'s out. A vulture. Good eye… or good luck." |
| 2 | "Cae {nick}: carroña confirmada. La banda acierta." | "{nick} falls: confirmed carrion. The crew got it right." |
| 3 | "{nick} expulsado, y era buitre. Una pluma menos." | "{nick} voted out, and a vulture at that. One feather fewer." |
| 4 | "Fuera {nick}. Buitre. Hoy la mesa huele un poco mejor." | "{nick}'s gone. Vulture. The table smells a little better today." |
| 5 | "{nick}, buitre, a la calle. Seguid así… si os dejan." | "{nick}, vulture, out. Keep it up… if they let you." |

**`ajuste-empate-segunda-vuelta`**
| # | ES | EN |
|---|---|---|
| 1 | "Empate. Os doy una vuelta más — pero solo entre estos. Decidíos o decidirá la pasma." | "A tie. I'll give you one more round — but only between these. Make up your minds or the cops will." |
| 2 | "A votos iguales. Última oportunidad: estos dos, un voto más. No me hagáis elegir a mí." | "Votes even. Last chance: these two, one more vote. Don't make me choose." |
| 3 | "Igualados. Repetid entre los empatados. Si seguís sin aclararos, lo hará la policía." | "Deadlocked. Vote again among the tied. If you still can't sort it, the police will." |
| 4 | "Nadie se pone de acuerdo. Una vuelta más, solo entre ellos. Que sea la buena." | "Nobody agrees. One more round, just between them. Make it count." |
| 5 | "Empate en la mesa. Os quedan unos segundos y dos nombres. Elegid vosotros… o elijo yo." | "A tie at the table. You've got seconds and two names. You choose… or I do." |

**`ajuste-empate-azar`** *(persiste el empate → la policía elige al azar)*
| # | ES | EN |
|---|---|---|
| 1 | "Se acabó el tiempo y seguís empatados. La pasma no es tan quisquillosa: se lleva a uno." | "Time's up and you're still tied. The cops aren't picky: they'll take one." |
| 2 | "Otra vez iguales. Pues la policía no espera más — agarra al primero que pilla." | "Even again. Well, the police won't wait — they grab the first one they catch." |
| 3 | "Indecisos hasta el final. A la poli le da igual cuál: cae {nick}." | "Undecided to the end. The cops don't care which: {nick} falls." |
| 4 | "Ni con dos vueltas. La ley echa a suertes y se lleva a {nick}. Cosas del bloqueo." | "Not even after two rounds. The law draws lots and takes {nick}. That's deadlock for you." |
| 5 | "Empate otra vez. La casa gana: la policía elige por vosotros. Mala suerte, {nick}." | "A tie again. The house wins: the police choose for you. Tough luck, {nick}." |

**`ajuste-expulsado-sin-votos`** *(NADIE votó → cae uno al azar; narrado como captura forzada, revela bando)*
| # | ES | EN |
|---|---|---|
| 1 | "Nadie votó a tiempo: la policía se llevó a {nick} — era {bando}. Uno menos; centrémonos en el próximo golpe." | "Nobody voted in time: the police took {nick} — {band}. One fewer; let's focus on the next job." |
| 2 | "Silencio en la mesa y la pasma no espera: cae {nick}, {bando}. A lo que importa: el siguiente golpe." | "Silence at the table and the cops don't wait: {nick} falls, {band}. On to what matters: the next job." |
| 3 | "Ni un voto. La ley se cansa de esperar y se lleva a {nick} — era {bando}. Pasemos página." | "Not a single vote. The law tires of waiting and takes {nick} — {band}. Let's move on." |

---

## 9. Fin · Expediente / The End · The File

**`fin-ganan-honrados`**
| # | ES | EN |
|---|---|---|
| 1 | "Se acabó. No queda un solo buitre. El botín es vuestro — repartíos lo que salvasteis." | "It's over. Not one vulture left. The haul is yours — split what you saved." |
| 2 | "Fin. La carroña, fuera; la caja, limpia. Ganáis, honrados." | "The end. Carrion out; the haul, clean. You win, loyal ones." |
| 3 | "Cazasteis a todos. El botín vuelve a manos honradas." | "You caught them all. The haul returns to loyal hands." |
| 4 | "No quedan picos en la mesa. Victoria honrada — a repartir." | "No beaks left at the table. A loyal victory — time to split." |
| 5 | "Se cerró la cacería. Los buitres, fuera; el botín, para los que jugaron limpio." | "The hunt is closed. Vultures out; the haul goes to those who played clean." |

**`fin-ganan-buitres`**
| # | ES | EN |
|---|---|---|
| 1 | "Fin del juego. Quedaba carroña entre vosotros, y se lleva el botín. Os lo dije." | "Game over. Carrion was among you, and it walks off with the haul. I told you." |
| 2 | "Se acabó, y el pico sigue en la mesa. El botín vuela con los buitres." | "It's over, and the beak's still at the table. The haul flies off with the vultures." |
| 3 | "Game over, honrados. La carroña ganó la partida… y la caja." | "Game over, loyal ones. The carrion won the game… and the haul." |
| 4 | "Hasta el final aguantó un buitre. Suyo es el botín. Mala suerte." | "A vulture held on to the end. The haul is theirs. Tough luck." |
| 5 | "Cae el telón. Ganó quien mejor mintió. El botín, para la carroña." | "Curtain falls. The best liar won. The haul goes to the carrion." |

**`reparto-buitres-desplumados`** *(cabecera del Reparto para HONRADOS cuando ganan los buitres)*
| # | ES | EN |
|---|---|---|
| 1 | "Os desplumaron. Ni una moneda en el bolsillo. La próxima, andad más listos." | "You got plucked. Not a coin in your pocket. Next time, be sharper." |
| 2 | "Cero. Eso os queda. La carroña se lo llevó todo mientras aplaudíais." | "Zero. That's what you've got. The carrion took it all while you clapped." |
| 3 | "Trabajasteis el golpe para que otro se lo embolsara. Así quedáis: a cero." | "You pulled the job so someone else could pocket it. This is where you land: at zero." |
| 4 | "El botín voló y vosotros mirando. La próxima, mirad mejor a quién votáis." | "The haul flew off and you just watched. Next time, watch who you vote for." |
| 5 | "Sin blanca, honrados. Alguien comía a vuestra costa y no lo visteis. Lección cara." | "Flat broke, loyal ones. Someone was eating at your expense and you missed it. Expensive lesson." |

**`reparto-buitres-botin`** *(cabecera del Reparto para los BUITRES ganadores)*
| # | ES | EN |
|---|---|---|
| 1 | "Vuestro, hasta la última moneda. Comisteis de su caja y os fuisteis con ella." | "Yours, down to the last coin. You ate from their haul and walked off with it." |
| 2 | "El botín es carroña ahora. Repartíos lo que les sisasteis en sus narices." | "The haul is carrion's now. Split what you skimmed right under their noses." |
| 3 | "Ganasteis mintiendo y picoteando. Aquí está el premio: todo." | "You won by lying and skimming. Here's the prize: everything." |
| 4 | "Jugaron limpio y perdieron limpio. El pico se lo lleva crudo." | "They played clean and lost clean. The beak takes it raw." |
| 5 | "Lo vuestro y lo suyo, todo al mismo saco: el vuestro. Buen trabajo, carroña." | "Yours and theirs, all in one bag: yours. Good work, carrion." |

**`expediente-abrir`**
| # | ES | EN |
|---|---|---|
| 1 | "Abre el expediente. Toda la verdad: quién picoteó, cuánto y quién fingió mejor." | "Open the file. The whole truth: who skimmed, how much, and who faked it best." |
| 2 | "Hora de destapar el pastel. Roles, tajadas y ranking, sin filtros." | "Time to blow the lid off. Roles, cuts and ranking, no filters." |
| 3 | "El parte completo del golpe. Ya no hay secretos que guardar." | "The full report on the job. No secrets left to keep." |
| 4 | "Lee el expediente. Por fin sabrás a quién debiste votar." | "Read the file. Now you'll finally know who you should have voted for." |
| 5 | "Todo a la luz: quién era qué y cuánto se llevó. Abre." | "Everything in the light: who was what and how much they took. Open it." |

---

## 10. Notificaciones push (cortas, SIN secretos 🔒) / Push (short, NO secrets 🔒)

**`push-recon`**
| # | ES | EN |
|---|---|---|
| 1 | "El plano está sobre la mesa. Te toca." | "The blueprint's on the table. You're up." |
| 2 | "Nuevo golpe: repasa el plano." | "New job: go over the blueprint." |
| 3 | "Hora de casar el sitio. Entra." | "Time to case the place. Come in." |
| 4 | "El reconocimiento te espera." | "Recon is waiting for you." |
| 5 | "A estudiar el plano. La banda cuenta contigo." | "Study the blueprint. The crew's counting on you." |

**`push-boveda`**
| # | ES | EN |
|---|---|---|
| 1 | "La caja espera esta noche." | "The haul's waiting tonight." |
| 2 | "Cae la noche. Te toca en la bóveda." | "Night falls. You're up at the vault." |
| 3 | "Hora del golpe. Entra a aportar." | "Heist time. Come in and chip in." |
| 4 | "La bóveda está abierta." | "The vault is open." |
| 5 | "Noche de caja. Haz tu jugada." | "Haul night. Make your move." |

**`push-amanecer`**
| # | ES | EN |
|---|---|---|
| 1 | "Amanece. Mira qué pasó." | "Daybreak. See what happened." |
| 2 | "Hay recuento. Entra a ver." | "There's a headcount. Come see." |
| 3 | "Novedades en la mesa esta mañana." | "News at the table this morning." |
| 4 | "El golpe tuvo consecuencias. Échale un ojo." | "The job had consequences. Take a look." |
| 5 | "Amaneció. La banda ya no es la misma." | "Dawn came. The crew isn't the same anymore." |

**`push-voto`**
| # | ES | EN |
|---|---|---|
| 1 | "Hora de votar. La banda espera." | "Time to vote. The crew's waiting." |
| 2 | "Ajuste de cuentas. Tu voto cuenta." | "The reckoning. Your vote counts." |
| 3 | "A la mesa: toca señalar." | "To the table: time to point." |
| 4 | "Se vota. No te quedes callado." | "A vote's on. Don't stay quiet." |
| 5 | "Alguien va a caer. Entra a decidir." | "Someone's going down. Come decide." |

**`push-mensaje-rol`** *(sin revelar nada)*
| # | ES | EN |
|---|---|---|
| 1 | "Tienes un mensaje del Perista." | "You've got a message from the Fence." |
| 2 | "El reparto está hecho. Mira lo tuyo." | "The roles are dealt. Check yours." |
| 3 | "Papeles repartidos. Abre el tuyo." | "Parts handed out. Open yours." |
| 4 | "Tengo algo que decirte. En privado." | "I've got something to tell you. In private." |
| 5 | "Empieza la partida. Mira quién eres." | "The game's starting. See who you are." |

**`push-fin`**
| # | ES | EN |
|---|---|---|
| 1 | "Se acabó el golpe. Abre el expediente." | "The job's over. Open the file." |
| 2 | "Partida terminada. Hora de la verdad." | "Game finished. Time for the truth." |
| 3 | "Cae el telón. Entra a ver cómo acabó." | "Curtain falls. Come see how it ended." |
| 4 | "Fin del juego. El expediente te espera." | "Game over. The file is waiting." |
| 5 | "Se cerró el caso. Mira el parte final." | "Case closed. Read the final report." |

---

## 11. Errores y estados de borde / Errors and edge states

**`error-fuera-de-fase`**
| # | ES | EN |
|---|---|---|
| 1 | "Ahora no toca eso. Cada cosa a su hora." | "Not now. Everything in its time." |
| 2 | "Fuera de tiempo para esa jugada." | "Wrong time for that move." |
| 3 | "Paciencia. No es el momento." | "Patience. It's not the moment." |
| 4 | "Esa puerta aún no está abierta." | "That door isn't open yet." |
| 5 | "Guárdate las ganas: todavía no." | "Hold that itch: not yet." |

**`error-sala-llena`**
| # | ES | EN |
|---|---|---|
| 1 | "No caben más manos en este golpe." | "No room for more hands on this job." |
| 2 | "Sala llena. Este trabajo ya tiene su banda." | "Room's full. This job already has its crew." |
| 3 | "Completo. Busca otro golpe." | "Full. Find another job." |
| 4 | "No hay sitio en la mesa." | "No seat left at the table." |
| 5 | "Aforo de ladrones completo. Lo siento." | "Thieves' quota met. Sorry." |

**`error-enlace-caducado`**
| # | ES | EN |
|---|---|---|
| 1 | "Este pase ya no vale. Pide otro." | "This pass is no good anymore. Get another." |
| 2 | "Enlace caducado. El golpe no espera eternamente." | "Link expired. The job doesn't wait forever." |
| 3 | "Ese pase está frío. Que te manden uno nuevo." | "That pass has gone cold. Get them to send a fresh one." |
| 4 | "Caducó. Pide otra invitación." | "Expired. Ask for another invite." |
| 5 | "Nada que hacer con este enlace. Consigue uno fresco." | "Nothing to do with this link. Get a fresh one." |

**`error-timeout-recon`**
| # | ES | EN |
|---|---|---|
| 1 | "Fuera de tiempo. La calle no espera." | "Out of time. The street doesn't wait." |
| 2 | "Se acabó el reloj. Lo que no pusiste, no cuenta." | "Clock's up. What you didn't put down doesn't count." |
| 3 | "Tarde. El plano se cierra." | "Too late. The blueprint closes." |
| 4 | "Tiempo agotado. A ver cómo le va a la banda con eso." | "Time's up. Let's see how the crew does with that." |
| 5 | "Se te fue el tiempo. Otra vez será." | "Time slipped away. Maybe next time." |

**`aviso-abandono`**
| # | ES | EN |
|---|---|---|
| 1 | "Llevas desaparecido. Una ronda más sin señales y te quedas fuera." | "You've gone missing. One more round with no sign and you're out." |
| 2 | "¿Sigues ahí? La banda no carga pesos muertos." | "Still there? The crew doesn't carry dead weight." |
| 3 | "Te estás esfumando. Aparece o te damos por perdido." | "You're fading out. Show up or we write you off." |
| 4 | "A un paso de quedarte fuera. La mesa necesita manos, no fantasmas." | "One step from being out. The table needs hands, not ghosts." |
| 5 | "Sin noticias tuyas. Otra ronda así y adiós a tu parte." | "No word from you. One more round like this and say goodbye to your cut." |

**`pantalla-vacia-sin-partidas`**
| # | ES | EN |
|---|---|---|
| 1 | "Ningún golpe en marcha. ¿Montamos uno?" | "No job in motion. Shall we set one up?" |
| 2 | "La mesa está vacía. Hora de repartir cartas." | "The table's empty. Time to deal the cards." |
| 3 | "No tienes partidas. Un ladrón sin trabajo es mal asunto." | "You've got no games. A thief with no work is a bad sign." |
| 4 | "Nada entre manos. ¿Reunimos una banda?" | "Nothing on your plate. Shall we round up a crew?" |
| 5 | "Silencio en la calle. Empieza tú el próximo golpe." | "The street's quiet. Start the next job yourself." |

---

## 12. Tooltips "¿Cómo se juega?" por pantalla × rol (no rotables)

> **2026-11-12 — el chip por pantalla se ELIMINA** (una sola fuente de ayuda: el «?» del HUD abre la ficha
> del paso según rol y situación; `stepGuide` en `phaseGuide.ts`). Lo de abajo queda como histórico.
>
> **2026-11-11 — reescritos en llano y nuevos textos de explicación.** Tras el playtest, las ayudas por
> pantalla (chip «¿Qué hago aquí?») se reescribieron con **la frase llana primero** (causa → efecto) y sin
> presentar el déficit como pista; las de la tabla de abajo quedan como **histórico de tono**. La **fuente
> vigente** de estos textos y de los nuevos (pasos del HUD, fichas de fase, «Al cierre», marcador, cómo se
> gana, cómo se cae, pantalla del caído, resumen de rol del reparto) es **`Explicar-El-Juego.md §3`**,
> implementada en `apps/web/src/screens/game/phaseGuide.ts` (textos compartidos) y `HowToPlay.tsx` (ayudas).

> Un string por key (role-aware vía `serializeFor`). La variante **honrado** nunca nombra picotear/tajada/
> alijo/conclave; la **buitre** sí; la **vigía** añade su poder. Placeholders `{nick}` idénticos.

**`ayuda-lobby-todos`**
- **ES:** "La banda se reúne antes del golpe. Aquí solo esperas: cuando estéis todos, se reparten los papeles y empieza lo serio. Comparte el código para llenar la mesa."
- **EN:** "The crew gathers before the job. Here you just wait: once everyone's in, roles are dealt and things get real. Share the code to fill the table."

**`ayuda-reveal-honrado`**
- **ES:** "Esta es tu carta, solo tuya. Eres honrado: tu trabajo es dar el golpe limpio y descubrir quién no lo da. Memoriza y pulsa [Entendido]."
- **EN:** "This is your card, yours alone. You're loyal: your job is to pull the heist clean and find whoever isn't. Memorize it and tap [Got it]."

**`ayuda-reveal-buitre`** 🔒
- **ES:** "Tu carta, a solas. Eres buitre: picotearás del botín y delatarás honrados sin que te huelan. Mira quién va contigo y pulsa [Entendido]."
- **EN:** "Your card, in private. You're a vulture: you'll skim the haul and rat out loyal ones without getting sniffed. See who's with you and tap [Got it]."

**`ayuda-reveal-vigia`** 🔒
- **ES:** "Tu carta, en privado. Honrado, y además vigía: cada noche mirarás a uno y sabrás si picoteó. Guárdatelo y pulsa [Entendido]."
- **EN:** "Your card, in private. Loyal, and also the lookout: each night you'll watch one person and know if they skimmed. Keep it to yourself and tap [Got it]."

**`ayuda-hub-honrado`**
- **ES:** "Tu cuartel. De un vistazo: en qué fase andamos y qué se espera de ti. Haz lo que marque la tarjeta grande; para atar cabos, pásate por el Tablón."
- **EN:** "Your base. At a glance: what phase we're in and what's expected of you. Do what the big card says; to connect the dots, drop by the Board."

**`ayuda-hub-buitre`** 🔒
- **ES:** "Tu cuartel. Mira qué toca ahora y cumple la tarjeta grande. Aquí controlas tu alijo y lo cerca que anda el confidente de tu cuello."
- **EN:** "Your base. See what's up now and do what the big card says. Here you track your stash and how close the informant is to your neck."

**`ayuda-hub-vigia`** 🔒
- **ES:** "Tu cuartel. Haz lo que pida la tarjeta grande. Recuerda: al empezar cada reconocimiento eliges a quién vigilar — no lo dejes pasar."
- **EN:** "Your base. Do what the big card asks. Remember: at the start of each recon you pick who to watch — don't let it slip."

**`ayuda-recon-honrado`**
- **ES:** "El plano del golpe: cinco preguntas contrarreloj. Acierta — un buen plano llena el botín y deja a la vista a quien robe de más. Responde y pulsa [Enviar respuestas]."
- **EN:** "The blueprint for the job: five questions against the clock. Get them right — a good blueprint fills the haul and exposes anyone who steals too much. Answer and tap [Submit answers]."

**`ayuda-recon-buitre`** 🔒
- **ES:** "El plano del golpe: cinco preguntas, el reloj corre. Cuidado — si lo claváis, la bóveda queda nítida y tu tajada cantará. Fallar la emborrona… pero deja rastro. Tú decides cuánto miras."
- **EN:** "The blueprint for the job: five questions, clock running. Careful — nail it and the vault turns crystal clear, and your cut will show. Missing blurs it… but leaves a trail. You decide how hard you look."

**`ayuda-recon-vigia`** 🔒
- **ES:** "El plano del golpe: cinco preguntas con prisa. Acierta para llenar el botín; y no olvides elegir a quién vigilar esta noche antes de entrar a la caja. Responde y pulsa [Enviar respuestas]."
- **EN:** "The blueprint for the job: five questions in a hurry. Get them right to fill the haul; and don't forget to pick who to watch tonight before you hit the vault. Answer and tap [Submit answers]."

**`ayuda-boveda-honrado`**
- **ES:** "La caja de esta noche. Tú juegas limpio: pon tu parte entera y a dormir. Hoy no decides nada más; ya habrá día para señalar al que metió el pico. Pulsa [Aportar mi parte]."
- **EN:** "Tonight's haul. You play clean: put in your full share and turn in. Nothing else to decide today; there'll be a day to point at whoever dipped a beak. Tap [Chip in my share]."

**`ayuda-boveda-buitre`** 🔒
- **ES:** "La caja, y tu gran decisión: cuánto picotear. Con el dial coges tu tajada — a más pico, más huele (déficit y confidente). Decide, pulsa [Confirmar aportación y tajada] y bajad al conclave."
- **EN:** "The haul, and your big call: how much to skim. The dial sets your cut — the more you dip, the more it reeks (shortfall and informant). Decide, tap [Confirm share and cut], and head down to the roost."

**`ayuda-conclave-buitre`** 🔒
- **ES:** "El rincón a oscuras, solo para los tuyos. Hay que darle un nombre a la poli: elegís a qué honrado delatáis esta noche. Poneos de acuerdo y pulsad [Delatar a {nick}]."
- **EN:** "The dark corner, just for your own. The cops need a name: you choose which loyal one to rat out tonight. Agree and tap [Rat out {nick}]."

**`ayuda-conclave-buitre-solo`** 🔒
- **ES:** "Te has quedado solo en el nido. Puedes delatar a un honrado… o tentar a uno para que pique contigo — un aliado cuesta medio botín. Elige tu jugada."
- **EN:** "You're alone in the roost. You can rat out a loyal one… or tempt one to skim with you — an ally costs half the haul. Pick your play."

**`ayuda-conclave-buitre-solo-gastado`** 🔒
- **ES:** "Solo quedas tú, y ya jugaste tu carta de reclutar. No queda más remedio: elige a qué honrado delatas esta noche. [Delatar a {nick}]."
- **EN:** "Only you left, and you've already played your recruit card. No other way: choose which loyal one to rat out tonight. [Rat out {nick}]."

**`ayuda-reclutamiento-honrado`**
- **ES:** "Alguien de la banda te quiere de su lado. Si aceptas, cambias de bando y esta noche nadie cae. Si rechazas, ya no estás a salvo: te señalarán, así que más vale que te largues con la cabeza alta — y tranquilo, si la banda acaba con los buitres, cobrarás tu parte igual. [Aceptar] o [Rechazar]."
- **EN:** "Someone in the crew wants you on their side. Accept and you switch sides and nobody falls tonight. Refuse and you're no longer safe: they'll point at you, so you'd better walk out with your head high — and don't worry, if the crew wipes out the vultures, you still collect your cut. [Accept] or [Refuse]."

**`ayuda-vigilar-vigia`** 🔒
- **ES:** "Tu jugada secreta de honrado. En el desplegable elige a quién mirar esta noche: sabrás si metió el pico (pero 'no picoteó' no lo limpia del todo). Confirma con [Vigilar a {nick}] — y ni una palabra."
- **EN:** "Your secret loyal-side play. In the dropdown, choose who to watch tonight: you'll know if they dipped a beak (but 'didn't skim' doesn't fully clear them). Confirm with [Watch {nick}] — and not a word."

**`ayuda-amanecer-honrado`**
- **ES:** "El recuento de la noche. Mira quién cayó y de qué bando era, y si el botín cuadra o falta: ahí se esconde una pista. Léelo bien y pásate al Tablón."
- **EN:** "The night's headcount. See who fell and which side they were on, and whether the haul adds up or comes short: a clue hides there. Read it carefully and head to the Board."

**`ayuda-amanecer-buitre`** 🔒
- **ES:** "El recuento de la noche. Mira a quién cazó la poli y cuánto déficit quedó a la vista — eso dice si tu tajada cantó. Léelo y calcula tu próxima jugada."
- **EN:** "The night's headcount. See who the cops caught and how much shortfall showed — that tells you whether your cut gave you away. Read it and plan your next move."

**`ayuda-amanecer-vigia`** 🔒
- **ES:** "El recuento de la noche. Lee quién cayó y cómo pinta el botín; y revisa tu informe de vigilancia: puede valer oro en el debate… si sabes cuándo soltarlo."
- **EN:** "The night's headcount. Read who fell and how the haul looks; and check your lookout report: it can be worth gold in the debate… if you know when to drop it."

**`ayuda-ajuste-honrado`**
- **ES:** "La banda a la mesa, a cara descubierta. Debatid y entregad al que más huela a traición — aciertas, cae un culpable; fallas, pierdes a uno de los tuyos. Vota: el voto es secreto hasta el cierre, luego se ve a quién votó cada uno."
- **EN:** "The crew at the table, faces bare. Debate and give up whoever reeks most of betrayal — get it right and a guilty one falls; get it wrong and you lose one of your own. Vote: the ballot is secret until close, then everyone's vote shows."

**`ayuda-ajuste-buitre`** 🔒
- **ES:** "La banda a la mesa. Habla, siembra dudas y empuja el voto lejos de ti. El voto es secreto hasta el cierre; después se ve todo, así que cuida a quién señalas. Pulsa [Votar a {nick}]."
- **EN:** "The crew at the table. Talk, sow doubt, and push the vote away from yourself. The ballot is secret until close; after that it all shows, so mind who you point at. Tap [Vote {nick}]."

**`ayuda-ajuste-vigia`** 🔒
- **ES:** "La banda a la mesa. Aquí decides si usas lo que viste vigilando — pesa el riesgo: hablar de más te delata. Vota: secreto hasta el cierre, luego público. [Votar a {nick}]."
- **EN:** "The crew at the table. Here you decide whether to use what you saw on lookout — weigh the risk: talking too much gives you away. Vote: secret until close, then public. [Vote {nick}]."

**`ayuda-tablon-todos`**
- **ES:** "El muro de pruebas: votos, capturas, déficit y recon, ronda a ronda. Todo público; aquí no hay roles ni cuentas secretas. Crúzalo para saber de quién no fiarte."
- **EN:** "The evidence wall: votes, captures, shortfall and recon, round by round. All public; no roles or secret tallies here. Cross-reference it to learn who not to trust."

**`ayuda-chat-general-todos`**
- **ES:** "La voz de la banda. Habla, acusa, defiéndete… o miente con estilo. En vivo durante el ajuste; el resto del tiempo, a fuego lento."
- **EN:** "The voice of the crew. Talk, accuse, defend yourself… or lie with style. Live during the reckoning; the rest of the time, on a slow burn."

**`ayuda-chat-conclave-buitre`** 🔒
- **ES:** "El susurro del nido, solo entre buitres. Los honrados no te oyen: lo esencial aquí es acordar **a quién delatáis**. ¿Coordinar la tajada de mañana? Opcional… y oye, ¿de verdad te fías de otro buitre? Cada pluma quiere el botín entero."
- **EN:** "The roost's whisper, just between vultures. The loyal ones can't hear you: the essential here is to agree **who you rat out**. Coordinate tomorrow's cut? Optional… and hey, do you really trust another vulture? Every feather wants the whole haul."

**`ayuda-perfil-todos`**
- **ES:** "Tu ficha fuera del golpe: nick, correo y avisos. Enciende las notificaciones para que te avise cuando te toque — un ladrón ausente no cobra."
- **EN:** "Your card outside the job: nick, email and alerts. Turn on notifications so I can ping you when it's your turn — an absent thief doesn't get paid."

**`ayuda-fuera-todos`**
- **ES:** "Estás fuera del golpe, pero no del teatro. Sigues viendo cómo acaba la partida desde la sombra. Si tu bando gana y te toca, aún puedes cobrar."
- **EN:** "You're out of the job, but not out of the theater. You still watch the game end from the shadows. If your side wins and it's owed, you can still get paid."

**`ayuda-fin-todos`**
- **ES:** "Se acabó el golpe. Aquí se canta quién ganó la banda. Para la verdad completa —quién era quién y cuánto se llevó cada uno— abre el expediente."
- **EN:** "The job's over. Here's where the winning side is called. For the full truth — who was who and how much each one took — open the file."

**`ayuda-expediente-todos`**
- **ES:** "Todo a la luz: roles, tajadas, coartadas, delaciones y el reparto final. Aquí se ve quién fingió mejor y quién cobró más. Léelo y comparte el resultado."
- **EN:** "Everything in the light: roles, cuts, alibis, tip-offs and the final split. Here you see who faked it best and who got paid most. Read it and share the result."

---

## 13. Texto de interfaz (`ui.*`) — botones, etiquetas, estados y títulos

> Keys creadas aquí (no venían del banco de copys). Esquema namespaced `ui.<area>.<elemento>`. No rotables.
> Los `{…}` son placeholders. Las acciones **[Acción]** y enlaces **‹secundarios›** del guion de pantallas
> se mapean aquí.

### 13.1 Comunes / navegación (`ui.common.*`)
| key | ES | EN |
|---|---|---|
| `ui.common.btnContinuar` | "Entendido" | "Got it" |
| `ui.common.btnCancelar` | "Cancelar" | "Cancel" |
| `ui.common.btnVolver` | "Volver" | "Back" |
| `ui.common.btnCerrar` | "Cerrar" | "Close" |
| `ui.common.comoSeJuega` | "¿Cómo se juega?" | "How to play" |
| `ui.common.terminos` | "Términos" | "Terms" |
| `ui.common.privacidad` | "Privacidad" | "Privacy" |
| `ui.common.cargando` | "Cargando…" | "Loading…" |
| `ui.common.reintentar` | "Reintentar" | "Retry" |
| `ui.common.vivo` | "Vivo" | "Alive" |
| `ui.common.fuera` | "Fuera" | "Out" |
| `ui.common.detenido` | "Detenido" | "Arrested" |
| `ui.common.expulsado` | "Expulsado" | "Voted out" |
| `ui.common.abandono` | "Abandono" | "Quit" |
| `ui.common.host` | "(anfitrión)" | "(host)" |

### 13.2 Landing / onboarding (`ui.landing.*`, `ui.onboarding.*`)
| key | ES | EN |
|---|---|---|
| `ui.marca.wordmarkL1` | "An Honest" | "An Honest" |
| `ui.marca.wordmarkL2` | "Job" | "Job" |
| `ui.landing.promesa` | "Una banda. Un botín. Ningún amigo." | "One crew. One haul. No friends." |
| `ui.landing.btnCrear` | "Crear partida" | "Create game" |
| `ui.landing.btnUnirme` | "Unirme con código" | "Join with code" |
| `ui.landing.misPartidas` | "Mis partidas" | "My games" |
| `ui.landing.yaTengoCuenta` | "Ya tengo cuenta — entrar" | "I already have an account — sign in" |
| `ui.onboarding.tituloCrear` | "Crear partida" | "Create game" |
| `ui.onboarding.legendConfig` | "Personaliza tu golpe" | "Customize your heist" |
| `ui.onboarding.campoNombreSala` | "Nombre de la sala" | "Room name" |
| `ui.onboarding.campoNumJugadores` | "Nº de jugadores" | "Number of players" |
| `ui.onboarding.campoDuracionFase` | "Duración de fase" | "Phase duration" |
| `ui.onboarding.ayudaDuracionFase` | "Cuánto dura cada fase (día o noche) antes de cerrarse sola. Más tiempo = partida más pausada." | "How long each phase (day or night) stays open before it auto-closes. Longer = a more relaxed pace." |
| `ui.onboarding.campoVigia` | "Vigía" | "Lookout" |
| `ui.onboarding.vigiaNoDisponible` | "No disponible en bandas pequeñas" | "Not available in small crews" |
| `ui.onboarding.campoRecon` | "Reconocimiento" | "Recon" |
| `ui.onboarding.reconMezcla` | "Mezcla (se sortea cada noche)" | "Mixed (drawn each night)" |
| `ui.onboarding.reconPlano` | "Solo El Plano" | "Blueprint only" |
| `ui.onboarding.reconCombinacion` | "Solo La Combinación" | "Combination only" |
| `ui.onboarding.reconHuida` | "Solo La Huida" | "Getaway only" |
| `ui.onboarding.ayudaRecon` | "El Plano: estudiar el dossier y responder. La Combinación: descifrar el código de la alarma. La Huida: esquivar vallas en la ruta de escape." | "The Blueprint: study the dossier and answer. The Combination: crack the alarm code. The Getaway: dodge barriers on the escape route." |
| `ui.onboarding.vigiaOpcional` | "opcional" | "optional" |
| `ui.onboarding.vigiaRecomendado` | "recomendado" | "recommended" |
| `ui.onboarding.avanzado` | "Avanzado" | "Advanced" |
| `ui.onboarding.btnCrearSala` | "Crear sala" | "Create room" |
| `ui.onboarding.notaCorreo` | "Te pediremos un correo para guardarte la sala y poder avisarte cuando te toque." | "We'll ask for an email to save your room and ping you when it's your turn." |
| `ui.onboarding.campoEmail` | "Email" | "Email" |
| `ui.onboarding.campoNick` | "Nickname" | "Nickname" |
| `ui.onboarding.aceptoTerminos` | "Acepto los términos y la privacidad" | "I accept the terms and privacy policy" |
| `ui.onboarding.aceptoPre` | "Acepto los " | "I accept the " |
| `ui.onboarding.enlaceTerminos` | "términos" | "terms" |
| `ui.onboarding.aceptoMid` | " y la " | " and " |
| `ui.onboarding.enlacePrivacidad` | "privacidad" | "privacy policy" |
| `ui.onboarding.avisosEmail` | "Avísame por email" | "Notify me by email" |
| `ui.onboarding.btnCrearCuenta` | "Crear cuenta" | "Create account" |
| `ui.onboarding.btnCrearCuentaVerificar` | "Crear cuenta y verificar" | "Create account and verify" |
| `ui.onboarding.correoEnviado` | "Enlace enviado a {email}. Ábrelo para activar tu sala." | "Link sent to {email}. Open it to activate your room." |
| `ui.onboarding.btnAbrirCorreo` | "Abrir mi correo" | "Open my email" |
| `ui.onboarding.reenviarEnlace` | "Reenviar enlace" | "Resend link" |
| `ui.onboarding.cambiarCorreo` | "Cambiar de correo" | "Change email" |
| `ui.onboarding.verificado` | "Verificado. Reparte el código." | "Verified. Hand out the code." |
| `ui.onboarding.btnEnviarNuevo` | "Enviar uno nuevo" | "Send a new one" |

> **Nota (2026-10-29):** el consentimiento se compone en el label con **"términos" y "privacidad"
> enlazables** (`aceptoPre` + enlace `enlaceTerminos` + `aceptoMid` + enlace `enlacePrivacidad`); el
> nombre accesible resultante es idéntico a `aceptoTerminos`. Los enlaces van a los slugs localizados
> (`/terminos`·`/privacidad` en ES, `/terms`·`/privacy` en EN). **Creación con sesión ya iniciada:** no
> se piden email/nick/consentimiento (la sala se crea directa); ese bloque solo aparece en el alta.

### 13.3 Unirse a sala (`ui.join.*`)
| key | ES | EN |
|---|---|---|
| `ui.join.campoCodigo` | "Código de sala" | "Room code" |
| `ui.join.btnEntrar` | "Entrar a la sala" | "Enter room" |
| `ui.join.btnUnirmeComo` | "Unirme como {nick}" | "Join as {nick}" |
| `ui.join.errorSalaLlena` | "Sala llena" | "Room is full" |
| `ui.join.errorYaEmpezo` | "La partida ya empezó" | "The game already started" |
| `ui.join.errorCodigoNoExiste` | "El código no existe" | "That code doesn't exist" |

### 13.4 Lobby (`ui.lobby.*`)
| key | ES | EN |
|---|---|---|
| `ui.lobby.titulo` | "Sala de espera" | "Waiting room" |
| `ui.lobby.esperando` | "Esperando banda ({n}/{total})" | "Waiting for crew ({n}/{total})" |
| `ui.lobby.btnCompartir` | "Compartir enlace" | "Share link" |
| `ui.lobby.copiarCodigo` | "Copiar código" | "Copy code" |
| `ui.lobby.copiado` | "Código copiado" | "Code copied" |
| `ui.lobby.enlaceCopiado` | "Enlace copiado" | "Link copied" |
| `ui.lobby.estadoConectado` | "conectado" | "connected" |
| `ui.lobby.estadoEsperando` | "esperando" | "waiting" |
| `ui.lobby.reglasDuracion` | "Duración de fase: {dur}" | "Phase duration: {dur}" |
| `ui.lobby.reglasVigiaOn` | "Vigía: sí" | "Lookout: yes" |
| `ui.lobby.reglasVigiaOff` | "Vigía: no" | "Lookout: no" |
| `ui.lobby.reglasTopos` | "La banda tendrá buitres." | "The crew will have vultures." |
| `ui.lobby.btnEmpezar` | "Empezar partida" | "Start game" |
| `ui.lobby.btnIntro` | "Cómo funciona el juego" (aria del «?») | "How the game works" |
| `ui.intro.titulo` | "Cómo funciona el juego" | "How the game works" |
| `ui.intro.subtitulo` | "Mientras llega la banda, lo que tienes que saber:" | "While the crew gathers, here's what you need to know:" |
| `ui.intro.banda` | "**Sois una banda de ladrones.** Cada noche dais un golpe y el dinero va a una caja común: **el botín**. Cuanto mejor salga la preparación (un minijuego corto), más dinero entra." | "**You're a crew of thieves.** Every night you pull a job and the money goes into a shared pot: **the haul**. The better the prep (a short minigame), the more money comes in." |
| `ui.intro.buitres` | "**Entre vosotros hay buitres.** No sabes quiénes son. Roban del botín a escondidas y cada noche **entregan a uno de vosotros a la policía**." | "**Some of you are vultures.** You don't know who. They secretly skim from the haul and every night **hand one of you to the cops**." |
| `ui.intro.voto` | "**Cada día votáis a quién echar.** Debatís en el chat y el más votado queda fuera. Fíjate en quién vota a quién y en a quién entregan." | "**Every day you vote someone out.** Talk it over in the chat; whoever gets the most votes is out. Watch who votes for whom, and who gets handed over." |
| `ui.intro.ganar` | "**Cómo se gana.** Si echáis a **todos los buitres**, ganan los honrados y se reparten el botín. Si los buitres aguantan hasta que **solo quedéis dos**, ganan ellos." | "**How to win.** Throw out **every vulture** and the loyal crew wins and splits the haul. If the vultures last until **only two of you are left**, they win." |
| `ui.intro.pie` | "Al empezar la partida sabrás de qué lado estás." | "When the game starts you'll find out which side you're on." |
| `ui.intro.noMostrar` | "No volver a mostrar" | "Don't show again" |
| `ui.intro.btnEntendido` | "Entendido" | "Got it" |
| `ui.intro.guiaCompleta` | "Guía completa" | "Full guide" |
| `ui.lobby.avisoFaltan` | "Faltan jugadores para empezar." | "Not enough players to start yet." |
| `ui.lobby.vaEmpezar` | "La sala va a empezar." | "The room is about to start." |
| `ui.lobby.vigiaDialogoTitulo` | "El Vigía necesita más manos" | "The Lookout needs more hands" |
| `ui.lobby.vigiaDialogoCuerpo` | "El Vigía solo tiene ojo con una banda de **{min}** o más; ahora sois {n}. O esperas a que lleguen los que faltan, o lo dejas fuera y damos el golpe ya." | "The Lookout only earns its keep with a crew of **{min}** or more; right now you're {n}. Either you wait for the rest to show, or you drop it and we pull the job now." |
| `ui.lobby.vigiaDialogoEsperar` | "Seguir esperando" | "Keep waiting" |
| `ui.lobby.vigiaDialogoQuitar` | "Quitar el Vigía y empezar" | "Drop the Lookout and start" |
| `ui.lobby.btnSalir` | "Salir del lobby" | "Leave lobby" |
| `ui.lobby.btnCerrar` | "Cerrar la sala" | "Close room" |
| `ui.lobby.cerrarDialogoTitulo` | "¿Cerrar la sala?" | "Close the room?" |
| `ui.lobby.cerrarDialogoCuerpo` | "Se cerrará para toda la banda. Nadie podrá entrar ni retomarla, y todos quedaréis libres para crear o uniros a otra." | "It will close for the whole crew. No one can enter or resume it, and everyone will be free to create or join another." |
| `ui.lobby.cerrarDialogoConfirmar` | "Sí, cerrar" | "Yes, close it" |
| `ui.lobby.cerrarDialogoCancelar` | "Seguir esperando" | "Keep waiting" |
| `ui.lobby.btnRellenarBots` *(solo dev)* | "🤖 Rellenar con bots (dev)" | "🤖 Fill with bots (dev)" |

> **Nota (2026-10-30):** `ui.lobby.vigiaDialogo*` es el **diálogo de reglas** que salta al pulsar *Empezar
> partida* con el **Vigía activado pero menos de `LOOKOUT_MIN_PLAYERS` (8)** jugadores (hoy 5–7). Sustituye al
> error rojo: deja elegir entre **seguir esperando** (primario, seguro, mantiene el Vigía) o **quitar el Vigía
> y arrancar** (secundario). Voz de El Perista, sin filtrar nada de roles ocultos. Placeholders: `{n}` = manos
> actuales, `{min}` = umbral (8). Ver `Flujo-de-Pantallas-y-Journeys.md` S7.

> **Nota (2026-10-28, actualizada 2026-11-05):** se retiraron `ui.lobby.editarConfig` y
> `ui.lobby.expulsarJugador` (gestión *en vivo*, no encajan en el MVP asíncrono). En cambio, el **cierre/abandono
> del LOBBY** sí se reintrodujo el 2026-11-05 con las claves **`ui.lobby.btnCerrar` / `ui.lobby.btnSalir`** y el
> diálogo `ui.lobby.cerrarDialogo*` de arriba (solo antes de arrancar). Ver `Flujo-de-Pantallas-y-Journeys.md`
> S7 y `Decisiones.md §1` ("Lobby: cerrar sala / abandonar").

### 13.5 Hub "¿Qué me toca AHORA?" (`ui.hub.*`)
| key | ES | EN |
|---|---|---|
| `ui.hub.cabeceraRonda` | "Ronda {n} · {fase}" | "Round {n} · {fase}" |
| `ui.hub.ctaRecon` | "Contestar el reconocimiento" | "Answer the recon" |
| `ui.hub.ctaBoveda` | "Aportar al golpe" | "Chip in to the job" |
| `ui.hub.ctaVotar` | "Votar" | "Vote" |
| `ui.hub.yaActuaste` | "Ya has actuado — esperando a la banda ({n}/{total})" | "You've already acted — waiting for the crew ({n}/{total})" |
| `ui.hub.accesoTablon` | "Tablón del detective" | "Detective's Board" |
| `ui.hub.accesoChat` | "Chat" | "Chat" |
| `ui.hub.tuAlijo` | "Tu alijo" | "Your stash" |
| `ui.hub.tuMerito` | "Tu mérito" | "Your merit" |
| `ui.hub.probConfidente` | "Olfato del confidente" | "Informant's nose" |
| `ui.hub.bandaEstado` | "{vivos} vivos · {fuera} fuera (de {total})" | "{vivos} alive · {fuera} out (of {total})" |

### 13.6 Nombres de fase (`ui.fase.*`)
| key | ES | EN |
|---|---|---|
| `ui.fase.lobby` | "Sala de espera" | "Waiting room" |
| `ui.fase.recon` | "El Plano" | "The Blueprint" |
| `ui.fase.boveda` | "La Bóveda" | "The Vault" |
| `ui.fase.conclave` | "El Conclave" | "The Roost" |
| `ui.fase.amanecer` | "Amanecer" | "Daybreak" |
| `ui.fase.ajuste` | "Ajuste de cuentas" | "The Reckoning" |
| `ui.fase.fin` | "Fin de partida" | "Game over" |

**Pasos de la tira del HUD (llano, 2026-11-11)** — el nombre heist de arriba queda como título de pantalla:
Preparación / *Prep* · Golpe / *Heist* · Delación / *Tip-off* · Resultado / *Results* · Votación / *Vote*
(`stepLabel` en `phaseGuide.ts`).

### 13.7 Recon / El Plano (`ui.recon.*`)
| key | ES | EN |
|---|---|---|
| `ui.recon.titulo` | "El Plano" | "The Blueprint" |
| `ui.recon.golpeDeHoy` | "El golpe de esta noche" | "Tonight's job" |
| `ui.recon.prepararGolpe` | "Preparar el golpe" | "Prep the job" |
| `ui.recon.estudiaDossier` | "Estudia el dossier. Cuando lo tengas, empieza." | "Study the dossier. When you're ready, begin." |
| `ui.recon.btnEmpezar` | "Empezar" | "Begin" |
| `ui.recon.deadlineEmpezar` | "Tiempo para empezar: {tiempo}" | "Time to begin: {tiempo}" |
| `ui.recon.btnElegirVigilar` | "Elegir a quién vigilar" | "Choose who to watch" |
| `ui.recon.progreso` | "Pregunta {n}/{total}" | "Question {n}/{total}" |
| `ui.recon.tirarVerPlano` | "Tirar para ver El Plano" | "Pull to see The Blueprint" |
| `ui.recon.respuestaRegistrada` | "Respuesta registrada" | "Answer recorded" |
| `ui.recon.btnEnviar` | "Enviar respuestas" | "Submit answers" |

### 13.8 La Bóveda (`ui.boveda.*`)
| key | ES | EN |
|---|---|---|
| `ui.boveda.titulo` | "La Bóveda" | "The Vault" |
| `ui.boveda.bancoClara` | "Bóveda clara — lo que falte, se verá" | "Clear vault — whatever's missing will show" |
| `ui.boveda.bancoCiegas` | "Bóveda a ciegas — puede no notarse" | "Blind vault — it might not show" |
| `ui.boveda.tuParte` | "Tu parte: {n}" | "Your share: {n}" |
| `ui.boveda.entregas` | "Entregas: {n}" | "You hand in: {n}" |
| `ui.boveda.btnAportar` | "Aportar mi parte" | "Chip in my share" |
| `ui.boveda.labelTajada` | "¿Cuánto te llevas? (tajada)" | "How much do you take? (your cut)" |
| `ui.boveda.teLlevas` | "Te llevas: {n}" | "You take: {n}" |
| `ui.boveda.alijo` | "Alijo: {antes} → {despues}" | "Stash: {antes} → {despues}" |
| `ui.boveda.topeTajada` | "tope" | "cap" |
| `ui.boveda.rastroBlando` | "Blando — déficit del golpe" | "Soft — the job's shortfall" |
| `ui.boveda.rastroDuro` | "Duro — olfato" | "Hard — the nose" |
| `ui.boveda.deficitVisible` | "VISIBLE" | "VISIBLE" |
| `ui.boveda.deficitIncierto` | "incierto, puede no notarse" | "uncertain, might not show" |
| `ui.boveda.pronosticoEnfriar` | "si no robas → mañana {n}%" | "if you don't steal → tomorrow {n}%" |
| `ui.boveda.btnConfirmar` | "Confirmar aportación y tajada" | "Confirm share and cut" |
| `ui.boveda.btnAbrirConclave` | "Abrir el conclave" | "Open the roost" |
| `ui.boveda.topeAlcanzado` | "Más de aquí no puedes llevarte esta noche." | "You can't take more than this tonight." |
| `ui.boveda.confirmado` | "Tajada confirmada: {n}. Vuelve al amanecer." | "Cut confirmed: {n}. Come back at daybreak." |

### 13.9 Conclave / Ajuste — sala de deliberación (`ui.delib.*`)
| key | ES | EN |
|---|---|---|
| `ui.delib.conclaveTitulo` | "El Conclave" | "The Roost" |
| `ui.delib.conclaveAforo` | "solo buitres" | "vultures only" |
| `ui.delib.ajusteTitulo` | "Ajuste de cuentas" | "The Reckoning" |
| `ui.delib.ajustePublico` | "público" | "public" |
| `ui.delib.aQuienEntregamos` | "A quién entregamos esta noche" | "Who we give up tonight" |
| `ui.delib.avisoCoartada` | "Si tiene coartada, la delación falla (lo sabréis en el amanecer)." | "If they have an alibi, the tip-off fails (you'll find out at daybreak)." |
| `ui.delib.btnDelatar` | "Delatar a {nick}" | "Rat out {nick}" |
| `ui.delib.btnReclutar` | "Reclutar a un honrado" | "Recruit a loyal one" |
| `ui.delib.btnDelatarHonrado` | "Delatar a un honrado" | "Rat out a loyal one" |
| `ui.delib.btnNoHacerNada` | "No hacer nada esta noche" | "Do nothing tonight" |
| `ui.delib.btnEnviarOferta` | "Enviar oferta a {nick}" | "Send offer to {nick}" |
| `ui.delib.votoTitulo` | "Voto — a quién entregáis (secreto hasta el cierre)" | "Vote — who you give up (secret until close)" |
| `ui.delib.tuVoto` | "Tu voto: {nick}" | "Your vote: {nick}" |
| `ui.delib.cambiarVoto` | "Cambiar voto" | "Change vote" |
| `ui.delib.hanVotado` | "Han votado: {n}/{total} · a quién se revela al cerrar" | "Voted: {n}/{total} · who gets revealed at close" |
| `ui.delib.btnVotar` | "Votar a {nick}" | "Vote {nick}" |
| `ui.delib.compositorPlaceholder` | "escribe…" | "type…" |
| `ui.delib.compositorConclave` | "escribe en la sombra…" | "type in the shadows…" |
| `ui.delib.btnEnviarChat` | "enviar" | "send" |
| `ui.delib.ultimos30` | "Últimos 30 s" | "Last 30 s" |
| `ui.chat.errorRateLimited` | "Vas muy rápido" | "You're going too fast" |
| `ui.chat.errorNotAllowed` | "No puedes escribir aquí ahora" | "You can't write here right now" |
| `ui.chat.errorBadMessage` | "Mensaje no válido" | "Invalid message" |
| `ui.chat.errorGeneric` | "Error en el chat" | "Chat error" |

### 13.10 Oferta de reclutamiento (`ui.reclutamiento.*`)
| key | ES | EN |
|---|---|---|
| `ui.reclutamiento.titulo` | "Una propuesta" | "A proposition" |
| `ui.reclutamiento.siAceptas` | "Si aceptas" | "If you accept" |
| `ui.reclutamiento.siRechazas` | "Si rechazas" | "If you refuse" |
| `ui.reclutamiento.detalleAceptas` | "Te vuelves buitre (conclave, picoteas, cobras como buitre). Esta noche no cae nadie." | "You become a vulture (the roost, you skim, you get paid as one). Nobody falls tonight." |
| `ui.reclutamiento.detalleRechazas` | "Te delatan (salvo que tengas coartada esta noche). Sigues cobrando tu parte si ganan los honrados." | "You get ratted out (unless you have an alibi tonight). You still collect your cut if the loyal ones win." |
| `ui.reclutamiento.hastaAmanecer` | "Tienes hasta el amanecer para decidir. (Sin respuesta = rechazas.)" | "You have until daybreak to decide. (No answer = refuse.)" |
| `ui.reclutamiento.btnAceptar` | "Aceptar — unirme" | "Accept — join" |
| `ui.reclutamiento.btnRechazar` | "Rechazar" | "Refuse" |
| `ui.reclutamiento.ahoraEres` | "Ahora eres…" | "You are now…" |
| `ui.reclutamiento.entrarConclave` | "Entrar al conclave" | "Enter the roost" |
| `ui.reclutamiento.delacionAmanecer` | "La delación se resuelve en el amanecer (salvo coartada)." | "The tip-off resolves at daybreak (unless there's an alibi)." |

### 13.11 Vigía (`ui.vigia.*`)
| key | ES | EN |
|---|---|---|
| `ui.vigia.titulo` | "¿A quién vigilas?" | "Who do you watch?" |
| `ui.vigia.selector` | "Elige a quién vigilar esta noche" | "Choose who to watch tonight" |
| `ui.vigia.btnVigilar` | "Vigilar a {nick}" | "Watch {nick}" |
| `ui.vigia.aviso` | "Sabrás si picoteó esa noche; 'no picoteó' no descarta que sea buitre. Si hablas de más, te delatan." | "You'll know if they skimmed that night; 'didn't skim' doesn't rule out being a vulture. Talk too much and you get ratted out." |

### 13.12 Amanecer (`ui.amanecer.*`)
| key | ES | EN |
|---|---|---|
| `ui.amanecer.titulo` | "Amanece" | "Daybreak" |
| `ui.amanecer.tocaSeguir` | "Toca para seguir" | "Tap to continue" |
| `ui.amanecer.bloqueBotin` | "El botín" | "The haul" |
| `ui.amanecer.bloqueQuienCayo` | "¿Quién cayó?" | "Who fell?" |
| `ui.amanecer.bloqueSoloParaTi` | "Solo para ti" | "For your eyes only" |
| `ui.amanecer.botinAcumulado` | "Botín acumulado: {n}" | "Haul so far: {n}" |
| `ui.amanecer.deficitCiegas` | "Falta ¿?" | "Missing: ?" |
| `ui.amanecer.btnIrTablon` | "Ir al tablón" | "Go to the Board" |
| `ui.amanecer.btnAlAjuste` | "Al ajuste" | "To the reckoning" |

### 13.13 Tablón del detective (`ui.tablon.*`)
| key | ES | EN |
|---|---|---|
| `ui.tablon.titulo` | "El Tablón" | "The Board" |
| `ui.tablon.banda` | "Banda: {vivos} vivos · {presos} presos · {fuera} fuera (de {total})" | "Crew: {vivos} alive · {presos} jailed · {fuera} out (of {total})" |
| `ui.tablon.lenteLinea` | "Línea" | "Timeline" |
| `ui.tablon.lenteVotos` | "Votos" | "Votes" |
| `ui.tablon.lenteBanda` | "Banda" | "Crew" |
| `ui.tablon.lenteCaja` | "La caja" | "The Haul" |
| `ui.tablon.ronda` | "Ronda {n}/{total}" | "Round {n}/{total}" |
| `ui.tablon.reconFlojo` | "FLOJO → bóveda a ciegas" | "WEAK → blind vault" |
| `ui.tablon.reconBueno` | "BUENO → bóveda clara" | "GOOD → clear vault" |
| `ui.tablon.deficitVisible` | "{n} visible" | "{n} visible" |
| `ui.tablon.deficitOculto` | "¿? oculto (a ciegas)" | "? hidden (blind)" |
| `ui.tablon.votosRecibidos` | "{n} votos" | "{n} votes" |
| `ui.tablon.vacio` | "Aún no hay ajuste de cuentas. Vuelve tras el primer golpe." | "No reckoning yet. Come back after the first job." |
| `ui.tablon.verPorJugador` | "Ver por jugador" | "View by player" |
| `ui.tablon.votosEmitidos` | "Emitidos" | "Cast" |
| `ui.tablon.votosRecib` | "Recibidos" | "Received" |

### 13.14 Fin y Expediente (`ui.fin.*`, `ui.expediente.*`)
| key | ES | EN |
|---|---|---|
| `ui.fin.titulo` | "Se acabó el golpe" | "The job's over" |
| `ui.fin.gananHonrados` | "Ganan los Honrados" | "The Loyal win" |
| `ui.fin.gananBuitres` | "Ganan los Buitres" | "The Vultures win" |
| `ui.fin.btnAbrirExpediente` | "Abrir el Expediente" | "Open the File" |
| `ui.expediente.titulo` | "Expediente · Desclasificado" | "The File · Declassified" |
| `ui.expediente.pestReparto` | "El reparto" | "The Split" |
| `ui.expediente.pestVerdad` | "La verdad" | "The Truth" |
| `ui.expediente.pestTuPartida` | "Tu partida" | "Your game" |
| `ui.expediente.repartoCabecera` | "El reparto · botín {n} (base 50% + mérito 50%)" | "The split · haul {n} (base 50% + merit 50%)" |
| `ui.expediente.colBase` | "base" | "base" |
| `ui.expediente.colMerito` | "mérito" | "merit" |
| `ui.expediente.colTotal` | "TOTAL" | "TOTAL" |
| `ui.expediente.mejorDetective` | "mejor detective" | "top detective" |
| `ui.expediente.mejorBuitre` | "mejor buitre" | "top vulture" |
| `ui.expediente.cobraAunqueCayo` | "cobra aunque cayó" | "paid even though they fell" |
| `ui.expediente.losBuitresEran` | "Los buitres eran…" | "The vultures were…" |
| `ui.expediente.elVigiaEra` | "El Vigía era…" | "The lookout was…" |
| `ui.expediente.coartadas` | "Coartadas…" | "Alibis…" |
| `ui.expediente.reclutamientos` | "Reclutamientos…" | "Recruitments…" |
| `ui.expediente.delaciones` | "Delaciones…" | "Tip-offs…" |
| `ui.expediente.btnCompartir` | "Compartir resultado" | "Share result" |
| `ui.expediente.btnRevancha` | "Revancha" | "Rematch" |
| `ui.expediente.btnIrInicio` | "Ir al inicio" | "Go to start" |

### 13.15 Perfil / estados de borde (`ui.perfil.*`, `ui.estado.*`)
| key | ES | EN |
|---|---|---|
| `ui.perfil.titulo` | "Perfil" | "Profile" |
| `ui.perfil.emailVerificado` | "verificado" | "verified" |
| `ui.perfil.emailSinVerificar` | "sin verificar" | "unverified" |
| `ui.perfil.btnVerificar` | "Verificar" | "Verify" |
| `ui.perfil.activarPush` | "Activar notificaciones" | "Enable notifications" |
| `ui.perfil.instalarPwa` | "Instalar la app" | "Install the app" |
| `ui.perfil.exportarDatos` | "Exportar mis datos" | "Export my data" |
| `ui.perfil.borrarCuenta` | "Borrar cuenta" | "Delete account" |
| `ui.perfil.misPartidasActivas` | "Partidas activas" | "Active games" |
| `ui.perfil.misPartidasHistoricas` | "Históricas" | "Past games" |
| `ui.estado.fueraDetenido` | "Estás fuera (detenido)" | "You're out (arrested)" |
| `ui.estado.fueraExpulsado` | "Estás fuera (expulsado)" | "You're out (voted out)" |
| `ui.estado.resumenPerdido` | "Mientras no estabas pasaron cosas — repásalas en el Tablón." | "Things happened while you were away — catch up on the Board." |
| `ui.estado.salaCerrada` | "Esta sala se ha cerrado." | "This room has been closed." |
| `ui.estado.reconectando` | "Reconectando…" | "Reconnecting…" |

### 13.16 Errores de red / validación (`ui.error.*`)

> Mensajes que **posee el frontend** (no vienen del servidor). Los errores de **servidor/packages** (p. ej.
> "el código no existe", "la partida ya empezó", validación de nick/email) la UI aún los pinta **crudos**
> desde `error.message` → pendiente **Fase 2** (códigos de error + mapeo), ver `Pendientes.md`.

| key | ES | EN |
|---|---|---|
| `ui.error.red` | "No se pudo contactar con El Perista. Reintenta." | "Couldn't reach the Fence. Try again." |
| `ui.error.sesionCaducada` | "Tu sesión caducó. Vuelve a entrar." | "Your session expired. Sign in again." |
| `ui.error.entradaInvalida` | "Entrada no válida" | "Invalid input" |
| `ui.error.salaNoCreada` | "No se pudo crear la sala. Reintenta." | "Couldn't create the room. Try again." |

### 13.17 Clasificación / estadísticas (`ui.ranking.*`, `ui.stats.*`)

> Ranking general (top 10 por ingresos acumulados + línea del jugador) y ficha de estadísticas por jugador.
> Los **títulos del podio** (top 3) van en la voz del hampa de El Perista. Ver `Decisiones.md §1 "Ranking
> general"`. Interpolación: `{amount}`, `{remaining}`, `{min}`.

| key | ES | EN |
|---|---|---|
| `ui.ranking.titulo` | "Clasificación" | "Leaderboard" |
| `ui.ranking.subtitulo` | "Los mejores ladrones por botín acumulado" | "Top thieves by total haul" |
| `ui.ranking.colPuesto` | "#" | "#" |
| `ui.ranking.colJugador` | "Ladrón" | "Thief" |
| `ui.ranking.colIngresos` | "Ingresos" | "Earnings" |
| `ui.ranking.vacio` | "Aún no hay nadie en la clasificación. ¡Da el primer golpe!" | "No one's on the leaderboard yet. Pull the first job!" |
| `ui.ranking.title.legend` | "Ladrón de leyenda" | "Living Legend" |
| `ui.ranking.title.oldFox` | "Viejo Zorro" | "Old Fox" |
| `ui.ranking.title.rookie` | "Joven Promesa" | "Rising Star" |
| `ui.ranking.tuPuesto` | "Tu puesto" | "Your rank" |
| `ui.ranking.lideras` | "👑 Lideras la clasificación" | "👑 You lead the leaderboard" |
| `ui.ranking.faltaIngresos` | "A {amount} del puesto de arriba" | "{amount} behind the rank above" |
| `ui.ranking.faltanPartidas` | "Te faltan {remaining} partidas para entrar en la clasificación (mínimo {min})" | "{remaining} more games to enter the leaderboard (min {min})" |
| `ui.stats.titulo` | "Ficha del ladrón" | "Thief profile" |
| `ui.stats.ingresos` | "Ingresos totales" | "Total earnings" |
| `ui.stats.partidas` | "Partidas" | "Games" |
| `ui.stats.mediaIngresos` | "Media por partida" | "Average per game" |
| `ui.stats.picoteado` | "Ingresos picoteados como buitre" | "Earnings skimmed as vulture" |
| `ui.stats.victoriasLeal` | "Victorias como honrado" | "Wins as loyal" |
| `ui.stats.victoriasBuitre` | "Victorias como buitre" | "Wins as vulture" |
| `ui.stats.aciertoRecon` | "Acierto en el recon" | "Recon accuracy" |
| `ui.stats.noEncontrado` | "Este ladrón aún no tiene antecedentes." | "This thief has no record yet." |
| `ui.account.verPerfil` | "Ver mis estadísticas" | "View my stats" |
| `ui.landing.btnRanking` | "Clasificación" | "Leaderboard" |

---

## 14. Notas de cierre y dudas abiertas

- **Convención de números/moneda:** las cifras del botín/alijo/déficit son **puntos** (sin símbolo de moneda).
  En ES el separador de miles es `.` (1.200) y en EN `,` (1,200). **El frontend debe formatear por locale**
  (`Intl.NumberFormat`), no viene fijado en estos strings. *(Anotar si se quiere forzar un formato único.)*
- **`{dur}` (duración de fase)** y **`{tiempo}`/`{fase}`** se resuelven en runtime; las etiquetas de preset
  (15 min, 8 h…) también deberían pasar por i18n (`min`/`h` → `min`/`h`; iguales en ambos idiomas, pero
  conviene no hardcodearlas).
- **`{email}` enmascarado** (`c***@gmail.com`) lo compone el backend; aquí solo es placeholder.
