# PROJECT_PLAN — CSS Learning Studio

> **Memoria autoritativa del proyecto.** Este archivo se lee al inicio de cada sesión y se actualiza al final de cada fase y siempre que cambie una decisión importante.

| Campo | Valor |
|---|---|
| Proyecto | CSS Learning Studio |
| Versión del plan | 1.0.0 (Release final) |
| Fecha | 28 de noviembre de 2026 |
| Estado | **Release 1.0.0 completada y verificada.** Regresión completa, instalación limpia, `start.bat`, búsqueda y evaluación offline con hosts externos bloqueados, documentación final y `RELEASE_NOTES.md`. |
| Ubicación | `C:\Users\52777\Desktop\CSS_Learning_Studio` |
| Prompt maestro | `CSS_Learning_Studio_Master_Prompt.md` (21.065 bytes) |
| Idioma por defecto | Español (interfaz y contenido); inglés completo |
| Runtime objetivo | Windows 10/11 + Node.js 20+; alternativa Python 3.10+ |
| Dependencias de runtime | **Ninguna** (cero paquetes npm, cero CDN, cero fuentes remotas) |

### Métricas actuales (Release 1.0)

| Métrica | Actual | Objetivo de release |
|---|---|---|
| Módulos | 28 | 28 |
| Lecciones | 84 completas | 84 |
| Ejercicios | **224** (1.029 requisitos) | 224 (mínimo 200) |
| Retos/proyectos | **26** (155 requisitos, 52 pistas, 87 pasos de checklist) | 26 |
| Archivos editables de retos | **52** (`index.html` + `styles.css` por reto) | 52 |
| Entradas de referencia | 180 | ~180 (mínimo 160) |
| Recursos buscables | **542** (28 módulos + 84 lecciones + 224 ejercicios + 26 retos + 180 referencia) | Cobertura completa |
| Esquema IndexedDB | **v2**, con migraciones e índices de referencia/retos | Versionado y recuperable |
| Respaldo local | Exportación/importación JSON validada, límite 10 MB | Sin red |
| Pruebas unitarias | **81/81 en verde** | Cobertura creciente por fase |
| Fixtures de navegador | **34/34** (17 tipos, positivo y negativo) | Mantener y ampliar |
| Verificación starter/solución | **224/224 ejercicios** y **26/26 retos** | Mantener en cada lote |
| Pares de contraste AA | **29/29 ≥ 4.5:1** | Mantener en cada fase |
| Auditoría de interfaz | **43/43** rutas/anchos sin errores | WCAG 2.2 AA |
| Auditoría de seguridad/resiliencia | **12/12** comprobaciones | Sandbox, CSP, servidor, errores |
| Lighthouse accesibilidad | **1.0 en 7 rutas** | Mantener y ampliar |
| Instalación limpia | **Correcta**; `cssls` v2 vacía, búsqueda y ejercicio 5/5 | Release |
| Offline runtime | **Correcto** con hosts externos bloqueados; 0 recursos externos | Release |
| Auditoría offline | **127 archivos**, 0 referencias externas | Mantener |
| Funciones de la app implementadas | Base + diseño + curso + editor + motor + currículo + referencia + retos + persistencia + búsqueda + auditorías de calidad | Según fases 1–13 |

### Funciones implementadas en la Fase 1

- Shell responsive con barra superior, sidebar colapsable/drawer, navegación por hash y 404.
- Español e inglés completos para la interfaz de la fase; cambio sin perder progreso ni borradores.
- Tema claro, oscuro y sistema, con persistencia; editor oscuro/claro independiente.
- Dashboard con progreso real, siguiente paso, actividad reciente y métricas.
- Curso con dos módulos y cuatro lecciones; biblioteca con un ejercicio; página de módulo, progreso y ajustes.
- Lección bilingüe completa: objetivos, código, demo aislada con variantes, figura SVG, aviso de compatibilidad, comparación, errores comunes, comprobación y resumen.
- Simulador: editor CSS con numeración, resaltado, autoindentación, Tab, pestaña HTML de solo lectura, vista previa aislada, presets de viewport, ejecutar y reiniciar.
- Ejercicio evaluado con 8 requisitos sobre estilos computados y sintaxis, feedback por requisito, 3 pistas, solución bloqueada y confirmación, historial de intentos.
- Evaluación en iframe oculto sin scripts, CSP estricta y saneamiento del HTML.
- IndexedDB para progreso, intentos y borradores; localStorage para preferencias; autoguardado con estado honesto.
- Restauración de borrador, progreso, último resultado por requisito y última ruta tras recargar.
- Reinicio de ejercicio y reinicio de curso con confirmación, opciones de borradores y preferencias.
- Servidor local loopback, `start.bat`, validadores de contenido/offline y pruebas unitarias.

### Funciones añadidas en la Fase 2

- `DESIGN_SYSTEM.md` con tokens, componentes, estados, accesibilidad, responsive y límites.
- Paneles editor/vista previa redimensionables con ratón, teclado (flechas, Shift, Home) y doble clic; tamaño persistido.
- Matriz de contraste automatizada (`npm run contrast`) con 29 pares ≥ 4.5:1.
- Revisión y ajuste de tokens de texto pequeño, badges y tema oscuro.
- Etiquetas accesibles en navegación cuando los textos se ocultan; pestañas del editor con roles y paneles.
- Corrección del drawer/nav móvil atrapado por `backdrop-filter`, del cierre de sidebar visible en escritorio y de la jerarquía del hero de progreso.
- Matriz responsive verificada a 1280, 1024, 768 y 560 px sin desbordamiento horizontal.

### Funciones añadidas en la Fase 3

- Página de módulo (`#/course/:moduleId`) con progreso, lecciones, ejercicios, prerrequisitos y planificación.
- Dos módulos y cuatro lecciones de muestra; navegación anterior/siguiente entre módulos corregida por orden curricular.
- Prerrequisitos de lección y módulo: avisos, estados bloqueados, enlaces y recomendación que respeta la cadena.
- Sincronización de lecciones y módulos: una lección desbloquea la siguiente; m02 exige completar m01.
- Progreso de lectura persistente por lección, con barra fija, porcentaje en el rail y uso en curso/módulo.
- Bloques nuevos de lección: `steps` (procesos numerados) y `table` (comparaciones), con validación y estilos responsive.
- Prerrequisitos y lectura mostrados en sidebar, curso y módulo; siguiente lección con icono de bloqueo.
- Validación de prerrequisitos, lecciones relacionadas y plannedLessons.
- Recomendación de siguiente paso con prerrequisitos; pruebas unitarias específicas.

### Funciones añadidas en la Fase 4

- Búsqueda y reemplazo en el editor con atajos `Ctrl+F`/`Ctrl+H`, contador, mayúsculas, navegación y reemplazo total.
- Autocompletado local de propiedades, valores, at-rules, pseudo-clases, pseudo-elementos y funciones; aceptación con teclado y ratón.
- Formateo conservador (`Ctrl+Shift+F`) que preserva comentarios, cadenas, URLs de datos y pseudo-selectores.
- Diagnósticos de sintaxis, propiedades duplicadas y recursos externos, con lista navegable por línea/columna.
- Viewport personalizado con ancho/alto validados y persistidos.
- Inspector de estilos computados en diálogo de solo lectura, aislado del padre.
- Comparación lado a lado entre el CSS actual y la solución de referencia.
- Ajustes de matriz de funciones, mensajes bilingües y accesibilidad del editor.

### Funciones añadidas en la Fase 5

- Esquema declarativo para los 17 tipos de check, usado por el validador de contenido y las pruebas.
- Validación recursiva de checks responsive y de todos los parámetros obligatorios.
- Biblioteca de ejercicios con búsqueda sin diacríticos, filtros por módulo, dificultad y estado, limpieza y contador.
- Historial completo de intentos en diálogo: fecha, puntuación, estado y requisitos fallidos.
- Arnés de navegador `tests/browser/runner.html` con 34 fixtures (positivo y negativo por tipo).
- Fallback de foco accesible cuando el iframe no puede activar `:focus` programáticamente.
- Validación de contenido integrada con el esquema de checks.

### Funciones añadidas en la Fase 6

- Cinco módulos bilingües: introducción, conexión con HTML, sintaxis/valores, selectores y pseudo-clases/pseudo-elementos.
- Quince lecciones completas con objetivos, prerrequisitos, código, tablas/pasos, avisos, errores comunes, comprobación y resumen.
- Cuarenta ejercicios evaluados, 164 requisitos y 89 pistas; cada uno con starter, solución, feedback y referencias a su lección.
- Verificador de contenido `tests/browser/exercises.html`: ejecuta solución y starter con el motor real y exige solución al 100% y starter con al menos un fallo.
- Actualización de manifiesto, prerrequisitos, recuentos, textos de interfaz y documentación a 5/15/40.

### Funciones añadidas en la Fase 7

- Módulos 06–10 con 15 lecciones y 47 ejercicios: cascada, valores/unidades, color/fondos, tipografía y modelo de caja.
- Módulos 11–28 con 54 lecciones teóricas bilingües y 40 ejercicios de muestra.
- Referencia CSS de 180 entradas: propiedades, selectores, at-rules, funciones, unidades y conceptos.
- Rutas `#/reference` y `#/reference/:id`; búsqueda sin diacríticos y filtros por tipo, categoría y estado.
- Validador de referencia con IDs, bilingüismo, estados, baseline, ejemplos y enlaces relacionados/lecciones.
- Manifiesto actualizado a 28 módulos, 84 lecciones, 127 ejercicios y 180 entradas.

