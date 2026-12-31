# PokéMini · Auditoría de equilibrio 12.7 (31 diciembre 2026)

**Decisión:** conservar 12.6 en producción; preparar cambios selectivos de estadísticas como reglas futuras versionadas, sin modificar ninguna partida empezada. No se ha registrado juego humano ni empleado datos personales.

## Método
- 32 pares de minis del mismo coste (2, 3 o 4); los 13 minis cubiertos. Cada contexto sustituye exactamente un nombre en la misma plaza de un mazo de cinco, mismo resto, mismo capitán, rival, semilla, dificultad y ambas orientaciones; el jugador usa consejo y formación de 12.6, el rival IA de nivel 0–4. El efecto es de ofertar ese mini en el mazo bajo esta política, no de comprarlo obligatoriamente. Resultados: victoria=1, empate=0,5.
- Calibración: 180 contextos por par (23.040 duelos BO3 y 69.120 combates de composición fija). Validación independiente: 360 contextos por par (46.080 duelos BO3 y 138.240 combates de composición fija). Total: 69.120 duelos completos y 207.360 combates adicionales. Los escenarios por nivel y capitán se estratifican; los fijos también por estrellas (0–2), otros minis (1–4), cuántos son de primera línea y tres colocaciones (actual, clásica y sustitución misma casilla). La sustitución en misma casilla usa como referencia el primer mini del par en su formación optimizada; es una prueba de sensibilidad asimétrica, no un estimador de ventaja intrínseca. No se obliga a idéntica composición comprada en el BO3: los efectos de política, compra y formación son parte del resultado.
- Intervalos aproximados IC95 por contexto (ambas orientaciones promediadas); no independientes entre pares. Los agregados de mini ponderan igual a sus pares de mismo coste y agrupan incertidumbre por semilla. Son descriptivos; 32 pares y 13 minis, no usar significación nominal como prueba aislada. Como comprobación conservadora de 13 medias de BO3, los IC simultáneos aproximados con z=2,89 siguen excluyendo cero para Magneton/Breloom, Greninja, Crobat, Ampharos y Scyther; no se atribuye causalidad fuera del simulador.
- Estos no son porcentajes de victoria de usuarios reales ni una recomendación universal. No se comparan indiscriminadamente unidades de costes/roles distintos.

## Validación independiente
Los valores son diferencias en puntos porcentuales respecto a sustituir por otro mini del mismo coste (positivo favorece al nombrado), IC95 nominal en duelos completos.

| Mini | Coste | BO3, IC95 | Formación actual | Clásica | Misma casilla |
|---|---:|---:|---:|---:|---:|
| Magneton | 2 | 12.50 [8.46; 16.54] | 11.46 | 7.64 | 1.11 |
| Breloom | 2 | -12.50 [-16.54; -8.46] | -11.46 | -7.64 | -1.11 |
| Greninja | 3 | 7.44 [5.21; 9.67] | 7.40 | 7.55 | 8.43 |
| Crobat | 3 | 5.34 [3.44; 7.24] | 11.12 | 9.70 | 9.43 |
| Sylveon | 3 | 3.37 [1.40; 5.34] | 1.13 | 1.10 | 3.17 |
| Arcanine | 3 | 3.25 [1.21; 5.29] | 3.07 | 1.69 | 4.05 |
| Absol | 3 | -3.59 [-5.81; -1.37] | -6.11 | -4.04 | -8.45 |
| Umbreon | 3 | -3.99 [-6.19; -1.78] | -5.88 | -5.93 | -12.37 |
| Ampharos | 3 | -5.54 [-7.50; -3.57] | -9.25 | -10.19 | -7.45 |
| Scyther | 3 | -6.29 [-8.87; -3.71] | -1.48 | 0.12 | 3.18 |
| Mamoswine | 4 | 2.78 [0.02; 5.54] | -3.33 | 3.19 | 0.59 |
| Snorlax | 4 | -0.69 [-3.43; 2.04] | -7.95 | -6.49 | -4.51 |
| Lapras | 4 | -2.08 [-5.53; 1.36] | 11.28 | 3.30 | 3.92 |

