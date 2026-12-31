# PokéMini 13.2 · Emparejamiento competitivo gradual

## Qué cambia

Solo nuevas partidas rápidas con roster V3. Una transición progresiva de dificultad (0–1500 copas) pondera las copas y Elo local. A partir de tres duelos completados con dificultad y resultado válidos, se ajusta la estimación de fuerza mediante un modelo logístico regularizado sobre hasta 20 resultados recientes. No utiliza equipo actual, compras, semilla de combate ni resultado futuro. La fuerza se selecciona una sola vez cuando empieza el duelo; la IA de cada nivel juega exactamente con las reglas anteriores. Se asigna al rival una puntuación local relacionada con su estilo. En preparación se muestra nivel y Elo, nunca su equipo. El modo personalizado, Copa, Liga y Diario conservan su lógica.

Se mantiene fórmula de Elo (K=32) y copas, valores guardados, claves, historial y rival de partidas ya iniciadas. Las ganancias futuras pueden diferir porque los rivales y sus valores de Elo local difieren. No es un sistema de Elo calibrado contra humanos, ni una garantía de victoria. Las partidas nuevas llevan `adaptive-v1`; estadísticas condicionan asociaciones de compra también a ese esquema sin alterar registros anteriores.

## Validación

92.880 BO3 / 229.217 rondas con motor real, no partidas humanas.
- Exploración: 43.200 (10.800 por alternativa) Original, transición gradual, gradual adaptativa con regularización 2 y 6. 4.320 estados fijos + 6.480 cronológicos por alternativa.
- Holdout independiente: 49.680 (24.840 cada uno original y candidato 2), 8.640 estados fijos + 16.200 duelos encadenados por alternativa. Tres políticas artificiales de juego, tres capitanes, mazo recomendado o aleatorio, nueve grupos de arranque/habilidad, 18 trayectorias de 100 combates en cada grupo; mismo seed y orden de políticas entre variantes. El rival seleccionado puede diferir en mazo/capitán, intencionadamente. La unidad de bootstrap es semilla para estados fijos y trayectoria para rachas/progresión.
- La política principiante compra 2 ofertas por turno máximo y no ordena; simple agota compras al azar y ordena; consejo usa la ayuda de compra y colocación. No son mediciones de jugadores.

### El salto a 50 copas desaparece casi por completo

Elo fijo 1100, perfiles sin historial (120 seeds independientes/celda).

| Política | Original: 0→50 copas | Candidato: 0→50 copas | Desnivel candidato IC95 |
|---|---:|---:|---:|
| Principiante | 67,50→30,83% | 64,17→57,50% | −6,67 pp [−11,67;−2,50] |
| Simple | 97,50→75,42% | 94,17→90,83% | −3,33 [−7,50;0] |
| Consejo | 100→86,67% | 99,17→96,67% | −2,50 [−5,83;0] |

### Rachas y progresión en holdout

| Perfil/arranque copas | Victoria anterior→nueva | Mediana peor racha de derrotas | Copas finales medianas |
|---|---:|---:|---:|
| Principiante 0 | 41→53,50% | 6→4 | 95→250 |
| Principiante 450 | 27,33→47,78% | 18→5 | 95→261 |
| Principiante 1000 | 8,28→38,78% | 36→15 | 72→329 |
| Simple 0 | 49,06→59,56% | 5→4 | 289→385 |
| Simple 450 | 37,58→52,42% | 7→5 | 494→480 |
| Simple 1000 | 30,72→43,53% | 11→6 | 919→596 |
| Consejo 0 | 64,42→67,75% | 4→4 | 1133→978 |
| Consejo 450 | 57,81→62,83% | 4→4 | 1335→1125 |
| Consejo 1000 | 55,36→59,61% | 4→4 | 1546→1455 |

Principiante desde cero: +12,5 pp victoria IC95 [11,78;13,17]; peor racha media −1,78 duelos [−2,61;−1]. Desde 1000, +30,50 [29,72;31,28] y peor racha media −28,83 [−36,83;−21,17], no elimina todo reto ni garantiza recuperación en 15 partidas. Perfil consejo desde 1000: 72% de rivales Maestro durante 100 duelos y tasa media 59,61%; progreso final mediano 1455, no evolución inflada aunque gana algo más. Las copas del perfil simple avanzado caen más debido a diferencias de rival y expectativa, coherente con que rivales más fáciles pagan menos. Aún hay sesgo de calibración local; no cambiar fórmula de puntos a ciegas.

### Reproducción

`python rank132-candidates.py` parte del motor publicado 13.0 en `engine-rank132-reference.js`. Para cada etiqueta base/smooth/adapt2/adapt6, ejecutar `RANK_ENGINE=./engine-rank132-[reference|smooth|adapt2|adapt6] RANK_TAG=... node rank132-study.cjs 9200300 60 9 80`; holdout base/adapt2 con argumentos 10311000 120 18 100. `node rank132-compare.cjs 9200300` y `node rank132-compare.cjs 10311000 base adapt2`. Raw comprimido y comparaciones JSON.

### Compatibilidad

5.000 perfiles, 10.000 creaciones legacy/V2 exactamente iguales, 5.000 V3 exactamente equivalentes al candidato salvo etiqueta; 400 partidas V3 antiguas jugadas con resultados, eventos, y puntuación idénticos al motor 13.0, incluso al reabrir el perfil. 1.000 resultados nuevos, duplicados rechazados, validación de historial malformado y estadísticas. El algoritmo no lee estado actual del tablero ni altera guardados.

Chrome (320×568, 393×852, 900×850, no iPhone físico) confirmó una partida V3 anterior contra Teo/Aprendiz/Elo1024, victoria 2–0, 100→120 copas, Elo1040→1055 con la fórmula original. Recarga conserva el resultado. Nueva rápida contra Vera/Aprendiz/Elo849, compra Snorlax/Magneton, recarga conserva formación, presupuesto y rival; segunda ronda conserva el mismo rival, victoria 2–0, 120→134 copas y Elo1055→1062. Recarga y estadísticas: exactamente dos registros con datos completos V3 en perfil aislado. Todos los 45 conjuntos anteriores y rank132-test aprobados (46 suites).