### Funciones añadidas en la Fase 8

- Producción de los 97 ejercicios restantes hasta 224, con distribución exacta por módulo.
- Herramientas `npm run stats` y `npm run coverage`: totales por módulo/familia/dificultad, lecciones sin ejercicios, ejercicios sin lección, duplicados y enlaces rotos.
- Verificación por rangos de módulos en el verificador de navegador (`?from=NN&to=NN`).
- Gate de contenido: 224/224 soluciones pasan y 224/224 starters fallan al menos un requisito.
- Manifiesto y pruebas actualizados a 28/84/224/180.

### Funciones añadidas en la Fase 9

- Biblioteca `#/challenges` y detalle `#/challenge/:id` con búsqueda y filtros por track, dificultad y estado.
- 26 retos bilingües: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone.
- Editor multiarchivo con `index.html` y `styles.css` editables, vista previa aislada, ejecución, reinicio y evaluación sobre el HTML/CSS actuales.
- 155 requisitos automáticos, 87 pasos de checklist, 52 pistas, solución de referencia e historial de intentos.
- Persistencia de borradores, checklist, pistas reveladas, solución consultada, intentos, mejor resultado y estado del reto en IndexedDB.
- Carga de retos desde `content/challenges/challenges.json` mediante el manifiesto y validación estructural, de prerrequisitos, checks y bilingüismo.
- Verificador `tests/browser/challenges.html`: 26/26 soluciones pasan y 26/26 starters fallan al menos un requisito.
- Textos ES/EN, navegación, dashboard, curso, ajustes y versión `0.9.0` actualizados.

### Funciones añadidas en la Fase 10

- IndexedDB v2 con migraciones registradas e índices `progress.refId` y `attempts.challengeId`.
- Respaldo JSON local con exportación, validación de esquema/tamaño, confirmación e importación transaccional; preferencias opcionales.
- Comprobación real de escritura/borrado y cuota estimada en Ajustes.
- Recuperación de borradores tras recarga y descarte de escrituras pendientes antes de reiniciar/importar.
- Tiempo activo por lección/ejercicio/reto con ventana de inactividad, guardado periódico y actualizaciones transaccionales.
- Analítica de progreso ampliada: retos, tiempo activo, racha actual/mejor, borradores e intentos de retos.
- Reinicio completo sin resurrección de borradores y pruebas de migración, respaldo, actividad y rachas.
- Textos ES/EN y versión `0.10.0` actualizados.

### Funciones añadidas en la Fase 11

- Índice local bilingüe de **542 recursos**: 28 módulos, 84 lecciones, 224 ejercicios, 26 retos y 180 entradas de referencia.
- Búsqueda sin diacríticos, ranking por título/etiquetas/cuerpo y filtros por tipo, módulo, dificultad y track.
- Ruta `#/search`, formulario accesible, contador, estado vacío y enlaces directos.
- Paleta `Ctrl+K` con 8 resultados rápidos, navegación por teclado y apertura de resultados.
- Contenido relacionado en lecciones, ejercicios, retos y referencia.
- Recomendaciones de continuidad ampliadas a retos y compatibles con prerrequisitos.
- Herramienta `npm run index` y artefacto `content/generated/search-index.json` verificados por pruebas.
- Textos ES/EN y versión `0.11.0` actualizados.

### Funciones añadidas en la Fase 12

- Auditoría reproducible de interfaz en 13 rutas y matriz responsive 1280/1024/768/560/390.
- Auditoría de seguridad/resiliencia: saneamiento, sandbox, CSP, red, servidor, rutas y contenido ausente/malformado.
- Lighthouse de accesibilidad en dashboard, búsqueda, ajustes, lección, ejercicio, reto y referencia.
- Skip link funcional sin conflicto con el router; foco visible de workspace/editor; cierre accesible de toasts y paleta.
- ARIA del editor corregida e IDs únicos para autocompletado multieditor.
- Overflow horizontal de referencia corregido en móvil.
- Revisión técnica de Flexbox, Grid, accesibilidad, compatibilidad y referencia; estados/baseline conservadores.
- Textos ES/EN y versión `0.12.0` actualizados.

### Funciones añadidas en la Fase 13

- Regresión final de todas las puertas unitarias, contenido, navegador, accesibilidad, seguridad y offline.
- Instalación limpia en carpeta temporal, con base v2 vacía y búsqueda/evaluación verificadas.
- `start.bat --no-open` verificado con HTTP 200 y CSP.
- Prueba offline runtime con todos los hosts externos bloqueados: búsqueda renderizada y ejercicio 5/5, sin recursos externos.
- `RELEASE_NOTES.md`, informe final y versión **1.0.0**.

---

## 1. Visión y requisitos no negociables

CSS Learning Studio será una plataforma **local-first** para aprender CSS moderno, de principiante a avanzado, combinando teoría visual, un simulador de código y más de 200 ejercicios evaluados automáticamente.

Flujo de aprendizaje: **concepto → inspección visual → escritura de CSS → resultado → retroalimentación → corrección → dominio**.

### 1.1 Requisitos no negociables (extraídos del prompt maestro)

| # | Requisito | Cómo se cumple (plan) |
|---|---|---|
| N1 | 100 % offline tras la instalación | Servidor estático local; todo el contenido y las dependencias en la carpeta; verificación con red desconectada en Fase 1 y Fase 13 |
| N2 | Sin cuentas, nube, analítica ni APIs remotas | Sin backend; IndexedDB/localStorage; CSP `connect-src 'self'` |
| N3 | Contenido CSS técnicamente correcto y actualizado | Contenido propio basado en CSS Snapshot 2026, W3C y MDN; revisión contra fuentes; notas de compatibilidad mantenidas localmente |
| N4 | 200+ ejercicios reales, no duplicados | Objetivo de producción: **224**; puerta de calidad y validación automatizada en Fase 8 |
| N5 | Bilingüe español/inglés desde la primera versión funcional | Sistema i18n centralizado + contenido con textos `es`/`en`; prueba de paridad |
| N6 | Tema claro/oscuro y reinicio de curso | Tokens de tema, preferencia persistida, reinicio con confirmación explícita |
| N7 | Simulador aislado y seguro | Iframe de vista previa `sandbox=""`; iframe de evaluación separado sin scripts; CSP estricta |
| N8 | Progreso y borradores persistentes | IndexedDB versionada + autoguardado con estado honesto |
| N9 | Navegación y controles reales | Toda función anunciada debe funcionar o marcarse como no disponible |
| N10 | Desarrollo en 14 fases con aprobación explícita | Este plan; no se avanza sin autorización del usuario |

### 1.2 Lo que el producto **no** será

- No será una maqueta estática, una landing page ni pantallas desconectadas.
- No será un clon de VS Code ni prometerá paridad con VS Code.
- No ejecutará JavaScript del estudiante.
- No afirmará soporte offline ni 200+ ejercicios hasta haberlo verificado.
- No afirmará compatibilidad universal de CSS; etiquetará estado y límites.

---

## 2. Inspección del repositorio y del entorno (Fase 0)

### 2.1 Estado inicial

- `CSS_Learning_Studio/` contenía **solo** `CSS_Learning_Studio_Master_Prompt.md`.
- No es un repositorio Git.
- No hay código, contenido, dependencias ni datos previos que preservar.
- Proyecto **greenfield**: se establece estructura limpia.

### 2.2 Entorno verificado en esta máquina

| Herramienta | Versión | Uso previsto |
|---|---|---|
| Node.js | v22.19.0 | Servidor local, herramientas de validación y pruebas unitarias |
| npm | 10.2.5 | Solo scripts; **no** se instalarán paquetes |
| Python | 3.13.7 | Alternativa documentada para servir archivos |
| Git | 2.37.2 | No se inicializa repositorio salvo petición del usuario |
| Sistema | Windows (win32) | Plataforma principal |
| Navegador | Chromium/Edge/Firefox recientes | Objetivo de pruebas manuales |

### 2.3 Proyecto hermano de referencia

Existe `C:\Users\52777\Desktop\HTML_Learning_Studio` (v1.0.0, finalizado): misma familia de prompt, arquitectura sin dependencias, servidor Node local, IndexedDB y pruebas `node:test`. Se inspeccionó únicamente para **alinear convenciones** (servidor loopback, estructura de carpetas, tono de documentación).

Decisiones tomadas a partir de esa inspección:

- Confirmado que el enfoque **vanilla ES modules + servidor local mínimo** funciona en esta máquina.
- **No** se copiarán textos, datos, estilos ni código de contenido del proyecto HTML. CSS Learning Studio es un proyecto independiente.
- Se reutiliza el **patrón** de lanzador `start.bat` + servidor Node, no archivos concretos.

---

## 3. Decisiones técnicas (ADR resumidas)

