# CHANGELOG — CSS Learning Studio

Cambios significativos por fase. Formato basado en Keep a Changelog; versionado del proyecto por fase.

---

## [Release 1.0.0] — 2026-11-28

### Añadido

- `RELEASE_NOTES.md` con contenido, funciones, verificación, arranque y limitaciones.
- Informe final `reports/PHASE13_TEST_REPORT.md`.
- Procedimiento de release y versión 1.0.0 en aplicación y documentación.

### Verificado

- Regresión completa: **81/81** unitarias, **34/34** fixtures, **224/224** ejercicios, **26/26** retos.
- **43/43** interfaz/responsive; **12/12** seguridad/resiliencia; Lighthouse **1.0 en 7 rutas**; **29/29** contraste.
- Instalación limpia en `127.0.0.1:4187`: base v2 vacía, búsqueda y ejercicio 5/5.
- `start.bat --no-open` en `127.0.0.1:4188`: HTTP 200 y CSP.
- Offline runtime con todos los hosts externos bloqueados: búsqueda y ejercicio 5/5, 0 recursos externos y 0 excepciones.
- Offline estático: **127 archivos**, sin referencias externas.

### Limitaciones

- Firefox/Safari, lector de pantalla físico y desconexión física de red no verificados.
- No se genera `.exe`; `start.bat` es el lanzador definitivo.
- Búsqueda léxica local, tiempo activo estimado y sin glosario independiente.

---

## [Fase 12] — 2026-11-28

### Añadido

- `tests/browser/audit.html`: estructura accesible, referencias ARIA, etiquetas, IDs, iframes y overflow en rutas reales.
- `tests/browser/security.html`: saneamiento, sandbox, CSP, red, servidor, rutas y resiliencia de contenido.
- Auditorías Lighthouse y revisión técnica de Flexbox, Grid, accesibilidad, compatibilidad y referencia.
- Botón de cierre accesible en toasts y paleta; `aria-activedescendant` en la paleta.

### Corregido

- Skip link: ya no cambia el hash ni activa 404; enfoca `#view`.
- Foco visible de workspace y editor.
- `aria-expanded` no permitido en `<textarea>`; autocompletado usa `aria-haspopup`/`aria-controls`.
- IDs únicos de sugerencias para múltiples editores.
- Overflow horizontal de la referencia a 390 px.
- Migas de pan localizadas y etiqueta ARIA del selector de mayúsculas del editor.

### Verificado

- **43/43** comprobaciones de interfaz y responsive.
- **12/12** comprobaciones de seguridad/resiliencia.
- Lighthouse accesibilidad **1.0 en 7 rutas**.
- **81/81** unitarias; **34/34** fixtures; **224/224** ejercicios; **26/26** retos; **29/29** contraste; offline **127 archivos**.
- 180 referencias estables: 174 widely-available y 6 newly-available.

### Limitaciones

- Lighthouse/auditoría DOM no sustituyen lector de pantalla físico ni revisión WCAG manual completa.
- Firefox/Safari y desconexión física de red siguen pendientes.

---

## [Fase 11] — 2026-11-28

### Añadido

- Índice local bilingüe de **542 recursos**: 28 módulos, 84 lecciones, 224 ejercicios, 26 retos y 180 entradas de referencia.
- Búsqueda sin diacríticos con ranking por título, etiquetas y cuerpo.
- Página `#/search` con filtros por tipo, módulo, dificultad y track, contador y estado vacío.
- Paleta `Ctrl+K` con 8 resultados rápidos y navegación por flechas, `Enter` y `Esc`.
- Contenido relacionado en lecciones, ejercicios, retos y referencia.
- Recomendaciones de continuidad ampliadas a retos y compatibles con prerrequisitos.
- `tools/build-search-index.mjs`, script `npm run index` y `content/generated/search-index.json`.
- Pruebas unitarias de índice, ranking, filtros, relacionados y recomendaciones.

### Corregido

- Renderizado de resultados de la paleta y cierre explícito al navegar.
- Sincronización de filtros/consulta con la URL de búsqueda.
- Textos ES/EN, navegación, dashboard, curso, ajustes y versión `0.11.0`.

### Verificado

