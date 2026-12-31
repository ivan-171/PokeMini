# 14.9 — explicación de un golpe sin confundir daño con PS

## Diagnóstico sobre motor 14.8
900 combates registrados, 21.327 turnos, 39.915 objetivos impactados, 54.833 efectos. El valor nominal conjunto difiere del cambio real en 5.253 objetivos (13,16%): 2.917 con un único efecto y 2.336 con varios. En 397 casos incluso difiere el signo (incluido cero). 11.797 objetivos reciben varios efectos; 3.352 combinan daño y curación. 2.541 de los 5.764 KO reciben varios efectos. Etiquetar el último atacante como KO en esos casos es una atribución que el motor simultáneo no determina. Diagnóstico de simulación, no partidas del jugador.

## Cambio
- Etiqueta nominal en el indicador de ataque. El tablero conserva el delta efectivo en el momento de contacto de 14.8.
- Tocar un ataque en el registro pausa y lo aísla como antes. Nueva franja de revisión muestra PS antes → después y cambio efectivo. Si es un único efecto, explica los topes; si son varios, se muestra el resultado del turno completo y número de efectos (sin adjudicarlo al atacante seleccionado). El tablero en revisión sigue mostrando el estado anterior al golpe. No se muestran estos datos de futuro mientras se reproduce sin seleccionar un ataque.
- KO por fila solo si hubo un único efecto sobre el objetivo. Los KO de varios efectos siguen visibles en tablero y revisión del objetivo.
- Motor, estadísticas, reglas, tiempo de animación, guardados y puntos sin cambios.

## Pruebas automáticas
800 combates con semillas 3201–4000 no usadas en el diagnóstico; 18.303 turnos, 46.826 focos, 23.068 de múltiples efectos, 2.450 individuales limitados, 6.687 mixtos, 1.112 cero, 2.768 KO individuales, 5.391 focos de KO múltiple. Se evitó atribución ambigua en 2.290 filas del registro. Antes/después contrastado por UID con los frames del motor, no solo una segunda copia del algoritmo de presentación; sin mutaciones. Regresión 14.8 (600 combates) y 11.9 (1.200) pasan. Regresión final B: 63 suites, exit 0. Navegador A/B: ver abajo.

### Prueba visual A → B
Chrome 320×568, Swampert con 2 PS recibe ataques nominales 3, 5 y 3; el tablero al pausar muestra 2/40, y el foco de cualquiera de esos tres enseña 2 → 0, −2 PS KO y 3 efectos conjuntos. A 320/393/900 la franja se mantiene entre la cabecera y el tablero, sin exceso horizontal. Snorlax pleno: +6 nominal, 37 → 37, 0 PS. Breloom 1 PS: −4 nominal, 1 → 0, −1 KO. Snorlax 25 PS: cura +6 de sí mismo y golpe −6 del rival, 25 → 25, 0 PS. En este último caso el mismo nombre hacía ambiguo el lector de pantalla y el texto de foco. B añade bando a ambos extremos en etiquetas accesibles, marca el bando del objetivo en el resultado, y diferencia autocura vs espejo en el foco. En los 46.826 efectos del holdout se comprobó bando real por UID tanto en IA como etiquetado J1/J2; 1.914 espejos y 3.007 efectos sobre sí mismo. La selección de un ataque no altera ningún frame.

### Prueba visual B y partidas reales de navegador
- B móvil320: Snorlax Tú autocura+6 y rival golpe−6 muestran ambos 25→25/0 (2 efectos, objetivo Tú); rival autocura+6 muestra 31→23/−8 (4 efectos, objetivo Rival). Descanso pleno a393: 37→37/0. KO solo a900: Breloom 1→0/−1. Mixto gana a320: Gardevoir cura+5 y recibe−3, 18→20/+2 al seleccionar cualquiera; salir de foco restaura el +2 del tablero. Sin desbordamiento horizontal en estos casos; la franja mide 34px a320 y 38px en los otros tamaños.
- Rápida desde guardado sintético Teo 1151: pausa ½× no muestra franja de revisión mientras no se elija un ataque; conserva PS, 3× y reanuda. Foco de Chispa: nominal−6, objetivo Gardevoir 4→0/−4, dos efectos. Dos rondas reales del navegador, 2–0, +25 copas y +21 Elo; tras recargar 125/1061 y una victoria estadística.
- Partida local de una ronda real de navegador, cambio de mano con formación oculta; J1 1–0 J2. Foco de último Chispa de Magneton J1 a Magneton J2: nominal −6, J2 5→0, −5 KO. Recarga conserva 125 copas/1061 Elo (sin premios competitivos por local). Pruebas mediante navegador en tamaños emulados; no iPhone físico. Sin errores de aplicación observados (hay mensajes de la extensión del navegador no vinculados al juego).