| ID | Decisión | Alternativa descartada | Motivo |
|---|---|---|---|
| ADR-001 | **Vanilla JS + módulos ES nativos**, sin framework ni build | React/Vue + Vite | Cero dependencias, offline real, arranque simple, mantenible; el proyecto no necesita reactividad compleja |
| ADR-002 | **Servidor estático Node propio** en `127.0.0.1:4173` (puerto libre siguiente) | `file://`; CDN; servidor remoto | ES modules, `fetch` de contenido e IndexedDB requieren origen HTTP fiable; loopback y sin acceso externo |
| ADR-003 | **Contenido en JSON** separado de la UI, validado por herramientas | Contenido embebido en JSX/JS | Separa contenido de código; permite validación, conteo y búsqueda; facilita edición bilingüe |
| ADR-004 | **Router por hash** (`#/lesson/...`) | History API con reescrituras | Funciona con servidor estático simple y enlaces profundos sin configuración |
| ADR-005 | **Editor propio**: `<textarea>` transparente sobre capa resaltada | CodeMirror/Monaco vendorizados | Evita dependencias y peso; se documentan límites honestos; cubre resaltado, numeración, autocompletado y búsqueda |
| ADR-006 | **Parser CSS propio y tolerante** para comprobaciones estructurales | Comparación de cadenas; parser npm | Permite verificar selectores/propiedades/at-rules y dar diagnósticos; sin dependencias |
| ADR-007 | **Doble iframe**: vista previa `sandbox=""` + iframe de evaluación `sandbox="allow-same-origin"` sin scripts | Un solo iframe same-origin; sin evaluación de estilos | La evaluación de estilos computados y layout exige acceso al DOM; se aísla en un frame oculto con scripts deshabilitados y CSP estricta |
| ADR-008 | **IndexedDB** para progreso/intentos/borradores; **localStorage** para preferencias | Solo localStorage | Estructura versionada, consultas y capacidad; preferencias pequeñas y síncronas |
| ADR-009 | **Tokens CSS + componentes propios**; iconos SVG locales | Framework UI; iconos remotos/emoji | Control visual, accesibilidad y coherencia; sin red |
| ADR-010 | **i18n propio** con claves estables y contenido bilingüe en el dato | Librería i18n | Evita dependencia; validación de paridad con script |
| ADR-011 | **Evaluación declarativa por requisitos** (17 tipos de check) | Tests ad hoc por ejercicio | Reutilización, feedback granular, validación de esquema y fixtures |
| ADR-012 | **Sin paso de compilación**; herramientas Node solo para desarrollo | Bundler | Menos complejidad; los archivos se sirven tal cual |

Los detalles completos están en [`ARCHITECTURE.md`](ARCHITECTURE.md).

---

## 4. Arquitectura y estructura de carpetas

### 4.1 Vista general

```text
Navegador (http://127.0.0.1:4173)
├── Shell de aplicación (HTML + CSS + módulos ES)
│   ├── Router por hash → vistas
│   ├── i18n (es/en) y tema (claro/oscuro/sistema)
│   ├── Cargador de contenido (fetch de JSON local)
│   ├── Persistencia (IndexedDB + localStorage)
│   ├── Búsqueda local (índice generado)
│   └── Simulador
│       ├── Editor (textarea + capa de resaltado + ayudas)
│       ├── Vista previa aislada (sandbox="")
│       ├── Iframe de evaluación (sandbox="allow-same-origin", sin scripts)
│       └── Inspector de estilos computados (solo lectura)
└── Servidor local Node (solo 127.0.0.1, sirve la carpeta del proyecto)
```

### 4.2 Estructura planificada

```text
CSS_Learning_Studio/
├── index.html
├── start.bat                     # lanzador Windows (Fase 1)
├── package.json                  # scripts de desarrollo; sin dependencias
├── README.md
├── PROJECT_PLAN.md               # este archivo
├── ARCHITECTURE.md
├── CONTENT_GUIDELINES.md
├── TESTING.md
├── CHANGELOG.md
├── DESIGN_SYSTEM.md              # Fase 2
├── app/
│   ├── main.js
│   ├── router.js
│   ├── styles/                   # tokens, base, layout, componentes, vistas, editor
│   ├── core/                     # dom, eventos, formato, estado, avisos
│   ├── components/               # botones, diálogos, tarjetas, progreso, etc.
│   ├── views/                    # dashboard, curso, lección, ejercicios, retos, referencia, búsqueda, progreso, ajustes
│   ├── css/                      # tokenizador, parser, normalizador, lint
│   ├── evaluator/                # motor, registro de checks, adaptadores, frame
│   ├── simulator/                # editor, resaltado, autocompletado, búsqueda, formato, preview, viewport
│   ├── persistence/              # db, migraciones, progreso, borradores, intentos, actividad, autosave
│   ├── content/                  # cargador, índice
│   ├── i18n/                     # i18n.js, es.js, en.js
│   ├── theme/
│   └── search/
├── content/
│   ├── course/                   # m01.json … m28.json (módulo + lecciones)
│   ├── exercises/                # m01.json … m28.json (ejercicios)
│   ├── challenges/               # retos y proyectos
│   ├── reference/                # propiedades, selectores, at-rules, funciones, unidades, conceptos
│   ├── glossary.json
│   ├── manifest.json             # generado
│   └── generated/search-index.json
├── assets/
│   ├── icons/sprite.svg
│   ├── figures/                  # diagramas SVG propios
│   └── fonts/                    # vacío salvo que se añada una fuente local con licencia
├── server/serve.mjs
├── tools/                        # validate-content, build-index, stats, coverage, check-offline
├── tests/
│   ├── unit/                     # node:test
│   ├── browser/                  # arnés de pruebas en navegador
│   └── fixtures/
└── reports/                      # auditorías y resultados
```

### 4.3 Flujo de datos

1. `index.html` carga `app/main.js` (módulo ES).
2. El router resuelve la ruta hash y monta la vista.
3. La vista solicita contenido al cargador (`fetch` local con caché en memoria).
4. El simulador construye un documento saneado y lo publica en la vista previa y/o en el iframe de evaluación.
5. El motor de evaluación ejecuta los checks declarativos del ejercicio y devuelve resultados por requisito.
6. El progreso, los intentos y los borradores se escriben en IndexedDB; las preferencias, en localStorage.
7. La búsqueda consulta un índice JSON generado en desarrollo (sin red).

### 4.4 Modelo de seguridad (resumen)

- **Vista previa visible**: `sandbox=""` (origen opaco), CSP `default-src 'none'`, sin scripts, formularios, descargas, navegación superior ni storage.
- **Iframe de evaluación**: oculto, `sandbox="allow-same-origin"` **sin** `allow-scripts`; CSP igualmente estricta; el padre lee `contentDocument`, estilos computados y geometría. `allow-same-origin` + `allow-scripts` no se combinan **nunca**.
- Saneamiento del HTML del estudiante: eliminar `script`, `iframe`, `object`, `embed`, `base`, `meta refresh`, atributos `on*` y URLs `javascript:`.
- CSP de la aplicación: `default-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'`.
- El contenido se valida para rechazar recursos externos (`http://`, `https://`, `//`).
- Nunca se ejecuta JavaScript escrito por el estudiante.

> **Decisión pendiente de aprobación del usuario:** el doble iframe (ADR-007) es la única forma fiable de evaluar estilos computados y layout sin ejecutar scripts del alumno en el contexto principal. Se documentará como decisión de seguridad explícita.

---

## 5. Currículo planificado

### 5.1 Estructura

- **28 módulos**
- **84 lecciones** (3 por módulo)
- **224 ejercicios** objetivo (puerta de release: ≥200 verificados)
- **26 retos/proyectos**
- **~180 entradas de referencia** (objetivo de release; mínimo 160 en Fase 7)
- **Glosario** bilingüe

Cada lección incluye: objetivos, tiempo estimado, explicación bilingüe, ejemplos correctos, demostración visual cuando aporta, errores comunes, ejercicio práctico, comprobación de conocimiento, estado de finalización y lecciones relacionadas.

Cada módulo declara prerrequisitos; la recomendación de siguiente paso los respeta.

### 5.2 Tabla de módulos, lecciones y ejercicios

| # | Módulo (ES / EN) | Lecciones | Ejercicios | Nivel | Prerrequisitos |
|---|---|---|---|---|---|
| 01 | Introducción a CSS y hojas de estilo / CSS and stylesheets | 3 | 6 | Principiante | — |
| 02 | Conectar CSS con HTML / Connecting CSS to HTML | 3 | 6 | Principiante | 01 |
| 03 | Sintaxis, reglas, declaraciones y comentarios / Syntax and rules | 3 | 8 | Principiante | 02 |
| 04 | Selectores / Selectors | 3 | 10 | Principiante | 03 |
| 05 | Pseudo-clases y pseudo-elementos / Pseudo-classes and pseudo-elements | 3 | 10 | Principiante | 04 |
| 06 | Cascada, herencia y especificidad / Cascade, inheritance, specificity | 3 | 10 | Principiante | 04 |
| 07 | Valores, unidades, porcentajes y funciones / Values, units, functions | 3 | 9 | Principiante | 03 |
| 08 | Colores, fondos, gradientes y opacidad / Colors and backgrounds | 3 | 9 | Principiante | 07 |
| 09 | Tipografía, fuentes y texto / Typography and text | 3 | 9 | Principiante | 07 |
| 10 | Modelo de caja, tamaño, margen, padding y bordes / Box model | 3 | 10 | Principiante | 09 |
| 11 | Display, visibilidad y overflow / Display and overflow | 3 | 8 | Principiante | 10 |
| 12 | Posicionamiento, bloques contenedores y apilamiento / Positioning | 3 | 10 | Intermedio | 10, 11 |
| 13 | Flexbox | 3 | 10 | Intermedio | 12 |
| 14 | CSS Grid | 3 | 10 | Intermedio | 13 |
| 15 | Diseño responsive y media queries / Responsive design | 3 | 9 | Intermedio | 10, 13, 14 |
| 16 | Container queries y patrones modernos / Container queries | 3 | 8 | Intermedio | 15 |
| 17 | Custom properties y design tokens | 3 | 8 | Intermedio | 06, 10 |
| 18 | Color moderno y espacios de color / Modern color | 3 | 8 | Intermedio | 08, 17 |
| 19 | Transforms, transitions y animaciones / Transforms and animation | 3 | 10 | Intermedio | 12, 13 |
| 20 | Filtros, sombras, máscaras y efectos / Filters, shadows, masks | 3 | 8 | Intermedio | 08, 19 |
| 21 | Propiedades lógicas y writing modes / Logical properties | 3 | 6 | Intermedio | 10, 15 |
| 22 | Arquitectura CSS y mantenibilidad / CSS architecture | 3 | 6 | Avanzado | 06, 17 |
| 23 | Accesibilidad, foco y reduced motion / Accessibility | 3 | 8 | Intermedio | 05, 08, 19 |
| 24 | CSS moderno y compatibilidad / Modern CSS and compatibility | 3 | 6 | Avanzado | 16, 18, 21 |
| 25 | Debugging CSS y DevTools / Debugging CSS | 3 | 6 | Intermedio | 06, 10, 12, 24 |
| 26 | Proyectos de página completa / Full-page projects | 3 | 6 | Intermedio | 13, 14, 15, 17 |
| 27 | Layout y componentes avanzados / Advanced layout and components | 3 | 6 | Avanzado | 14, 16, 19 |
| 28 | Proyecto capstone / Capstone | 3 | 4 | Avanzado | 01–27 |
| **Total** | **28 módulos** | **84** | **224** | | |

