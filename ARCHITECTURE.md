# ARCHITECTURE — CSS Learning Studio

Documento técnico de referencia. Describe la arquitectura planificada y las decisiones que la sustentan. Se actualiza cuando cambia una decisión estructural.

- **Estado:** Release 1.0.0 verificada (currículo, retos, búsqueda, persistencia, accesibilidad, seguridad, instalación limpia y offline).
- **Stack:** HTML + CSS + JavaScript (módulos ES), servidor estático Node, IndexedDB. **Cero dependencias de runtime.**
- **Documento relacionado:** [`PROJECT_PLAN.md`](PROJECT_PLAN.md), [`TESTING.md`](TESTING.md), [`CONTENT_GUIDELINES.md`](CONTENT_GUIDELINES.md).

---

## 1. Principios

1. **Local-first y offline real.** Todo se sirve desde la carpeta del proyecto; ninguna petición sale de `127.0.0.1`.
2. **Sin compilación.** El navegador carga módulos ES directamente; las herramientas Node solo validan/generan artefactos de desarrollo.
3. **Contenido separado de la interfaz.** Lecciones, ejercicios, retos y referencia viven en JSON; la UI los interpreta.
4. **Seguridad del contenido del alumno.** Su HTML/CSS nunca se ejecuta con privilegios de la aplicación.
5. **Evaluación semántica.** Selectores, cascada, estilos computados y geometría; no comparación literal de cadenas.
6. **Accesibilidad y bilingüismo desde el primer día.** No son una capa posterior.
7. **Complejidad proporcional.** Módulos pequeños con responsabilidades claras; sin abstracciones prematuras.

---

## 2. Vista de componentes

```text
┌────────────────────────────────────────────────────────────────────┐
│ Navegador                                                          │
│                                                                    │
│  index.html                                                        │
│      │                                                             │
│      ▼                                                             │
│  app/main.js ──► router.js ──► views/*                             │
│      │                │                                            │
│      │                ├── components/*  (shell, dialog, cards…)    │
│      │                ├── content/loader.js ◄── fetch content/*.json│
│      │                ├── i18n/i18n.js ◄── i18n/es.js, en.js      │
│      │                ├── theme/theme.js                           │
│      │                ├── search/search.js ◄── generated/index.json│
│      │                └── persistence/* ◄── IndexedDB / localStorage│
│      │                                                             │
│      └── simulator/                                               │
│             ├── editor.js + highlight.js + completions.js          │
│             ├── preview.js  ──► iframe sandbox="" (opaco)          │
│             └── eval-frame.js ──► iframe allow-same-origin (oculto)│
│                                      ▲                             │
│                                      │ getComputedStyle / rects   │
│                                  evaluator/engine.js               │
│                                      │                             │
│                                  css/parser.js + normalize.js      │
└────────────────────────────────────────────────────────────────────┘
                               ▲
                               │ HTTP loopback
┌──────────────────────────────┴─────────────────────────────────────┐
│ server/serve.mjs — estático, 127.0.0.1, solo la carpeta del proyecto│
└────────────────────────────────────────────────────────────────────┘
```

---

## 3. Estructura de archivos