- Magneton supera a Breloom por 12,5 pp en el BO3 (77,92% vs 65,42% victorias equivalentes), con frecuencias de incorporación similares: 91,81% vs 93,06%. Diferencia +11,46 pp con formación actual; en misma casilla +1,11 pp, inconcluso. El valor observado incluye rol, compras y colocación; no prueba que Breloom deba tener idéntico poder en todos los contextos. Diferencia más visible en niveles difíciles/experto/maestro (23,61/18,75/15,97 pp); Fácil 0 y Normal 4,17.
- Greninja y Crobat superan en media a sus compañeros de coste 3, pero Crobat destaca más en composición fija que en el BO3 (+11,1 vs +5,3); la velocidad y estrellas requieren estudiar una corrección pequeña, no moderación brusca. Ampharos tiene -5,5 en BO3 y -9,2 en composición fija; Umbreon -4,0/-5,9 y -12,4 misma casilla. Scyther -6,3 en BO3, +3,2 misma casilla; inspeccionar cuándo el comprador lo prioriza, no subir daño por tasa bruta.
- El coste 4 no muestra una señal robusta de BO3: Snorlax -0,7, Mamoswine +2,8, Lapras -2,1. Lapras fuerte en composición fija no implica que deba reducirse en duelos completos.

## Candidatos exploratorios, no producción
120 contextos por par, reutilizando semillas de exploración. 58 combinaciones variante/par (27.840 duelos y 83.520 combates fijos, incluyendo 19 comparaciones base que repiten una parte de la calibración); se comparan las mismas parejas, no validación independiente de cambios. Valor medio del sujeto frente a pares en BO3 y formación actual.

| Variante | BO3 base → ensayo | Formación actual base → ensayo |
|---|---:|---:|
| breloomHP {"hp":18} | -15.83 → -11.67 | -14.58 → -5.42 |
| breloomAtk {"atk":5} | -15.83 → -15.42 | -14.58 → -10.42 |
| breloomBoth {"hp":17,"atk":5} | -15.83 → -7.92 | -14.58 → -6.25 |
| magnetonHP {"hp":11} | 15.83 → 14.58 | 14.58 → 15.00 |
| crobatHP {"hp":13} | 1.31 → -0.48 | 13.72 → 10.00 |
| ampharosHP {"hp":22} | -4.46 → -6.13 | -11.22 → -10.21 |
| ampharosAtk {"atk":5} | -4.46 → -2.38 | -11.22 → -5.21 |
| umbreonHP {"hp":29} | -3.04 → 3.69 | -7.32 → -4.82 |
| umbreonAtk {"atk":4} | -3.04 → 3.39 | -7.32 → -6.31 |

Próxima: confirmar Breloom +2 PS/+1 daño y +3 PS separadamente, Ampharos +1 daño, Umbreon +2 y +4 PS, Crobat -1/-2 PS solo si reduce ventaja fija sin dañarlo excesivamente en BO3. Nuevas semillas, estrategias alternativas (manual aproximada, IA vs IA, consejo), comparaciones pareadas por contexto y composición; evaluar combinaciones, capitanes y dificultad general. Sin cambio si aparece otro dominante o si no se preserva el equilibrio longitudinal. Versionar estadísticas además de economía (no cambiar globales); continuar partidas y temporadas existentes con su tabla exacta.

## Reproducibilidad
Node: mini-balance127.cjs 812400 180 y 918900 360; mini-balance127-summary.cjs; mini-balance127-candidates.cjs 812400 120; mini-balance127-test.cjs. 17.312 comprobaciones de contextos, más estratos y centrado de agregados. Engine y HTML de 12.6 idénticos; índice live verificado SHA256 d5913a668b559afae2ffbcea444d65b68eb79adb3ffa606f1a5241824131a7c5.