> La suma de ejercicios de la tabla es exactamente **224**. La cifra se valida con `tools/stats.mjs` y `tools/coverage.mjs`; el release no se aprueba por debajo de 200.

### 5.3 Distribución por habilidad principal (suma 224)

| Familia | Nº | Ejemplos |
|---|---|---|
| Completar declaraciones | 34 | `gap`, `grid-template-columns`, `font-family` |
| Corregir estilos rotos o en conflicto | 22 | cascada inesperada, shorthand que pisa longhand |
| Seleccionar elementos correctamente | 26 | `:nth-child`, atributos, combinadores |
| Ajustar especificidad y cascada | 16 | conflicto de capas y `!important` |
| Cálculos de modelo de caja | 14 | `box-sizing`, padding, bordes, ancho útil |
| Recrear un resultado visual | 16 | tarjeta, badge, layout de artículo |
| Tipografía y color | 12 | escala tipográfica, contraste, tokens |
| Flexbox | 12 | barra, wrap, alineación, order |
| Grid | 12 | tracks, áreas, auto-placement |
| Responsive | 10 | media queries, mobile-first, rangos |
| Custom properties | 9 | tokens, theming, fallback |
| Transiciones y animaciones | 9 | hover, keyframes, stagger |
| Debug de overflow y posicionamiento | 10 | scroll no deseado, z-index, sticky |
| Accesibilidad y foco | 8 | `:focus-visible`, contraste, motion |
| Componentes y páginas | 14 | nav, pricing, dashboard, hero |
| **Total** | **224** | |

Dificultad: **108 principiante**, **86 intermedio**, **30 avanzado** (conteo actual de `npm run stats`).

### 5.4 Tipos de ejercicio (15 familias del prompt)

1. Completar declaraciones CSS.
2. Corregir estilos rotos o conflictivos.
3. Seleccionar elementos correctamente.
4. Ajustar especificidad y cascada.
5. Corregir cálculos de modelo de caja.
6. Recrear resultados visuales a partir de requisitos.
7. Estilizar tipografía y sistemas de color.
8. Construir layouts Flexbox.
9. Construir layouts Grid.
10. Hacer componentes responsive.
11. Usar custom properties y design tokens.
12. Implementar transiciones y animaciones.
13. Depurar overflow y posicionamiento.
14. Mejorar accesibilidad y estados de foco.
15. Construir componentes y estilos de página.

Cada ejercicio declara su familia principal y etiquetas secundarias.

### 5.5 Retos y proyectos (26)

| Track | Cantidad | Piezas |
|---|---|---|
| Retos cortos | 8 | tarjeta de perfil, tarjeta de precio, badge, set de botones, mini-galería, nav responsive, hero, campo de formulario accesible |
| Repasos de módulo | 6 | repaso 01–03, 04–06, 07–10, 11–13, 14–17, 18–20 |
| Multiconcepto | 5 | dashboard Grid, galería responsive, layout de artículo, header sticky + hero, formulario con estados |
| Mini-proyectos | 6 | landing page, portafolio, página de precios, blog, panel de administración, sistema de diseño con tokens |
| Capstone | 1 | sitio de producto completo: layout responsive, componentes, tokens, accesibilidad y movimiento |
| **Total** | **26** | |

Un reto puede usar varios archivos locales (HTML + CSS) y comparte el motor de evaluación, pero su checklist y requisitos son propios. No se sustituye el aprendizaje por puntos o insignias.

### 5.6 Referencia CSS (objetivo ~180 entradas)

| Categoría | Objetivo |
|---|---|
| Propiedades (layout, caja, tipografía, color, fondos, efectos, etc.) | ~95 |
| Selectores | ~25 |
| At-rules (`@media`, `@supports`, `@container`, `@layer`, `@keyframes`, `@property`, `@font-face`, …) | ~12 |
| Funciones (`var`, `calc`, `clamp`, `min`, `max`, `color-mix`, `oklch`, `repeat`, `minmax`, …) | ~20 |
| Unidades (`px`, `rem`, `em`, `%`, `vw`, `svh`, `ch`, `fr`, `cqw`, …) | ~15 |
| Conceptos (cascada, especificidad, formatting context, containing block, …) | ~15 |

Cada entrada incluye: nombre y sintaxis, categoría, propósito, ejemplo, valores/patrones, relacionadas, notas de uso, notas de accesibilidad, compatibilidad, estado (estable/limitado/experimental/obsoleto) y enlaces a lecciones/ejercicios.

---

## 6. Modelos de datos (resumen)

Los esquemas completos y ejemplos están en [`ARCHITECTURE.md`](ARCHITECTURE.md) y [`CONTENT_GUIDELINES.md`](CONTENT_GUIDELINES.md).

### 6.1 IDs estables

- Módulo: `m01` … `m28`
- Lección: `m01-l01`
- Ejercicio: `ex-m01-l01-01`
- Reto: `ch-01` … `ch-26`
- Referencia: `ref-property-display`, `ref-selector-has`, `ref-atrule-media`, `ref-function-clamp`, `ref-unit-rem`, `ref-concept-cascade`
- Requisito dentro de ejercicio: `r1` … `rN`

Los IDs no dependen del idioma y no se renombran una vez publicados.

### 6.2 Ejercicio (campos obligatorios)

`id`, `moduleId`, `lessonId`, `family`, `difficulty`, `title{es,en}`, `prompt{es,en}`, `instructions{es[],en[]}`, `html` inicial, `css` inicial, `editable{html,css}`, `requirements[]`, `hints[{es,en}]`, `feedback{pass,fail}`, `solution{html,css}`, `tags[]`, `concepts[]`, `evaluation{viewport,waitMs}`.

Cada requisito tiene: `id`, `label{es,en}`, `why{es,en}`, `hint{es,en}`, `check{type,...}` y peso opcional.

### 6.3 Reto

`id`, `order`, `track` (`short`/`review`/`multi`/`project`/`capstone`), `title`, `summary`, `prompt`, `difficulty`, `estimatedMinutes`, `prerequisites[]`, `relatedLessons[]`, `files[]`, `requirements[]`, `checklist[{es,en}]`, `hints[{es,en}]`, `evaluation{viewport}`, `solution{html,css}`, `tags[]`, `concepts[]` y `feedback{pass,fail}`. Los archivos actuales son `index.html` y `styles.css`, ambos editables.

### 6.4 Lección

`id`, `moduleId`, `order`, `title{es,en}`, `objectives[{es,en}]`, `estimatedMinutes`, `prerequisites[]`, `sections[]` (bloques tipados: texto, código, demo, figura, aviso, comparación, errores comunes, comprobación, resumen), `exerciseIds[]`, `relatedLessonIds[]`.

### 6.5 Progreso (IndexedDB `cssls`, versión 2)

| Store | Clave | Contenido |
|---|---|---|
| `progress` | `id` (`lesson:…`, `exercise:…`, `challenge:…`) | estado, fechas, mejor resultado, intentos, pistas usadas, solución consultada, checklist y tiempo activo |
| `attempts` | autoIncrement (índice `exerciseId`, `at`) | resultado por intento, checks fallidos, código enviado (hash y copia acotada) |
| `drafts` | `exerciseId` | HTML/CSS actuales, `updatedAt` |
| `activity` | autoIncrement (índice `at`) | tipo de evento, referencia, fecha local |
| `meta` | `key` | versión de esquema, última ruta, migraciones aplicadas |

Preferencias en `localStorage` bajo `cssls.prefs.v1`: idioma, tema de app, tema de editor, sidebar, preset de viewport, tamaño de paneles.

### 6.6 Autoguardado

