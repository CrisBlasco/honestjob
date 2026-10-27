# ideation/ — Diseño del juego "Honor entre Ladrones"

Aquí vive **todo lo que define el juego**: ambientación, modo de juego, reglas, mecánica, balance,
configuración e investigación de apoyo. **No** contiene decisiones técnicas (esas están en `../tecnico/`).

La **fuente de verdad de las decisiones** sigue siendo `../PENDIENTES-y-Decisiones.md` (raíz); estos
documentos desarrollan el detalle de cada tema.

## Documentos

| Documento | Qué contiene |
|-----------|--------------|
| `Reglas-del-Juego.md` | **Manual del jugador por temas** (estilo reglamento de mesa): mecánica y normas. |
| `Guia-Rapida-Como-Se-Juega.md` | **Manual del jugador cronológico**: el juego desde cero, en el orden en que ocurre (reconocimiento → golpe → resultado → voto). |
| `Tematica-Honor-Entre-Ladrones.md` | Temática: pitch, glosario mecánica→tema, ciclo, roles y tono. |
| `Mecanica-Huella-Confidente.md` | Núcleo mecánico: La Bóveda, la tajada, las dos capas de huella, el confidente (el dado) y la coartada. |
| `Balance-Economia-Recompensa.md` | Matemática del balance: economía por ronda, alijo garantizado, reparto base+mérito, diana de victoria. |
| `Configuracion-Equilibrio-MVP.md` | Nº de buitres/roles por tamaño de sala (≈√N) + spec de configuración. |
| `Diales-Motor-Arranque.md` | **Valores de arranque de todos los diales de balance** (escala del botín, curva del confidente, recon→bote, reparto, bono, fases) — fuente única para `motor-reglas`; a calibrar con datos. |
| `Recon-El-Plano-Generacion.md` | El recon como **briefing generado por procedimiento** (dossier ficticio + preguntas derivadas por operadores): esquema de datos del pack #1, set de operadores (MVP + post-MVP), anti-repetición y coste. |
| `Contenido-Recon-Packs.md` | **Contenido del recon:** catálogo de **22 contextos del golpe** (banco, museo, yate…), pools de datos (universales + capa temática) y **plantillas de texto por operador**; pack #1 completo. Lo autora/amplía el subagente `contenido`. |
| `Deduccion-Sabotaje-Minijuegos-Ideacion.md` | Ideación temprana: fuentes de deducción, tablón del detective, motores de minijuego. **Parcialmente superado** (ver banners internos). |

### `investigacion/` (archivada — fundamenta pero no cambia)

| Documento | Qué contiene |
|-----------|--------------|
| `investigacion/Equilibrio-Deduccion-Social-Investigacion.md` | Evidencia académica sobre el equilibrio de los juegos de deducción social. |
| `investigacion/Competidores-Analisis.md` | Análisis de competidores y hueco de mercado. |

## Convenciones
- Al cerrar una decisión, anotarla también en `../PENDIENTES-y-Decisiones.md` (índice maestro), sin dejar contradicciones entre documentos.
- Distinguir siempre **MVP · post-MVP · mejora futura · parámetro a calibrar con datos**.
- Terminología cerrada: siempre **"coartada"** (nunca "escudo"); **Buitres** / **Honrados**; **El Perista** (sistema); **El Plano** (recon); **La Bóveda** (golpe).
- Las fórmulas pueden usar símbolos matemáticos aquí; al pasar a `../tecnico/` o a código se traducen a nombres descriptivos (ver regla en `../CLAUDE.md`).
