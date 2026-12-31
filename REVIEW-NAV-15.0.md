# 15.0 — volver de un ataque aislado al turno

## Problema medido en 14.9
Chrome 320×568, ancho efectivo305: al abrir ataque de Magneton a Swampert en turno7 (fixture real de motor), el panel está en y155–189, los controles de reproducción en y521–618; Seguir y la fila seleccionada y1054–1098 quedan fuera de pantalla. Para volver a tocar la fila y salir sin avanzar hacen falta al menos 530px de desplazamiento. A 393×852, la fila seleccionada queda en y1159–1203, 351px fuera de la altura. Además tras abrir el foco mediante tecla/click el foco del DOM queda en body. No existía salida superior ni tecla Escape en revisión.

## Cambio
Botón Cerrar directamente en el detalle, área táctil mínima 44×44, sin botón nuevo en reproducción normal. El foco de teclado se sitúa allí al abrir; Escape cierra el detalle, excepto si hay diálogo abierto (primero cierra el diálogo) o conflicto de guardado. Cerrar conserva el número de turno y lo muestra resuelto, como la salida previa tocando de nuevo la fila. Al salir el foco pasa al indicador de turno sin desplazamiento; se anuncia aria-pressed en la fila de ataque. Sin mutar partida, economía, marcador, motor, estadísticas, secuencia de reproducción ni guardado.

## Pruebas automáticas
672 casos de selección y vuelta, 448 índices inválidos, 96 aperturas, 128 cierres, 64 cambios de foco (subconjunto), Escape normal y prioridad del diálogo/rechazo por conflicto. Comparación literal de funciones de impactos y temporizadores con 14.9. Regresión de 46.826 focos y bandos 14.9 supera. 64 suites completas, exit 0. Navegador A verificado abajo.

## Navegador A
- 320×568, mismo foco: Cerrar y159–203, 44×44, visible; toda la franja y155–207, 52px (18px más), sin desbordamiento horizontal. Un toque cierra sin scroll (0→0), estado de turno 7 antes/después, Swampert 0/40 y −2 KO visibles de nuevo. Enter abre y la fila aria-pressed true; Escape cierra y vuelve a false. Foco DOM en Cerrar al abrir, en indicador de turno al cerrar. En el fixture con nombre de rival de dos líneas, Seguir queda 10px parcialmente fuera de pantalla tras cierre, no se reduce el tablero para evitar volver a pisar indicadores.
- 393×852: Cerrar 48×44 y180–224, visible; primer Escape con Reglas abiertas cierra solo diálogo; segundo vuelve al turno; 900×850 igual con Space sobre Cerrar; scroll 0→0 en ambos tamaños.
- Rápida Teo desde guardado de prueba 1040/100: turno1, pausa ½×, foco del golpe a Lucario, cierre visible y138–183, Seguir y514–558 totalmente visible después de cerrar. Lucario 20/30 (−10) reaparece, turno1 intacto; 3× y reanuda. 2–0, 125/1061. Reabre última ronda, enfoca último golpe, Enter sobre Cerrar, Seguir deshabilitado y Ver resultado disponible; vuelve al resultado y recarga. Una sola victoria registrada, 125/1061 sin doble premio. No iPhone físico.
