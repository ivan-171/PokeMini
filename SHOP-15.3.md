# Tienda móvil: zonas independientes (15.3)

## Diagnóstico (15.2, navegador, fixture sintético aislado)
- 320 × 568: las cuatro fichas `infoPin` medían 24 × 24 px y se superponían por completo al botón de compra (576 px² cada una); compra 67,25 × 91–103 px. Las ofertas iniciales terminaban en y=490,6, dock empezaba en y=506,3.
- 393 × 852: 29 × 29 px, 841 px² de solape cada una; compra 88,75 × 110,3. La consulta exacta no consumía cristales: no se reprodujo una compra accidental, el riesgo era el tamaño del objetivo.

## Solución
Dos botones hermanos, claramente diferenciados: tocar el retrato/nombre y el indicador i abre ficha; tocar el precio con Comprar/Mejorar ejecuta la compra explícita. Mantiene el coste, estado, ganancia, función y causa de bloqueo. Ficha disponible aun sin cristales; compra desactivada con motivo legible. No se toca el motor, economía, fixture real, almacenamiento, formación, presupuesto ni rival oculto. No se añade una pantalla intermedia de confirmación.

A: 44 px en ambos objetivos, cero solapamiento/overflow a 320/393/900; primera fila de ofertas 93,8 px a320, y387,8–481,6, dock y506,3. A 393 y900 tenía sprite algo pequeño; B aumenta el espacio de retrato (48/56 px) y la legibilidad del botón deshabilitado. A compra, renovación, mejora, 0 cristales, recarga y retorno de ficha sin gasto ni pérdida de foco probados. 

## Regresión
Test shop153-test.cjs: 16.260 ofertas (9.114 bloqueadas, 7.146 legales, 42 mejoras), 3.384 estados vacíos, 1.200 de una oferta, tres versiones de reglas. Verifica los dos botones, elegibilidad, coste, motivos, atributos aria, subtítulo exacto, estado sin mutar y funciones esenciales idénticas. 66 suites en A completadas; B 67 suites finales completadas exit 0.

## Verificación visual B (commit aislado 5169739d49e4ca6e59feedbea51c5f20872d7442)
- 320: fila 97,8 px y387,8–485,6 (5 px antes que 15.2), dock y506,3. Fichas 67,25×48 y compra 67,25×49,8. 4, 1 y 0 ofertas sin solape; tienda vacía 92 px; sin desplazamiento obligatorio en fixture inicial. Compra bloqueada/activa conserva ≥44 px. Tras abrir/cerrar, foco vuelve a la ficha y cristales intactos; el navegador desplaza la ficha a la vista al devolver el foco.
- 393: ficha 88,75×56 y compra 88,75×44; fila 100 px, antes ~110,3. 900: ficha 145,5×56 y compra 145,5×44. Sin solape o desbordamiento en los tres tamaños.
- Rápida real: ficha sin gasto, compras Magneton/Breloom 6→2 ✦, renovar 2→1, mejora Breloom 1→0, consulta de Greninja inasequible y recarga conservan estado. Partida Teo 2–1, Elo 1040→1061/copas 100→125, recarga y Estadísticas muestran una partida/una victoria.
- Local J1: ficha Snorlax 6✦ intactos, compra 4✦ deja 2, paso a J2 oculta la formación de J1. Presupuesto: 13 fichas originales, 0/10 no combate, completar 10/10 habilita combate. Navegador emulado, no físico; no errores de la aplicación observados.
- Balance, motor, estadísticas y claves de almacenamiento intactos.
