# 15.1 — resultados de estadísticas antes que filtros

## Diagnóstico
Chromium 320×568 (ancho efectivo305), fixture sintético de 30 partidas: cabecera y64,8–170,8, selectores y170,8–253,1, filtros avanzados y307,1–352,1, resumen y360,1–440,1, 7 pestañas y440,1–542,3. La evolución ocupaba y542,3–674,3, la primera fila Pokémon y734,2–798,2; exige al menos 230px de desplazamiento para verla entera. Con 5 o 500 registros (437 contra IA), primera fila y676–740. Con 0, mensaje de datos insuficientes debajo del primer viewport. Capitanes: primera fila absoluta y594,4 con la misma muestra. No había desbordamiento horizontal ni pestañas fuera de la cuadrícula: no es necesario rediseñarlas.

## Cambio
- Resumen numérico inmediatamente tras cabecera; cabecera móvil más breve y sin descripción redundante. Filtros en detalle plegable nativo con resumen completo visible de modo, nivel, reglas, versión de rivales y mazo específico si activos. Todos los filtros anteriores disponibles y estado abierto preservado al cambiar valores/pestaña; restablecer en un toque, no modifica historial.
- Evolución pasa a su propia octava pestaña (dos filas de cuatro, misma altura táctil) conservando la misma comparación de periodos exacta, advertencias y mínimos; otros informes ya no muestran este bloque repetido antes de sus datos. Local explica por qué no se ajusta tendencia contra IA. Datos, método, reglas y guardados intactos.

## Pruebas iniciales
507 escenarios UI con 0/5/30/500, modo/nivel/reglas/versión de rivales/mazo, 3.549 pestañas de resultados idénticas a 15.0, 507 evoluciones idénticas (salvo mensaje local explícito), 507 resúmenes de alcance, 3.549 estados de filtros cerrados, 4 reset completos y sin escritura de estadísticas. Regresión de 20.736 contextos de agregación/32 transiciones previas superada. 65 suites finales B, exit 0. Navegador A/B y medición comparativa abajo.

## Primera prueba Chrome A y corrección B
- 320, 30 partidas: resumen y126,7–192,1, filtros plegados y192,1–240,5, ocho pestañas y242,5–342,7; primera fila y402,5–466,5 (−331,7px respecto a 14.7/15.0), dos filas completas visibles, ancho305 sin overflow. La pestaña Evolución reproduce 27%→40%, +13pp y 15 pares ponderados como antes. 393 anterior y740–804; escritorio900 y725,1–789,1.
- Rápida Táctico, V3, Adaptativo V2, Gardevoir en 30 registros: 10 partidas 40% (4/5/1). A mostró completo el mazo en la cabecera plegada, sin recorte. Al escoger versión clásica (0 registros) y cerrar directamente el details, el restablecimiento exterior no aparecía hasta rerender. B coloca una única acción Restablecer inmediatamente bajo los filtros vacíos, visible tanto al abrir/cerrar, y sube fuente de alcance de 10 a 11px. Si hay resultados, el botón sigue dentro del detalle. Test VM verifica ubicación/unicidad.

## Chrome B final
- 320: filtros y192,1–238,8 (46,7px alto), las ocho pestañas y243,8–343,9 con objetivos 64,75×44/50,2px; ancho 305 sin overflow. Con 5/30/500, fila Pokémon y403,8–467,8; 30 mejora −330,4px respecto a la referencia, 5/500 −272,2px. Cero: nota de datos y351,9–367,5. A393, 30 primer resultado y409,6–473,6 (−330,4); a900 y470,3–534,3 (−254,8). Font de alcance 11, caption default una línea, visible completo.
- 30 registros filtrados por Rápida/Táctico/V3/Adaptativo V2/Gardevoir → 10, 40% (4/5/1). Los seis nombres del mazo llegan completos en cuatro líneas plegadas, sin exceso horizontal. Reglas Clásicas → 0, Cerrar mantiene único Restablecer visible y247,8–291,8 (44px), click devuelve 30 y todos los filtros. Evolución 27→40%, +13pp, 15 pares; solo aparece en su pestaña. Historial 500: 437 IA, 30→60 fichas al pedir más; Local 63, 24/33/6 y evolución no aplicable. Pruebas con fixtures sintéticos, no datos del jugador.
- Rápida real en Chromium desde guardado aislado: Teo 2–0, 100→125 copas, 1040→1061 Elo, recarga y una fila exacta de victoria, sin duplicado. No iPhone físico. Motor, almacenamiento, esquema y cálculo de estadísticas intactos.
