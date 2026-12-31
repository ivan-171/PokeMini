# Presupuesto — auditoría 14.7 (31 de diciembre)
**Decisión: no cambiar la versión jugable 14.6 aún.** Existe una desventaja comprobada de Gardevoir y una opción prometedora para restaurar el equilibrio, pero todavía falla una parte del control de dificultad real. El trabajo no modifica el motor, las estadísticas ni los guardados publicados.

## Pregunta y pruebas
En 14.6 el mismo perfil que pulsaba Completar equipo obtuvo resultados muy diferentes por capitán. Se separó la fuerza del capitán del equipo que le asignaba el botón, la formación, el lado y el rival. El motor de referencia se conserva en `engine-budget147-reference.js` (SHA256 f19f033b2955d0d3b9956abbdcccb20e626dab0cc0908c1ddfec8a2dca5c4470).
Todos los 118 rosters legales de 10 cristales, 3 capitanes por lado, intercambio de orientación, empate=0,5. El conjunto simétrico cruza cada roster propio con los 118 posibles rivales (una semilla por combinación, ambas orientaciones; no son observaciones humanas independientes). Comparación con misma composición exacta usando 32 semillas por equipo, y muestra separada para comparar colocar tiradores a una fila del frente frente a formación original. Se emplean perfiles artificiales de juego, no jugadores reales.

| Prueba | Combates |
|---|---:|
| Formación propia original/adelantada contra rival original | 101.952 |
| Cruce completo simétrico, dos formaciones | 501.264 |
| Mismos minis, dos formaciones, 32 semillas | 135.936 |
| Exploración cambios Gardevoir, 7 variantes | 178.416 |
| Exploración combinaciones, 9 variantes | 229.392 |
| Holdout independiente simétrico, 3 variantes × 2 formaciones | 611.712 |
| **Total batallas fijas** | **1.758.672** |
| Duelo completo de recomendaciones | 7.200 (17.135 rondas) |
| Holdout completo de candidatos | 19.440 (47.082 rondas) |

## El problema no es solamente autocompletar
Victoria equivalente en cruce completo original (fila propia, columna rival):
| Capitán | Lucario | Gardevoir | Swampert | Media |
|---|---:|---:|---:|---:|
| Lucario | 49,98% | 68,82% | 59,95% | 59,58% |
| Gardevoir | 31,26% | 49,98% | 40,65% | 40,63% |
| Swampert | 40,06% | 59,23% | 50,06% | 49,79% |

Formación adelantada aplicada simétricamente: medias 58,62/41,34/49,97%. Con los mismos minis exactos: original 63,69/42,11/44,20%, adelantada 62,36/40,18/47,46%. Por tanto la diferencia entre capitanes persiste con composición igual y no es una propiedad exclusiva del equipo recomendado.
El botón Completar equipo, con los tres capitanes, elige Scyther, Breloom, Magneton, Arcanine. En Chrome 320×568 (preview aislado de 14.6) se verificó la misma selección con Gardevoir, 10/10 y 4/4 minis, ordenación, 0–2 en Difícil, 27 PS iniciales y Pulso Cura en turno 5. Elo 1040/copas 100 ficticios intactos. Una partida de navegador no es prueba de equilibrio por sí sola. No iPhone físico.

## No arreglarlo haciendo que el botón gane
Se ordenaron rosters de la muestra de formación y se eligió el primero por capitán con datos de calibración. Los tres seleccionados fueron Greninja/Mamoswine/Arcanine (Lucario), Greninja/Breloom/Magneton/Absol (Gardevoir), Greninja/Sylveon/Breloom/Magneton (Swampert). En semillas nuevas, con tiradores una fila más cerca:
| Nivel | Capitán | Autocompletar original | Equipo recomendado y formación adelantada |
|---|---|---:|---:|
| Normal | Lucario | 78,33% | 100,00% |
| Normal | Gardevoir | 48,75% | 90,42% |
| Normal | Swampert | 63,33% | 98,33% |
| Difícil | Lucario | 36,67% | 84,58% |
| Difícil | Gardevoir | 5,83% | 73,75% |
| Difícil | Swampert | 22,50% | 76,67% |

