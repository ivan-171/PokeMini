# PokéMini 15.9 — aprender Clásica jugando
31 dic 2026. La auditoría 15.8 halló que en Normal Clásica un principiante que compra solo dos ofertas aleatorias y no ordena ganaba 1,4–6,5%, frente a 59,7–72,2% de una política básica que agota compras y ordena. Se investigan ambas acciones por separado, no se rebaja la IA ni se cambian Pokémon, Elo o reglas.

## Validación reproducible
Dos muestras de 216 semillas independientes de la auditoría anterior, ambas orientaciones por semilla, tres dificultades, seis políticas: 15.552 duelos terminales y 58.891 rondas, 36 empates, cero incoherencias detectadas en ocupación/coste/capacidad/resultado. Comparación de mazos de rival variados y de los presets que usa de verdad el menú personalizado; cuatro presets propios y tres capitanes por lado. Las semillas de ambos lados se emparejan por grupo; el motor se mantiene intacto. Los resultados son modelos de comportamiento, no usuarios reales ni una promesa de porcentaje de victoria.
- Principiante: dos compras aleatorias como máximo, sin ordenar.
- Dos+orden: mismas restricciones, ordenación básica del motor (no la ayuda moderna).
- Todo aleatorio: consume ofertas comprables sin orden.
- Reforzar: aplica exactamente el plan del botón, no ordena.
- Guiado: Reforzar y luego el botón Ordenar (E.playerFormation), en cada ronda.
- Simple: consume ofertas aleatorias y ordena con la regla básica.

| Set | Dificultad | Principiante | Dos+orden | Todo aleatorio | Reforzar | Guiado | Simple |
|---|---|---:|---:|---:|---:|---:|---:|
| varied | Fácil | 54.9% | 63.7% | 99.1% | 98.6% | 100.0% | 99.3% |
| varied | Normal | 3.0% | 1.9% | 67.1% | 66.9% | 92.6% | 74.0% |
| varied | Difícil | 0.9% | 0.5% | 35.4% | 41.3% | 64.9% | 40.6% |
| actualDefaults | Fácil | 62.7% | 75.9% | 98.4% | 100.0% | 100.0% | 99.3% |
| actualDefaults | Normal | 4.6% | 2.3% | 62.7% | 69.0% | 93.8% | 70.4% |
| actualDefaults | Difícil | 0.2% | 0.0% | 30.7% | 36.6% | 56.7% | 42.2% |

Normal: por semilla emparejada (dos lados agrupados) diferencia guiado vs principiante +89,6 pp en mazos variados, IC aproximado 95% [85,6;93,6], +89,1 pp en defaults [85,1;93,2]. Intervalos describen una muestra de escenarios simulados, no población humana. La transición de dos compras a todas las legalmente comprables explica una parte grande de la diferencia (3,0→67,1% y 4,6→62,7% sin ordenar). Ordenar por sí solo con dos compras no ayuda en Normal en estas muestras. Usar ambos atajos en Normal hace muy accesible el modo, pero Difícil conserva reto incluso siguiendo sugerencias (56,7–64,9%). La ayuda no obliga, no simula al rival oculto ni modifica las reglas. Las compras visibles disponibles importan más que gastar por gastar. No auto-renovar.

## Interfaz
Baseline 320×568 (305px útiles): Reforzar es visible en y414–458, pero tras comprar desaparece, dejando «No hay compras disponibles» y el CTA ¡COMBATIR! sin paso siguiente. Ordenar formación está separado arriba y solo tiene 40px de alto en esta configuración. Con la guía se aprovecha el mismo renglón y se aclara la siguiente acción: 1 Refuerza (plan y coste exacto), 2 Coloca tu equipo (puedes mover a mano u ordenar desde la tienda), 3 Combate (cristales guardados, formación libre). Se deja la tienda manual, el botón de formación original, deshacer y el CTA de combate intactos. Se entrega foco al siguiente control sin provocar scroll extra. Solo Clásica personalizada contra IA, no ranked, liga, copa, diario, academia, local ni presupuesto. Conserva la geometría, los datos de usuario y todas las acciones del juego.

Prueba VM: 14.001 estados (6.351 con compras, 5.100 con formación alternativa, 2.550 listos; tres versiones de reglas), 36 variantes de alcance, 36 partidas sintéticas con recorrido de acciones real (36 compras y 28 ordenaciones), guardado exacto y no mutación del rival/perfil. Las funciones de cálculo, acción de combate, persistencia y mazo mantienen equivalencia. Motor y módulo de estadísticas byte a byte idénticos. 

## Comprobación real (Chromium, no iPhone físico)
A: 320×568 (305px útiles) paso «1 · Refuerza» y418–462 (44px), 6→0 cristales, Snorlax/Magneton; paso 2 aparece en y302–346, foco por teclado en Ordenar, paso3 y316–346 y CTA y512–561. Tras deshacer vuelve paso2. 393 y900 con tamaños útiles correctos. Clásica Normal 3–0: segunda ronda añade Ampharos/Breloom y Magneton ★, tercera seis Pokémon, recarga 1 victoria estadística, 0 copas/1000 Elo sin cambios. En A el CTA de escritorio podía seguir fuera del viewport al enfocar con preventScroll.
B: foco se desplaza únicamente si el siguiente control queda fuera de viewport. 900 nominal (885 útiles ×850), teclado Reforzar→Ordenar con foco y573–617, Ordenar→Combatir con foco y786–836 y desplazamiento 98px; no overflow. A 393, deshacer muestra Ordenar y460–504 (44px), al ordenar enfoca Combatir y798–845 sin scroll. Tras recarga a 320, continuar mantiene tres Pokémon, formación y cero cristales exactos. Normal Clásica 3–0, 100 copas/1040 Elo preservados (perfil sintético anterior), una victoria registrada tras recargar; rápida competitiva no contiene la guía Clásica y conserva arranque con seis cristales. 42 combinaciones de viewport/posición/foco testadas automáticamente. Compras manuales y botón Ir a tienda conservados; en 320 las fichas inferiores requieren scroll. No se afirma que la mejora elimine toda la curva de aprendizaje.