- Índice generado idéntico al builder runtime: **542/542**.
- Búsqueda ES/EN, filtros, estado vacío, paleta y relacionados comprobados en Chromium.
- **81/81** unitarias; **34/34** fixtures; **224/224** ejercicios; **26/26** retos; **29/29** contraste; offline **127 archivos**.
- **0 errores de consola** en búsqueda, paleta y vistas relacionadas comprobadas.

### Limitaciones

- Búsqueda léxica local, no semántica ni difusa.
- No hay glosario independiente.
- Firefox/Safari, desconexión física, axe y auditoría completa siguen pendientes.

---

## [Fase 10] — 2026-11-28

### Añadido

- IndexedDB v2 con migraciones registradas e índices `progress.refId` y `attempts.challengeId`.
- Respaldo JSON local con exportación/importación validada, límite de 10 MB, confirmación y preferencias opcionales.
- Comprobación real de escritura/borrado, cuota estimada y estado de salud en Ajustes.
- Tiempo activo por lecciones, ejercicios y retos, con ventana de inactividad y guardado periódico.
- Analítica de progreso ampliada: retos, tiempo activo, racha actual/mejor, borradores e intentos de retos.
- Mutaciones transaccionales para evitar que tiempo activo y completados/intentos se sobrescriban.
- Descarte de autoguardado pendiente antes de reiniciar o importar datos.
- Pruebas unitarias de migraciones, respaldos, almacenamiento, actividad y rachas.

### Corregido

- Autoguardado documentado y ajustado a 700 ms; recuperación de borradores verificada tras recarga.
- Respaldo de actividad que contiene títulos bilingües, no solo cadenas.
- Pluralización de días en rachas y textos de fase/versión `0.10.0`.

### Verificado

- Migración real v1→v2 y creación de índices nuevos.
- Exportación/importación UI, restauración sin pérdida y rechazo de respaldo inválido.
- Reinicio sin resurrección de borradores y tiempo activo persistido.
- **72/72** unitarias; **34/34** fixtures; **224/224** ejercicios; **26/26** retos; **29/29** contraste; offline **121 archivos**.
- **0 errores de consola** en Ajustes, Progreso, dashboard y detalle de reto comprobados.

### Limitaciones

- Respaldo limitado a 10 MB; importar reemplaza los datos actuales tras confirmación.
- Tiempo activo estimado por ventanas de actividad, no cronómetro exacto.
- Firefox/Safari, desconexión física, axe y revisión editorial externa siguen pendientes.

---

## [Fase 9] — 2026-11-28

### Añadido

- Biblioteca `#/challenges` y detalle `#/challenge/:id` con búsqueda y filtros por track, dificultad y estado.
- 26 retos bilingües: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone.
- Editor multiarchivo con `index.html` y `styles.css` editables, vista previa aislada, ejecución, reinicio y evaluación automática.
- 155 requisitos, 87 pasos de checklist, 52 pistas, soluciones de referencia e historial de intentos.
- Persistencia de borradores, checklist, pistas, solución consultada, intentos y mejor resultado para cada reto.
- Carga mediante `content/challenges/challenges.json`, validación estructural y ampliación de `coverage`/`stats`.
- Verificador `tests/browser/challenges.html` y pruebas unitarias de tracks, archivos, requisitos y checks.
- Textos ES/EN, navegación, dashboard, curso, ajustes y versión `0.9.0` actualizados.

### Corregido

- Selector de foco de `ch-19.r4` para localizar el `<input>`.
- Icono `clock` faltante y barra de progreso de tarjetas de retos.
- Estado de cabecera a «En curso» tras el primer intento y contador de retos del dashboard.
- `reasonMessage` traduce claves kebab-case a camelCase; el feedback ya no muestra claves `check.*`.

### Verificado

- Validación **28 módulos / 84 lecciones / 224 ejercicios / 26 retos / 180 referencias**.
- **26/26** soluciones de retos pasan y **26/26** starters fallan al menos un requisito.
- **60/60** unitarias; **34/34** fixtures; **224/224** ejercicios; **29/29** contraste; offline **117 archivos**, 0 referencias externas.
- Dashboard, ajustes, biblioteca y detalle comprobados con **0 errores de consola**.