```text
CSS_Learning_Studio/
├── index.html                    # documento único de la SPA
├── start.bat                     # lanzador Windows
├── package.json                  # scripts; sin dependencias
├── DESIGN_SYSTEM.md              # tokens, componentes y accesibilidad
├── server/
│   └── serve.mjs                 # servidor estático loopback
├── app/
│   ├── main.js                   # arranque, registro de rutas, estado global mínimo
│   ├── router.js                 # hash router, parámetros, guardas
│   ├── styles/
│   │   ├── tokens.css            # variables de diseño, temas
│   │   ├── base.css              # reset razonable, tipografía base, foco
│   │   ├── layout.css            # topbar, sidebar, workspace, rails
│   │   ├── components.css        # botones, tarjetas, diálogos, badges…
│   │   ├── views.css             # estilos de vistas concretas
│   │   └── editor.css            # superficie del editor y paneles
│   ├── core/
│   │   ├── dom.js                # helpers de creación/manipulación segura
│   │   ├── events.js             # delegación y ciclo de vida
│   │   ├── format.js             # fechas, números, duraciones
│   │   └── status.js             # avisos globales, estado de guardado
│   ├── components/
│   │   ├── shell.js              # topbar, sidebar, skip link, layout
│   │   ├── dialog.js             # diálogo accesible con foco atrapado
│   │   ├── button.js
│   │   ├── card.js
│   │   ├── progress.js
│   │   ├── code-block.js
│   │   ├── callout.js
│   │   ├── tabs.js
│   │   ├── toast.js
│   │   ├── search-palette.js      # paleta Ctrl+K
│   │   └── states.js             # vacío, carga, error
│   ├── views/
│   │   ├── dashboard.js
│   │   ├── course.js
│   │   ├── module.js
│   │   ├── lesson.js
│   │   ├── exercises.js
│   │   ├── exercise.js
│   │   ├── challenges.js
│   │   ├── challenge.js
│   │   ├── reference.js
│   │   ├── search.js
│   │   ├── progress.js
│   │   ├── settings.js
│   │   └── notfound.js
│   ├── css/
│   │   ├── tokenizer.js          # tokens con offsets y posición
│   │   ├── parser.js             # hoja → reglas/at-rules/declaraciones
│   │   ├── normalize.js          # valores, colores, longitudes
│   │   ├── lint.js               # diagnósticos no bloqueantes
│   │   └── support.js            # notas de compatibilidad locales
│   ├── evaluator/
│   │   ├── engine.js             # orquesta evaluación y agrega resultados
│   │   ├── schema.js             # esquema y validación de los 17 checks
│   │   ├── registry.js           # mapa tipo → adaptador
│   │   ├── frame.js              # iframe de evaluación + contexto
│   │   ├── context.js            # DOM, computed styles, rects, foco
│   │   └── checks/               # un archivo por familia de check
│   ├── simulator/
│   │   ├── editor.js             # textarea + overlay + búsqueda + autocompletado
│   │   ├── highlight.js          # resaltado CSS/HTML
│   │   ├── completions.js        # dataset local de autocompletado
│   │   ├── format.js             # formateo conservador
│   │   ├── sanitize.js           # limpieza del HTML del alumno
│   │   ├── preview.js            # iframe visible sandbox=""
│   │   └── split.js              # divisor editor/vista previa
│   ├── persistence/
│   │   ├── db.js                 # apertura, stores, transacciones
│   │   ├── migrations.js         # versiones y migraciones seguras
│   │   ├── active-time.js        # tiempo activo por ventanas de actividad
│   │   ├── progress.js
│   │   ├── drafts.js
│   │   ├── attempts.js
│   │   ├── activity.js
│   │   ├── preferences.js        # localStorage
│   │   ├── autosave.js           # debounce, flush, estado
│   │   ├── backup.js             # exportar/importar JSON local validado
│   │   └── storage.js            # escritura, cuota y salud del almacenamiento
│   ├── content/
│   │   ├── loader.js             # fetch + caché + validación básica
│   │   └── relations.js          # índices módulo/lección/ejercicio
│   ├── i18n/
│   │   ├── i18n.js               # t(), interpolación, cambio de idioma
│   │   ├── es.js
│   │   └── en.js
│   ├── theme/
│   │   └── theme.js              # claro/oscuro/sistema, editor
│   └── search/
│       └── search.js             # construcción, normalización y ranking del índice
├── content/
│   ├── course/m01.json … m28.json
│   ├── exercises/m01.json … m28.json
│   ├── challenges/challenges.json
│   ├── reference/reference.json
│   ├── glossary.json
│   ├── manifest.json             # generado por tools/build-index.mjs
│   └── generated/search-index.json
├── assets/
│   ├── icons/sprite.svg
│   └── figures/*.svg
├── tools/
│   ├── validate-content.mjs
│   ├── build-index.mjs
│   ├── stats.mjs
│   ├── coverage.mjs
│   ├── check-contrast.mjs
│   └── check-offline.mjs
└── tests/
    ├── unit/*.test.mjs
    ├── browser/{runner.html,runner.js,fixtures/}
    └── fixtures/
```

---

## 4. Shell, rutas y vistas

### 4.1 Arranque

`index.html` contiene solo:

- `<meta charset>`, viewport, `<title>`, enlace a `app/styles/*.css`.
- Un contenedor `#app` con un estado de carga accesible.
- `<script type="module" src="app/main.js">`.

`main.js`:

1. Inicializa preferencias y tema antes de pintar (evita parpadeo).
2. Abre la base de datos y aplica migraciones.
3. Carga el manifiesto de contenido.
4. Monta el shell (`components/shell.js`).
5. Registra rutas y resuelve la ruta actual.
6. Restaura la última ruta si procede.

### 4.2 Router

- Hash routing: `#/lesson/m01-l01?section=ejemplo`.
- Tabla de rutas con patrón, vista y guardas.
- Cambio de vista: destruir vista anterior (listeners, timers, observers), montar la nueva, mover foco al `h1` o al `main`, anunciar con `aria-live` opcional.
- Antes de navegar: volcar autoguardado pendiente.
- Ruta desconocida: vista 404 con enlaces útiles.

### 4.3 Estado

No hay store global tipo framework. Cada vista posee su estado. Lo compartido se limita a:

- Preferencias (`persistence/preferences.js`).
- Progreso (consulta bajo demanda con caché breve invalidada al escribir).
- Contenido (caché en memoria del cargador).
- Idioma y tema (eventos `cssls:langchange`, `cssls:themechange`).

---

## 5. Carga de contenido

- `content/manifest.json` enumera módulos, lecciones, ejercicios, retos y descriptor de referencia.
- `loader.js` hace `fetch` de JSON local con caché en memoria y `AbortController` al cambiar de ruta; carga las entradas de `content/reference/reference.json` y las expone por `getReference`.
- La referencia se filtra en memoria por nombre, sintaxis, propósito, categoría, tipo y estado; no hay peticiones remotas.
- Validación en tiempo de ejecución: campos mínimos y versión; si un contenido falta o está corrupto, la vista muestra un error localizado y el resto sigue funcionando.
- En desarrollo, `tools/validate-content.mjs` detecta errores antes de abrir el navegador.

### 5.1 Formato de módulo y lección