- Borradores: debounce de 700 ms; escritura transaccional; estado `guardando → guardado` solo tras confirmación de IndexedDB.
- Tiempo activo: guardado cada 15 s durante ventanas de actividad, con corte tras 60 s de inactividad y volcado al ocultar/cerrar.
- Progreso: al completar lección/ejercicio/reto y al cambiar de ruta.
- Ruta y preferencias: al navegar/cambiar.
- `visibilitychange` y `pagehide` fuerzan el volcado pendiente.
- Error de almacenamiento: aviso persistente, no se muestra “guardado”, se conserva el contenido en memoria.

### 6.7 Reinicio de curso

Menú claro (Ajustes y menú de cuenta local) → diálogo que explica qué se borra → confirmación explícita → descarte de autoguardado pendiente → limpieza de progreso/intentos/actividad; los borradores se borran solo si se marca la opción (marcada por defecto) → idioma y tema se conservan salvo que se elija “restaurar preferencias”. Acción separada: **Reiniciar ejercicio actual**, que restaura el código inicial sin tocar el progreso de otros.

---

## 7. Evaluación

### 7.1 Tipos de comprobación (17)

1. `syntax` — el CSS parsea sin errores en el ámbito evaluado.
2. `rule` — selector + propiedad (+ valor) presente en la hoja, con comparación estructurada.
3. `computed` — estilo computado de un elemento en un viewport dado.
4. `layout` — geometría (posición, tamaño, fila/columna, gap, orden, wrap) con tolerancia.
5. `responsive` — compuesto de checks a varios viewports.
6. `at-rule` — `@media`, `@supports`, `@container`, `@keyframes`, `@layer`, `@property`.
7. `custom-property` — declarada y usada mediante `var()`.
8. `selector-usage` — selector requerido presente/ausente.
9. `prohibited` — propiedad, selector, `!important` o técnica prohibida.
10. `important` — uso requerido o prohibido de `!important`.
11. `function-usage` — `calc()`, `clamp()`, `minmax()`, `repeat()`, `color-mix()`, `var()`…
12. `unit-usage` — unidad requerida (`rem`, `fr`, `cqw`…).
13. `animation` — `animation-*`, `transition-*`, `@keyframes` y estado final.
14. `a11y-focus` — foco programático y estilo `:focus-visible` computado.
15. `contrast` — relación de contraste calculada sobre colores computados.
16. `dom` — existencia, número y estructura de elementos en el HTML del ejercicio.
17. `resources` — sin recursos externos ni `@import` remoto; fuentes locales/datos.

### 7.2 Reglas de evaluación

- No se compara texto exacto como criterio principal.
- Se normalizan espacios, mayúsculas de palabras clave, colores equivalentes y longitudes equivalentes.
- Se conservan comprobaciones de sintaxis cuando la lección enseña una técnica concreta (p. ej. exigir `repeat()` o `oklch()`).
- Los checks de layout usan tolerancias (1–2 px por defecto) y viewports explícitos.
- La retroalimentación explica **qué pasó, qué falta, por qué importa y qué probar después**; no revela la solución.
- Pistas progresivas; la solución completa requiere intento previo o todas las pistas, más confirmación.
- CSS malformado: el parser recupera, el ejercicio sigue abriéndose y se muestra un diagnóstico claro.

### 7.3 Flujo de evaluación

1. Sanear HTML y CSS.
2. Construir documento de evaluación con CSP.
3. Para cada viewport distinto: cargar iframe oculto, esperar `load`, `document.fonts.ready` y dos `requestAnimationFrame`.
4. Recoger contexto: DOM, estilos computados (bajo demanda) y rectángulos.
5. Ejecutar checks en orden, capturando errores por check.
6. Agregar resultado por requisito y puntuación.
7. Guardar intento y actualizar progreso.
8. Renderizar feedback bilingüe con estado por requisito.

---

## 8. Interfaz y sistema de diseño

### 8.1 Dirección visual

Editorial cálida y precisa, no una plantilla genérica: papel cálido, tinta profunda, acento cálido y acento técnico frío para estados. Jerarquía fuerte, espacio generoso, tarjetas de lección, marcadores de progreso y diagramas propios en SVG/CSS.

La inspiración de Skilio se limita a ritmo editorial, narrativa y presentación didáctica; **no** se copian marca, textos ni recursos. DevDocs inspira la organización de referencia; Exercism, la práctica guiada. VS Code inspira únicamente la disposición del editor.

### 8.2 Layout

- Barra superior compacta (56 px): logo, navegación principal, búsqueda, idioma, tema, menú.
- Sidebar izquierda colapsable (280 px): módulos y lecciones con progreso.
- Área central: lección, simulador o biblioteca.
- Panel derecho contextual (320 px) donde aporta: requisitos, pistas, inspector.
- Paneles redimensionables en el simulador (ratón, teclado, doble clic; tamaño recordado).
- Responsive: 1280 / 1024 / 768 / 560; mobile con sidebar en drawer y paneles apilados.

### 8.3 Tokens

Colores (superficies, texto, bordes, acentos, estados), tipografía, espaciado, radios, sombras, foco, movimiento y z-index. Temas claro/oscuro/sistema; tema de editor independiente (oscuro por defecto). Fuentes del sistema; nunca remotas. Iconos SVG locales, no emoji como iconos principales.

### 8.4 Accesibilidad

Objetivo WCAG 2.2 AA: HTML semántico, landmarks, skip link, foco visible, navegación completa por teclado, diálogos con trampa de foco, `aria-live` para guardado y feedback, contraste ≥ 4.5:1 en texto, estados no basados solo en color, `prefers-reduced-motion`, etiquetas accesibles y tamaños de objetivo adecuados.

### 8.5 Editor (alcance honesto)

**Disponible hoy:** numeración, resaltado CSS y HTML, autoindentación, `Tab`/`Shift+Tab`, editor de ejercicios con HTML de solo lectura, editor multiarchivo de retos con HTML y CSS editables, deshacer/rehacer nativo, splitter editor/vista previa, presets y viewport personalizado, búsqueda/reemplazo, autocompletado local, formato conservador, diagnósticos, inspector de estilos computados, comparación con la solución, ejecutar, reiniciar y comprobar.

**Planificado:** tema y preferencias avanzadas del editor (fases posteriores). La búsqueda global y el respaldo/importación de borradores y progreso ya están disponibles.

No incluido: paridad con VS Code, LSP, extensiones, minimapa, multcursor, refactors automáticos. La matriz de funciones en Ajustes distingue lo disponible de lo planificado.

---

## 9. Búsqueda y navegación

- Índice local de 542 recursos: módulos, lecciones, ejercicios, retos y referencia. No existe aún un glosario independiente.
- Búsqueda bilingüe, insensible a diacríticos, con ranking por título, etiquetas y cuerpo.
- Paleta `Ctrl+K` y página `#/search` con filtros por tipo, módulo, dificultad y track.
- Contenido relacionado entre lecciones, ejercicios, retos y referencia.
- Recomendación de siguiente paso según prerrequisitos y progreso; incluye retos y es determinista.

### Rutas

```text
#/                      Inicio / dashboard
#/course                Curso (módulos)
#/course/:moduleId      Detalle de módulo
#/lesson/:lessonId      Lección
#/exercises             Biblioteca de ejercicios
#/exercise/:exerciseId  Simulador de ejercicio
#/challenges            Retos
#/challenge/:id         Reto
#/reference             Referencia CSS
#/reference/:id         Entrada de referencia
#/search?q=…&type=…     Búsqueda
#/progress              Progreso
#/settings              Ajustes
*                       404
```

---

## 10. Plan de fases (14 fases, aprobación obligatoria)

> **Regla:** no se inicia una fase sin aprobación explícita. Al final de cada fase: pruebas, criterios de aceptación, actualización de este archivo, resumen, archivos, resultados honestos, limitaciones y solicitud de aprobación.

### Fase 0 — Inspección y definición (completada)

**Entregables:** este plan, `README.md`, `ARCHITECTURE.md`, `CONTENT_GUIDELINES.md`, `TESTING.md`, `CHANGELOG.md`; inspección del entorno; estructura y decisiones.
**Aceptación:** documentación coherente, alcance y fases definidos, sin código de aplicación. **Estado: cumplido.**

### Fase 1 — Base funcional end-to-end (completada)

**Alcance:** shell, idioma/tema, dashboard, servidor local, lección muestra, simulador, ejercicio evaluado, IndexedDB/autoguardado, reinicio de curso y ajustes.

**Implementado:** sí, con una lección completa, un ejercicio de 8 requisitos, demo aislada, editor con numeración/resaltado, vista previa, evaluación por estilos computados, persistencia, reinicio y páginas de curso/ejercicios/progreso/ajustes.

**Aceptación:** flujo completo verificado; recarga restaura código y resultado; ambos idiomas y temas; reinicio funciona; 0 errores de consola en la regresión; 35/35 pruebas unitarias; auditoría offline estática y simulación con hosts externos bloqueados; evaluación 8/8 con la solución. **Estado: cumplido.**

### Fase 2 — Sistema de diseño y shell responsive (completada)

**Alcance:** tokens finales, componentes reutilizables, estados, accesibilidad del shell, layout del editor, paneles redimensionables, `DESIGN_SYSTEM.md`, contraste y teclado.

**Implementado:** `DESIGN_SYSTEM.md`; splitter con puntero/teclado/doble clic y preferencia persistida; contraste automatizado 29/29; roles de pestañas y paneles; etiquetas accesibles en nav; corrección de drawer/nav móvil; revisión 1280/1024/768/560 sin desbordamiento; ajustes visuales de hero, tarjetas y ajustes.