### Limitaciones

- Los retos tienen dos archivos editables; no son un gestor de proyectos arbitrario.
- El checklist es manual; solo los requisitos automáticos afectan a la puntuación.
- Firefox/Safari, desconexión física, axe y revisión editorial externa siguen pendientes.

---

## [Fase 8] — 2026-11-27

### Añadido

- 97 ejercicios nuevos hasta completar **224** con la distribución exacta por módulo.
- `tools/stats.mjs` y `tools/coverage.mjs`; scripts `npm run stats` y `npm run coverage`.
- Cobertura automática: lecciones sin ejercicios, ejercicios no adjuntos, duplicados de título/enunciado, soluciones vacías y enlaces de referencia rotos.
- Verificación por rangos de módulos (`?from=NN&to=NN`) para ejecutar los 224 ejercicios en lotes.
- Prueba unitaria del gate de cobertura y actualización de conteos a 28/84/224/180.

### Corregido

- Dos checks nuevos que comparaban valores computados no estables: `margin-left: auto` y `grid-auto-flow: row dense`; se cambiaron a comprobaciones de fuente.
- Un ejercicio de agrupación de m04 duplicaba la solución de m02; se reemplazó por un ejercicio de título/metadatos.
- Etiqueta i18n de la familia `transitions` y textos de fase/ajustes a la Fase 8.

### Verificado

- Validación **28 módulos / 84 lecciones / 224 ejercicios / 180 referencias**.
- **224/224** soluciones pasan todos sus requisitos; **224/224** starters fallan al menos uno.
- **58/58** unitarias; **34/34** fixtures; **29/29** contraste; offline **114 archivos**, 0 referencias externas.
- Cobertura sin lecciones vacías ni duplicados; 1.029 requisitos y 457 pistas.

---

## [Fase 7] — 2026-11-27

### Añadido

- Currículo completo: 28 módulos y 84 lecciones bilingües.
- Módulos 06–10 con 47 ejercicios: cascada, valores/unidades, color/fondos, tipografía y modelo de caja.
- Módulos 11–28 con 54 lecciones teóricas y 40 ejercicios de muestra.
- Referencia CSS de 180 entradas (100 propiedades, 20 selectores, 10 at-rules, 20 funciones, 12 unidades y 18 conceptos).
- Rutas `#/reference` y `#/reference/:id`, búsqueda sin diacríticos y filtros por tipo, categoría y estado.
- Validador de referencia: IDs, bilingüismo, estado, baseline, ejemplo, valores, relaciones y lecciones.
- Carga de referencia desde el manifiesto y contador real en dashboard/navegación.
- Pruebas de contenido de Fase 7 (28/84/127/180) y del catálogo bilingüe.

### Corregido

- Tres ejercicios de la primera pasada del verificador: gradiente sin `background-repeat` localizado, centrado con márgenes automáticos y animación que dejaba `opacity` en 0.
- Etiquetas i18n de las familias nuevas (`cascade`, `layout`, `grid`, etc.).
- Enlaces de lecciones de las entradas de referencia; las 180 entradas tienen al menos una lección relacionada.
- Textos de fase, curso y ajustes desactualizados.

### Verificado

- Validación **28 módulos / 84 lecciones / 127 ejercicios / 180 entradas**.
- **127/127** soluciones pasan todos sus requisitos; **127/127** starters fallan al menos uno.
- **57/57** unitarias; **34/34** fixtures; **29/29** contraste; offline **114 archivos**, 0 referencias externas.
- Referencia: 180 tarjetas, búsqueda y filtros; detalle con sintaxis, ejemplo, valores, notas, accesibilidad, compatibilidad, relaciones y lecciones.

---

## [Fase 6] — 2026-11-27

### Añadido

- Currículo inicial completo: 5 módulos, 15 lecciones bilingües y 40 ejercicios evaluados.
- Módulos 03–05 (`Sintaxis, reglas y valores`, `Selectores`, `Pseudo-clases y pseudo-elementos`) con 3 lecciones cada uno.
- Módulo 02 ampliado a 3 lecciones; módulo 01 ampliado a 6 ejercicios.
- 164 requisitos y 89 pistas; starter y solución para cada ejercicio, con feedback y referencias de lección.
- Verificador `tests/browser/exercises.html`/`exercises.js`: solución al 100% y starter fallando al menos un requisito para los 40 ejercicios.
- Textos de interfaz, manifiesto, prerrequisitos y documentación actualizados a la Fase 6.

