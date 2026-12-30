# PokéMini 1.0
Proyecto fan no oficial inspirado en el autobattler de Supercell. Implementación independiente: sprites Pokémon de PokeAPI (generación V cuando disponible; base para posteriores), reglas, motor y presentación propios. No contiene archivos de Clash Mini.

## Bucle
- Arena 5×6 con tres filas de despliegue. Capitán gratis, tienda común de cuatro ofertas aleatorias y 6 cristales por ronda (saldo máximo 12).
- Compra unidades y repite compra para mejorar hasta dos estrellas. Recoloca o intercambia todas las unidades antes de decidir.
- Al iniciar, el motor ejecuta desplazamientos y ataques automáticos simultáneos. Habilidades de curación, daño extra, control, y ataques a varios rivales. 44 ticks como límite. Gana quien elimine al rival o conserve la mayor proporción de PS. Tres victorias, máximo nueve rondas.
- Dos jugadores con traspaso de pantalla y preparación secreta o tres niveles de IA. La IA difícil simula contra la formación humana **de la ronda anterior**, nunca la actual.
- Partidas guardadas localmente; animación de combate pausable y se puede saltar.
- Primera prueba matemática: 1.950 partidas completas y 99 auditorías de fotogramas. No son resultados humanos ni garantía de balance óptimo.
- En parejas de héroes IA normal: Lucario/Gardevoir 197/203, Gardevoir/Swampert 204/196, Swampert/Lucario 201/199. En espejo normal 187/189/24. Normal contra fácil 204/46; difícil frente a normal 63/37.
- Fuente de inspiración de mecánicas generales: https://supercell.com/en/news/clash-mini-reaches-beta-more-clash-news/7563/

## 2.0 — Pokédex de arena
- Guía visual de 12 Pokémon, filtros, fichas individuales con vida/daño/alcance/rapidez y representación del intervalo de la habilidad. Información disponible incluso antes de comprar, sin modificar cristales. Tutorial reducido a tres pasos.
- Sprites recortados de su lienzo transparente para que las criaturas sean más legibles. Se preserva imagen original/pixel art.
- Motor intacto y clave de guardado v1 intacta.

## 3.0 — Estrategias
- Cada nueva partida permite llevar cinco minis elegidos de los nueve. La tienda y sus rerolls solo ofrecen esos cinco; cada jugador local puede editar su escuadrón. Tres presets ilustrativos: equilibrado, asalto y control; cambios persistentes. Los guardados previos sin deck continúan con sus nueve posibles minis, sin forzar reinicio.
- Se redujo el daño básico de Scyther de 4 a 3 tras detectar que el preset de asalto dominaba a las demás composiciones. Presets ajustados con simulaciones; los cruces tienen contrapartidas y aún habrá combinaciones humanas distintas.
- 1.800 partidas de prueba entre presets y 1.950 regresiones, más auditoría de 99 combates fotograma a fotograma.

## 4.0 — Copa y palmarés
- Copa de cinco rivales con escuadrones y arenas diferenciadas, dificultad ascendente. Fácil ofrece dos revanchas, Normal una y Difícil ninguna. Las cinco victorias dan una copa; se conservan resultados y rival siguiente aunque se cierre el navegador.
- Historial de las últimas veinte partidas, victorias ante IA, copas y duelos locales. Un mismo encuentro solo se cuenta una vez, aunque se recargue. No hay moneda real ni bonus de fuerza acumulada.
- Animación de desplazamiento entre casillas interpolada, respetando movimiento reducido del sistema. Paleta individual por escenario.
- 360 copas completas de simulación, con una IA Normal actuando como jugador: 48/120 títulos en Fácil, 17/120 Normal, 3/120 Difícil. No son resultados humanos. Pruebas de derrota, revancha, reanudación, cinco rivales y registro idempotente.

## 4.1 — Combate legible
- Motor y equilibrio intactos: representación de los mismos fotogramas simultáneos de V4.0. Flechas animadas por bando, proyectiles, embestida cuerpo a cuerpo, destello de impacto, curación verde, efecto especial punteado. Número de PS encima de cada objetivo y KO visible en el turno del impacto.
- Registro visual de cada par atacante/objetivo, ataque o habilidad, y daño/curación nominal. Tocarlo pausa y aísla ese ataque; tocarlo otra vez restaura todos los efectos. Velocidades ½× / 1× / 3×, paso atrás/adelante, repetición y salto. Los ataques simultáneos se agrupan sin alterar HP o resultado; daño nominal puede incluir exceso sobre los PS restantes o curación que exceda el máximo.
- Claves de guardado y palmarés originales conservadas; preview con guardado de prueba separado. Modo movimiento reducido sin animaciones pero con flechas y números estáticos.
- Validación: 500 batallas comparadas fotograma a fotograma con el motor V4.0, 18.963 eventos exactos agrupados en 18.697 efectos, 1.379 curaciones, 3.454 efectos sobre KO, 4.822 especiales; 1.950 partidas de regresión, 1.800 cruces de mazos y 360 copas. Vista previa aislada jugada en Chrome: ronda con cinco flechas y aislamiento de una, restauración de todas, paso/KO/especial/repetición sin modificar marcador, partida IA completa 3–0 y duelo local con traspaso oculto y recarga. Chromium local no ejecutable; no se ha probado físicamente en iPhone.