**Aceptación:** tokens documentados; todos los pares de texto ≥ 4.5:1; navegación por teclado del splitter y drawer; 36/36 unitarias; regresión sin errores; responsive sin overflow. **Estado: cumplido.**

### Fase 3 — Motor de curso y experiencia de lección (completada)

**Alcance:** carga de módulos/lecciones, navegación con prerrequisitos, estados de finalización, bloques ricos, enlaces relacionados y progreso de lectura.

**Implementado:** página de módulo; dos módulos y cuatro lecciones; prerrequisitos de lección y módulo con avisos y estados; recomendación que respeta la cadena; progreso de lectura persistente; bloques `steps` y `table`; validación y pruebas de prerrequisitos; navegación por orden de módulo.

**Aceptación:** módulos y lecciones cargan; prerrequisitos desbloquean en orden; lectura se conserva al recargar; tabla y pasos renderizan y validan; recomendación correcta; 38/38 unitarias; regresión de curso con 0 errores. **Estado: cumplido.**

### Fase 4 — Mejoras del simulador/editor (completada)

**Alcance:** buscar/reemplazar, autocompletado, formato, diagnósticos, viewport personalizado, inspector, comparación con solución y accesibilidad del editor.

**Implementado:** todo lo anterior con datasets locales, lint tolerante, formato conservador, inspector en iframe aislado, viewport persistido, comparación lado a lado y mensajes bilingües.

**Aceptación:** autocompletado de propiedades/valores; búsqueda y reemplazo; formato con pseudo-selectores intactos; diagnósticos navegables; viewport personalizado persistente; inspector con 15 propiedades; comparación de dos columnas; 52/52 unitarias; 0 errores en regresión limpia. **Estado: cumplido.**

### Fase 5 — Motor de ejercicios (completada)

**Alcance:** registro completo de los 17 tipos de check, validación de esquema, feedback por requisito, pistas progresivas, gating de solución, biblioteca con filtros, historial de intentos.

**Implementado:** esquema declarativo y recursivo; validación en el validador de contenido; filtros de biblioteca; historial completo; arnés de navegador con 34 fixtures; fallback de foco; pruebas de esquema.

**Aceptación:** 17 tipos con fixture positivo y negativo; 34/34 fixtures; 56/56 unitarias; filtros y limpieza; historial con fila real; biblioteca sin resultados; 0 errores en consola. **Estado: cumplido.**

### Fase 6 — Currículo inicial (completada)

**Alcance:** módulos 01–05 (15 lecciones, 40 ejercicios) con contenido bilingüe completo y verificación starter/solución.

**Implementado:** m01 con 3 lecciones y 6 ejercicios; m02 con 3 lecciones y 6 ejercicios; m03 con 3 lecciones y 8 ejercicios; m04 con 3 lecciones y 10 ejercicios; m05 con 3 lecciones y 10 ejercicios. Manifiesto y prerrequisitos actualizados. Verificador de navegador que ejecuta los 40 ejercicios con el motor real.

**Aceptación:** validación 5/15/40 sin errores; 56/56 unitarias; 34/34 fixtures; 40/40 soluciones al 100% y 40/40 starters fallando al menos un requisito; 29/29 contraste; 65 archivos offline; 0 referencias externas. **Estado: cumplido.**

> Reparto de contenido para reducir riesgo: Fase 6 produjo 40 ejercicios (módulos 01-05); Fase 7 produjo 47 (módulos 06-10) y 40 de muestra en los módulos 11-28; Fase 8 completa los ~97 restantes hasta 224 y valida el total.

### Fase 7 - Currículo avanzado y referencia (completada)

**Alcance:** módulos 06–10 con ejercicios; lecciones 11–28 (teoría bilingüe) y 40 ejercicios de muestra; referencia de 180 entradas con búsqueda y filtros.

**Implementado:** m06 10, m07 9, m08 9, m09 9 y m10 10 ejercicios; m11–m28 con 54 lecciones y 40 ejercicios de muestra; catálogo de 180 entradas con rutas, búsqueda, filtros, detalle, relaciones y enlaces a lecciones; validador y textos de interfaz actualizados.

**Aceptación:** validación 28/84/127/180 sin errores; 57/57 unitarias; 34/34 fixtures; verificación starter/solución de los 127 ejercicios; 29/29 contraste; auditoría offline sin referencias externas. **Estado: cumplido.**

> Reparto de contenido para reducir riesgo: Fase 7 produjo 87 ejercicios nuevos (47 de m06–m10 + 40 de muestra en m11–m28); Fase 8 completa los ~97 restantes hasta 224 y valida el total.

### Fase 8 - Producción de 200+ ejercicios (completada)

**Alcance:** ejercicios restantes hasta 224 (~97, concentrados en m11-m28); validación de IDs, cobertura, bilingüismo, starter/solución y duplicados; informe de cobertura.

**Implementado:** 97 ejercicios nuevos con la distribución exacta por módulo; `tools/stats.mjs`, `tools/coverage.mjs` y scripts `npm run stats`/`npm run coverage`; verificación por rangos de módulos; manifiesto y pruebas actualizados.

**Aceptación:** validación 28/84/224/180; 58/58 unitarias; 34/34 fixtures; 224/224 soluciones y starters; cobertura sin lecciones vacías ni duplicados; 29/29 contraste; offline 114 archivos. **Estado: cumplido.**

### Fase 9 — Retos y mini-proyectos (completada)

**Alcance:** 26 retos con requisitos, checklists, pistas, checks automáticos, simulador multiarchivo y capstone.

**Implementado:** cinco tracks (`short`, `review`, `multi`, `project`, `capstone`); biblioteca y detalle; editor HTML + CSS; vista previa aislada; checklist, pistas, solución, historial y progreso persistente; validador y verificador de retos.

**Aceptación:** validación 28/84/224/26/180; 60/60 unitarias; 34/34 fixtures; 224/224 ejercicios y 26/26 retos con solución que pasa y starter que falla; cobertura sin lecciones vacías ni duplicados; 29/29 contraste; offline 117 archivos; UI de retos y filtros comprobada con 0 errores de consola. **Estado: cumplido.**

### Fase 10 — Persistencia y progreso reforzados (completada)

**Alcance:** migraciones versionadas, exportación/importación local de respaldo, recuperación tras cierre, cuota/errores, tiempo activo fiable, reinicio completo y panel de progreso ampliado.

**Implementado:** IndexedDB v2; `migrations.js`, `backup.js`, `storage.js` y `active-time.js`; mutaciones transaccionales; respaldos JSON validados; health check de escritura/cuota; descarte de autoguardado pendiente en acciones destructivas; analítica de retos, tiempo, rachas y borradores.

**Aceptación:** 72/72 unitarias; migración real v1→v2 con índices nuevos; exportación e importación UI restauradas sin pérdida; respaldo inválido rechazado; borrador recuperado tras recarga; reinicio sin borradores resucitados; tiempo activo persistido; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 121 archivos. **Estado: cumplido.**

### Fase 11 — Búsqueda, navegación y recomendaciones (completada)

**Alcance:** índice bilingüe completo, paleta `Ctrl+K`, filtros, contenido relacionado, continuar aprendiendo y recomendación por prerrequisitos.

**Implementado:** índice de 542 recursos; búsqueda ES/EN sin diacríticos; filtros por tipo/módulo/dificultad/track; página `#/search`; paleta con teclado; relacionados en cuatro vistas; recomendaciones de retos.

**Aceptación:** 81/81 unitarias; índice generado idéntico al runtime; búsqueda ES/EN y filtros comprobados; paleta y navegación por teclado; relacionados en lección/ejercicio/reto/referencia; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 127 archivos; 0 errores de consola. **Estado: cumplido.**

### Fase 12 — Calidad, accesibilidad y seguridad (completada)

**Alcance:** auditoría WCAG 2.2 AA, teclado, contraste, sandbox, CSP, aislamiento, contenido técnico, compatibilidad etiquetada, responsive y operación offline.

**Implementado:** `tests/browser/audit.html` y `tests/browser/security.html`; correcciones de skip link, foco, ARIA, IDs, toasts, paleta y overflow; auditorías Lighthouse y revisión técnica de contenido.

**Aceptación:** 43/43 comprobaciones de interfaz; 12/12 seguridad/resiliencia; Lighthouse accesibilidad 1.0 en 7 rutas; 81/81 unitarias; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 127 archivos. **Estado: cumplido.**

### Fase 13 — Verificación final y release (completada)

**Alcance:** regresión completa, verificación de ejercicios/retos, instalación limpia, prueba offline, documentación final y lanzador.

**Implementado:** todas las puertas finales; copia limpia en `127.0.0.1:4187`; `start.bat` en `4188`; Chrome headless con hosts externos bloqueados; `RELEASE_NOTES.md`; versión 1.0.0.

**Aceptación:** 81/81 unitarias; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 43/43 interfaz; 12/12 seguridad; Lighthouse 1.0 en 7 rutas; 29/29 contraste; offline 127 archivos; instalación limpia y evaluación offline 5/5. **Estado: cumplido.**

---

## 11. Pruebas y criterios de aceptación

Detalle completo en [`TESTING.md`](TESTING.md).

