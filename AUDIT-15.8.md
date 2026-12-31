# PokéMini 15.8 — auditoría integral y plan de calidad (31-12-2026)

## Alcance y resultados observados
Base: 15.7 desplegada; pruebas en Chromium, ancho nominal 320 (305 útiles en varios estados por scrollbar), 393 y 900, con perfiles sintéticos aislados. No se toca el progreso de ningún jugador. 39 estados de pantalla, 627 controles habilitados, 1.672 muestras de texto sobre fondo opaco: cero desbordamientos horizontales de página y cero controles por debajo de 24 px; 39 alertas de contraste (repeticiones y elementos decorativos incluidos). La medición no cubre degradados, transparencias, estados desactivados ni todos los elementos de canvas/sprite. No equivale a certificación WCAG ni a prueba de VoiceOver/Safari en un iPhone real.
 
### Diseño y jugabilidad
- Portada, editor/biblioteca, Pokédex, estadísticas vacías y con datos, progreso, academia, diario, liga, copa, personalizado, preparación, combate, repetición e informe inspeccionados. Estilo reconocible y jerarquía clara, no motivo para sustituir por una plantilla uniforme. Mantener el tablero y el acceso a tienda/combate en pantallas pequeñas.
- Rápida real: pérdida 0–2 al rival; el informe antiguo decía «Victoria por KO total» pese a derrota. Corregido: ganador explícito y motivo independiente (KO total, proporción PS o empate). Verificado ambos bandos y jugador local. 
- Portada antes mostraba el capitán del próximo mazo mientras ya había una partida en marcha. Corregido; escena actual = capitán/arena/mazo actuales; botón editar indica «Próximo». No se modifica la partida activa.
- Ronda en directo: PS y KO coinciden con el contacto; identidad Tú/Rival y J1/J2 en etiquetas del tablero y barras PS; contraste del HUD mejorado, legibilidad numérica reforzada. Animación y reloj de impactos sin cambios. 
- Flujos base recorridos: Academia 1/6; Diario 10/10 y bronce26%; Liga Lino 3–1, Elo liga 1016, 3 puntos; Copa Mina 3–0, 1/5 y 2 reintentos; local traspaso oculto J1→J2, victoria J1 1–0. No hubo cambios de rango de estos modos. En candidato A se reprodujo derrota de Lucario vs Teo, reporte «Gana el rival · KO total» y se conservó partida activa tras cambiar al mazo elemental/Swampert.
- Accesibilidad: cabecera, academia, selección dificultad, fechas diarias, momentos de repetición y slider ampliados a 44px donde caben. Celdas compactas de 45.2×36px (15 de formación) en 320, otras zonas compactas preservadas; no afirmamos que todo alcance el objetivo superior. Texto de contraste débil oscurecido en ruta, mazos, fechas, medallas, copa, tienda, calendario, HUD y pie. Estrellas de meta distinguibles por forma llena/vacía además del color. Reduce motion respeta preferencias del sistema. Teclado/lector: etiquetas explícitas y navegación de modales existente; faltan recorridos completos reales con VoiceOver y ampliación de texto.
- Referencias: [WCAG 2.2 Quick Ref](https://www.w3.org/WAI/WCAG22/quickref/), [contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum) (texto normal 4.5:1, grande 3:1), [C39 reduced motion](https://www.w3.org/WAI/WCAG22/Techniques/css/C39). 24 px y separación tienen excepciones en AA; 44 px es objetivo reforzado, no obligación general AA. Muestras cromáticas no son auditoría WCAG completa.

## Balance (dos auditorías independientes, semillas 4390121/4391121)
12.960 duelos finalizados, 31.091 rondas, cinco empates, cero incoherencias detectadas de reglas, presupuesto, colocación, resultado o repetición de puntuación en las comprobaciones del simulador. Por cada política/dificultad/modalidad personalizada 216 duelos por corrida, mitad por lado; 36 por banda de rango y política. Primera corrida contra mazo de referencia, segunda contra mazos variados. No son jugadores humanos; las bandas de rango también varían Elo. "Principiante" compra pocas ofertas aleatorias y no ordena, "simple" compra/ordena con estrategia básica, "coach" usa recomendaciones. 

| Modalidad | Política | Fácil (%) | Normal (%) | Difícil (%) |
|---|---|---:|---:|---:|
| quick | beginner | 75.0 / 80.6 | 53.2 / 49.1 | 40.3 / 44.4 |
| quick | simple | 79.6 / 75.0 | 52.3 / 54.6 | 50.0 / 44.0 |
| quick | coach | 92.1 / 86.6 | 76.4 / 70.4 | 71.8 / 63.4 |
| classic | beginner | 57.4 / 66.7 | 1.4 / 6.5 | 0.0 / 0.0 |
| classic | simple | 99.5 / 98.6 | 59.7 / 72.2 | 25.7 / 44.0 |
| classic | coach | 100.0 / 100.0 | 90.3 / 91.2 | 63.9 / 58.8 |
| budget | beginner | 49.5 / 47.2 | 31.9 / 43.1 | 10.6 / 8.3 |
| budget | simple | 67.6 / 72.7 | 48.6 / 47.7 | 9.7 / 14.4 |
| budget | coach | 88.4 / 88.0 | 59.7 / 58.8 | 16.2 / 24.5 |

Puntúa empate como media victoria; cada pareja es corrida fija / variada. Dificultad Normal clásica castiga especialmente comprar solo 2 ofertas y no ordenar (1,4–6,5%), mientras compra/orden básica logra 59,7–72,2%. Debe enseñarse a reforzar, gastar y colocar; no rebajar arbitrariamente estadísticas Pokémon. Difícil Presupuesto sigue exigente incluso con consejo 16,2–24,5%. Rango principiante con 0 copas 66,7% en ambas; a 250 copas 13,9–19,4%. Se comprobará si la transición de novato a veterano exige ayuda de formación más contextual y si las derrotas frustran; no inferir resultados para humanos.

| Copas / Elo | Principiante | Simple | Consejo |
|---|---:|---:|---:|
| 0/1000 | 66.7 / 66.7 | 91.7 / 94.4 | 100.0 / 97.2 |
| 100/1040 | 50.0 / 55.6 | 72.2 / 88.9 | 86.1 / 97.2 |
| 250/1150 | 13.9 / 19.4 | 44.4 / 63.9 | 63.9 / 83.3 |
| 450/1350 | 8.3 / 5.6 | 30.6 / 61.1 | 61.1 / 75.0 |
| 700/1500 | 2.8 / 2.8 | 36.1 / 36.1 | 52.8 / 69.4 |
| 1000/1650 | 5.6 / 2.8 | 25.0 / 27.8 | 58.3 / 50.0 |

## Rendimiento y guardado
El motor y estadísticas conservan hashes exactos; claves de almacenamiento y funciones críticas de Elo, biblioteca, partida y compra sin cambios. Mediana motor en Node 0,10–0,12ms, P95 0,28–0,29ms; no es FPS ni rendimiento en el teléfono. Descarga HTML publicada anterior ~2,3 MB, gzip ~1,58 MB. Sprites/efectos incrustados, sin dependencia externa durante la partida. Próxima medición: coste de inicio real, memoria/tiempo render y tamaño de activos; no romper juego sin conexión ni caché de guardados.

## Priorización posterior
1. P0: inconsistencias de resultados y partida activa: corregidas.
2. P1: legibilidad de menú/combate y accesibilidad: corregir las alertas reproducibles; contrastes sobre imágenes y lector físico pendientes.
3. P1: introducir práctica guiada corta para la primera partida clásica/normal y comparar política principiante con ayuda; conservar el desafío para expertos.
4. P1: exportar/importar biblioteca identificada aparte de rango, con vista previa y validación, sin cambiar partida activa.
5. P2: revisar estadísticas y retrospectiva de mazos con muestras mínimas; evitar confundir correlación con causalidad.
6. P2: medir tiempos y animación real móvil; solo cambiar estilo gráfico si la prueba mejora claridad.

## Comprobación de candidatos
A: 11 observaciones; 0 desbordamientos, 0 controles bajo 24px, 6 alertas persistentes (pie y cinco medallas de copa por especificidad CSS). Progreso, editor, diario, academia, personalizado, preparación, combate, repetición e informe sin alertas en texto sobre fondos sólidos medidos. B corrige exclusivamente especificidad de esos dos selectores; 14 observaciones de seguimiento en 320/393/900 sin alertas de contraste opaco ni desbordamientos. En 393 jugador nuevo pasó guía 1/3→2/3→3/3, compró Snorlax/Magneton, ordenó formación, siguiente ronda Ampharos/Greninja, victoria 2–0 vs Aren. Registro Elo 1000→1010 y copas 0→16, una única partida en estadísticas después de recargar. Mazo «Prueba 15.8» guardado y conservado tras recarga. Comprobados calendario liga, portada, estadísticas, copa, editor y combate. No son pruebas en un dispositivo iOS real. Datos sintéticos únicamente.
