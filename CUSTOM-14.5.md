# Auditoría 14.5 — dificultad de combate personalizado
31 de diciembre de 2026. El juego sigue en 14.4; no se modifican las reglas.
## Metodología
Motor exacto 14.4, SHA256 f60b172681dade2235241cada221c49f1fc6295be9b6b14b31833dbd401e604a. Personalizado Una ronda (1 victoria, máximo 3), Clásica (3, máximo 9) con roster-v3; Presupuesto (2, máximo 5) conserva su balance legacy. IA real de cada modalidad; capitán y mazo enemigo tal como startMatch. Se compara cada nivel con los mismos contextos: tres capitanes propios, tres rivales y cuatro mazos, ambas orientaciones; invertir el lado es una prueba de sensibilidad (la interfaz IA usa lado 1), no una segunda muestra independiente. Semillas disjuntas predefinidas 14503001/180, 14573001/360. Puntuación victoria=1, empate=.5, derrota=0. IC bootstrap descriptivo por contexto, 2500 remuestreos. Perfiles artificiales, no telemetría humana:
- principiante: máximo dos compras aleatorias legales por ronda, sin ordenar; presupuesto composición legal aleatoria y posiciones aleatorias;
- simple: compra legal aleatoria hasta agotar ofertas asequibles, organiza; presupuesto composición legal aleatoria ordenada;
- consejo: compras según tacticalAdvice hasta agotar, playerFormation; presupuesto Completar equipo + ordenar. Sin renovación. Presupuesto conserva formación entre rondas, no reoptimiza con el rival.
Exploración 9720 duelos/23436 rondas; holdout 19440/46470; factorial clásico independiente 10800/40584. Total 39960 duelos, 110490 rondas. No se consultan posiciones actuales ocultas.
## Holdout: % victoria equivalente
| Modalidad/perfil | Fácil | Normal | Difícil |
|---|---:|---:|---:|
| Una ronda principiante |80.69|48.06|37.08|
| Una ronda simple |80.42|55.28|42.36|
| Una ronda consejo |91.39|72.64|61.67|
| Clásica principiante |64.03|5.83|0.69|
| Clásica simple |99.86|70.42|36.25|
| Clásica consejo |100|90.42|54.17|
| Presupuesto principiante |50.28|31.81|10.69|
| Presupuesto simple |64.72|47.36|13.54|
| Presupuesto consejo |86.81|63.19|20.00|
Todos los saltos de nivel son monotónicos en los nueve cruces, intervalos pareados negativos. Principiante clásico Normal primera ronda 50.35%, duelo 5.83% (IC 3.61–8.19), última ronda 5.83%. Exploración 3.06%. El perfil limitado pierde progresivamente frente a inversión acumulada; no prueba que una persona tenga ese porcentaje.
## Factorial clásico independiente: aislar compras y colocación
360 contextos x ambas orientaciones x cinco perfiles x tres niveles. Normal:
- Límite 2 sin ordenar 3.47%, saldo medio final 6.39.
- Límite 2 + ordenar 3.75% (delta +0.28pp IC -2.08,+2.64), saldo 6.61.
- Todas las compras sin ordenar 65.42% (+61.94pp IC +57.08,+66.67), saldo 3.33.
- Todas + ordenar 69.17%, saldo 3.32.
- Consejo + ordenar 90.97%, saldo 2.24.
Esto identifica el mecanismo en estos perfiles: comprar más es mucho más importante que ordenar cuando se acumulan cristales. No justifica rebajar toda la IA Normal: el juego simple ya gana ~70% y consejo ~90%.
## Variedad y dificultad
Presupuesto Difícil: 30 composiciones de primera ronda (incluido capitán) frente a 209 Normal y 234 Fácil, en 720 observaciones por perfil; máximo 102/720 misma composición (Breloom/Greninja/Magneton/Scyther/Swampert). Consejo +20% de victoria Difícil frente a 63.19% Normal, rival concentra equipos. Diferencia de capitanes en Normal presupuesto consejo Lucario 77.92%, Gardevoir 49.58%, Swampert 62.08%; descriptivo, no ajuste de balance aún. Una ronda Difícil permite 61.67% consejo. No se puede equiparar dificultad entre reglas por una sola tasa.
## Próxima iteración con criterios verificables
Primero probar mejora opcional del ciclo de compra de Clásica, visible antes de COMBATIR: saldo y compras legales disponibles, acción explícita que aplique recomendaciones hasta no comprar nada más, sin renovar ni gastar automáticamente al pulsar combate. Sin bloquear decisiones legítimas de ahorrar ni tocar reglas, progresión, Elo y copas. Validar qué consigue un uso limitado a una vez, en distintos momentos, con holdout independiente. Presupuesto Difícil: estudiar variedad de IA (pool de candidatos más amplio/diverso sin mirar equipo oculto), comparar fuerza y variedad antes de cambiar reglas; si cambio, versionar rival para partidas futuras, retener IA antigua en partidas guardadas. No modificar Rápida competitiva.
## Reproducibilidad
custom145-study.cjs (genera JSON de los dos conjuntos; campos nuevos de saldo no afectan a simulaciones anteriores), custom145-factor.cjs, custom145-report.py, custom145-report.txt, custom145-factor-report.py, custom145-factor.txt y datos comprimidos custom145-data.tar.gz. Las tasas se refieren a políticas artificiales predefinidas; las dos orientaciones se agrupan por contexto en los IC.
