# 14.7 · Tus capitanes

Sección Capitanes en Estadísticas. Antes no existía una comparación directa: la tabla Pokémon cuenta únicamente minis desplegados. Esta vista muestra los tres capitanes incluso sin datos, victorias, derrotas, empates, número de partidas y tasa bruta (victorias/partidas, empate no es victoria), bajo los filtros seleccionados. Registros parciales excluidos; datos locales, no simulaciones ni reconstrucción.

Comparaciones por parejas: mismo modo, dificultad, reglas, esquema de rivales y cinco minis seleccionados al inicio (sin el capitán). En Presupuesto usa los 3–4 minis sin estrellas de la primera ronda, pues el mazo disponible no describe la selección. Se excluyen Reto diario y Local de comparación ponderada; sí se muestran sus cifras brutas cuando corresponde. Cada contexto de dos capitanes aporta min(nA,nB) a las dos tasas; se ocultan tasas si el peso es inferior a 5. Las tasas de cada pareja pueden referirse a muestras distintas. No se conoce toda la estrategia, rival ni formación, por lo que la comparación no es causal ni determina el mejor capitán. Un filtro de mazo exacto incluye al capitán y puede dejar una sola opción.

No se modifica el motor, IA, reglas, Elo/copas, esquema de registros o almacenamiento. La auditoría de balance anterior sigue pendiente.

Prueba stats147-test.cjs: casos sin datos, 5, 30, 500 registros sintéticos; 20.736 combinaciones de filtros con toda la agregación anterior exacta; persistencia, empates, exclusión de parciales, Simpson, separación de modos, niveles, mazos, reglas y versiones de rival; composición inicial de Presupuesto; no mutación. Fixture de navegador aislada con prefijo pm147stats-test- y exclusivamente datos inventados para la prueba.

## Pruebas a través de la interfaz
- Primera vista aislada detectó un fallo: la lista genérica intentaba filtrar el objeto comparativo de capitanes. Corregido con Array.isArray, añadido test que recorre las siete pestañas y vuelve a Capitanes en cuatro tamaños de muestra; 32 transiciones.
- Segunda vista: Chrome 320×568, 0 partidas sin tasas falsas; 5 partidas con insuficiencia explícita; 30 (10 por capitán: 30/40/30% sintéticos; 10 pares ponderados cada pareja), 500 a 900×850; 393×852 filtrar Local muestra solo J1 y desactiva dificultad, recarga restaura datos, perfil ficticio 1040/100. Sin desbordamiento horizontal (305/378/885 px de contenido).
- Tercera vista (compacta): en 320, la tabla de 30 registros va de y412 a586 tras seleccionar pestaña (antes, en muestra vacía B, y486 a678), ancho 305 sin overflow. Se suprime la evolución temporal redundante solo en Capitanes; los otros apartados la conservan. Se muestran tres filas con 174 px de altura y comparación abajo, legible con desplazamiento breve.
- Partida competitiva real operada en Chrome: reanudación de partida de prueba anterior con Teo, 6 cristales y Elo1040/copas100; dos rondas 1–0 y 2–0, resultado Elo1061/copas125. Recarga: exactamente un registro V3, Lucario 1 PJ/1 V (100%, muestra pequeña), otros sin partida; historial exacto de dos rondas. No errores JS de la app en esta última vista. No prueba en iPhone físico.

61 suites completas repetidas tras el último ajuste (suite147-final.txt), todas correctas.
