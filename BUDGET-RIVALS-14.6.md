# 14.6 — Rivales más variados en Presupuesto Difícil
## Objetivo
Aumentar las composiciones iniciales que puede elegir el rival automático sin volver el modo más fácil ni exagerar la dificultad. Mantener el coste exacto de 10 cristales, reglas de combate, puntuación, Elo, copas y sesiones iniciadas.

## Cinco bloques de evidencia
35.640 duelos / 83.984 rondas; semilla, pareja de orientación, tres capitanes propios y rivales, tres políticas artificiales de jugador (squad aleatorio sin ordenar, aleatorio ordenado, autocompletar y ordenar). Se repite cada contexto en cada variante. No son tasas de jugadores reales. Los nueve subgrupos jugador-capitán se usan como alarma, no como prueba de equivalencia.

1. 4.320 duelos: aumentar ruido de elección en **todas** las rondas mejora variedad, pero endurece demasiado: autocompletar 22,92→14,93% con ruido 1,5, y 8,33% al ampliar a ocho candidatos. Rechazados.
2. 5.400: variar solo primer rival reduce alteración; 1,5 elegido sobre 2,8 por menor cambio de victoria.
3. 8.640: primer holdout, efecto agregado aceptable pero pierde 10 pp el perfil autocompletar con Swampert; rechazado sin publicar.
4. 8.640: prueba 50/65/80% de primera ronda con elección variada, el resto selección original. Se elige 65% por compromiso y menor perturbación.
5. 8.640 / 20.452 rondas final: 720 semillas inéditas por perfil y dos orientaciones. Los umbrales se guardaron antes de ejecutar en `budget146-gate.txt`. Datos completos comprimidos y reproducibles.

| Perfil | Original | Candidato | Diferencia pp (IC95% bootstrap por semilla) |
|---|---:|---:|---|
| Principiante | 9,58% | 9,51% | −0,07 [−1,04; +0,90] |
| Aleatorio ordenado | 16,53% | 16,53% | 0,00 [−0,97; +1,04] |
| Autocompletar | 22,64% | 21,39% | −1,25 [−2,29; −0,21] |

Composiciones iniciales distintas **33→59**, diversidad efectiva (exp entropía) 20,1→35,1 (+74,6%); máximo repetición 180/1.440→124/1.440. Las repeticiones entre rondas también bajan (18,4→14,9%; 21,3→17,9%; 20,0→17,3%). Mayor cambio por capitán en último holdout: Swampert autocompletar −3,13pp, dentro de límite 7pp. El rendimiento desigual entre capitanes requiere estudio aparte (una composición fija de autocompletar no demuestra que un capitán esté descompensado).
 
## Implementación
Solo en nuevas partidas personalizadas contra IA, Presupuesto Difícil, y revanchas nuevas: marca `budgetAI=diverse-v1`. Elección determinista del 65% según semilla independiente; ruido inicial 1,5 en vez de 0,5. Mismo máximo cinco candidatos y misma simulación previa. A partir de que existe la formación anterior, idéntico al algoritmo original. El rival no usa formación actual oculta ni Elo. Partidas existentes sin marca, Fácil, Normal, local, Reto diario y resto de modos: original. Estadísticas Presupuesto ofrece filtro Original / Variado V1 y etiqueta de historial; no migra datos ni claves. No modifica capacidades de batalla ni puntuación; se mantiene `balanceVersion` previo.
 
## Pruebas
`node budget146-test.cjs`: 2.160 estados legado/candidato, 241 seleccionados por nueva rama, 115 rosters efectivamente cambiados; mismos oponentes que referencia y candidato, legalidad, seis flujos inicio/recarga, pelea antigua idéntica, cohorte estadística original/variada separada. `engine-budget146-reference.js` es la referencia intacta 14.5. `budget146-study.cjs` usa esta copia para reproducir los cinco bloques; `budget146-report.py` analiza JSON de `budget146-data.tar.gz`.
- 60 suites completas (regresión de reglas, ligas, copas, reto diario, tutorial, persistencia, preparación, estadísticas, recuperación); no fallos pendientes en dichas pruebas.
- Preview aislada commit 1a5bf9dd0e50d78b9aac241cdd090c52c819c88c, SHA256 c6482d927da051889454ae104cfc592a27b0ec12dcf5cd9cd727cb854813d024; Chrome 320×568/393×852: selección automática 10/10, recarga y recuperación exacta, duelo Difícil 0–2. 900×850 duelo Normal 1–2. Recarga a 320: Original 1 y Variado V1 1, ambos filtros muestran su partido exacto y el historial de Difícil marca Rival variado V1; ancho 305 sin overflow. Ambas partidas no afectan al perfil ficticio Elo1040/copas100. Partida competitiva sintética Teo (Táctico, Elo1151), seis cristales, reanudada desde preparación. Sin prueba de iPhone físico.
