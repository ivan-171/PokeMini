# PokeMini
PokéMini — combate automático, escuadrones y estrategia por rondas. Proyecto fan no oficial.

## Build local autónomo (desde 16.1)
Empotrar en `template.html` los archivos `engine.js` (ENGINE), `stats122.js` (STATS), `sprites.json` (SPRITES) y `vfx-assets-161.json` (VFX_SPRITES), sustituyendo los comentarios exactos `/*TOKEN*/` por el texto de cada archivo sin espacios finales. `index.html` no precisa ningún recurso externo de estas animaciones. `vfx-assets.json` es el original PNG conservado; `vfx161-optimize.py` genera el payload sin pérdida, comprobador `vfx161-test.cjs`.
Para nuevas candidatas reutilizar `preview-current.html` y `mobile-test-current.html`, con prefijo de almacenamiento sintético nuevo por versión, parámetro de versión en el src inicial del iframe y en cada recarga, y verificación hash/etiqueta visible. Los históricos y sus URLs se conservan; comprobar en navegador antes de actualizar index. La ruta current es estrictamente de prueba, no una partida de producción.