```json
{
  "module": {
    "id": "m01",
    "order": 1,
    "slug": "introduccion",
    "title": { "es": "Introducción a CSS", "en": "Introduction to CSS" },
    "summary": { "es": "…", "en": "…" },
    "level": "beginner",
    "prerequisites": [],
    "estimatedMinutes": 45,
    "tags": ["fundamentos"]
  },
  "lessons": [
    {
      "id": "m01-l01",
      "moduleId": "m01",
      "order": 1,
      "title": { "es": "Qué es CSS", "en": "What CSS is" },
      "objectives": [
        { "es": "Describir el papel de CSS en el renderizado.", "en": "Describe CSS's role in rendering." }
      ],
      "estimatedMinutes": 12,
      "prerequisites": [],
      "sections": [
        { "type": "text", "body": { "es": "…", "en": "…" } },
        { "type": "code", "lang": "css", "code": "p { color: teal; }", "caption": { "es": "…", "en": "…" } },
        { "type": "demo", "html": "…", "css": "…", "editable": ["color"], "caption": { "es": "…", "en": "…" } },
        { "type": "callout", "tone": "warning", "title": { "es": "…", "en": "…" }, "body": { "es": "…", "en": "…" } },
        { "type": "check", "question": { "es": "…", "en": "…" }, "options": [ { "es": "…", "en": "…" } ], "answer": 1, "explanation": { "es": "…", "en": "…" } }
      ],
      "exerciseIds": ["ex-m01-l01-01"],
      "relatedLessonIds": ["m02-l01"]
    }
  ]
}
```

Bloques disponibles: `text`, `code`, `demo`, `figure`, `callout`, `comparison`, `mistakes`, `steps`, `table`, `check`, `summary`, `try`.

Cada módulo declara `plannedLessons` y prerrequisitos de módulo. Cada lección declara `prerequisites` de lección; los IDs deben existir y no pueden apuntar a sí mismos. El cargador ordena por `module.order` y después por `lesson.order`.

El progreso de lección guarda `status`, `readingPercent` (0–100, monótono) y `firstCompletedAt`. `saveLessonReading` conserva el máximo alcanzado; `markLessonComplete` fija 100.

### 5.2 Formato de ejercicio

```json
{
  "id": "ex-m13-l02-01",
  "moduleId": "m13",
  "lessonId": "m13-l02",
  "family": "flexbox",
  "difficulty": "intermediate",
  "title": { "es": "Barra de acciones", "en": "Action bar" },
  "prompt": { "es": "…", "en": "…" },
  "instructions": {
    "es": ["Distribuye los botones en fila.", "Separa el último a la derecha."],
    "en": ["Lay the buttons out in a row.", "Push the last one to the end."]
  },
  "html": "<nav class=\"bar\">…</nav>",
  "css": ".bar {\n  /* tu código */\n}",
  "editable": { "html": false, "css": true },
  "evaluation": { "viewport": { "width": 1024, "height": 768 } },
  "requirements": [
    {
      "id": "r1",
      "label": { "es": "La barra usa Flexbox", "en": "The bar uses Flexbox" },
      "why": { "es": "…", "en": "…" },
      "hint": { "es": "…", "en": "…" },
      "check": { "type": "computed", "selector": ".bar", "property": "display", "equals": "flex" }
    }
  ],
  "hints": [ { "es": "…", "en": "…" } ],
  "feedback": {
    "pass": { "es": "…", "en": "…" },
    "fail": { "es": "…", "en": "…" }
  },
  "solution": { "css": ".bar { display: flex; }", "html": "…" },
  "tags": ["flex", "justify-content"],
  "concepts": ["flex-layout"]
}
```

### 5.3 Formato de reto

Los 26 retos viven en `content/challenges/challenges.json` (`{ schemaVersion, challenges }`) y el manifiesto los carga mediante `{ file: "content/challenges/challenges.json" }`.

Campos:

- `id`, `order`, `track`: `short` | `review` | `multi` | `project` | `capstone`.
- `title`, `summary`, `prompt`, `difficulty`, `estimatedMinutes`, `prerequisites[]` y `relatedLessons[]`.
- `files[]`: exactamente `index.html` y `styles.css`, con `{ name, type, editable: true, content }`.
- `requirements[]`: mismo esquema declarativo de checks que los ejercicios.
- `checklist[{es,en}]`: pasos manuales de entrega, independientes de la puntuación automática.
- `hints[{es,en}]`, `feedback{pass,fail}`, `evaluation{viewport}` y `solution{html,css}`.
- `tags[]` y `concepts[]` para relaciones y búsqueda futura.

La UI crea un editor por archivo, una vista previa común y reutiliza `evaluateExercise` con el HTML y CSS actuales. El progreso se guarda bajo `challenge:<id>`.

### 5.4 Referencia

El catálogo actual vive en `content/reference/reference.json` (`{ schemaVersion, entries }`) y el manifiesto lo referencia mediante un descriptor `{ file }`. El validador comprueba IDs, campos bilingües, estado, baseline, ejemplo, valores, relaciones y lecciones. La UI usa `#/reference` para la biblioteca y `#/reference/:id` para el detalle.

```json
{
  "id": "ref-property-display",
  "kind": "property",
  "name": "display",
  "syntax": "display: <display-value>;",
  "category": "layout",
  "status": "stable",
  "baseline": "widely-available",
  "purpose": { "es": "…", "en": "…" },
  "values": [ { "value": "flex", "note": { "es": "…", "en": "…" } } ],
  "example": { "css": ".bar { display: flex; }", "html": "…" },
  "related": ["ref-property-flex-direction"],
  "lessons": ["m11-l01", "m13-l01"],
  "notes": { "es": "…", "en": "…" },
  "a11y": { "es": "…", "en": "…" },
  "compat": { "es": "…", "en": "…" }
}
```

`status`: `stable` | `limited` | `experimental` | `deprecated` | `obsolete`.
`baseline`: `widely-available` | `newly-available` | `limited-availability` | `unknown`.

---

## 6. Parser y normalización de CSS

### 6.1 Objetivo

Comprender lo suficiente para comprobar requisitos y explicar errores, **sin** pretender ser un validador completo del estándar.

### 6.2 Tokenizador

Reconoce:

- Comentarios `/* … */` (incluidos no cerrados, con diagnóstico).
- Cadenas `"…"` y `'…'` con escapes.
- `url(...)` y `url("…")` como token especial.
- Números, dimensiones y porcentajes.
- Identificadores, `--custom-properties`, `@at-keywords`.
- Delimitadores y llaves; sigue offsets de línea/columna.

### 6.3 Parser

Produce un árbol:

```js
{
  type: "stylesheet",
  rules: [
    { type: "rule", selectors: ".card > h2", declarations: [ { property, value, important, line, column } ], line, column },
    { type: "at-rule", name: "media", prelude: "(min-width: 48rem)", rules: [ … ], line, column },
    { type: "at-rule", name: "import", prelude: "url(…)", rules: null },
    { type: "keyframes", name: "fade", blocks: [ … ] }
  ],
  diagnostics: [ { severity: "error", code: "unclosed-block", message, line, column } ]
}
```

Reglas de tolerancia:

- Una llave sin cerrar se cierra al final de la hoja y se reporta.
- Una declaración sin `;` se acepta si termina en `}` o salto de línea seguido de otra propiedad.
- El contenido desconocido de un at-rule se conserva como bloque opaco.
- CSS Nesting: reglas anidadas se conservan con bandera `nested` para no confundirlas con declaraciones.
- Nunca lanza una excepción no controlada; devuelve diagnósticos.

### 6.4 Comparación de valores

Dos niveles:

1. **Estilo computado** (preferido para equivalencias): el navegador resuelve colores, longitudes relativas, shorthands y herencia. `getComputedStyle` devuelve valores canónicos en px y colores según el navegador.
2. **Valor fuente** (cuando la técnica importa): comparadores estructurados.

Comparadores:

| Comparador | Uso |
|---|---|
| `keyword` | `display: flex` (sin distinguir mayúsculas) |
| `length` | convierte a px con raíz 16 y tolerancia |
| `percentage` | compara número + `%` |
| `color` | normaliza hex/rgb/hsl/oklch a un espacio común y compara con tolerancia |
| `number` | tolerancia numérica |
| `time` | ms/s normalizados |
| `function` | exige función concreta (`calc`, `clamp`, `color-mix`, `var`) |
| `list` | orden/tolerancia de valores múltiples |
| `regex` | último recurso, documentado |
| `important` | bandera `!important` |

La normalización de color usa un elemento sonda en el iframe de evaluación cuando el navegador lo soporta; si no, conversión numérica propia para sRGB/HSL y comparación conservadora para espacios modernos.

### 6.5 Lint (diagnósticos para el alumno)

No bloqueantes y explicados:

- Llaves/paréntesis desbalanceados.
- Declaración sin `;` antes de otra.
- Propiedad desconocida según el dataset local de referencia.
- Valor vacío.
- `url()` o `@import` externos (bloqueados).
- Uso de propiedades obsoletas con alternativa moderna.
- Duplicados evidentes en el mismo bloque.

El lint del editor es orientativo; la evaluación del ejercicio usa los checks declarados.

---

## 7. Evaluación

### 7.1 Pipeline

```text
sanitize(html)
  → buildDocument(html, css)
  → for each viewport in checks:
        evalFrame.render(doc, width, height)
        await load + fonts.ready + 2×rAF
        context = { doc, window, getComputedStyle, rects, focus() }
  → run checks
  → aggregate per requirement
  → save attempt + update progress
  → render feedback
```

### 7.2 Iframe de evaluación

- Oculto, `aria-hidden="true"`, `tabindex="-1"`, fuera de pantalla con tamaño real (no `display:none`, que impediría el layout).
- `srcdoc` se asigna **antes** de insertar el iframe y se espera a que `contentDocument.URL === "about:srcdoc"` con `readyState === "complete"`; esto evita capturar el `about:blank` inicial.
- `sandbox="allow-same-origin"` **sin** `allow-scripts`, `allow-forms`, `allow-popups`, `allow-top-navigation`, `allow-modals`, `allow-downloads`.
- `srcdoc` con CSP: `default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'`.
- El HTML se sanea antes: se eliminan `script`, `iframe`, `object`, `embed`, `base`, `meta[http-equiv=refresh]`, atributos `on*` y URLs `javascript:`.
- Se espera a `load`, `document.fonts.ready` y dos `requestAnimationFrame`.
- Tamaño del iframe = viewport de prueba, de modo que las media queries respondan a ese ancho.
- Se destruye al terminar la evaluación o al navegar.

**Por qué `allow-same-origin`:** sin él, el documento tiene origen opaco y el padre no puede leer `contentDocument`, por lo que no habría estilos computados ni geometría. El riesgo se elimina al no conceder `allow-scripts`: el contenido no puede ejecutar código, y la CSP bloquea red, formularios y recursos externos. La Fase 12 verificó esta combinación con payloads de script, handlers, `javascript:`, frames y recursos externos.

### 7.3 Checks

Cada adaptador recibe `(check, context, exercise)` y devuelve `{ passed, detail, measured }` sin lanzar. El motor captura excepciones y las convierte en fallo técnico con mensaje localizado.