## 4.2 — Identidad de ataques
- 12 animaciones de habilidades distintas (Esfera Aural, pulso curativo, Terremoto, Tajo Doble, Descanso, Shuriken de Agua, Onda Trueno, Colmillo Hielo, Deseo, Espora, Chispa y Golpe Bajo); ocho patrones básicos. Efectos gráficos propios inspirados en los movimientos Pokémon, no animaciones oficiales extraídas. Cada flecha conserva el color del bando y el elemento se identifica por forma y color.
- La ficha de cada Pokémon incluye una demostración que utiliza el mismo renderizador que la batalla y se puede repetir. Las reglas, cálculos, guardados y equipos no cambian.
- Validación: 12 especiales y 20 tipos gráficos; 11.987 cues verificados; comparación de 500 batallas con V4.0 (18.963 eventos exactos). En Chrome se abrieron y repitieron las 12 fichas; ronda real con Greninja, Ampharos y Lucario frente a Swampert, incluyendo Shuriken, Onda Trueno, ataques básicos, KO, paso adelante/atrás y final 1–0. No se ha probado físicamente en iPhone.

## 4.3 — Combate claro y pantalla móvil
- El modo Claro muestra cada ataque sucesivamente dentro del mismo turno; una habilidad con varios objetivos sigue unida. No modifica simultaneidad del motor, PS, KO, ni puntuación. Se destacan atacante y objetivo, se ven todos los PS y arriba se explica el nombre de la habilidad, quién ataca a quién, importe nominal y posición dentro de la secuencia. Todos conserva la reproducción simultánea. 3× reproduce todos los efectos; pausa, foco manual, retroceso y saltar siguen disponibles.
- Preferencia de claridad guardada por separado, sin cambiar claves de partida, mazos o copa. Controles de al menos 44×44 px, dos filas compactas; en 320×568 se reduce el tablero para que no sea necesario buscar Pausa o Saltar desplazándose.
- 600 combates, 13.604 frames, 23.842 efectos, 7.018 turnos con varias secuencias y 84 grupos de habilidad con múltiples objetivos. Todos los eventos aparecen exactamente una vez. 500 batallas exactas vs V4.0, 1.950 de regresión, 1.800 cruces de mazos, 360 copas.
- Chrome, viewport dentro de iframe de 320×568, 390×730 y 393×852: sin desbordamiento horizontal, botones mínimo 44 px y controles terminando antes de y=543,696,746 respectivamente; primer pase detectó recorte de la segunda fila en 320, corregido y comprobado. Se observaron cuatro efectos simultáneos aislados, foco manual 1 de 2 y restauración, Esfera Aural/Onda Trueno/Chispa, KO, recarga del guardado de prueba, replay/salto sin variar marcador; partida completa 3–1. No se probó un iPhone físico.

## 4.4 — Informe táctico al final de ronda
- El resultado y el botón de siguiente ronda aparecen antes de los controles de repetición y el registro detallado. «Ver equipo» abre una tabla de ambos bandos, con sprites, PS restantes/KO, daño y curación nominales y número de habilidades especiales activadas, junto a las sumas del equipo. El informe se calcula desde los fotogramas guardados, no a partir de otra simulación. No atribuye un KO a un atacante único ni confunde daño nominal con daño efectivo.
- 600 combates, 24.295 eventos: 90.529 puntos de daño y 12.791 de curación nominales conciliados exactamente, PS y supervivientes coinciden y los frames no se alteran. Regresiones de 500 batallas exactas, 12 especiales y 600 secuencias. Chrome: Gardevoir, Snorlax y Magneton produjeron 81 daño, 21 curación; rival 95 daño, 0 curación. Informe idéntico tras recargar, cabía a 320×568 sin desbordamiento horizontal, también verificado a 393×852; partida completa 3–1 con hasta seis miembros y consultas en cuatro rondas. Sin prueba física de iPhone.

