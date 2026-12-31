# Editor de mazos móvil 15.4

## Diagnóstico medido 15.3 (320 × 568, Chrome, fixture aislado)
El editor funcionaba: sustituir Snorlax por Scyther, guardar y recargar preservó el mazo y el Elo1040/copas100. No era fallo de reglas. El primer mini del catálogo comenzaba en y729 (fuera de pantalla, ficha y828–872); el botón Guardar y1546–1598 tras seleccionar sustituto exigía ~1030 px de desplazamiento desde arriba. El análisis económico y de roles ocupaba espacio antes de la acción principal.

## Solución
- Análisis plegable por defecto, con resumen explícito de cuántas de las cinco tiendas iniciales permiten comprar dos minis. Los cálculos de coste, parejas y roles son idénticos y siguen disponibles.
- Capitán, cinco plazas, preajustes y selección en la parte superior; instrucciones breves y fichas explícitas; no cambia ninguna regla de selección.
- Guardar y Cancelar visibles, objetivos >=44 px, texto de estado cuando falta un mini o una sustitución está pendiente. Solo Guardar escribe.
- B conserva la apertura del análisis cuando se vuelve de Pokédex, corrección de un cierre reproducido en A. Un nuevo editor empieza plegado, sin nueva clave de guardado.
- No se cambia el motor, la IA, el equilibrio, los guardados, el mazo de partidas iniciadas ni el rival oculto.

## Candidato A: geometría inicial
320: primer mini y416,7–500,7 (312,3 px antes; visible por encima del dock y507), ficha y500,7–544,7, requiere un desplazamiento breve para verla completa. Guardar y513–561, Cancelar 515–559, ambos visibles. Slots mínimo 53,8×58,8, capitanes 90,3×78,9, presets 66,5×44. 393: primera elección y428,7–512,7 y ficha 512,7–556,7, dock y791. 900: oferta y506,4–614,4/ficha y614,4–658,4, dock y789; no overflow. A cerraba análisis al volver de Pokédex; B corrige.

## Pruebas automáticas
deck129-test: 1.287 mazos, 6.435 tiendas de inicio, 51.480 sustituciones, solo guardado explícito.
deck154-test: 2.160 estados de interfaz de J1/J2 y 0–5 minis, 1.980 bloqueados, 180 listos, 180 sustituciones pendientes, 720 análisis abiertos. Coste, roles y cálculos exactos, sin mutación de almacenamiento. 67 suites A completas. 68 B completas, exit 0.

## Candidato B (ba762437111f8925865ae852762d9ec181477deb), pruebas reales
- 320: primera elección y403,5–487,5 (325,5 px antes que 15.3), Guardar y513–561 y Cancelar y515–559, dock y507. Ficha inicial y487,5–531,5, con 24,5 px de desplazamiento para verla completa. Última ficha Umbreon después de abrir/cerrar y367,5–411,5 con dock y507, foco devuelto; accesible al final y no tapada. No overflow. 393: primera elección y415,5–499,5, ficha 499,5–543,5, dock y791. 900: primera elección y506,4–614,4, ficha614,4–658,4, dock y789. Todos los objetivos de selección y guardado medidos ≥44 px.
- Análisis abre con métricas 14 coste, 8 parejas y 5/5 tiendas; vuelve de Pokédex abierto; un nuevo editor empieza plegado. Ficha Umbreon conserva mazo y foco.
- Selección Umbreon deshabilita Guardar hasta sustituir a Snorlax; retirar Greninja 4/5 bloquea con motivo; insertar Crobat 5/5 habilita; Control aplica cinco minis y Cancelar conserva el mazo anterior.
- Cambio Snorlax→Scyther guardado y recargado, perfil Elo1040/copas100 intacto. Nueva rápida muestra Scyther en mazo y tienda; Teo Elo1156, derrota 1–2 (la prueba valida flujo, no balance), recarga 87/1029 y una sola derrota en Estadísticas. J2 cambia capitán Gardevoir/preajuste Asalto, guarda y recarga sin variar el mazo J1. Fixture de rápida en curso con mazo previo se reanudó con los cinco minis y seis cristales originales aun después de guardar nuevo preajuste Asalto.
- Motor/estadísticas byte-exactos a 15.3. No errores JS de la app observados; emulación Chrome, no iPhone físico.
