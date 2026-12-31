# Calidad móvil 14.0 · Auditoría transversal

31-12-2026. Se restaura la copia pública 13.9 desde el repositorio y se verifica su SHA256, junto con motor y módulo de estadísticas. Se usa una vista previa con claves locales aisladas y perfil sintético Elo 1040/copas 100. No se toca la partida del usuario.

## 13.9: mediciones reales, Chromium, marco 320 × 568
Ancho útil 305 por barra del navegador. Coordenadas CSS respecto al viewport, al entrar sin desplazamiento:
- Rápida: botones 302–355, mazo 363–419.
- Liga entrada: CTA 362–414; Copa 314–366; Reto 473–525; Academia: opciones 323–462. No hay motivo de cambiar esos flujos en esta etapa.
- Estadísticas: acceso 592–658 (completamente fuera de la primera pantalla); los seis tabs una vez dentro 444–532.
- Personalizado: acción ¡A LA ARENA! 914–966, se descubre solo al recorrer toda la configuración; Botones de dificultad no exponían aria-pressed.
- El motor y el cálculo de Elo/copas no justifican cambio en esta etapa.

## Cambios mínimos
- En pantallas estrechas/cortas, 92 px de escena en vez de 128, márgenes y tarjetas condensados, iconos/etiquetas visibles de herramientas, objetivos táctiles de al menos 44 px en la navegación principal. No se cambia la portada amplia.
- La portada 14.0 de prueba, sin desplazamiento, muestra Rápida 247–295, Liga/Copa 349–399, Personalizado 400–444, Reto 444–488 y Academia/Pokédex/Estadísticas 492–536. No desbordamiento horizontal.
- Personalizado: cabecera más breve, acción con resumen de reglas y nivel/modo, selección aria-pressed. La primera alternativa sticky no funcionó (CTA 929–981) por el contenedor existente; se descartó y se sustituyó por barra fija con espacio de scroll suficiente.
- 18 configuraciones exhaustivas (2 modos × 3 niveles × 3 reglas) verificadas: resumen, dificultad, inicio, cancelación de reemplazo, volver/reanudar, guardado idéntico. 54 suites, incluidos 53 previos. Motor y estadísticas byte a byte idénticos.

## Validación de la segunda vista previa
Commit 230eb46bb6b9e03ab917b5a9ad7e7cf89d37db31. HTML servido SHA256 ee670e2ab2702e0d5365f2b583181ea78ee3516b5d15f05dba3ab9d9e3628652, exacto al candidato. Chromium (no dispositivo iPhone físico):
- La acción personalizada está dentro de la pantalla en 320 (510–562), 393 (794–846), 900 (792–844), con resumen encima y alinear centro. Modal de reglas sigue operativo.
- Duelo local completo: se seleccionó 1 victoria, se compró y colocó para J1, se entregó el turno, recarga durante el traspaso y se reanudó el mismo estado. J2 no vio el tablero de J1, compró y combatió; J2 ganó 0–1 en una ronda. Tras recarga, historial Local(J1) mostró exactamente una derrota V3; Elo 1040/copas 100 sin cambio.
- Presupuesto Fácil (393) muestra 10 cristales, 2 victorias, reglas correctas; selección Scyther se mantiene al salir y reanudar, CTA bloqueada hasta gastar presupuesto. No se termina ese combate en navegador.
- 320: Liga, Copa, Reto, Academia, Estadísticas abren y cierran reglas y regresan a la portada sin desbordamiento. Rápida guardada reanuda Teo, ronda1, marcador 0–0, 6 cristales; reglas 2 victorias/5 rondas, abrir Pokédex y volver conserva preparación. Portada guardada y nueva tienen navegación completa visible hasta 536.
- Se inspecciona el render: botones y sprites conservados, tipografía legible y jerarquía clara. Ancho compacto con nombre de arena y capitán. Sin cambios de balance, claves ni reglamento; no se ha probado Safari iOS físico.
