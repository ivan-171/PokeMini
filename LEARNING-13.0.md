# PokéMini 13.0 · Aprender de la ronda
En una ronda de IA perdida o empatada se presenta una observación comprobable, una idea opcional para la siguiente y un acceso al instante correspondiente. En la preparación de la siguiente ronda aparece plegada y solo se refiere a la última ronda terminada. Los resultados incluyen acceso directo a la última ronda sin volver a contabilizar partida ni recompensas.

- Compras: únicamente cuando el snapshot de preparación propia anterior coincide con nombre, estrella, posición y PS iniciales y hay una oferta legal con cristales suficientes. No se aplica al Presupuesto ni al diario.
- Colocación: detecta un luchador con más PS que comenzó detrás del primer KO propio y sugiere probar la posición contraria. No afirma que sea la causa.
- Desventaja numérica: compara los participantes reales de la ronda inicial, no las ofertas del rival.
- Sin golpear: comprueba los eventos del Pokémon antes y durante el pulso del KO. Un ataque simultáneo al KO sí cuenta.
- Sin frente, primer KO y proporción de PS: hechos derivados de los frames existentes. Si no se conoce el snapshot de compra, omite esa recomendación.

No hay consejo durante el combate, tras ganar una ronda, en Academia o en local. No se consulta el rival actual oculto, semillas futuras ni ofertas futuras. Las fichas se derivan de las rondas ya guardadas; no se modifican el motor, reglas, Elo/copas, historial ni claves.

## Validación
1600 partidas BO3 con cinco políticas de compra/colocación, tres capitanes, cinco niveles y versiones clásica/V2/V3, 3719 rondas; 2212 pistas (853 primer KO propio, 638 compra, 373 menos unidades, 294 posición, 53 sin frente, 1 proporción). 6815 primeros KO de ambos lados comprobados, 3587 ataques simultáneos en el pulso del KO verificados. Prueba específica real de Absol eliminado antes de golpear. 2212 comprobaciones de aislamiento de equipos ocultos y pistas en preparación; todas 45 suites pasaron. No se mide efecto causal de las ideas.

Chrome 320×568, 393×852 y 900×850 con perfil aislado: en primera ronda no se compró, perdió 0–1 y el consejo detectó 6 cristales y Breloom de coste 2. Saltó a formación inicial y volvió al final; siguiente tienda 12 cristales y pista plegada correcta. Se compraron cuatro minis, segunda ronda 1–1 y desapareció el consejo anterior. Tercera ronda derrota 1–2 y el Breloom cayó en turno 3; al revisar se observó exactamente el KO en ese instante. Resultado reabierto y recarga conservan 87 copas/Elo1028 (partía de 100/1040), único registro V3 en estadísticas. No iPhone físico.