## 4.5 — Simetría del tablero
Se detectó un desempate vertical no rotado cuando dos movimientos tienen igual distancia: la prioridad horizontal ya se invertía para el lado rival, pero la vertical no. 4.5 añade el desempate vertical simétrico. Sin cambiar estadísticas, precio, habilidades ni ofertas. Los fotogramas de rondas guardadas quedan intactos; las futuras rondas usan la nueva regla.
- Dos matrices de 16.200 partidos (9 arquetipos, 45 cruces, 180 semillas y ambas orientaciones) con IA Normal: diferencia media firmada de puntos de la identidad A entre lado 0 y 1 pasó de −5,7 a +0,3 puntos porcentuales. No equivale a sesgo nulo en cada enfrentamiento. El control de formaciones idénticas (4.500 partidos antes y 4.500 después) permitió aislar el fallo: Gardevoir/asalto pasó de 0/497/3 (victorias abajo/arriba/empates) a 145/137/218. En los nueve espejos, discrepancia absoluta final de victorias entre lados inferior a 8 puntos porcentuales.
- 1.950 partidos de regresión, 99 auditorías de fotogramas, 1.800 cruces de mazos, 360 copas, 600 informes y 600 secuencias; no se esperan resultados idénticos a 4.0 si se activa el cambio de movimiento. La facilidad de la Copa cambia: una IA Normal simulada gana 58/120 fácil, 33/120 normal, 5/120 difícil, frente a 48/17/3 previamente. No ajustamos dificultad aún.
- Chrome en vista móvil 393×852: duel local con formaciones iguales de Gardevoir, Magneton y Ampharos produjo empate 0–0, 95 de daño nominal y 30 de cura por bando; se verificó traspaso oculto, recarga antes de revelar el segundo equipo, informe de ambos lados y nuevo duelo IA completo 2–3. No se probó iPhone físico.

## 4.6 — Animaciones pixel art con licencia MIT
- Arte de efectos: Pixelfx (Patch / Hugo Duprez), commit 5294518ce7c72e48b6100a744596e0acf57f2826, créditos y licencia en PIXELFX_LICENSE.txt. Atlas de 23 efectos derivados de sus fotogramas RGBA seleccionados; sin tipografía de la galería. Adaptaciones cromáticas por elemento, sin afirmar que sean efectos oficiales Pokémon.
- En vez de pictogramas SVG, animaciones raster de impacto/proyectil, sincronizadas con el atacante y el receptor. La estela es secundaria. Armonía cromática de la superficie de combate y contraste para displays de teléfono.
- Vista Clara y Todos renderizan los mismos eventos 4.5. Las pausas conservan un fotograma representativo, la opción de movimiento reducido no anima. No cambia motor, daño, reglas ni guardados.
- Prueba automatizada: 24 rutas de ataques básicos y especiales, atlas SVG, fotogramas estáticos y animados; 500 regresiones exactas, 600 simulaciones de playback y 600 informes, 12 poderes en navegador de prueba.
- Revisión 4.6c: prueba visual detectó desbordamiento de atlas en 4.6b; cada fotograma ahora usa un recorte SVG explícito. Se verificó con partida guardada en 393×852 y 320×568, ronda nueva en 390×730, partida completa de cinco rondas contra IA (salto/3×, clics reales). No se verificó el iPhone físico.

## 4.6.1 — Resolución de daño y KO
Iván detectó impactos sobre sprites ya caídos. El combate resulta simultáneo por tick, pero la reproducción de 4.6 mostraba los PS finales antes de presentar cada golpe. En 1.400 simulaciones se reprodujeron 4.841 bajas con varios impactos en el mismo tick y 0 eventos de ataque/curación contra o desde Pokémon muertos en el tick previo. Ahora reproducción (incluida revisión manual) muestra posiciones/PS previos durante ataques, luego resuelve todos a la vez; 0 efectos al mostrar un KO, desaparece en el turno siguiente, y no se reproduce el último proyectil al terminar o saltar. El registro marca KO una vez por objetivo y solo al cierre. El motor de combate, reglas y claves de guardado no cambian.
Validaciones: 5.000 combates comparados exactamente con 4.6, 133.835 ticks, 324.709 eventos, 37.851 KO, 15.576 casos de múltiples golpes sobre objetivo que cae, 21.282 ataques de unidades que caen en el mismo turno; 0 actores/objetivos previamente muertos. En Chrome: Greninja con 3 PS durante Onda Trueno (−4), a 0 y 0 efectos al resolver; dos impactos de Greninja separados correctamente; 60 muestras de reproducción automática 3× en 320 px (25 con efectos, 3 con KO, 0 simultáneos). 500 regresiones exactas, 600 de reproducción, 600 de informe y 24 rutas visuales.