| Tipo | Datos principales | Verificación |
|---|---|---|
| `syntax` | `scope` | Sin diagnósticos de error en el CSS |
| `rule` | `selector`, `property`, `value?`, `important?` | Regla presente con comparación estructurada |
| `computed` | `selector`, `property`, `equals`/`matches` | Estilo computado del primer elemento |
| `layout` | `selector`, `metric`, `tolerance?` | Rectángulos: fila, columna, alineación, gap, orden, tamaño |
| `responsive` | `viewports[]`, `checks[]` | Compuesto con contexto por viewport |
| `at-rule` | `name`, `condition?` | At-rule presente y condición compatible |
| `custom-property` | `name`, `usedBy?` | Declarada y usada con `var()` |
| `selector-usage` | `selector`, `present` | Selector en la hoja |
| `prohibited` | `property`/`selector`/`important` | Uso prohibido ausente |
| `important` | `expected` | `!important` requerido/prohibido |
| `function-usage` | `name`, `property?` | Función presente en valor |
| `unit-usage` | `unit`, `property?` | Unidad requerida |
| `animation` | `selector`, `property`, `equals` | Propiedades y keyframes |
| `a11y-focus` | `selector`, `property`, `equals` | Foco programático + estilo visible |
| `contrast` | `selector`, `min` | Contraste texto/fondo calculado |
| `dom` | `selector`, `count`/`exists` | Estructura del HTML |
| `resources` | `allowData?` | Sin URLs externas |

### 7.4 Agregación y feedback

- Cada requisito vale 1 por defecto; los pesos permiten énfasis.
- `passed = todos los requisitos obligatorios cumplidos`.
- La puntuación es informativa; el progreso se basa en aprobado/no aprobado.
- Por requisito fallido: etiqueta, medición, explicación de por qué importa, pista siguiente.
- Feedback global: resumen de aprobados, bloqueo si hay errores de sintaxis, mensaje de ánimo sin gamificación vacía.
- La solución no se muestra por defecto; se desbloquea tras un intento o todas las pistas, con confirmación.

### 7.5 Esperas y casos difíciles

- `transition`/`animation`: comprobar propiedades computadas y `@keyframes`; si se requiere estado final, desactivar animaciones con un estilo de prueba explícito (`animation: none`) y verificar el estado base, o esperar con un límite documentado.
- Imágenes: solo `data:` locales; si un ejercicio necesita una imagen, se incluye como SVG inline o data URI en el HTML inicial.
- Fuentes: stacks del sistema; no se comparan métricas exactas.
- Scrollbars: el viewport de evaluación puede ocultar scrollbars con un estilo de prueba para evitar diferencias, documentándolo.
- Zoom/navegador: tolerancias por defecto de 1–2 px; los checks no dependen de píxeles exactos salvo ejercicios de cálculo, que usan tolerancia estricta pero no cero.

### 7.6 Verificación de contenido

`tests/browser/exercises.html` carga el manifiesto y ejecuta cada ejercicio dos veces con el motor real: una con su solución y otra con su starter. La verificación solo pasa si la solución cumple todos los requisitos de su ejercicio y el starter falla al menos uno. La Fase 8 la ejecuta sobre 224 ejercicios, con filtros `?from=NN&to=NN` para verificar por rangos de módulos.

`tests/browser/challenges.html` aplica la misma puerta a los 26 retos: carga sus dos archivos, ejecuta la solución y el starter con `evaluateExercise` y exige solución al 100% y starter con al menos un fallo. Acepta `?from=1&to=26`.

Ambas verificaciones son puertas de contenido, separadas del arnés de 34 fixtures que valida los tipos de check. `tools/coverage.mjs` comprueba además prerrequisitos e integridad de los retos; `tools/stats.mjs` publica totales por módulo, familia, track y dificultad.

---

## 8. Editor y simulador

### 8.1 Editor propio

Composición:

```text
<div class="editor">
  <div class="gutter" aria-hidden="true">1…n</div>
  <div class="code-layer">
    <pre class="highlight" aria-hidden="true"><code>…</code></pre>
    <textarea spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
  </div>
  <div class="autocomplete" role="listbox">…</div>
</div>
```

- El `<textarea>` es la fuente de verdad y el elemento accesible (etiquetado).
- La capa `<pre>` replica el texto con tokens de color, sincronizada en scroll y tipografía.
- Numeración calculada por líneas.
- `Tab`/`Shift+Tab` indentan; `Enter` conserva indentación y abre bloque si aplica; autocompletado con `Ctrl+Espacio` y al escribir.
- Buscar/reemplazar con contador, navegación, mayúsculas, reemplazo y cierre; la coincidencia activa se selecciona y se desplaza.
- Formateo conservador: espacios tras `:` y `{`, una declaración por línea, sin reordenar; preserva comentarios, cadenas y URLs de datos.
- Diagnósticos de sintaxis, propiedades duplicadas y recursos externos, navegables por línea/columna.
- Undo/redo nativo del textarea.
- Estado de IME respetado (no interceptar composición).

Límites documentados en Ajustes: sin multcursor, minimapa, plegado, LSP ni extensiones.

### 8.2 Autocompletado

Dataset local en `app/simulator/completions.js`: propiedades, valores frecuentes, pseudo-clases/elementos, at-rules y funciones. Contexto simple:

- Dentro de un bloque → propiedades/valores.
- Tras `:` → valores de la propiedad.
- Tras `@` → at-rules.
- Tras `:` en selector → pseudo-clases.
- Tras `::` → pseudo-elementos.

La lista se posiciona junto al caret, admite flechas/Enter/Tab/Esc y se acepta con ratón. No es un LSP.

### 8.3 Vista previa

- Iframe visible `sandbox=""`, CSP estricta, `referrerpolicy="no-referrer"`.
- Documento construido con el HTML saneado y el CSS en `<style>`.
- Botón **Ejecutar** y actualización bajo demanda.
- Presets: Ajustar, Escritorio 1024×768, Tablet 768×1024, Móvil 390×844 y Personalizado 240–1920 × 320–1400.
- El viewport personalizado se persiste en preferencias.
- Indicador de tamaño y de última ejecución.
- Nunca se muestra “guardado” por ejecutar; guardar y ejecutar son estados distintos.

