# Academia 13.5 – enseñar las reglas que se juegan

## Hallazgos
La Academia aún utilizaba las reglas originales, mientras las nuevas rápidas usan roster-v3. Con 256 semillas por alternativa y por lado (12.288 simulaciones totales entre ambas economías) las seis lecciones originales discriminaban perfectamente con el balance legado. Al usar las reglas vigentes, ambas opciones de la sexta ganaban. En la lección 2, la comparación «4 cristales» dejaba de ser del mismo coste (la estrella cuesta 1, no 4); y con el motor V3, la quinta tenía un solo objetivo de Terremoto en ambas formaciones, contradiciendo el texto.
No son estimaciones de victoria de una partida real: son escenarios fijos preparados para enseñar decisiones.

## Correcciones
- Seis lecciones con roster-v3 y economía vigente, sin tocar las reglas de las partidas. Los escenarios legacy siguen accesibles por API y se comparan byte-equivalentes con engine-135-reference.js.
- Lección 2: dos mejoras a 1 cristal cada una frente a un Breloom por 2. Mismo total y equipo inicial; en este contexto gana mejorar a Snorlax y Magneton. No afirmar que mejorar siempre es mejor.
- Lección 5: mismo equipo (Lucario, Umbreon, Greninja) separado o junto, un objetivo por Terremoto frente a dos en el combate fijo.
- Lección 6: mismo rival y refuerzos de coste 3; posiciones corregidas para que control sea una elección con consecuencia. Onda Trueno retrasa a Swampert en pulso 5 y gana Ampharos.
- La comparación muestra PS propios y del enemigo, resultado y mismo azar; probar la otra formación ejecuta el combate en un toque; al terminar se puede regresar a la lección, conservando el progreso. Las seis marcas existentes se conservan; no se reinician copas, Elo, estadísticas, ni partidas.

## Método
Candidatos de estrellas: variar capitán, frente, tirador, rival con una estrella/2 estrellas o una unidad adicional, y comparar gastar 2 cristales en dos minis existentes o Breloom. Candidatos de control: explorar posiciones sin solapamiento y enfrentamientos con Swampert. Resultados de cribado en academy135-stars-candidates.json y academy135-candidates.json. Para Terremoto, comprobar eventos reales contra el texto y elegir escenario con diferencia en número de blancos. Validación independiente: cada alternativa de cada lección, ambas orientaciones con 1.024 seeds (24.576 combates), 100% de la alternativa correcta ganadora y de la incorrecta perdedora en cada escenario. Archivo academy135-validation.json y prueba academy135-test.cjs. Se verifican coste total, legalidad, PS de mejora y eventos de Onda Trueno, Colmillo Hielo y Terremoto. No extrapolar a partidas aleatorias.
48 suites anteriores y nueva suite; repetidas las pruebas dirigidas tras la corrección de scroll y CTA.

## Comprobación de navegador
Preview final c9eb8483664e4d460e285ae970db09c0dfd06882, Pages exacta SHA256 d2c6a468d59823fd88a06cdae3f8312eecdb1d6f8697a6bb397b1a2e8bb14443. Chrome 320×568, 393×852 y 900×850. En primera vista de prueba, tras tocar «Probar la otra formación» el tablero tenía top −30, scroll 168; se corrigió y segunda vista deja scroll0 y tablero top138–399. CTA Academia 496–540 de 568 (antes 660–712), CTA de ronda normal 525–570, 2,4px fuera vs 19px antes, totalmente accionable. Las seis lecciones se recorrieron en navegador; éxito de estrella 18% vs 0%, alternativa 0% vs 9%; área 38% vs 0%, junta 0% vs 25%; control 11% vs 0%, Arcanine 0% vs 4%. Al jugar la mala alternativa no pierde marca; progreso 4/6 en una sesión, luego un fixture separado con partida activa permitió 2 lecciones y reanudar Teo1151 con el mismo equipo y 6 cristales. Tras perder primera ronda y avanzar, seguía Elo1040/copas100, partida ronda2 0–1 y 0 partidas finalizadas nuevas en Estadísticas. No se usó un iPhone físico.