### Corregido

- `rule` no localiza selectores agrupados; los requisitos de agrupación usan comprobaciones de selector de tipo.
- Comparaciones de `padding` shorthand tratadas como un único valor; se cambió a `padding-top` donde correspondía.
- Soluciones con `background` frente a `background-color`, outline en longhands y colores base que faltaban para que los requisitos negativos fueran deterministas.
- Recuentos de pruebas y contenido desactualizados tras ampliar el currículo.
- Familias nuevas (`states`, `units`, `pseudo-elements`) sin etiqueta i18n; la biblioteca mostraba claves crudas.

### Verificado

- Validación **5 módulos / 15 lecciones / 40 ejercicios**.
- **40/40** soluciones pasan todos sus requisitos; **40/40** starters fallan al menos uno.
- **56/56** unitarias; **34/34** fixtures; **29/29** contraste; offline **65 archivos**, 0 referencias externas.
- Curso carga los cinco módulos; biblioteca y páginas de módulo muestran los nuevos ejercicios.

---

## [Fase 5] — 2026-11-27

### Añadido

- Esquema declarativo `app/evaluator/schema.js` para los 17 tipos de check, con validación recursiva de responsive.
- Integración del esquema en `validate-content` y en `validateCheckDefinition`.
- Biblioteca con búsqueda sin diacríticos, filtros por módulo/dificultad/estado, limpieza, contador y estado sin resultados.
- Historial completo de intentos en diálogo con fecha, puntuación, estado y requisitos fallidos.
- Arnés de navegador `tests/browser/runner.html`/`runner.js` con 34 fixtures (positivo y negativo por tipo).
- Fallback de foco por reglas `:focus`/`:focus-visible` cuando el iframe no activa el foco.
- Pruebas unitarias del esquema (56/56).

### Corregido

- `CHECK_TYPES` no estaba importado en el motor tras extraer el esquema; el arnés lo detectó.
- El foco programático en el iframe no aplicaba `:focus`; se añadió comprobación de fuente.
- Los filtros de biblioteca muestran etiquetas de módulo/dificultad/estado en lugar de tres «Todos».

### Verificado

- 34/34 fixtures de navegador; 56/56 unitarias; 2/4/1 contenido; 29/29 contraste; offline 58 archivos.
- Evaluación 8/8; historial con 1 fila real; filtros sin resultados y limpieza; 0 errores.

---

## [Fase 4] — 2026-11-27

### Añadido

- Buscar/reemplazar en el editor con `Ctrl+F`/`Ctrl+H`, contador, mayúsculas, navegación y reemplazo total.
- Autocompletado local de propiedades, valores, at-rules, pseudo-clases, pseudo-elementos y funciones; aceptación por teclado/ratón y `Ctrl+Espacio`.
- Formato conservador (`Ctrl+Shift+F`) que preserva comentarios, cadenas, data URLs y pseudo-selectores.
- Diagnósticos de sintaxis, duplicados y recursos externos; lista navegable por línea/columna.
- Viewport personalizado con ancho/alto validados, persistidos y etiquetados.
- Inspector de estilos computados en diálogo de solo lectura dentro de un iframe aislado.
- Comparación lado a lado entre CSS actual y solución de referencia.
- Matriz de funciones actualizada: autocompletado/formato e inspector disponibles.

### Corregido

- `Ctrl+Shift+F` era capturado por `Ctrl+F` y abría la búsqueda.
- El formato convertía `.a:hover` en `.a: hover`; ahora distingue declaraciones de selectores.
- El label del viewport personalizado se partía en dos líneas; la barra de paneles envuelve controles.
- Diagnósticos en pestaña HTML cambian a CSS al pulsar una entrada.

### Verificado

- 52/52 unitarias; 2/4/1 contenido; 29/29 contraste; offline 57 archivos.
- Autocompletado `display`; búsqueda 1/2 y reemplazo total; formato; 1 error diagnosticado; viewport 500×700; inspector 6 elementos/15 propiedades; 0 errores.
- Responsive sin overflow a 1280/1024/768/560.

