# 13.9 — reto diario

13.8 reproducida en Chrome: el botón JUGAR RETO aparecía a 800–852px en viewport 320×568, y si quedaba un reto anterior pendiente solo había un aviso al pie; había que volver a elegir manualmente su fecha. 30/12, 4 cristales guardados y reanudados, derrota tras completar 10/10; fecha correcta al volver.

13.9: CTA antes de la vista detallada del rival, umbrales de medallas antes de jugar, etiqueta de fecha en combate/resultado, fecha pendiente marcada «En curso» y acceso directo para reanudarla; cambiar de reto mantiene confirmación explícita de sustitución. Texto claro: medianoche local, últimos 7 días y reto pendiente adicional si es antiguo, sin pérdida del récord al repetir. Resultado indica siguiente umbral o logro. Motor, reglas, estadísticas y claves intactos. 

Pruebas: 366 fechas desde 31/12/2026, 43.188 combinaciones (118 por fecha) con formación automática, todas alcanzan oro, mínimo 4 combinaciones ganadoras/118 (3,39%), umbral oro 11–75%; no implica habilidad real. 6 zonas (UTC, Zurich, Mexico City, Buenos Aires, Tokyo, Auckland) medianoche/año nuevo, bisiesto y ventana antigua; medallas idempotentes, oro preservado ante derrota posterior, ranking 1040/100 intacto. 53 suites aprobadas.

Chrome preview SHA e24d591b9e3fbf351f4d26bc06ec0ca370dd3df36dbbe48b3838c34dba939ea1 exacta: 320×568 CTA 473–525 vs 800–852, scroll0; al existir pendiente, acceso directo 473–517 y cambiar de reto 524–576 (8px fuera; reanudar prioritario). 30/12 compra Greninja 3/10, recarga, acceso directo restaura 3/10, oro 42% y derrota 0% conserva 3/3 y dos intentos. 393×852 oro del 31/12 47%, dos fechas/6 medallas/2 oros tras recarga 900×850. Rápida guardada Teo1151, ronda1/6 cristales intactos, Elo1040/copas100. No iPhone físico.