No se implementa este botón de victoria casi automática; elevaría Normal a dificultad prácticamente nula para ese perfil. La composición y posición son decisiones jugables.

## Candidatos y criterio congelado
Primera exploración: cambiar los PS, ataque, curación o frecuencia de Gardevoir. Mejoraron los candidatos curación de 7 cada 3 golpes y curación de 5 cada 2 golpes. El último desplazaba la desventaja hacia Swampert. Se combinaron en una segunda muestra con Swampert 44 PS o 5 de daño y con pequeños cambios de Lucario. Los dos candidatos más fuertes pasaron al holdout, sin ver sus resultados previamente. Gates en `budget147-gate.txt`. 
| Holdout simétrico | RMS diferencia pares respecto a 50% original | Gardevoir cura cada 2 + Swampert 44 PS | Gardevoir cura cada 2 + Swampert 5 ataque |
|---|---:|---:|---:|
| Formación original | 13,75 pp | 2,99 pp | 3,61 pp |
| Formación adelantada | 12,16 pp | 2,17 pp | 1,86 pp |
Los dos pasan gate fijo: reducción ≥35%, todos pares 40–60% y espejo de mismo capitán a ≤3pp. Prefiero provisionalmente 44 PS, conserva la identidad de tanque y da mejor resultado con formación original; no está publicado.

## Dificultad de partidas completas: aún no se puede desplegar
Holdout de 360 semillas por nivel/perfil, los 9 enfrentamientos de capitanes representados, orientación ida y vuelta. Difícil usa la variedad 14.6. Sin información oculta. Diferencias a nivel agregado en el candidato 44 PS, todas dentro de 7pp:
- Principiante Fácil 48,47→49,31%, Normal 30,56→34,03%, Difícil 11,04→9,86%.
- Simple Fácil 66,39→67,78%, Normal 48,19→44,03%, Difícil 15,14→12,71%.
- Autocompletar Fácil 90,28→92,57%, Normal 64,58→69,44%, Difícil 19,79→19,31%.
- Pero perfil principiante Normal por capitán: Lucario 30,83→25,42%; Gardevoir 31,67→46,67%; Swampert 29,17→30,00%. La diferencia máximo-mínimo crece de 2,50 a 21,25 pp (+18,75); incumple el gate +5 pp. El candidato 5 ataque también falla (21,66 pp) y en Difícil autocompletar Lucario pierde 12,29 pp. En Difícil autocompletar, 44 PS mejora Gardevoir de 4,58→25,42%, estrecha el margen de 25,21 a 11,67 pp, pero no compensa el incumplimiento del principiante.

**Siguiente:** no modificar juego todavía. Descomponer el caso de principiante Normal con misma formación/roster y capitán rival, perfilar curación desperdiciada/primera curación y variación de rivales, estudiar cambios intermedios (p. ej. 4 PS cada 2 golpes o primer pulso a los 2 y los siguientes cada 3) junto con 44 PS de Swampert; comparar con el candidato fuerte y usar semillas nuevas. No relajar gates a posteriori, verificar tanto partidas completas como simetría. No otorgar ventajas de IA según material oculto. Si se alcanza candidato, versionar por partida nueva de Presupuesto personalizado, incluidos ambos lados, dejando Diario, rápidas, Liga, Copa, otras reglas y partidas iniciadas exactas. Actualizar descripciones y estadísticas por versión. Si no supera controles, dejar 14.6 y documentar.

## Reproducibilidad
Scripts budget147-{fixed,symmetric,mirror,duels,candidates,combinations,holdout,matchholdout}.cjs; datos brutos agregados por roster (batallas fijas) y duelos por semilla (ambas orientaciones); report.py (bootstrap descriptivo por roster o semilla, no IC humano). Los datos y reporte se archivan en budget147-data.tar.gz. Las variantes se generan solo en memoria desde el motor congelado, no se cambió código de producción. Ejemplo: `node budget147-holdout.cjs 48 147719 base,heal2swHP,heal2swAtk legacy`. `python budget147-report.py` reproduce cifras. 