---

## [Fase 3] — 2026-11-27

### Añadido

- Página de módulo (`#/course/:moduleId`) con progreso, lecciones, ejercicios, prerrequisitos y planificación.
- Dos módulos y cuatro lecciones bilingües de muestra: introducción, renderizado, modularidad y conexión con HTML.
- Prerrequisitos de lección y módulo, avisos, candados, enlaces y recomendación que respeta la cadena.
- Progreso de lectura persistente y monótono, con barra fija, porcentaje en rail/curso/módulo y restauración al recargar.
- Bloques `steps` y `table` con validación, estilos y soporte responsive.
- Navegación anterior/siguiente corregida por orden de módulo y lección.
- Validación de prerrequisitos, lecciones relacionadas y `plannedLessons`.
- Recomendaciones con prerrequisitos y pruebas unitarias específicas.

### Corregido

- Orden de lecciones al cruzar módulos (antes m02-l01 se intercalaba por `order`).
- El progreso de lectura se sobrescribía con 0 al recargar en la parte superior; ahora es monótono.
- CTA de módulos bloqueados envía a la página del módulo en vez de a una lección pendiente.
- Enlaces de módulo desde curso, sidebar y dashboard apuntan a la página del módulo.
- Código en tablas ahora usa formato inline en vez de mostrar backticks.

### Verificado

- 38/38 unitarias; validación 2/4/1; contraste 29/29; offline 54 archivos.
- Regresión: solución 8/8, l01→l02 desbloqueada, lectura 43→100, l03 4 filas de tabla, m02 desbloqueado, dashboard 4/5, 0 errores.
- Responsive sin overflow en curso, módulo y lección con tabla a 390 px.

---

## [Fase 2] — 2026-11-27

### Añadido

- `DESIGN_SYSTEM.md`: tokens, componentes, estados, accesibilidad, responsive y límites.
- Splitter editor/vista previa con puntero, teclado (flechas, Shift, Home) y doble clic; `panelSplit` persistido.
- `tools/check-contrast.mjs` y script `npm run contrast`; 29 pares ≥ 4.5:1.
- Prueba unitaria de clamp del splitter (36/36).
- Roles `tablist`/`tab`/`tabpanel` y etiquetas accesibles en navegación cuando se ocultan textos.
- Matriz responsive a 1280/1024/768/560.

### Corregido

- Nav inferior móvil atrapado por el `backdrop-filter` de la topbar.
- Cierre de sidebar visible en escritorio.
- Hero de progreso demasiado alto y vacío.
- Tarjetas de curso/ejercicio demasiado estrechas.
- Ayudas duplicadas en Ajustes.
- Contraste de textos pequeños (`--muted-2`).
- CTA «Continuar» mostrado con 0% de progreso.
- Rail del ejercicio demasiado estrecho a 1280 px (ahora pasa debajo).

### Verificado

- 36/36 unitarias; 29/29 contraste; validación y auditoría offline sin errores.
- Regresión 8/8, recarga 8/8, lección/dashboard 100%, 0 errores de consola.
- Splitter: 55→53 con teclado, 55→63 con arrastre, reset a 55 y persistencia.
- Sin desbordamiento horizontal a 1280/1024/768/560/390.

---

## [Fase 1] — 2026-11-27

### Añadido