### 8.4 Inspector

- Abre un diálogo con el árbol simplificado de elementos del documento de evaluación.
- Muestra 15 propiedades computadas relevantes: layout, caja, tipografía, color, gap, flex y grid.
- Contexto creado en el iframe de evaluación sin scripts; se destruye al cerrar.
- Solo lectura; no permite modificar el documento del alumno.
- La comparación con la solución abre un diálogo de dos columnas con el CSS actual y el de referencia.

### 8.5 Retos multiarchivo

- `#/challenges` muestra 26 tarjetas con búsqueda sin diacríticos y filtros por track, dificultad y estado.
- `#/challenge/:id` muestra el enunciado, requisitos, checklist, pistas, historial y solución bajo confirmación.
- El área de trabajo contiene dos pestañas editables (`index.html` y `styles.css`) y una vista previa `sandbox=""`.
- `Comprobar reto` combina ambos archivos y ejecuta los requisitos con el mismo motor y las mismas protecciones que los ejercicios.
- Los borradores se guardan en IndexedDB bajo el ID del reto; la checklist, las pistas y la solución consultada viven en su registro de progreso.
- El reinicio restaura los dos starters y conserva progreso/checklist, igual que se explica en el diálogo.

---

## 9. Persistencia

### 9.1 IndexedDB

Base `cssls`, versión 2.

| Store | keyPath | Índices |
|---|---|---|
| `progress` | `id` | `kind`, `refId`, `updatedAt` |
| `attempts` | `id` (auto) | `exerciseId`, `challengeId`, `at` |
| `drafts` | `exerciseId` | `updatedAt` |
| `activity` | `id` (auto) | `at`, `type` |
| `meta` | `key` | — |

Registro de progreso:

```js
{
  id: "exercise:ex-m01-l01-01",
  kind: "exercise",
  refId: "ex-m01-l01-01",
  status: "completed" | "in-progress",
  bestScore: 0.85,
  lastScore: 0.85,
  attempts: 3,
  hintsRevealed: [0],
  solutionSeen: false,
  firstCompletedAt: 1760000000000,
  updatedAt: 1760000000000,
  activeMs: 240000,
  // Lecciones: readingPercent (0–100), status: "in-progress" | "completed"
  // Retos: track, hintsRevealed[], solutionSeen, checklist[], lastResult, bestResult
}
```

Borrador:

```js
{ exerciseId, html, css, updatedAt }
```

En los retos, `exerciseId` es el ID `ch-NN` y `html`/`css` contienen el estado actual de `index.html` y `styles.css`.

### 9.2 Migraciones

- `meta.schemaVersion` es la fuente de verdad.
- Cada migración es una función síncrona `(db, tx) => void` registrada en `MIGRATIONS`.
- Se ejecutan en `onupgradeneeded` dentro de la transacción de versión; v1 crea las stores base y v2 añade `progress.refId` y `attempts.challengeId`.
- Si una migración falla, `openDb()` rechaza; Ajustes muestra el error y la app degrada sin afirmar que los datos están guardados.
- Nunca se borran datos sin confirmación.

### 9.3 Autoguardado

- `autosave.js` mantiene un mapa de borradores sucios y un timer de 700 ms.
- `flush()` escribe todo lo pendiente y devuelve una promesa.
- Estados: `idle`, `dirty`, `saving`, `saved`, `error`; la UI muestra texto e icono, nunca solo color.
- Al cambiar de ruta o `visibilitychange=hidden`, `flush()`.
- Si falla: aviso persistente con opción de reintentar y copiar el código.

### 9.4 Preferencias

`localStorage["cssls.prefs.v1"]`:

```json
{ "lang": "es", "theme": "system", "editorTheme": "dark", "sidebar": "expanded", "viewport": "fit", "panelSizes": { "left": 280, "right": 320 } }
```

Si localStorage no está disponible, se usan valores por defecto en memoria y se avisa.

### 9.5 Respaldo local

- `createBackup()` reúne las cinco stores y las preferencias en un JSON versionado.
- `validateBackup()` comprueba formato, versión de esquema, tipos, IDs duplicados, puntuaciones, fechas, límites por store y tamaño máximo de 10 MB.
- La importación descarta autoguardado pendiente, escribe preferencias de forma reversible y reemplaza todas las stores en una única transacción.
- La UI exige confirmación y permite excluir preferencias. Nunca se envía nada a la red.

### 9.6 Salud del almacenamiento

- `inspectStorage()` abre la base, lee `schemaVersion`, hace una escritura/borrado real y consulta `navigator.storage.estimate()` cuando está disponible.
- Ajustes muestra versión, uso, cuota y un estado de error honesto; no confunde «abrir IndexedDB» con «poder guardar».

### 9.7 Tiempo activo

- `active-time.js` cuenta ventanas de actividad de 15 s y corta tras 60 s sin interacción.
- Solo cuenta con la página visible; vuelca al ocultar, cambiar de ruta o cerrar.
- `addActiveTime()` usa una transacción read-modify-write para no sobrescribir completados o intentos concurrentes.
- El panel de progreso suma `activeMs`, calcula rachas por día local y muestra borradores/retos.

---

## 10. Internacionalización

