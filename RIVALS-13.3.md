# PokéMini 13.3 · Rivales variados sin cambiar la curva de dificultad

## Pregunta y criterio
La 13.2 eliminó el salto de dificultad de las 50 copas, pero cuatro mazos de rival suponían solo 12 combinaciones capitán/mazo. Queremos que cada encuentro sorprenda sin alterar las reglas, el Elo, la progresión o la habilidad del rival durante el combate.

## Diseño
- Base: selección de dificultad, capitán, Elo, nombre y mazo de 13.2.
- Variante vecina: un mini sustituido por otro de **idéntico coste y clase de alcance (cuerpo a cuerpo/distancia)**, o preset original; conservar orden de los otros cuatro. 32 mazos legales y 96 combinaciones capitán/mazo. No se mira el equipo del jugador, historial de compras, ni futuro; sorteo independiente a partir de semilla de partida, antes de combatir.
- Amplia: pool aleatorio de 476 mazos legales equilibrados por construcción de jugador.
- Híbrida: 65% vecina/35% amplia.
- Preparadas políticas artificiales principiante (máximo dos compras, selección aleatoria de legales), simple (compras legales aleatorias y ordenar), consejo (consejo y formación propia); tres capitanes, alternar mazo propio y aleatorio. Todas las compras, IA, rondas y puntos con motor 13.2. No es comportamiento de jugadores reales. Comparación de estilos fijos en semillas idénticas; luego trayectorias usando emparejamiento adaptativo y Elo real del código sin intervenir en ellas.

## Exploración y validación independiente
Semilla inicial 9311000: 360 semillas × 3 políticas × 5 estilos × 4 variantes = 21.600 BO3 / 52.747 rondas. Base 49,67% victoria equivalente, vecina 51,43% (+1,76 pp), amplia 53,37% (+3,70), híbrida 51,56% (+1,89). Amplia altera composición, corte de coste y sube cinco puntos en estilos altos. Vecina preserva exactamente coste y número de melees; se elige para holdout conservador.

Semilla 9478300: 480 semillas × 3 políticas × 5 estilos × 2 variantes = 14.400 BO3 / 35.211 rondas. Base 48,38%, vecina 48,65% (+0,27 pp; IC95 bootstrap agrupado por semilla [−0,91;+1,40]). No demuestra igualdad matemática, pero el efecto global es pequeño. Por estilo base→vecina: Aprendiz 87,78→87,15; Táctico 54,86→55,42; Experto 39,17→40,69; Élite 32,50→31,94; Maestro 27,57→28,02. Todos los cambios absolutos <1,6 pp en estilos agregados; por política, principiante +0,33, simple +1,02, consejo −0,54. El mayor cambio en cruce política/estilo es consejo Élite −3,54 pp con IC amplio [−7,92;+0,42]. No exagerar precisión de subgrupos.

Trayectorias independientes: 12 perfiles por política × tres puntos iniciales × 80 partidas × 2 variantes = 17.280 BO3 / 43.270 rondas. Total de estudios 53.280 BO3 / 131.228 rondas. Mediana 4→30 mazos distintos por trayectoria; tasa media de repetir inmediatamente el mismo mazo 26,27%→1,16%. Principiante desde cero mediana victoria 53,8→53,8% y peor racha 4,5→4; desde 450, 7→5,5; desde 1000, 13,5→12. Consejo desde 1000 sigue 79,4% de duelos Maestro (mediana), 58,1% victoria y 1421,5 copas finales (base 60%, 1469,5). Efecto pequeño, no trivializa ascenso. El número de perfiles por grupo es limitado; no inferir resultados reales.

## Implementación
Solo **nuevas** rápidas V3: adaptive-v2. adaptive-v1, V2, clásicas, personalizado, liga, copa y diario se mantienen. El mazo rival se genera antes del duelo, queda en el propio guardado y no se revela en preparación. Variantes de mismo coste y clase, no alterar stats de unidades, tienda, IA, algoritmo de rating ni claves de guardado. Historial de partidas y datos personales separados por esquema para asociaciones de compra. El Elo y las copas ya ganados no cambian. Pruebas contra 13.2: 20.000 creaciones, 32 mazos/96 combinaciones; misma semilla reproduce exactamente rating, estilo, capitán, nombre y mazo propio; cambiar jugador no cambia rival. 400 partidas 13.2 reanudadas con 1.020 rondas exactas; 1.000 resultados idempotentes, puntuaciones y stats.

## Verificación de interfaz
47 suites de regresión correctas. Preview aislada en GitHub Pages commit 0c87b67f5dbe6078359f971d1fff1b1824329794, SHA256 913093c08b4d84553c4309c7946f861dca59dcf8296dc031977769a2ee20bcea. Fixture sintética mismo Teo (Táctico, Elo 1151), mazo base control con cambio Sylveon→Crobat, no aparece en la preparación. Chrome 320×568, 393×852 y 900×850: compra/ordenación y recarga conservadas, rival fijo; victoria 2–1 tras perder primera, 100→125 copas y Elo1040→1061, recarga conservada y una sola partida V3 en estadísticas. La IA no compró el mini cambiado en esta partida, por lo que su presencia en la baraja se verifica mediante la prueba automatizada (no por el tablero). Sin prueba en iPhone físico.