- Servidor estático Node en `127.0.0.1` con puerto alternativo, CSP, MIME explícito y protección de rutas.
- `index.html`, `start.bat`, `package.json` sin dependencias y sprite SVG local.
- Shell responsive con topbar, sidebar colapsable, drawer móvil, skip link y navegación por hash.
- Router con dashboard, curso, lección, ejercicios, ejercicio, progreso, ajustes y 404.
- i18n español/inglés completo para la interfaz de la fase; cambio sin pérdida de progreso.
- Tema claro/oscuro/sistema, tema de editor oscuro/claro, persistencia y escucha del sistema.
- Dashboard con progreso real, siguiente paso por prerrequisitos, actividad y métricas.
- Curso, biblioteca de ejercicios, progreso y ajustes como vistas funcionales.
- Lección completa bilingüe con objetivos, código, demo aislada con variantes, figura SVG, aviso, comparación, errores comunes, comprobación y resumen.
- Simulador con editor CSS (numeración, resaltado, autoindentación, Tab), pestaña HTML de solo lectura, vista previa con `sandbox=""`, presets de viewport, ejecutar y reiniciar.
- Ejercicio «Tu primera hoja de estilos» con 8 requisitos, 3 pistas, feedback por requisito, solución bloqueada e historial de intentos.
- Parser CSS tolerante, normalizador de valores/colores y 17 tipos de check.
- Motor de evaluación en iframe oculto `allow-same-origin` sin scripts, con saneamiento y CSP.
- IndexedDB para progreso, intentos, borradores, actividad y metadatos; localStorage para preferencias.
- Autoguardado con debounce, estado honesto y volcado al navegar/ocultar la pestaña.
- Restauración de borrador, resultado por requisito, progreso, preferencias, viewport y última ruta.
- Reinicio de ejercicio y reinicio de curso con confirmación y opciones.
- Validadores `validate-content.mjs` y `check-offline.mjs`, y 35 pruebas unitarias.
- Informe de Fase 1 y capturas en `reports/`.

### Verificado

- `npm test`: 35/35.
- `npm run validate`: sin errores; conteos de muestra 1/1/1.
- `npm run offline`: 51 archivos, sin referencias externas.
- Regresión en Chrome 1440×1000: solución 8/8, recarga 8/8, lección 100%, dashboard 100%, 0 errores de consola.
- Seguridad: scripts y handlers eliminados, enlaces `javascript:` eliminados, CSP bloquea imágenes externas, iframe de evaluación sin scripts.
- Offline simulado con todos los hosts externos bloqueados: arranque y evaluación 8/8, solo recursos locales.

### Limitaciones

- Una sola lección y un solo ejercicio; el resto del contenido llega en fases 6–8.
- Firefox/Safari y desconexión física de red pendientes.
- Sin búsqueda, autocompletado, formato, paneles redimensionables ni inspector.
- Arnés de navegador automatizado pendiente para la Fase 5.

---

## [Fase 0] — 2026-11-27

### Añadido

- `PROJECT_PLAN.md`: visión, requisitos no negociables, inspección del entorno, decisiones técnicas, currículo de 28 módulos / 84 lecciones / 224 ejercicios / 26 retos, modelos de datos, evaluación, fases 0–13, riesgos y próximos pasos.
- `ARCHITECTURE.md`: componentes, estructura de carpetas, carga de contenido, parser CSS, motor de evaluación, editor, persistencia, i18n, búsqueda, servidor local, rendimiento y 12 ADR.
- `CONTENT_GUIDELINES.md`: principios pedagógicos, plantilla de lección, voz y estilo bilingüe, precisión técnica, autoría de ejercicios, checks, feedback, retos, referencia, accesibilidad y checklist de revisión.
- `TESTING.md`: estrategia por niveles, comandos previstos, pruebas unitarias, arnés de navegador, matriz manual, seguridad, offline, contenido y puertas por fase.
- `README.md`: descripción, requisitos, arranque previsto, privacidad, estructura y estado actual.
- `CHANGELOG.md`: este archivo.

### Inspeccionado

- Carpeta del proyecto: contenía únicamente `CSS_Learning_Studio_Master_Prompt.md`.
- Entorno: Node v22.19.0, npm 10.2.5, Python 3.13.7, Git 2.37.2, Windows.
- Proyecto hermano `HTML_Learning_Studio` (v1.0.0) para alinear convenciones; no se copió contenido ni código.

### Decisiones propuestas (pendientes de aprobación)

- Stack vanilla sin dependencias ni build.
- Servidor estático Node en `127.0.0.1`.
- Doble iframe para vista previa aislada y evaluación de estilos computados.
- 224 ejercicios objetivo, 26 retos, ~180 entradas de referencia.
- Español inicial, tema de app “sistema”, editor oscuro por defecto.

### No incluido todavía

- Código de aplicación, servidor, lanzador, contenido de curso, ejercicios, pruebas ejecutadas.
- La aplicación no es funcional en este punto.

---