- `i18n/es.js` y `i18n/en.js` exportan objetos planos con claves estables.
- `t(key, params)` interpola `{count}` y devuelve la clave visible si falta (solo en desarrollo se registra).
- El idioma se aplica a `document.documentElement.lang` y a los formatos `Intl`.
- El contenido lleva `{ es, en }` por campo textual; el validador exige ambos.
- Cambiar idioma no reinicia progreso, borradores ni ruta.
- Fechas y números con `Intl.DateTimeFormat`/`NumberFormat` según idioma.
- Prueba de paridad de claves en `tests/unit/i18n.test.mjs`.

---

## 11. Tema y sistema de diseño

- Tokens en `tokens.css` con `:root` y `[data-theme="dark"]`.
- Preferencia `system` usa `matchMedia("(prefers-color-scheme: dark)")` y escucha cambios.
- El tema del editor es independiente (`data-editor-theme` en el contenedor).
- Sin fuentes remotas: `ui-sans-serif, system-ui, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` y `ui-monospace, "Cascadia Code", Consolas, "Liberation Mono", monospace`.
- Iconos desde `assets/icons/sprite.svg` mediante `<use href="...#id">`, con etiquetas accesibles cuando el icono es la única información.
- Movimiento con `prefers-reduced-motion`.

Detalle de tokens y componentes en `DESIGN_SYSTEM.md` (Fase 2).

---

## 12. Búsqueda y recomendaciones

- `app/search/search.js` construye el índice desde el contenido ya cargado y expone funciones puras de normalización/ranking.
- `tools/build-search-index.mjs` genera `content/generated/search-index.json`; una prueba compara el artefacto con el builder runtime.
- 542 entradas: `module`, `lesson`, `exercise`, `challenge` y `reference`. No hay glosario independiente.
- Entrada: `{ id, type, title{es,en}, summary{es,en}, body{es,en}, tags, moduleId, lessonId, difficulty, track, minutes, order, url }`.
- Normalización: minúsculas, eliminación de diacríticos y colapso de espacios.
- Ranking: título exacto > prefijo > contiene > etiquetas > cuerpo; todos los tokens deben coincidir; desempate por tipo/título.
- `#/search` ofrece filtros por tipo, módulo, dificultad y track, contador, estado vacío y URL sincronizada.
- La paleta `Ctrl+K` muestra 8 resultados rápidos; flechas, `Enter` y `Esc` funcionan desde el campo.
- `app/content/related.js` puntúa relaciones explícitas, módulo, lección y etiquetas compartidas; se muestra en lecciones, ejercicios, retos y referencia.
- `recommendNext` continúa con lección → ejercicio → reto y respeta prerrequisitos de lecciones y retos.
- Sin peticiones de red: el índice se construye y filtra en memoria.

---

## 13. Servidor local

`server/serve.mjs`:

- Solo `GET` y `HEAD`.
- Escucha en `127.0.0.1`; puerto 4173 y siguientes hasta 20 intentos.
- Sirve únicamente archivos dentro de la raíz del proyecto (`path.relative` + comprobación).
- Rechaza `..`, NUL y rutas decodificadas inválidas.
- MIME explícito para HTML, JS, CSS, JSON, SVG, PNG, WOFF2, MD.
- `Cache-Control: no-store` para desarrollo; `X-Content-Type-Options: nosniff`; `Referrer-Policy: no-referrer`.
- CSP de la aplicación en cada respuesta HTML.
- Abre el navegador salvo `--no-open`.
- Cierre limpio con `Ctrl+C`.
- No hay API, ni escritura de archivos, ni ejecución de contenido.

`start.bat` comprueba Node, arranca el servidor desde la carpeta del proyecto y muestra un mensaje claro si falta Node. Alternativa documentada: `python -m http.server 4173 --bind 127.0.0.1`.

---

## 14. Rendimiento

- Carga inicial: shell + manifiesto + contenido de la ruta; el resto bajo demanda.
- Índice de búsqueda cargado solo al abrir búsqueda/paleta (o precargado en idle).
- Imágenes/diagramas SVG locales y pequeños.
- Evaluación: un iframe por conjunto de viewports, reutilizado dentro de la misma comprobación.
- Debounce de autoguardado y de vista previa en vivo.
- Sin bucles de layout en el editor: sincronización con `requestAnimationFrame`.
- Objetivo: primera pintura útil < 1 s en local; evaluación típica < 500 ms; búsqueda < 100 ms.

---

## 15. Registro de decisiones (ADR)

### ADR-001 — Vanilla JS + módulos ES, sin build

**Contexto:** aplicación educativa local, sin backend, con requisitos estrictos de offline y mantenibilidad.
**Decisión:** no usar framework ni bundler. HTML/CSS/JS directos, módulos ES nativos.
**Consecuencias:** cero dependencias y arranque simple; se asume disciplina manual en componentes y estado; el DOM se manipula con helpers propios.

### ADR-002 — Servidor Node propio en loopback

**Contexto:** `file://` rompe módulos ES, `fetch` e IndexedDB de forma fiable.
**Decisión:** servidor estático mínimo, solo local, sin API.
**Consecuencias:** requiere Node o Python; se documenta y se incluye `start.bat`.

### ADR-003 — Contenido en JSON validado

**Contexto:** cientos de lecciones/ejercicios bilingües.
**Decisión:** JSON separado, validado por herramientas; el runtime solo interpreta.
**Consecuencias:** edición sencilla y validación potente; requiere pipeline de build de índice.

### ADR-004 — Hash routing

**Contexto:** servidor estático sin reescrituras.
**Decisión:** rutas `#/…`.
**Consecuencias:** enlaces profundos funcionan en cualquier servidor estático; URL algo menos limpias.