- **Unitarias (`node --test`)**: parser CSS, normalizador de valores, validación de checks, i18n, integridad de contenido, IDs, estadísticas, índice de búsqueda, migraciones, recomendación.
- **Arnés de navegador**: fixtures positivos y negativos por tipo de check; solución pasa y starter falla en cada ejercicio.
- **Manuales**: arranque, navegación, idioma, tema, lección, ejercicio correcto/incorrecto, responsive, autoguardado, reinicio, persistencia, búsqueda, teclado, aislamiento, offline, CSS inválido, fallo de almacenamiento.
- **Seguridad**: scripts bloqueados en ambos iframes; sin red desde el contenido; sin acceso al padre desde la vista previa; `url()` externas bloqueadas; navegación superior bloqueada.
- **Contenido**: 224 ejercicios abribles, bilingües, sin duplicados superficiales, con feedback útil y solución verificada.

Ninguna prueba se marcará como superada sin haberla ejecutado.

---

## 12. Riesgos y limitaciones conocidas

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Volumen de contenido (84 lecciones, 224 ejercicios) | Alto | Producción por lotes, validadores, plantillas, revisión por fases; nunca bajar de 200 sin aprobación |
| Diferencias de renderizado entre navegadores | Medio | Tolerancias, checks semánticos, matriz Chromium/Firefox, notas de compatibilidad |
| Evaluación de layout y estilos computados | Medio | Iframe de evaluación dedicado, esperas deterministas, tolerancias, pruebas de fixtures |
| Parser CSS propio incompleto | Medio | Parser tolerante + recuperación de errores + casos de prueba; no se usa para validar gramática completa |
| Transiciones/animaciones dependientes del tiempo | Medio | Verificar propiedades computadas y keyframes; evitar capturas por frame |
| `allow-same-origin` en el iframe de evaluación | Alto si se combina con scripts | Sin `allow-scripts`, CSP estricta, saneamiento, pruebas de seguridad; nunca se habilita script |
| Fuentes distintas por sistema | Bajo | Stacks del sistema, comparaciones sin métricas tipográficas estrictas |
| Evicción/cuota de almacenamiento | Medio | Health check de escritura/cuota y respaldo local implementados en Fase 10 |
| Prueba offline física | Medio | Simulación con todos los hosts externos bloqueados superada; desconexión real de red se repetirá en Fase 13 |
| Accesibilidad del editor basado en textarea | Medio | Etiquetas ARIA, teclado, foco, pruebas manuales; límites documentados |

### Limitaciones conocidas (Release 1.0)

- Los 224 ejercicios y los 26 retos están completos; el verificador cubre ambos con el motor real.
- Los retos usan exactamente dos archivos editables (`index.html` y `styles.css`); no son un IDE ni un gestor de proyectos arbitrarios.
- El checklist de entrega es manual y persistente; solo los `requirements` participan en la puntuación automática.
- El arnés de 34 fixtures valida los tipos de check; no sustituye la revisión visual de cada entrega.
- Ejercicios, retos y persistencia se verifican en **Chromium**; Firefox y Safari siguen pendientes.
- La desconexión **física** de red no se ha probado; la CSP y la auditoría estática impiden recursos externos.
- Lighthouse y la auditoría DOM no sustituyen una prueba con lector de pantalla físico ni una revisión WCAG manual completa.
- La referencia tiene descripciones compactas; no sustituye la documentación completa de MDN/W3C.
- La búsqueda es léxica local, no semántica ni difusa; requiere términos presentes en el contenido.
- No hay glosario completo ni una fuente de contenido independiente para él.
- Algunas lecciones teóricas no incluyen demo o figura; se añaden cuando aportan.
- El respaldo está limitado a 10 MB y la importación reemplaza los datos actuales tras confirmación.
- El tiempo activo es una estimación por ventanas de actividad, no un cronómetro exacto al milisegundo.

---

## 13. Decisiones del usuario

| ID | Decisión | Estado |
|---|---|---|
| D1 | Stack vanilla sin dependencias ni build | **Aprobada** (Fase 1 implementada así) |
| D2 | Doble iframe: vista previa `sandbox=""` + evaluación `allow-same-origin` sin scripts | **Aprobada y verificada** |
| D3 | 28 módulos, 84 lecciones, 224 ejercicios (release ≥200), 26 retos | **Aprobada**; 224 ejercicios completados en Fase 8 y 26 retos completados en Fase 9 |
| D4 | Lanzador `start.bat`; `.exe` opcional | **Aprobada**; `start.bat` verificado; no se genera `.exe` |
| D5 | Tema de app inicial “sistema”; editor oscuro por defecto; español inicial | **Aprobada e implementada** |

Las Fases 1–13 fueron aprobadas explícitamente por el usuario. **La release 1.0.0 está completada; no hay una Fase 14 planificada.**

---

## 14. Registro de sesiones

### 2026-11-27 — Fase 0

- Inspeccionada la carpeta: solo el prompt maestro.
- Verificado el entorno (Node 22.19, npm 10.2.5, Python 3.13.7, Git 2.37.2).
- Inspeccionado el proyecto hermano HTML Learning Studio para alinear convenciones (sin copiar contenido).
- Creados los seis documentos obligatorios.
- Sin código de aplicación, contenido ni dependencias.
- **Siguiente paso exacto:** aprobación del usuario → Fase 1.

### 2026-11-27 — Fase 1

- Implementada la base funcional completa: servidor, shell, router, i18n, temas, dashboard, curso, lección, biblioteca, simulador, evaluación, persistencia, ajustes y reinicios.
- Creados `index.html`, `start.bat`, `package.json`, `server/serve.mjs`, 40 módulos JS, 6 hojas CSS, contenido muestra, figura SVG, herramientas y pruebas.
- Parser CSS tolerante, normalizador de colores/longitudes, 17 tipos de check y motor de evaluación en iframe oculto sin scripts.
- Verificado: `npm test` 35/35; `npm run validate` sin errores; `npm run offline` sin referencias externas (51 archivos); regresión en Chrome 1440×1000 con 0 errores de consola; responsive sin desbordamiento a 390 px con navegación inferior fija.
- Verificado end-to-end: solución 8/8, recarga conserva 8/8 y borrador, lección completada, dashboard 100%, reinicio de ejercicio y reinicio total de curso.
- Verificado con todos los hosts externos bloqueados: arranque, evaluación 8/8 y solo recursos `127.0.0.1`.
- Capturas y evidencias en `reports/`; informe en `reports/PHASE1_TEST_REPORT.md`.
- Limitaciones: una sola lección/ejercicio; Firefox y desconexión física de red pendientes; arnés de navegador automatizado llega en Fase 5; paneles redimensionables y búsqueda aún no implementados.
- **Siguiente paso exacto:** aprobación del usuario → Fase 2.

### 2026-11-27 — Fase 2

- Creado `DESIGN_SYSTEM.md` con tokens, componentes, estados, accesibilidad, responsive y límites.
- Añadido splitter editor/preview con puntero, teclado, doble clic y preferencia `panelSplit` persistida.
- Añadido `tools/check-contrast.mjs` y script `npm run contrast`: 29/29 pares ≥ 4.5:1.
- Corregidos: nav inferior móvil atrapado por `backdrop-filter`, cierre de sidebar visible en escritorio, hero de progreso demasiado alto, tarjetas demasiado estrechas, ayudas duplicadas en Ajustes y contraste de texto pequeño.
- Añadidos roles/etiquetas accesibles a nav, pestañas y paneles; segmented con grupo etiquetado.
- Verificado responsive a 1280/1024/768/560 sin desbordamiento; splitter oculto ≤900; nav inferior solo ≤760.
- `npm test` 36/36 (nueva prueba de clamp del splitter); regresión 8/8 con 0 errores de consola y capturas actualizadas.
- **Siguiente paso exacto:** aprobación del usuario → Fase 3.

### 2026-11-27 — Fase 3

- Añadidos dos módulos y cuatro lecciones: m01-l01/l02/l03 y m02-l01.
- Implementada la página de módulo (`#/course/:moduleId`) con progreso, lecciones, ejercicios y prerrequisitos.
- Prerrequisitos de lección y módulo con avisos, candados, enlaces y recomendación que respeta la cadena.
- Corregido el orden de lecciones al cruzar módulos; navegación anterior/siguiente ahora sigue el orden curricular.
- Progreso de lectura persistente y monótono por lección, con barra fija y porcentaje en rail/curso/módulo.
- Nuevos bloques `steps` y `table`, validación de prerrequisitos, relatedLessonIds y plannedLessons.
- Verificado: solución 8/8, recarga 8/8, l01→l02 desbloqueada, lectura 43→100, l03 con tabla de 4 filas, m02 desbloqueado tras m01, dashboard 4/5 y 0 errores.
- `npm test` 38/38; validación 2 módulos/4 lecciones/1 ejercicio; contraste 29/29; offline 54 archivos.
- Capturas en `reports/`; informe `reports/PHASE3_TEST_REPORT.md`.
- **Siguiente paso exacto:** aprobación del usuario → Fase 4.

### 2026-11-27 — Fase 4

