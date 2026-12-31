# PokéMini 12.8 · Equilibrio V3

**Decisión:** aplicar la variante conservadora solo a partidas y temporadas nuevas: Breloom 15→18 PS; Ampharos 4→5 daño base; Umbreon 25→27 PS. No modificar Greninja ni Crobat en esta versión. Los costes, habilidades, estrellas (+8 PS,+2 daño por 1 cristal), copas y Elo son los mismos. Clásico, V2, Academia, Diario y Presupuesto conservan las estadísticas anteriores.

## Método y criterio
Validación independiente de la auditoría 12.7. 7 candidatos individuales + base (56 variante/pares, 180 contextos) y dos combinaciones globales + base (32 pares, 270 contextos por par). 40.320 y 103.680 BO3 respectivamente, más otros tantos combates de composición fija. Se usaron ambos lados, 5 niveles, 3 capitanes, políticas de consejo V2, compra legal al azar/colocación clásica, e IA al mismo nivel. Las compras y posiciones dependen de la política; son sustituciones de mazo del mismo coste, no compra obligatoria ni tasa real de victorias. En combate fijo se usa la nueva formación, estrellas 0–2 y 1–4 compañeros. Combinaciones comparadas con base en exactamente mismos contextos. La métrica principal es raíz cuadrática de las diferencias medias de victoria de los 32 pares (RMS de diferencias, menor = más balance); bootstrap 5.000 resamples de contexto común para IC95 de diferencias. Criterio: reducción relevante ≥10%, intervalo de mejora por debajo de cero, peor par no empeora y dificultad normal no cae de manera material.

## Resultados de holdout
| Medida | Base V2 | Conservadora | Cuatro cambios |
|---|---:|---:|---:|
| RMS BO3 (pp) | 7.26 | 5.30 | 5.78 |
| RMS composición fija (pp) | 9.84 | 8.36 | 7.84 |
| Peor diferencia de par, abs(pp) | 15.00 | 13.33 | 12.22 |

Conservadora reduce RMS BO3 27.08% con cambio -1.97 pp, IC95 [-3.18; -0.45]. Fijo reduce 15.07%, IC95 del cambio [-2.39; -0.47] pp. Por política BO3: ai 9.69→9.44, coach 8.55→5.68, simple 5.95→4.59. En Fácil, el RMS sube ligeramente (3,21→3,34 pp), no empeoramiento importante; difícil/experto bajan. Cuatro cambios también reduce RMS, pero la diferencia de Breloom/Magneton mejora menos y Crobat pierde fuerza en BO3, por eso elegir conservadora.

| Sujeto | Brecha media base | Brecha nueva | Cambio pareado IC95 pp | Fijo base→nuevo |
|---|---:|---:|---:|---:|
| Breloom | -14.44 | -5.93 | 8.52 [2.68; 14.36] | -7.69→-5.28 |
| Ampharos | -8.81 | -4.31 | 4.50 [1.53; 7.46] | -12.43→-4.29 |
| Umbreon | -2.28 | 1.27 | 3.54 [0.56; 6.53] | -5.44→-5.85 |

## Dificultad independiente
48.600 BO3 en dos paneles de mazo aleatorio/variado, 180 y 360 nuevas semillas por nivel y política, ambas orientaciones; base + dos variantes. En el más grande:

| Nivel | Consejo base→V3 | Compra simple base→V3 |
|---|---:|---:|
| Fácil | 97.92→98.89% | 95.83→96.67% |
| Normal | 81.94→81.39% | 60.28→60.14% |
| Difícil | 69.03→71.11% | 40.42→43.61% |
| Experto | 58.61→59.86% | 28.61→30.00% |
| Maestro | 53.40→53.89% | 24.03→24.86% |

Normal consejo cambio -0.56 [-3.69; 2.58] pp, simple -0.14 [-4.44; 4.16] pp. Primer panel pequeño indicaba caída en niveles altos; segundo independiente no reproduce la caída. No atribuir diferencias insignificantes a balance, ni prometer tasa real.

## Protección y pruebas
- Roster V3 versionado por partida y temporada. V2 y clásica conservarán resultados exactos, incluso tras volver a abrir. Los nuevos retos/Academia/Presupuesto conservan la tabla clásica para no invalidar objetivos. Estadísticas separan V3/V2/clásico sin cambiar las claves.
- 42 suites históricas en staging, más prueba de 1.500 duelos y 3.601 rondas de equivalencia (500 clásica, 500 V2, 500 V3 contra motor de referencia mutado solo para simular variante); 78 fichas/compra, 42 jornadas/etapas, 3 diarios exactos. Pool de mazos idéntico.
- Vista exacta de prueba af23e43c24b56a4ca8e6ff5cbe58bdad0800adae (f28821a68047c4cd889c5f90b0378ff7a431085e3c03c403628aa5dcd3724127). Chrome 320×568, 393×852, 900×850: V2 Breloom 15→23 PS, Ampharos 4→6; V3 Breloom 18→26 PS, Ampharos 5→7, Umbreon 27 base. Compras y formación, recarga con 1 cristal y dos estrellas, combate con impactos y KO, resultado 2–1 y 1040→1060 Elo, 100→124 copas en cuenta simulada; recarga intacta. Nueva rápida efectiva V3, filtro de 15 registros sintéticos 5 V3/5 V2/5 clásica. No iPhone físico.

Siguiente: revisar experiencia de selección de mazo y facilidad de crear uno equilibrado, usando evidencia de partidas propias y no sugerir un Pokémon como victoria garantizada. No tocar balance otra vez a menos que aparezca nueva señal robusta.