### ADR-005 — Editor propio

**Contexto:** evitar dependencias pesadas y mantener offline.
**Decisión:** textarea + capa resaltada, con funciones limitadas y documentadas.
**Consecuencias:** accesibilidad nativa del textarea; no hay paridad con VS Code; el resaltado debe ser eficiente.

### ADR-006 — Parser CSS tolerante propio

**Contexto:** se necesitan comprobaciones estructurales y diagnósticos.
**Decisión:** tokenizador + parser recursivo con recuperación de errores.
**Consecuencias:** control total y cero dependencias; hay que cubrir casos límite con pruebas.

### ADR-007 — Doble iframe de previsualización/evaluación

**Contexto:** evaluar estilos computados y layout requiere acceso al DOM; ejecutar el contenido en el documento principal es inaceptable.
**Decisión:** vista previa con `sandbox=""`; evaluación en un iframe oculto con `allow-same-origin` y sin `allow-scripts`, CSP estricta y saneamiento.
**Consecuencias:** evaluación fiable y aislamiento; el iframe de evaluación es una superficie que exige pruebas de seguridad y revisión en Fase 12. Nunca se habilitan scripts.

### ADR-008 — IndexedDB + localStorage

**Contexto:** progreso estructurado y preferencias pequeñas.
**Decisión:** IndexedDB para datos; localStorage para preferencias.
**Consecuencias:** esquema versionado y migraciones; manejo de errores de cuota y modo privado.

### ADR-009 — Sistema de diseño propio con tokens

**Contexto:** estética premium, temas y accesibilidad.
**Decisión:** tokens CSS, componentes propios, iconos SVG locales.
**Consecuencias:** coherencia y control; más trabajo inicial de componentes.

### ADR-010 — i18n propio

**Contexto:** dos idiomas completos y contenido bilingüe.
**Decisión:** diccionarios JS + campos `{es,en}` en contenido; validador de paridad.
**Consecuencias:** simple y sin dependencias; exige disciplina y pruebas.

### ADR-011 — Evaluación declarativa por requisitos

**Contexto:** 224 ejercicios, 26 retos y feedback granular.
**Decisión:** checks declarativos tipados, validados por esquema y fixtures.
**Consecuencias:** reutilización y consistencia; algunos casos puntuales requerirán un check específico documentado.

### ADR-012 — Sin paso de compilación

**Contexto:** simplicidad y offline.
**Decisión:** los archivos se sirven tal cual; las herramientas Node solo generan/validan.
**Consecuencias:** no hay minificación ni tree-shaking; el tamaño se controla con carga bajo demanda.

### ADR-013 — Índice de búsqueda léxico local

**Contexto:** 542 recursos bilingües y requisito de offline estricto.
**Decisión:** construir el índice en memoria desde el contenido cargado y generar el mismo artefacto con una herramienta Node; ranking léxico determinista sin servicio externo.
**Consecuencias:** búsqueda inmediata y verificable; no ofrece búsqueda semántica ni corrección difusa de errores tipográficos.

---

## 16. Riesgos técnicos específicos

1. **Acceso al iframe de evaluación.** Si un navegador bloquea la lectura, la evaluación debe degradar con un mensaje honesto y los checks estáticos posibles; se probará en Chromium y Firefox.
2. **Serialización de colores modernos.** `getComputedStyle` puede devolver `oklch()` o `color(srgb …)`; la comparación usará conversión propia y tolerancias.
3. **Diferencias de layout por fuentes.** Evitar checks que dependan de métricas de texto; usar contenedores de tamaño fijo cuando se evalúe geometría.
4. **Scrollbars en el viewport de prueba.** Estilo de prueba para ocultarlas y tamaño consistente.
5. **Animaciones.** Verificar propiedades y keyframes, no fotogramas; documentar límites.
6. **Contenido masivo.** Validadores y lotes; nunca publicar ejercicios sin solución verificada.
7. **Accesibilidad del editor.** Probar con teclado y lector de pantalla; documentar limitaciones reales.

---

## 17. Auditorías de calidad

- `tests/browser/audit.html` carga rutas reales en iframes y comprueba `lang`, landmarks, encabezados, nombres accesibles, etiquetas, IDs, referencias ARIA, iframes y overflow horizontal.
- Matriz responsive: 1280, 1024, 768, 560 y 390 px en dashboard, lección, ejercicio, búsqueda, ajustes y referencia.
- `tests/browser/security.html` verifica saneamiento, CSP, sandbox opaco, evaluación sin scripts, cabeceras, rutas/métodos, red externa y contenido ausente/malformado.
- Lighthouse se ejecutó en dashboard, búsqueda, ajustes, lección, ejercicio, reto y referencia: accesibilidad 1.0 en las siete.
- El skip link evita el router y enfoca `#view`; workspace/editor tienen foco visible; los IDs de autocompletado son únicos por instancia.
- Toasts y paleta ofrecen cierre con botón etiquetado y teclado.

---

## 18. Convenciones de código

- Módulos ES, `const`/`let`, funciones pequeñas, nombres en inglés para código y en español/inglés solo para contenido.
- Sin `innerHTML` con datos no confiables; helpers que crean nodos y asignan `textContent`.
- Manejo explícito de errores en límites de vistas; nunca dejar una vista en blanco.
- Comentarios solo para lógica no obvia (parser, evaluación, seguridad).
- CSS con clases semánticas y tokens; evitar selectores excesivamente específicos.
- Todos los textos visibles pasan por i18n.
- IDs estables y slugs sin acentos.
