# PokéMini 12.9 — Auditoría de construcción
Motor V3 de producción sin modificaciones. Se compararon los cuatro mazos existentes, cinco alternativas exploratorias y mazo aleatorio, contra tres capitanes rivales y cinco niveles, con dos políticas propias (consejo+ordenación y compra aleatoria legal+ordenación clásica), usando la misma semilla y rival para todas las alternativas y ambas orientaciones. Los empates cuentan como 0,5. 200 contextos de calibración por capitán/alternativa (12.000 BO3); 600 nuevos contextos por capitán/alternativa de validación (19.200 BO3). La alternativa mejor en calibración se conservó en holdout, junto a los cuatro presets y aleatorio. IC95 de las diferencias pareadas por contexto (aprox. normal; descriptivo sin corrección por múltiples comparaciones). No son resultados humanos ni estimaciones de probabilidad para un usuario concreto.

| Capitán | Equilibrado | Asalto | Control | Elemental | Aleatorio | Alternativa |
|---|---:|---:|---:|---:|---:|---:|
| Lucario | 77,75% | 73,38% | 66,25% | 67,38% | 68,17% | — |
| Gardevoir | 58,08% | 49,83% | 54,00% | 61,50% | 50,50% | — |
| Swampert | 73,17% | 61,33% | 55,83% | 66,92% | 60,42% | Apoyo 76,38% |

Equilibrado frente a aleatorio: Lucario +9,58 pp [5,80;13,36], Gardevoir +7,58 [3,29;11,87], Swampert +12,75 [8,63;16,87]. Elemental Gardevoir frente a aleatorio +11,0 [6,87;15,13] pero contra Equilibrado +3,42 [-0,94;7,77]. Apoyo Swampert frente a Equilibrado +3,21 [-0,74;7,15], no concluyente. Se mantienen los cuatro presets originales, sin recomendar la nueva alternativa como superior. Sugerencia opcional de partida inicial según capitán, identificada como simulación, no historial personal.

La tienda inicial tiene cuatro de los cinco minis; se cuentan las cinco composiciones posibles (sin asumir que las cinco tengan exactamente idéntica frecuencia PRNG), y el número de parejas que cuestan hasta 6 cristales. No significa que una pareja sea tácticamente óptima. El coste total de minis no es el coste de entrada a una partida. No se toca el mazo guardado al consultar, sustituir o cancelar; solo se guarda explícitamente. No se consulta el rival oculto. Partidas activas, motor, Elo y copas intactos.

Prueba exhaustiva 1287 mazos legales, 6435 tiendas posibles y 51480 sustituciones legales; pruebas de deshacer/cancelar, mazos separados y guardado explícito.

Validaciones: 44 suites completas. Chrome a 320/393/900 px: sustituir Snorlax por Crobat (coste 14→13, parejas 8→10); ficha, retorno de Pokédex, cambio a Gardevoir y guardar; cancelar sustitución posterior; recarga confirma selección. Rápida nueva con ese mazo: 2–1, Elo 1040→1056, copas 100→121, y un registro V3 en estadísticas, recarga exacta en perfil aislado. No iPhone físico.
