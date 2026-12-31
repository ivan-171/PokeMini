# Candidato 14.8 — daño efectivo y legibilidad

Objetivo: mostrar simultáneamente el daño real en PS y el KO, sin tapar la afiliación, las estrellas ni la salud de cada mini. No cambia motor, economía, definición de impacto, tiempos ni almacenamiento.

## Diagnóstico
- 900 combates registrados, 21.327 turnos, 39.915 objetivos impactados; 5.764 KO ocultaban el delta efectivo cuando la insignia era solo KO.
- 1.880 efectos de retraso, 5.517 curaciones, 3.352 efectos mixtos, 12.800 turnos con múltiples objetivos.
- Fixture 1 a 320×568 (ancho efectivo 305, tablero 218): todas las seis insignias interceptaban la marca de bando (15,8–57,37 px²) y dos la de estrella (132,34 y 56,06 px²). A 393 y 900, el impacto de Lucario aún se solapaba con estrella (11,27 px²).
- Se preservan los PS efectivos: el registro identifica daño nominal del ataque, la etiqueta del tablero mide el cambio neto real al contacto. En caso de KO se muestran ambos −PS y KO.
- B separó las insignias, pero a 320 la marca lateral tocaba los PS; C la redujo y comprobó seis impactos sin ese cruce, aunque dos estrellas ★2 todavía pisaban un texto de PS de cinco caracteres (11,63 y 11,77 px²). D conserva tipos de letra y libera espacio lateral en 320.

## Pruebas automáticas
- 600 combates, 14.800 turnos, 182.208 marcadores y 23.148 KO; semántica y resultado idénticos a 14.7. 1.200 combates de feedback119 y 800 de HUD134; 62 suites en B/C. Repetición final de D: 62 suites, exit 0.
- Fixture 4 se construye con un equipo válido con estrellas y frame simulado por el motor. Los fixtures son estados aislados, no partidas continuas.
- D superó la regresión final y las pruebas de navegador; candidato autorizado para desplegar.

## Comprobaciones D en Chrome
- 320×568, fixture 4 y fixture 1, seis etiquetas por cada caso, todas sin solapes medidos con estrella, salud, bando, entre estos tres, ni desbordamiento de celda. Fixture 4 también 393×852 y 900×850, cero cruces; incluye Snorlax ★2 50/53, 53/53, −10 KO Lucario, −2 KO Breloom, +3, 0 y retraso.
- Partida competitiva real iniciada desde guardado de prueba, Teo 1151: primera ronda pausa a ½× en turno 1, conserva los seis PS al cambiar a 3× pausado, continúa y gana; segunda ronda 2–0, +25 copas y +21 Elo. Recarga: 125 copas y 1061 Elo, exactamente una partida registrada, 1 V/0 D. No tocar datos reales de Iván.
- D candidato: cd663de321f2bfa7fa85bac12d904abc65b6759e; SHA index f0d7f0e0ba9167f56f47266a2875bf5d563f376c1a80ee9435d6930a45ddcc61. La preview es aislada de los guardados públicos.
- Fixtures 2 y 3 D a 320: otros 12 impactos con cero intersecciones y sin desbordamiento, total 24 impactos en cuatro escenarios estrechos.
