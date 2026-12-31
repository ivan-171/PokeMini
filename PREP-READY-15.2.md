# 15.2 — orientación antes de combatir, sin penalizar el ahorro

## Problema reproducido
Rápida Teo 1151, guardado aislado con Lucario y 6 cristales. En Chrome 320×568, cuatro compras legales. La línea de consejo real «Breloom + Ampharos, 5 ✦» queda en y494,6–531,6; el dock fijo empieza en y503,2 y oculta 28,4px de los 37px del consejo. El botón ¡COMBATIR! y509,2–561 muestra una acción sin indicar que quedan compras disponibles. Ir a tienda permite ver todo el consejo (scroll89). En prueba deliberada sin comprar, Lucario pierde turno7 contra tres rivales y la pista posterior informa correctamente de los seis cristales y Breloom por2; la acción útil se necesitaba antes, no después.

## Cambio
La misma CTA muestra debajo del título una frase contextual: una compra legal recomendada (reclutar/mejorar + nombre y coste), la posibilidad de renovar por1 cuando no hay compra legal pero sí existe posibilidad tras renovar (sin promesa), o que no hay compras y cuántos cristales pueden guardarse. La indicación cambia tras cada compra/renovación; no cobra, no compra, no bloquea combatir, no revela rival, no toca presupuesto (su dock ya tiene estado). El objetivo del botón es el mismo y la frase se anuncia como descripción accesible.

## Pruebas iniciales
5.605 estados propios en reglas clásicas/V2/V3, 3.346 compras legales (1.027 mejoras), 113 posibilidades de renovar, 2.146 sin compra (1.511 sin cristales), 1.260 equipos llenos; 16.815 etiquetas IA/local y 3.346 recomendaciones inválidas de prueba resueltas a compra legal visible. Sin mutaciones, sin entrada de rival y comparación literal de funciones motor/compra/settle, aprendizaje y presupuesto. 66 suites finales B, exit 0. Navegador A/B abajo.

## Navegador A y ajuste B
- 320, fixture inicial: hint «Puedes reclutar Breloom · 2 ✦» y537,5–549, visible a scroll0, botón y512,3–561 (48,7px), más bajo que antes (51,8px), cuatro ofertas siguen visibles. Comprar Magneton y Breloom deja 2 ✦ sin compras directas; indicación «Puedes renovar por 1 ✦». A detectó que clase genérica .reroll heredaba estilo de botón antiguo, hinchando dock a80,1px; B usa atributo de estado propio, evita colisión de CSS. Renovar deja1 y permite mejorar Breloom o Magneton; cambiar de hint a mejora, comprar Breloom lleva a 0 y «Sin cristales disponibles». En 393 aparece sin scroll ni desbordamiento; botón 46,9px. B y partidas comprobadas abajo.

## Chrome B final
- 320: inicio Breloom 2 ✦, después de comprar Magneton/Breloom (2 restantes, sin compra legal) renovar 1 ✦, después mejora Breloom 1 ✦, finalmente sin cristales. Las cuatro indicaciones y537,5–549, alto11,5; CTA 48,7px y dock61,7px invariables, ancho305 sin desplazamiento horizontal. 393 hint y822–835, CTA46,9px visible; 900 CTA50px dentro del flujo (bajo el primer viewport, como antes). No se tocó layout de escritorio.
- Rápida real: con esas compras/renovación/mejora y luego compras aconsejadas en ronda2, Teo 2–0, recarga 125 copas/1061 Elo y una victoria. Prueba separada intencionada de no comprar: el aviso no bloquea combatir, derrota 0–2, pista de 6 cristales ronda1 y 12 ronda2, recarga 87/1029 y una derrota (fixture reiniciado, no es la misma cuenta/juego de usuario). No implica que el nuevo texto mejore la tasa humana de victoria.
- Local: J1 muestra LISTO · PASAR TURNO más consejo, handoff oculta el equipo J1, J2 muestra ¡COMBATIR! y su propia recomendación. Presupuesto permanece sin nuevo hint, 0/10 y botón deshabilitado, completar 10/10 habilita sin cambios. No iPhone físico.