- Añadidos búsqueda/reemplazo, autocompletado local, formato conservador, diagnósticos, viewport personalizado, inspector y comparación con solución.
- Autocompletado con contexto de propiedad/valor/at-rule/pseudo y aceptación por teclado/ratón.
- Formato probado con pseudo-selectores intactos, comentarios, cadenas y data URLs.
- Diagnósticos con lista navegable por línea/columna y mensajes bilingües.
- Inspector de 15 propiedades computadas en iframe aislado; comparación en dos columnas.
- Corregido `Ctrl+Shift+F` (antes lo capturaba Ctrl+F) y el formato de `:hover`.
- Verificado: autocompletado display; búsqueda 1/2 y reemplazo total; formato; 1 error de sintaxis con diagnóstico; viewport 500×700 persistido; inspector 6 elementos/15 filas; 0 errores.
- `npm test` 52/52; validación 2/4/1; contraste 29/29; offline 57 archivos.
- Capturas e informe en `reports/PHASE4_TEST_REPORT.md`.
- **Siguiente paso exacto:** aprobación del usuario → Fase 5.

### 2026-11-27 — Fase 5

- Añadido esquema declarativo para los 17 checks y validación recursiva de responsive.
- Integrado el esquema en `validate-content` y en `validateCheckDefinition`.
- Biblioteca con búsqueda sin diacríticos, filtros por módulo/dificultad/estado, limpieza y contador.
- Historial completo de intentos en diálogo con fecha, puntuación, estado y fallos.
- Añadido arnés `tests/browser/runner.html` con 34 fixtures positivos/negativos.
- Fallback de foco por reglas `:focus`/`:focus-visible` cuando el iframe no activa el foco.
- Verificado: 34/34 fixtures, 56/56 unitarias, filtros, historial y 0 errores.
- `npm run offline` 58 archivos; contraste 29/29.
- Capturas e informe en `reports/PHASE5_TEST_REPORT.md`.
- **Siguiente paso exacto:** aprobación del usuario → Fase 6.

### 2026-11-27 — Fase 6

- Completados los módulos 01–05: 15 lecciones bilingües y 40 ejercicios con 164 requisitos y 89 pistas.
- Actualizado `content/manifest.json` a 5 módulos, 15 lecciones y 40 ejercicios; prerrequisitos m02→m03→m04→m05.
- Añadido `tests/browser/exercises.html`/`exercises.js`: verificación real de solución y starter para todos los ejercicios.
- Verificado: validación 5/15/40; 56/56 unitarias; 34/34 fixtures; 40/40 soluciones; 40/40 starters fallan; 29/29 contraste; 65 archivos offline.
- Corregidos selectores agrupados no cubiertos por `rule`, shorthands de padding comparados como un solo valor, propiedades de outline, fondos base y soluciones con `background` frente a `background-color`.
- Textos de interfaz actualizados a Fase 6 y recuentos reales; `README`, `TESTING`, `CHANGELOG` y este plan actualizados.
- **Siguiente paso exacto:** aprobación del usuario → Fase 7.

### 2026-11-27 — Fase 7

- Añadidos los módulos 06–10 con 15 lecciones y 47 ejercicios; m11–m28 con 54 lecciones y 40 ejercicios de muestra.
- Añadida la referencia CSS de 180 entradas con propiedades, selectores, at-rules, funciones, unidades y conceptos.
- Implementadas rutas `#/reference` y `#/reference/:id`, búsqueda sin diacríticos, filtros por tipo/categoría/estado y detalle con relaciones y lecciones.
- Añadido validador de referencia y carga desde manifiesto; dashboard, navegación y ajustes actualizados.
- Verificado: validación 28/84/127/180; 57/57 unitarias; 34/34 fixtures; verificación de los 127 ejercicios; 29/29 contraste; offline sin referencias externas.
- Corregidos tres ejercicios de la primera pasada de verificación y las etiquetas i18n de las familias nuevas.
- **Siguiente paso exacto:** aprobación del usuario → Fase 8.

### 2026-11-27 — Fase 8

- Añadidos los 97 ejercicios restantes hasta 224 con distribución exacta por módulo.
- Añadidos `tools/stats.mjs` y `tools/coverage.mjs`, scripts `npm run stats`/`npm run coverage` y verificación por rangos de módulos.
- Corregidos dos checks de layout/computed y un ejercicio duplicado de agrupación para dejar la cobertura sin duplicados.
- Verificado: validación 28/84/224/180; 58/58 unitarias; 34/34 fixtures; 224/224 soluciones/starters; cobertura limpia; 29/29 contraste; offline 114 archivos.
- **Siguiente paso exacto:** aprobación del usuario → Fase 9.

### 2026-11-28 — Fase 9

- Implementadas las rutas `#/challenges` y `#/challenge/:id`, la biblioteca filtrable y el editor multiarchivo HTML + CSS.
- Producidos 26 retos bilingües: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone; 155 requisitos, 52 pistas, 87 pasos de checklist y 52 archivos editables.
- Añadida persistencia de progreso, intentos, borradores, checklist, pistas y solución consultada; actualizados manifiesto, validador, cobertura, estadísticas, i18n y versión `0.9.0`.
- Corregido el selector de foco de `ch-19`, el icono `clock`, la barra de progreso de tarjetas, el contador de retos del dashboard y la traducción de razones de checks kebab-case.
- Verificado: validación 28/84/224/26/180; 60/60 unitarias; 34/34 fixtures; 224/224 ejercicios y 26/26 retos; cobertura limpia; 29/29 contraste; offline 117 archivos; dashboard, ajustes, biblioteca y detalle sin errores de consola.
- **Siguiente paso exacto:** aprobación del usuario → Fase 10.

### 2026-11-28 — Fase 10

- Añadido IndexedDB v2 con migraciones registradas e índices de progreso/retos; actualizaciones de progreso transaccionales.
- Implementados respaldos JSON locales con validación, límite de 10 MB, confirmación, importación transaccional y preferencias opcionales.
- Añadida comprobación real de escritura/cuota, recuperación de borradores y descarte de autoguardado pendiente antes de reiniciar/importar.
- Implementado tiempo activo por ventanas de actividad y analítica de retos, rachas, borradores e intentos.
- Verificado: migración real v1→v2; exportación/importación UI y restauración sin pérdida; archivo inválido rechazado; borrador recuperado; reinicio sin resurrección; tiempo activo persistido.
- Regresión: 72/72 unitarias; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 121 archivos; 0 errores de consola en vistas comprobadas.
- **Siguiente paso exacto:** aprobación del usuario → Fase 11.

### 2026-11-28 — Fase 11

- Añadido índice local bilingüe de 542 recursos y herramienta `npm run index`.
- Implementadas búsqueda sin diacríticos, ranking, filtros, ruta `#/search` y paleta `Ctrl+K` con teclado.
- Añadido contenido relacionado en lecciones, ejercicios, retos y referencia.
- Ampliada la recomendación de continuidad a retos con comprobación de prerrequisitos.
- Verificado: ES/EN, filtros, paleta, navegación por teclado, relacionados y recomendaciones; 81/81 unitarias; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 127 archivos; 0 errores de consola.
- **Siguiente paso exacto:** aprobación del usuario → Fase 12.

### 2026-11-28 — Fase 12

- Añadidas auditorías reproducibles de interfaz y seguridad/resiliencia.
- Corregidos skip link, foco de workspace/editor, ARIA del editor, IDs de autocompletado, toasts, paleta y overflow de referencia.
- Verificado: 43/43 interfaz; 12/12 seguridad; Lighthouse accesibilidad 1.0 en 7 rutas; 81/81 unitarias; 34/34 fixtures; 224/224 ejercicios; 26/26 retos; 29/29 contraste; offline 127 archivos.
- Revisados muestras técnicas de Flexbox, Grid, accesibilidad, compatibilidad y referencia; 180 entradas estables, 174 widely-available y 6 newly-available.
- **Siguiente paso exacto:** aprobación del usuario → Fase 13.

### 2026-11-28 — Fase 13 / Release 1.0.0

- Ejecutada la regresión final: 81/81 unitarias, 34/34 fixtures, 224/224 ejercicios, 26/26 retos, 43/43 interfaz, 12/12 seguridad, Lighthouse 1.0 en 7 rutas y 29/29 contraste.
- Instalación limpia en `127.0.0.1:4187`: IndexedDB v2 vacía, búsqueda correcta y ejercicio de referencia 5/5.
- `start.bat --no-open` verificado en `127.0.0.1:4188` con HTTP 200 y CSP.
- Chrome headless con todos los hosts externos bloqueados: búsqueda renderizada, ejercicio 5/5, 0 recursos externos y 0 excepciones.
- Creada `RELEASE_NOTES.md`, informe final y versión 1.0.0.
- **Estado:** release entregada; no hay siguiente fase.

---

## 15. Estado de release

CSS Learning Studio **1.0.0** está completo. El procedimiento de arranque es `start.bat` o `node server/serve.mjs`; la alternativa Python sigue documentada. No se genera un ejecutable `.exe`.

Las limitaciones conocidas y la evidencia de verificación están en `RELEASE_NOTES.md` y `reports/PHASE13_TEST_REPORT.md`.

---

## 16. Artefactos de documentación

| Archivo | Propósito |
|---|---|
| `README.md` | Instalación, arranque, uso, privacidad, offline |
| `ARCHITECTURE.md` | Arquitectura, módulos, seguridad, esquemas, ADR |
| `CONTENT_GUIDELINES.md` | Autoría de lecciones, ejercicios, referencia y traducciones |
| `TESTING.md` | Estrategia, comandos, matriz manual, seguridad y contenido |
| `CHANGELOG.md` | Cambios significativos por fase |
| `DESIGN_SYSTEM.md` | Tokens y componentes |
| `RELEASE_NOTES.md` | Contenido, funciones, verificación y limitaciones de la release |
