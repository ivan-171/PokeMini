# Presupuesto — seguimiento de capitanes (31 dic, 14:09 CET)

**Decisión: conservar la 14.6 jugable.** Se ha identificado la causa mecánica de parte de la desventaja y una variante de equilibrio notablemente mejor en combates simétricos; todavía no pasa todos los criterios preestablecidos de dificultad en partidas completas. No cambiar el límite de aceptación después de ver resultados, ni publicar otra versión numérica sin cambio real.

## Diagnóstico reproducible
De las 720 orientaciones del holdout anterior de Normal principiante, se reconstruyeron exactamente los primeros combates (victoria y PS de ambos lados), 720 por cada variante. En los 240 equipos propios con Gardevoir, el primer pulso de cura mediano ocurre en turno 5 original vs turno 3 al curar cada dos ataques. Cura disponible antes del primer KO 63→165 de 240; 223→238 con cualquier cura; PS nominales 3235→5535 (+71,1%); excedente del máximo 300→484–502 (intervalo por curas simultáneas). En 240 equipos rivales con Gardevoir, 111→182 antes del primer KO, 3785→6180 PS nominales. Excedente se refiere al límite máximo de PS, no a curación inútil por un KO inevitable; las curas simultáneas no tienen atribución exacta por origen.
Normal principiante Gardevoir vs Lucario 16,25→41,25%, vs Swampert 32,50→52,50%, contra Gardevoir 46,25→46,25%. El problema del candidato anterior no era un único rival: adelantaba mucho el pulso, especialmente frente a otros capitanes.

## Exploración y validaciones
Se compararon frecuencia temprana/tardía, cantidades de cura intermedias, primer pulso reducido, alternancia de cantidad y PS de Swampert (42/44). Mismas 118 formaciones exactas, capitanes de ambos lados y orientación; dos muestras independientes de formaciones original/adelantada. Criterios intactos de budget147-gate.txt y adicionales fijados en budget148-gate.txt. Los datos son del motor y tres políticas artificiales de jugador, no tasas de usuarios reales.

Totales del bloque: 1.095.984 batallas fijas (280.368 y 203.904 exploratorias; 305.856 y 305.856 holdout), 247.320 partidas completas (597.996 rondas) en ocho bloques, más 1.440 reconstrucciones de primera ronda del diagnóstico y pruebas de diversidad separadas. Los nuevos candidatos de combate:
- Primer pulso de Gardevoir de 4 PS al segundo ataque, los siguientes de 5 PS cada dos ataques; Swampert 44 PS. RMS de desviaciones respecto a 50% entre distintos capitanes 14,01→4,13 pp (−70,5%) con formación original, 12,94→2,80 pp (−78,4%) con formación adelantada. Todos pares 40–60% en ambas; espejo del mismo capitán ≤3 pp.
- Primer pulso 3 PS y siguientes 5: RMS 5,58 y 4,26 pp, también pasa las pruebas fijas.
- Primer pulso al tercer ataque y luego cada dos, 6 PS: RMS 3,41 y 3,80; fija equilibrada, pero endurece Difícil autocompletar en partidas completas 19,10→10,21%.

La fuerza de la IA Difícil al buscar el mejor de cinco candidatos cambió con los nuevos parámetros. Reducir candidatos de todas las rondas deteriora variedad inicial (efectiva 9,24→7,87 para cuatro, 6,36 para tres; composición de minis sin capitán). Se descarta. Mantuvimos cinco candidatos en la primera ronda, mismos porcentajes de variedad 14.6, y probamos 3/4 candidatos únicamente tras formación previamente revelada. No utiliza datos ocultos del tablero actual. La primera validación 5→3 posteriores falló (Difícil perfil autocompletar 18,96→29,03%/29,10%, fuera de ±7 pp). El siguiente screen 5→4 posteriores y mezcla 75% cuatro/25% tres pasó a la última validación.

## Última validación independiente (1080 semillas por nivel/perfil, dos orientaciones)
58.320 duelos / 140.659 rondas. Se usa primer pulso de 4 PS y posteriores de 5 PS, Swampert 44 PS; variantes 5→4 solo rondas posteriores y mezcla posterior. Capitanes y rival equilibrados en diseño.

| Nivel y perfil | Original | 5→4 posterior | Mezcla posterior 25% |
|---|---:|---:|---:|
| Fácil principiante | 49,26 | 49,21 | 49,21 |
| Fácil simple | 66,74 | 68,29 | 68,29 |
| Fácil autocompletar | 90,23 | 90,93 | 90,93 |
| Normal principiante | 32,87 | 32,45 | 32,45 |
| Normal simple | 47,45 | 48,24 | 48,24 |
| Normal autocompletar | 66,39 | 68,66 | 68,66 |
| Difícil principiante | 9,68 | 10,56 | 10,37 |
| Difícil simple | 15,60 | 16,57 | 16,90 |
| Difícil autocompletar | 18,89 | 21,92 | 23,45 |

Tasas de victoria equivalentes; empates = 0,5. Ambos mantienen dificultad monotónica, cambios agregados máximos 3,03/4,56 pp (límite 7), pérdidas máximas de subgrupo 9,58/9,31 pp (límite 12); diversidad efectiva 9,24→9,32 (<1% mejora; 30 vs31 composiciones, máximo384/2160 vs392). Sin embargo en Normal principiante Lucario 36,25→29,17%, Gardevoir31,81→39,86%, Swampert30,56→28,33%; diferencia máximo-mínimo 5,69→11,53 pp, aumento 5,83 pp, ligeramente mayor al máximo 5 pp preestablecido. **No se aprueba publicación** en este ciclo. Es diferencia observada de simulación, no prueba de perjuicio humano ni de que el gate sea un umbral biológico; se conserva el criterio sin ajustarlo con los datos ya vistos.

En el prototipo aislado 5→4 se verificó equivalencia exacta con motor experimental para 1.440 duelos/3.295 rondas y 286 comparaciones completas de frames (mitad partidas con reglas anteriores, mitad nuevas; IA y local, guardado serializado y recarga entre rondas). La versión de producción no se ha modificado. No se hicieron pruebas nuevas de navegador de una versión candidata porque no cumplió el umbral.

## Siguiente
Cerrar temporalmente esta línea de calibración y no gastar otra ronda completa intentando superar un umbral por décimas: hay una variante muy prometedora, documentada. Próximo hito útil: Estadísticas personales, añadir comparación directa de capitanes y su contexto (mismo modo/dificultad/reglas, n, V/D/E, no mezclar con las simulaciones); detectar si el usuario puede ver qué equipos y capitanes le funcionan, sin inventar historial. Si no tiene muestra suficiente, enseñar el registro y qué falta. Probar 0/5/30/500, móvil estrecho, guardados y datos exactos. Mantener el Elo y la 14.6 en producción hasta nueva versión válida. Reabrir balance solo si hay una hipótesis nueva o evidencia de juego real.

## Archivos
budget148-specs.cjs, budget148-fixed.cjs, budget148-duels.cjs, budget148-hard.cjs, budget148-diagnostic.cjs, budget148-diversity.cjs, budget148-equivalence.cjs, budget148-report.py, budget148-gate.txt y budget148-data.tar.gz. Referencia congelada engine-budget147-reference.js. Variantes construidas en memoria, no aplicadas a código del juego. `node budget148-duels.cjs 1080 149249 base,first4later4,first4mix25` reproduce la última validación.
Prototipo guardado como engine-budget148-prototype.js, nunca importado por el juego: `node budget148-equivalence.cjs ./engine-budget148-prototype.js first4later4` reproduce la equivalencia.
