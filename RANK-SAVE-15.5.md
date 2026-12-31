# Copia portátil de rango 15.5

## Diagnóstico medido 15.4 (fixture sintético en Chrome 320×568)
- Pantalla Progreso: sección copia y774–1049, input y883–983 y Generar/Restaurar y983–1049, al menos 481 px de desplazamiento aun sin duelos detallados. Generar selecciona correctamente 145 caracteres del JSON v1; no existía Copiar directo.
- Error reproducido: texto inválido, copia anterior y restauración en partida rápida en curso devolvían mensaje correcto y no cambiaban rango, pero la página se reconstruía arriba, borraba el texto pegado y dejaba el mensaje fuera de pantalla. No era corrupción del guardado sino fricción de recuperación.

## Solución
- Acceso «Copia de Elo y copas» desde el resumen de rango y salto al panel. Resumen numérico actual, explicación exacta del alcance: solo rank (Elo, copas y hasta 20 duelos disponibles), no otros modos, mazos ni historial analítico.
- Generar copia selecciona la cadena; Copiar mi rango usa portapapeles en la acción del usuario o conserva selección manual si no disponible.
- Restaurar mantiene la entrada exacta después de rechazar, cancelar, confirmar o fallo de guardado, y deja el resultado y el campo en pantalla; B lleva foco al mensaje y limpia avisos que ya no corresponden tras editar/generar; el de fallo de almacenamiento permanece hasta reintento exitoso.
- Validación, confirmación, guardas de partida activa/copia anterior, formato v1, recuperación de respaldo, guardado y motor sin cambios. No sincronización ni servidor.

## Pruebas automáticas
ranksave155-test.cjs: 576 casos, 72 restauraciones explícitas aceptadas (mismo/nuevo), 288 rechazos, 36 cancelaciones, 72 fallos y reintentos de escritura (perfil/respaldo), 108 copias (portapapeles ok/no disponible/rechazado). Tres historiales reales simulados, 12 semillas nuevas; valores exportados y guardados exactos, otras claves intactas y el código rechazado retenido. Comparación literal de 11 funciones clave. 68 suites A, 69 B completas, exit 0.

## A (b500f7efaa5f572feb1904e44d36fb0fee99f4bf)
320 acceso y297,9–341,9, 279×44; panel tras salto y253–554, campos y402–502, tres botones y506–554. Código de 20 duelos 3468 caracteres, copiado y pegado exacto en navegador; selección completa. Inválido y copia antigua conservan texto y mensaje visible (y366–394 y350–394), rango 1040/100. Cancelación conserva 1040/100; aceptación sintética explícita 1060/125/3, recarga exacta. Partida en curso guard y código intacto, sin diálogo. 393/900 sin overflow, botones ≥48. Detectado estado de mensaje anterior tras generar un código nuevo: B lo corrige y conserva advertencia de almacenamiento pendiente.

## B (df6fab852720a284bed807f9e00834a1507f333d): verificación final navegador
- 320 acceso y297,9–341,9 (279×44), salto al panel y253,3–554. Rechazo inválido mantiene 'bad code', foco en #rankRestoreStatus y366–394, input y402–502 y botones y506–554. Corregir texto elimina aviso obsoleto; generar tras rechazo antiguo limpia el previo. Copiar rango: 145 bytes seleccionados y portapapeles exacto, estado 1040/100/2.
- Código antiguo conservado 143 chars y mensaje y350–394; importe de mismo rango confirmado (1040/100 exactos); cancelación de nuevo código 1060/125 preserva ambos código y saldo antiguo; aceptar explícitamente restaura 1060/125/3 y recarga exacta. Importación con partida activa rechazada sin confirmación y mantiene código completo, estado y seis cristales. Nada de guardados reales.
- Historial sintético de 20 duelos, incluso todos desplegados: acceso directo y297,9–341,9, código 3468 chars y 20 filas exactas, portapapeles exacto. 393 panel y529–835, botones 112,7×48; 900 y543–833, botones193,3×48. 320 botones91,7×48. No overflow, no iPhone físico.
- Rápida real en fixture tras rechazo por partida activa: compras Magneton/Breloom, renovar y mejorar, secuencia 1–0/1–1/2–1 Teo, código exportado exacto 1061/125/3 con una fila nueva de rival Teo Elo1151 y score [2,1]. Recarga 1061/125; Estadísticas una partida, 1V/0D, ninguna puntuación duplicada. Motor/stats exactos; sin errores JS de la app observados.
