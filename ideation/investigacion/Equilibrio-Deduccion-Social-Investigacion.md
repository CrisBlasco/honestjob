# Equilibrio en juegos de deducción social — Evidencia académica

> 📚 **DOCUMENTO DE INVESTIGACIÓN (archivado).** Base de evidencia que fundamenta las decisiones; no
> cambia con ellas. El diseño vivo está en la raíz del proyecto y la fuente de verdad de decisiones es
> [`../PENDIENTES-y-Decisiones.md`](../../PENDIENTES-y-Decisiones.md). Usa términos genéricos
> (traidores/fieles, vidente); su equivalente temático, en el glosario de
> [`../Tematica-Honor-Entre-Ladrones.md`](../Tematica-Honor-Entre-Ladrones.md) §2.

> Revisión de estudios académicos sobre **qué bando gana y con qué frecuencia** en los
> juegos de deducción social (Mafia, Hombres Lobo, The Traitors), y qué palancas de diseño
> permiten **equilibrar** la partida.
>
> Documento complementario a [`Traidores-Online-Diseno.md`](../../tecnico/Traidores-Online-Diseno.md)
> (ver §9, "Equilibrio del juego").
>
> Fecha: 2026-10-25

---

## 1. Conclusión en una frase

Sin roles de investigación, las dos partes empatan solo cuando el **bando informado
(traidores) es muy pequeño — del orden de √N** sobre un total de N jugadores. En cuanto se
añade un rol investigador (vidente/detective) o la mayoría **coordina sus votos**, el
equilibrio se desplaza con fuerza hacia los Fieles, y puede sostenerse una proporción de
traidores mucho mayor. En la práctica, la minoría informada gana de más **porque la
mayoría no coordina**, no porque el juego esté roto.

---

## 2. El resultado fundacional: Braverman, Etesami & Mossel (2008)

Estudio teórico de referencia sobre Mafia, publicado en *Annals of Applied Probability*.
Modela Mafia vs. Ciudadanos (con y sin detective) y busca estrategias óptimas.

| Escenario | Condición de **equilibrio** (ambos ~50%) |
|-----------|------------------------------------------|
| **Sin detective** | La mafia debe ser del orden de **√R** sobre una población total R. |
| **Con (aunque sea un) detective** | El equilibrio solo se da con una mafia **lineal en R** (proporción fija). |

**Lectura práctica:**

- √R es **muy poco**. Para 16 jugadores → ~4 traidores; para 25 → 5; para 36 → 6. Es decir,
  **sin herramientas de investigación, una mayoría grande sigue estando en desventaja** si
  no coordina, pero el número "justo" de traidores crece muy despacio con el grupo.
- Un **solo** detective cambia el régimen por completo: ahora el bando informado puede ser
  una **fracción fija** del total y aún así ser una partida pareja. Los roles investigadores
  son, con diferencia, la palanca de equilibrio más potente.

> Fuente: Braverman, Etesami, Mossel, *"Mafia: A Theoretical Study of Players and
> Coalitions in a Partial Information Environment"*, Ann. Appl. Probab. (2008).

---

## 3. Hombres Lobo: confirmación y efecto del vidente

Estudio teórico-del-juego del Werewolf (2024) que replica y extiende el resultado anterior.

- **Sin vidente:** el equilibrio se da cuando los lobos son del orden de **√N** (igual que
  Mafia).
- **Con vidente/profeta:** el equilibrio pasa a ser **lineal** entre tamaño de lobos y
  total de jugadores — el vidente favorece notablemente a los aldeanos.

**Cifras concretas (probabilidad de victoria de los aldeanos):**

| Configuración | Prob. victoria ciudadanos |
|---------------|---------------------------|
| 2 aldeanos + 1 vidente + 2 lobos (estrategia aleatoria) | **75%** (mejora a 87,5% con "random strategy +") |
| 4 aldeanos + 1 lobo + 1 profeta | **70%** |
| 9 aldeanos + 3 lobos + 1 profeta | **79%** |

> Fuente: *"Optimal Strategy in the Werewolf Game: A Theoretical Study"* (arXiv:2408.17177;
> versión en ACM, 2024).

---

## 4. The Traitors en concreto: la coordinación importa más que la deducción

Paper específico sobre *The Traitors* que analiza el poder del voto coordinado.

- **Juego aleatorio (sin estrategia):** los Fieles ganan **~50%** de las veces.
- **"Vote-Left Equilibrium"** (estrategia determinista: cada Fiel vota al jugador a su
  izquierda como punto focal de coordinación, **sin necesidad de saber quién es traidor**):
  la tasa de victoria de los Fieles sube a **~75%**.

**Lectura práctica:** gran parte de la desventaja de la mayoría no viene de "no saber quién
es el traidor", sino de **repartir los votos**. Un mecanismo de coordinación —aunque sea
arbitrario— convierte la ventaja numérica en ventaja real.

> Fuente: *"The Vote-Left Equilibrium: A Deterministic Coordination Strategy for the
> Faithful in The Traitors"* (arXiv:2605.10233).

---

## 5. Lo que se observa en la práctica (agentes / partidas reales)

Los estudios empíricos con agentes de IA (y partidas humanas televisadas) muestran que,
**cuando la mayoría juega de forma descoordinada, el bando informado domina**:

| Estudio / benchmark | Resultado |
|---------------------|-----------|
| **WOLF benchmark** (LLMs jugando Werewolf) | Lobos **70%**, aldeanos **10%**, sin ganador **20%**. |
| 4 aldeanos + 2 lobos (análisis de config.) | Victoria ciudadana cae a **~37%** (vs. 70% con 1 solo lobo). |
| Agente lobo GPT-3.5 (solo "memory stream") | **62%** de victorias (31/50). |
| CaM-Wolf vs. ReAct (GPT-4o) | Aldeanos **38%**, lobos **82%**. |

**Dos lecciones:**
1. La proporción de la minoría informada es extremadamente sensible: pasar de **1 a 2 lobos**
   en un grupo pequeño hunde a la mayoría (70% → 37%).
2. La ventaja estructural del bando informado viene de que **se conocen y coordinan** (los
   "susurros"/comunicación nocturna disparan su tasa de victoria); la mayoría solo compensa
   eso coordinando a su vez.

> Fuentes: WOLF (arXiv:2512.09187); CaM-Wolf (arXiv:2607.26393); *"Playing the Werewolf
> game with AI for language understanding"* (arXiv:2302.10646).

---

## 6. Síntesis: las palancas de equilibrio (de mayor a menor impacto)

| Palanca | Efecto sobre el equilibrio | Cómo usarla en *Traidores Online* |
|---------|----------------------------|-----------------------------------|
| **Nº de traidores** | El factor dominante y muy sensible. Sin roles de poder, lo "justo" es ≈ **√N** (mucho menos que el típico 1-de-4). | Escalar los traidores por tramos, no proporcionalmente. Ej.: 6–8 jug. → 1–2; 9–15 → 2–3; 16–24 → 3–4. |
| **Roles de investigación** (vidente/detective) | Cambian el régimen de √N a lineal: permiten **más** traidores manteniendo el equilibrio. | Activar un "vidente" opcional en grupos grandes para compensar más traidores. |
| **Coordinación de la mayoría** | Sube a los Fieles de ~50% a ~75% sin deducción extra. | Dar a los Fieles herramientas: votación estructurada, señalización, pistas de misiones. |
| **Información al eliminar** | Revelar el bando del expulsado (como en TV) da datos a la mayoría ronda a ronda. | Mantener el **revelado de rol** al expulsar (ya en el diseño base). |
| **Asesinato garantizado vs. coartadas** | Si el ataque nocturno siempre acierta, acelera la ventaja de la minoría. | Las **coartadas** y "noches sin víctima" frenan a los traidores — útiles para ajustar. |
| **Reclutamiento** | Reponer traidores alarga su ventaja. | Limitarlo (solo cuando quedan ≤2 traidores), como en el formato original. |

---

## 7. Recomendaciones de diseño para *Traidores Online*

1. **Tabla de proporciones por tamaño de sala, ajustable por el host**, basada en √N pero
   corregida al alza si hay roles de investigación activos. Exponer un indicador de
   "equilibrio estimado" en el lobby.
2. **Instrumentar y medir.** El servidor ya registra cada partida (ver §6.4 del diseño):
   guardar el bando ganador por configuración permite calcular **tasas de victoria reales**
   y recalibrar la tabla con datos propios — el método que usan todos los estudios.
3. **No sobre-poblar de traidores en salas pequeñas.** El salto de 1→2 traidores con pocos
   jugadores es brutal (70%→37% de victoria para la mayoría). Mantener 1 traidor hasta ~8.
4. **Dar herramientas de coordinación a los Fieles**, no solo de debate: la coordinación
   vale tanto como la deducción (de 50% a 75%). Votación clara, tiempos, y pistas de misión.
5. **Usar coartadas / noches en blanco como "diales" finos** de dificultad, más allá del nº
   de traidores.
6. **Equilibrio dinámico (futuro):** ajustar automáticamente la siguiente partida según el
   histórico de victorias por configuración (balanceo basado en datos).

---

## 8. Advertencias metodológicas

- La mayoría de resultados **teóricos** asumen **juego óptimo**; las partidas humanas reales
  se desvían (de ahí que los empíricos den tasas distintas). Hay que validar con datos propios.
- Muchos estudios empíricos recientes usan **agentes LLM**, no humanos: útiles como
  tendencia, no como verdad absoluta sobre jugadores reales.
- Las cifras dependen de **roles especiales y reglas concretas** (si el detective puede
  mentir, si los votos son públicos, etc.): no son transferibles sin adaptar.

---

## Fuentes

- Braverman, Etesami, Mossel — [*Mafia: A Theoretical Study of Players and Coalitions in a Partial Information Environment*](https://arxiv.org/pdf/math/0609534) (Ann. Appl. Probab., 2008)
- [*Optimal Strategy in the Werewolf Game: A Theoretical Study*](https://arxiv.org/html/2408.17177v1) (arXiv:2408.17177 / ACM, 2024)
- [*The Vote-Left Equilibrium: A Deterministic Coordination Strategy for the Faithful in The Traitors*](https://arxiv.org/pdf/2605.10233) (arXiv:2605.10233)
- [*WOLF: Werewolf-based Observations for LLM Deception and Falsehoods*](https://arxiv.org/pdf/2512.09187) (arXiv:2512.09187)
- [*CaM-Wolf: Causal-Aware Multimodal Agents for Social Deduction Games*](https://arxiv.org/html/2607.26393) (arXiv:2607.26393)
- [*Playing the Werewolf game with artificial intelligence for language understanding*](https://arxiv.org/pdf/2302.10646) (arXiv:2302.10646)
- Yao — [*A mathematical model of the Mafia game*](https://arxiv.org/pdf/1009.1031) (arXiv:1009.1031)
