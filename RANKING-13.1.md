# PokéMini · Auditoría competitiva 13.1 (31 dic 2026)

**Resultado: mantener 13.0 desplegada mientras se valida un emparejamiento más gradual.** Se ha identificado un salto brusco al alcanzar 50 copas y una desalineación de la etiqueta Elo con los resultados de la IA. No se ha tocado motor, perfil, puntuación, guardado ni interfaz.

## Método reproducible

35.640 partidas completas (88.106 rondas) del motor publicado `roster-v3`, no resultados de jugadores reales. Dos conjuntos de semillas independientes:
- 24.840: 8.640 puntos de evaluación fija (3 políticas × 8 tramos × 3 Elo × 120 semillas); 16.200 duelos encadenados (162 trayectorias × 100).
- 10.800: 4.320 evaluaciones fijas (60 semillas/celda); 6.480 encadenadas (81 trayectorias × 80).
- Cada partida usa newRankedQuick, rankedAI, battle, settle, nextRound y recordRanked exactamente como la aplicación. Compra/colocación del jugador varía: principiante artificial compra máximo dos ofertas al azar por ronda y deja formación inicial, simple compra al azar legal hasta agotar y ordena con la regla antigua, consejo usa recomendación y ordenación actual. Tres capitanes, mazo recomendado o aleatorio, sin consultar rival oculto. No interpretarlos como niveles humanos validados. Se comprueba que no se puntúa dos veces. Inicio de trayectoria: 0 copas/Elo1000, 450/1250, 1000/1600.
- Resultado equivalente = victoria + medio empate; intervalos descriptivos bootstrap pareado por semilla. No independientes los duelos de una trayectoria. No extrapolar a partidas humanas.

## La primera barrera

Elo fijo 1100, 0→50 copas. La regla obliga Aprendiz hasta 49, luego dispara Táctico (75,8% de 120 casos principales). Los mismos seeds, capitán y fuente de mazo se usan en ambas celdas, pero la generación del rival puede cambiar al cambiar el estilo.

| Política | 0 copas | 50 copas | Cambio (IC95 pareado) | Holdout cambio (IC95) |
|---|---:|---:|---:|---:|
| Principiante | 67,5% | 29,2% | −38,3 pp [−47,5; −30] | −45,0 [−58,3; −31,7] |
| Simple | 97,5% | 71,7% | −25,8 pp [−34,2; −17,5] | −30,0 [−41,7; −18,3] |
| Consejo | 100% | 86,7% | −13,3 pp [−20; −7,5] | −11,7 [−20; −3,3] |

En el grupo principiante artificial que empieza de cero, 18/18 trayectorias principales y 9/9 holdout tienen al menos cinco derrotas seguidas; mediana 7 y 6. Empezando en 1000 copas/Elo1600 con esa política (caso de jugador que vuelve sin dominar la estrategia), mediana 44 y 54 derrotas seguidas respectivamente. No es el historial de Iván. En las mismas condiciones el perfil consejo tiene medianas de 4 y 4. Diferencia de habilidad real en esta simulación, no prueba de que todo usuario tenga ese problema.

## Progresión y calibración

| Política desde 0/1000 | Victoria equivalente 100 partidas | Últimas 20 | Copas mediana final | Elo mediana final | Holdout 80 (copas/Elo) |
|---|---:|---:|---:|---:|---:|
| Principiante | 40,61% | 36,67% | 100 | 915 | 91/932 |
| Simple | 48,97% | 38,89% | 340 | 1407 | 328/1292 |
| Consejo | 65,17% | 58,61% | 1182 | 2205 | 1039/2077 |

El Elo del oponente es el resultado de una fórmula basada en copas y Elo propio, no de una clasificación externa/calibrada. En 1500 copas y Elo1100 todos los rivales son Maestro/Elo2220, la expectativa es 0,16% y, aun así, el perfil simple obtiene 30% (35% holdout) y consejo 61,7% (60% holdout). Es un ejemplo deliberadamente hipotético de perfiles desalineados, no un rango común. Aun en trayectorias reales simuladas, desde 0/1000 el simple gana 49% frente a expectativa media 31% y consejo 65% frente a 29% (holdout 50/35 y 67/25). El valor de Elo local no equivale a Elo competitivo humano; mantenerlo intacto, estudiar la distribución de oponentes antes de cambiar fórmula o payout.

**Diversidad:** 12 nombres, 3 capitanes y solo 4 mazos rivales (12 combinaciones capitán/mazo). Repetición consecutiva de nombre 7–8% y de nombre/capitán/mazo 0,28–0,79% en trayectorias principales; no es necesario impedir repetir un nombre a toda costa. Existe un pool mayor de mazos legales ya probado: usarlo en un candidato separado, conservando el rival oculto y midiendo dificultad, no cambiar todos los mazos de golpe.

## Siguiente decisión

- Comparar suavizado de la transición de entrada y separación entre copas (progreso) y una estimación de fuerza para elegir el rival simulado. No hacer que la IA pierda deliberadamente ni inspeccionar compras actuales. No cambiar el Elo almacenado, resultado ni copas anteriores; partidas iniciadas conservan rival. Evaluar nuevas semillas, los mismos perfiles, ambos niveles iniciales avanzados y rachas, tasas por estilo, dificultad alta y progresión; exigir mejora sin trivializar el ascenso. Separar candidato de producción. Revisar si hace falta una dificultad superior real con estrategias más fuertes, no números inflados.
- Test de persistencia 10.1, 6000 resultados/rank115, 1500 duelos de equivalencia de reglas 12.8 aprobados. Página 13.0 y motor byte-exactos, no cambios de comportamiento, por eso no se publica una versión artificial de la UI.
- Scripts `rank131-study.cjs` y `rank131-report.cjs`, resultados `rank131-{7320900,8451900}.json.gz` y `rank131-summary-{main,holdout}.json`. Ejecutar `node rank131-study.cjs 7320900 120 18 100`, `node rank131-study.cjs 8451900 60 9 80` o descomprimir y pasar JSON al script de resumen.
