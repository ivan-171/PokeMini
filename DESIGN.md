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
