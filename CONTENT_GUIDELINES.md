# CONTENT_GUIDELINES — CSS Learning Studio

Guía de autoría para lecciones, ejercicios, retos, referencia y traducciones. Su objetivo es que los 224 ejercicios, los 26 retos y las 84 lecciones mantengan calidad, coherencia y precisión técnica.

- **Estado:** Release 1.0.0 (28 módulos, 84 lecciones, 224 ejercicios, 26 retos/mini-proyectos y 180 entradas de referencia; contenido y calidad verificados).
- **Base técnica:** CSS Snapshot 2026, especificaciones W3C, MDN y el estado de compatibilidad mantenido localmente.
- **Documentos relacionados:** [`ARCHITECTURE.md`](ARCHITECTURE.md), [`TESTING.md`](TESTING.md), [`PROJECT_PLAN.md`](PROJECT_PLAN.md).

---

## 1. Principios pedagógicos

1. **Modelo mental antes que memoria.** La cascada, el modelo de caja, los contextos de formato, el bloque contenedor, Flexbox/Grid y las restricciones responsive se explican como sistemas, no como listas.
2. **Una idea por lección.** Tres lecciones por módulo: fundamento, aplicación, matices/errores.
3. **Ver para creer.** Cada concepto relevante tiene una demostración visual propia (HTML/CSS/SVG local) o un enlace a un ejercicio.
4. **Escribir desde pronto.** Toda lección conduce a práctica; no hay teoría sin acción.
5. **Error productivo.** Los errores comunes se muestran, se explican y se corrigen; no se ridiculiza al aprendiz.
6. **Feedback específico.** “Falta `gap` en `.card` porque los hijos están pegados” es mejor que “incorrecto”.
7. **Progresión real.** Los prerrequisitos se respetan; no se evalúa una técnica que no se ha enseñado.
8. **Honestidad técnica.** Se distingue estable, ampliamente soportado, nuevo, limitado, experimental, obsoleto y dependiente de HTML/JS.

---

## 2. Estructura obligatoria de una lección

Cada lección incluye, en este orden lógico:

| Elemento | Obligatorio | Notas |
|---|---|---|
| Título bilingüe | Sí | Claro, orientado a la acción cuando aplica |
| Objetivos | Sí | 2–4, observables (“explicar”, “elegir”, “construir”) |
| Tiempo estimado | Sí | 8–25 min; realista |
| Prerrequisitos | Sí | IDs de lecciones; puede estar vacío |
| Introducción | Sí | 1–3 párrafos; conecta con lo aprendido |
| Explicación | Sí | Secciones cortas, ejemplos correctos |
| Demostración | Cuando aporta | `demo` aislada, editable si es posible |
| Diagrama | Cuando aporta | SVG propio con texto alternativo |
| Errores comunes | Sí | 2–4, con corrección |
| Práctica | Sí | Enlace a 1–2 ejercicios de la lección |
| Comprobación de conocimiento | Sí | 1–3 preguntas con explicación |
| Resumen / ideas clave | Sí | 3–5 viñetas |
| Relacionadas | Sí | Lecciones y referencia |

### 2.1 Bloques disponibles

- `text`: párrafos, listas, énfasis. Sin HTML arbitrario en el JSON; se renderiza de forma segura.
- `code`: código con lenguaje, leyenda y, opcionalmente, líneas resaltadas. Siempre correcto y ejecutable mentalmente.
- `demo`: HTML + CSS inicial; el alumno puede modificar una lista acotada de declaraciones y ver el resultado. Aislada y sin scripts.
- `figure`: SVG local, título y texto alternativo bilingüe.
- `callout`: `note`, `tip`, `warning`, `compat`. No abusar; máximo 2 por lección.
- `comparison`: dos columnas “evitar / preferir” con explicación.
- `mistakes`: lista de errores frecuentes, causa y corrección.
- `steps`: proceso numerado con título y cuerpo bilingües; código opcional por paso.
- `table`: comparación con encabezados y filas bilingües; el código inline se escribe entre backticks.
- `check`: pregunta de opción múltiple o verdadero/falso con explicación.
- `summary`: ideas clave.
- `try`: enlace destacado a un ejercicio o reto.

Los prerrequisitos de lección deben ser IDs existentes y anteriores en la secuencia. El progreso de lectura se guarda como máximo alcanzado; no se escribe manualmente en el contenido.

### 2.2 Ejemplo de lección bien formada

1. **Objetivos:** explicar qué hace `gap`, aplicarlo en Flexbox y distinguirlo de `margin`.
2. **Introducción:** dos tarjetas pegadas; ¿cómo separarlas sin márgenes?
3. **Explicación:** `gap` crea espacio entre ítems, no alrededor del contenedor.
4. **Código:** `.stack { display: flex; flex-direction: column; gap: 1rem; }`.
5. **Demo:** control deslizante para `gap: 0 → 2rem` (implementado con CSS/atributos, no con JS del alumno).
6. **Errores comunes:** usar `margin` en el último hijo y provocar espacio sobrante; `gap` no funciona en `display: block`.
7. **Práctica:** ejercicio de barra de acciones.
8. **Check:** “¿`gap` añade espacio exterior al contenedor?” (No).
9. **Resumen:** `gap` separa ítems; no sustituye padding; funciona en Flex/Grid/multicol.
10. **Relacionadas:** `row-gap`, `column-gap`, lección de Grid.

---

## 3. Voz y estilo

### 3.1 Español

- Segunda persona, cercana y profesional: “vas a construir”, “observa”, “prueba”.
- Frases cortas; evitar anglicismos innecesarios. Los términos técnicos se mantienen en inglés cuando son el nombre estándar (`flexbox`, `grid`, `container query`) y se explican la primera vez.
- “Hoja de estilos”, “declaración”, “regla”, “selector”, “propiedad”, “valor”, “modelo de caja”.
- Nada de mayúsculas sostenidas ni signos de exclamación múltiples.
- Preferir “puedes” a “debes” salvo en requisitos.

### 3.2 Inglés

- Natural, no traducción literal. “You'll build…”, “Notice how…”, “Try changing…”.
- Consistent terminology: *declaration*, *rule*, *selector*, *property*, *value*, *box model*.
- Evitar calcos del español.

### 3.3 Ambos idiomas

- Misma estructura, mismos ejemplos, mismo nivel de detalle. El inglés no es un resumen.
- Nada de texto solo en un idioma; el validador lo impide.
- Evitar referencias culturales locales que no traduzcan bien.
- Código idéntico en ambos; solo cambian los textos.

---

## 4. Precisión técnica

### 4.1 Fuentes permitidas

- CSS Snapshot 2026 (W3C): https://www.w3.org/TR/css-2026/
- W3C CSS overview: https://www.w3.org/Style/CSS/
- W3C current work: https://www.w3.org/Style/CSS/current-work.en
- MDN CSS reference: https://developer.mozilla.org/en-US/docs/Web/CSS

Las fuentes se consultan **durante la autoría**, nunca en tiempo de ejecución. La app no hace peticiones externas.

### 4.2 Reglas

- No inventar propiedades, selectores, at-rules, valores ni soporte.
- Verificar sintaxis y comportamiento antes de publicar.
- Etiquetar el estado:
  - **Estable y ampliamente soportado**: uso normal.
  - **Moderno con consideraciones**: nota de compatibilidad y alternativa.
  - **Nuevo o desigual**: `@supports` y mejora progresiva.
  - **Experimental/borrador**: etiqueta visible y advertencia.
  - **Obsoleto**: se menciona solo para migrar; no se enseña como práctica.
- Distinguir CSS de comportamiento dependiente de HTML/JS (p. ej., `:has()` depende de la estructura; animaciones dirigidas por JS no forman parte del curso).
- No afirmar “todos los navegadores”. Usar “ampliamente disponible”, “soporte limitado”, “requiere comprobación”.
- Las notas de compatibilidad se mantienen en `app/css/support.js` y en la referencia; se revisan en Fase 12.

### 4.3 Terminología y distinciones

- **CSS no es una versión monolítica.** Hablar de módulos y niveles (“CSS Grid Layout Level 2”), no de “CSS 4”.
- **Especificidad** se calcula por componentes; no reducirla a “suma de 1000”.
- **Cascada** incluye origen, importancia, capas, especificidad y orden.
- **Bloque contenedor** no es lo mismo que “padre”.
- **Contexto de formato** (BFC, IFC, flex, grid) explica muchos comportamientos.
- **`display`** afecta al layout; `visibility` no elimina el espacio; `opacity` crea contexto de apilamiento.
- **`box-sizing`** cambia el cálculo del modelo de caja.
- **Unidades relativas** dependen de un contexto; `rem` de la raíz, `em` del elemento.
- **Media queries** consultan el viewport; **container queries**, el contenedor.

---

## 5. Ejercicios

### 5.1 Reglas de autoría

1. Un objetivo principal por ejercicio, aunque haya requisitos secundarios.
2. HTML inicial válido y semántico; si el ejercicio es solo CSS, el HTML es fijo y no editable.
3. El CSS inicial debe fallar los requisitos (nunca aprobar sin cambios), salvo ejercicios de diagnóstico donde se pide confirmar/entender algo.
4. La solución de referencia debe pasar **todos** los requisitos y no usar técnicas prohibidas.
5. Requisitos observables y medibles: selector, propiedad, estilo computado, layout, viewport, accesibilidad.
6. 4–8 requisitos por ejercicio; los avanzados pueden llegar a 10.
7. Al menos 2 pistas progresivas; la primera orienta, la última casi resuelve.
8. Feedback que explique qué falta y por qué importa, sin revelar la solución.
9. Sin dependencias externas: nada de imágenes remotas, fuentes remotas ni `@import`.
10. Sin duplicados superficiales: cambiar un color no crea un ejercicio nuevo.

### 5.2 Familias y dificultad

| Familia | Señal de dificultad principiante | Intermedio | Avanzado |
|---|---|---|---|
| Declaraciones | 1–2 propiedades directas | shorthand/valores relativos | funciones y fallbacks |
| Corrección | error evidente | conflicto de cascada | capas, herencia, orden |
| Selectores | tipo/clase | atributos/combinadores | `:has`, `:nth-child(an+b of S)` |
| Especificidad | conflicto simple | `:is`/`:where` | capas + `!important` |
| Caja | suma de px | porcentajes y `box-sizing` | márgenes colapsados, `min/max` |
| Recrear | una tarjeta | componente con estados | página con responsive |
| Tipografía/color | tamaño y color | escala y contraste | espacios de color y tokens |
| Flexbox | fila y `gap` | wrap y alineación | `flex` shorthand y order |
| Grid | columnas fijas | `minmax`/`auto-fit` | áreas y subgrid |
| Responsive | una media query | mobile-first y rangos | container queries |
| Tokens | declarar y usar | theming | `@property` y fallbacks |
| Animación | transición simple | keyframes | secuencias y reduced motion |
| Debug | overflow visible | z-index/sticky | containing blocks |
| Accesibilidad | foco visible | contraste | preferencias y semántica |
| Componentes | botón/tarjeta | nav/pricing | dashboard/landing |

### 5.3 Anatomía de un ejercicio

- **Título:** concreto (“Alinea la barra de navegación”), no genérico (“Ejercicio 14”).
- **Escenario:** por qué existe la tarea; 1–2 frases.
- **Instrucciones:** lista numerada de resultados esperados; sin revelar la propiedad exacta cuando el objetivo es deducirla.
- **Requisitos:** visibles para el alumno, con etiqueta bilingüe.
- **Pistas:** progresivas.
- **Feedback:** éxito y fallo.
- **Solución:** oculta por defecto.
- **Etiquetas y conceptos:** para búsqueda y relaciones.

### 5.4 Prohibiciones y técnica obligatoria

Cuando el ejercicio enseña una técnica concreta, se declara:

- “No uses `float` para este layout.”
- “Usa `gap`, no márgenes entre ítems.”
- “Debe existir una media query, no solo un ancho fluido.”
- “Usa custom properties para los colores.”

La prohibición debe ser comprobable con un check (`prohibited`, `function-usage`, `unit-usage`, `at-rule`). No se penaliza una solución válida alternativa salvo que la lección enseñe esa técnica y se explique en el enunciado.

### 5.5 Starter que falla, solución que pasa

Todo ejercicio se acompaña de:

- `starter`: HTML/CSS inicial.
- `solution`: HTML/CSS de referencia.
- Verificación automática: starter falla al menos un requisito; solución pasa todos. El lote completo se ejecuta en `tests/browser/exercises.html`.
- Si el starter ya pasa, el ejercicio no enseña nada y se reescribe.

---

### 5.6 Entradas de referencia

- Cada entrada declara `id`, `kind` (`property`, `selector`, `at-rule`, `function`, `unit`, `concept`), `name`, `syntax`, `category`, `status`, `baseline`, `purpose`, `example`, `related` y `lessons`.
- `purpose`, `notes`, `a11y` y `compat` son bilingües y no vacíos.
- Los enlaces `related` deben resolver a otras entradas; las lecciones deben existir.
- No se inventan propiedades, funciones ni soporte. Los estados y el baseline se etiquetan de forma conservadora.
- La búsqueda se hace en memoria por nombre, sintaxis, propósito, categoría y valores; no hay peticiones remotas.

---

## 6. Checks y feedback

### 6.1 Elección del check

| Objetivo | Check |
|---|---|
| Enseñar una propiedad concreta | `rule` + `computed` |
| Enseñar una técnica | `function-usage`, `unit-usage`, `at-rule`, `prohibited` |
| Resultado visual | `layout`, `contrast` |
| Responsive | `responsive` |
| Cascada | `rule` + `computed` + `important` |
| Tokens | `custom-property` |
| Animación | `animation` |
| Accesibilidad | `a11y-focus`, `contrast`, `at-rule` de motion |
| HTML fijo | `dom` (si aporta) |
| Recursos | `resources` |

### 6.2 Reglas de feedback

- Empezar por lo que sí funciona.
- Cada fallo: **qué se midió**, **qué se esperaba**, **por qué importa**, **siguiente paso**.
- No usar “mal”, “incorrecto” sin explicación.
- No revelar la solución; la pista siguiente puede orientar más.
- Si hay un error de sintaxis, señalarlo primero y no encadenar veinte fallos derivados.
- Evitar humor a costa del aprendiz.
- Mantener el mismo mensaje en ambos idiomas, adaptado con naturalidad.

### 6.3 Ejemplo de feedback

> La barra ya es Flexbox y los botones están en fila. Falta separar el último botón del resto: mide `justify-content: flex-start` y necesitas que el grupo se distribuya con el último al final. Prueba una distribución que empuje el espacio entre los ítems.

---

## 7. Retos y proyectos

La producción final contiene **26 retos**: 8 cortos, 6 repasos de módulo, 5 multiconcepto, 6 mini-proyectos y 1 capstone.

- Un reto integra varias lecciones y tiene un resultado reconocible.
- Incluye `title`, `summary`, `prompt`, `track`, `difficulty`, `estimatedMinutes`, `prerequisites`, `relatedLessons`, `requirements`, `checklist`, `hints`, `evaluation`, `solution`, `tags`, `concepts` y `feedback`, todo bilingüe donde corresponde.
- Los archivos editables actuales son exactamente `index.html` y `styles.css`; ambos llevan `name`, `type`, `editable: true` y `content`.
- La solución de referencia se declara como `solution{html,css}` y debe pasar todos los requisitos; el starter debe fallar al menos uno.
- La checklist es manual y persistente; los requisitos automáticos son los únicos que afectan a la puntuación.
- El capstone exige: layout responsive, componentes, tokens, accesibilidad y movimiento con `prefers-reduced-motion`.
- No se usan puntos, medallas o rankings como sustituto del feedback.
- Un reto no debe ser un ejercicio gigante sin narrativa; explica el contexto y los criterios de calidad.

Verificación de lote: `npm run validate` comprueba estructura, IDs, tracks, bilingüismo, prerrequisitos, lecciones relacionadas, checks, archivos y solución; `tests/browser/challenges.html` ejecuta los 26 starters y soluciones con el motor real.

---

## 8. Referencia CSS

Cada entrada:

- Nombre y sintaxis.
- Categoría y tipo (`property`, `selector`, `at-rule`, `function`, `unit`, `concept`).
- Propósito en una frase.
- Ejemplo correcto y mínimo.
- Valores/patrones aceptados (no la especificación completa).
- Relacionadas.
- Notas de uso y accesibilidad.
- Compatibilidad y estado.
- Lecciones/ejercicios relacionados.

Reglas:

- Priorizar lo útil y frecuente; no reproducir la especificación.
- Una entrada por concepto; evitar duplicar alias sin explicar la relación.
- Las entradas obsoletas explican la alternativa moderna.
- No prometer soporte universal.
- Enlazar a lecciones y ejercicios reales (el validador comprueba que existen).

---

## 9. Glosario

Términos bilingües con definición breve y enlaces. Ejemplos: cascada, especificidad, herencia, bloque contenedor, contexto de formato, modelo de caja, margen colapsado, flex ítem, grid track, container query, custom property, progressive enhancement.

- Definiciones de 1–3 frases.
- Sin circularidad.
- Enlaces a la lección principal.

---

## 10. Localización

- Toda cadena visible de la UI en `app/i18n/es.js` y `app/i18n/en.js`.
- Todo texto de contenido como `{ es, en }`.
- IDs, claves, nombres de propiedades y código no se traducen.
- Revisar longitud: el inglés suele ser más corto; el español no debe desbordar botones.
- Fechas y números con `Intl`.
- El cambio de idioma no altera el progreso ni los borradores.
- Prueba de paridad: mismas claves, mismos campos, mismos arrays de la misma longitud.
- Títulos, resúmenes y etiquetas deben ser útiles para búsqueda en ambos idiomas; evitar relleno repetido que degrade el ranking.
- Las notas de compatibilidad deben distinguir `widely-available` y `newly-available` y describir el comportamiento sin soporte.

---

## 11. Accesibilidad del contenido

- Texto alternativo en figuras y diagramas.
- No usar solo color para explicar (“el borde rojo indica…”, añadir texto/patrón).
- Contraste mínimo 4.5:1 en texto y 3:1 en UI.
- Ejemplos con foco visible y navegación por teclado cuando el componente es interactivo.
- Evitar animaciones innecesarias; incluir `prefers-reduced-motion` en los ejemplos que se mueven.
- Lenguaje claro; evitar abreviaturas sin explicar.
- Los ejemplos de código no dependen de hover para ser comprendidos.
- Las demos tienen etiquetas y controles accesibles.

---

## 12. Convenciones de código en contenido

- CSS de ejemplo: 2 espacios, una declaración por línea, `;` final.
- Selectores cortos y realistas (`.card`, `.nav`, `.button`).
- HTML semántico y mínimo, con `lang` cuando corresponda.
- Sin `!important` salvo que el ejercicio lo enseñe.
- Sin prefijos de proveedor obsoletos salvo explicación histórica.
- Sin `float` para layout salvo en el módulo histórico correspondiente.
- Sin imágenes remotas; SVG inline o data URI cuando sea imprescindible.
- Sin JavaScript del alumno.

---

## 13. Nombres, IDs y relaciones

- Módulos `m01`…`m28`; lecciones `m01-l01`; ejercicios `ex-m01-l01-01`.
- Retos `ch-01`…`ch-26`.
- Referencia `ref-{kind}-{slug}`.
- Slugs en minúsculas, sin acentos ni espacios.
- Un ID no se reutiliza ni se renombra tras publicarse.
- Cada ejercicio referencia su módulo y lección; cada lección referencia sus ejercicios.
- El validador comprueba integridad referencial y unicidad.

---

## 14. Checklist de revisión de contenido

Antes de dar por bueno un lote:

- [ ] ¿El objetivo es único y observable?
- [ ] ¿La explicación es correcta según las fuentes?
- [ ] ¿Se distingue estable/moderno/experimental/obsoleto?
- [ ] ¿Hay demo o figura cuando aporta?
- [ ] ¿Los errores comunes son reales y tienen corrección?
- [ ] ¿El ejercicio abre y el starter falla?
- [ ] ¿La solución pasa todos los requisitos?
- [ ] ¿Los requisitos son medibles y no ambiguos?
- [ ] ¿Hay 2+ pistas progresivas?
- [ ] ¿El feedback explica qué, por qué y siguiente paso?
- [ ] ¿Está todo en español e inglés, con la misma profundidad?
- [ ] ¿Sin recursos externos ni JavaScript del alumno?
- [ ] ¿Accesible (contraste, foco, texto alternativo, no solo color)?
- [ ] ¿Sin duplicado de otro ejercicio?
- [ ] ¿Enlaces a lecciones/referencia existentes?
- [ ] ¿IDs estables y únicos?
- [ ] ¿Tiempo estimado realista?

---

## 15. Proceso de autoría por lote (Fases 6–9)

1. Elegir módulo y objetivos.
2. Redactar lecciones en español e inglés (borrador).
3. Diseñar ejercicios y requisitos.
4. Escribir starter y solución; comprobar que el starter falla y la solución pasa.
5. Añadir pistas y feedback.
6. Validar con `node tools/validate-content.mjs` y verificar el ejercicio en `tests/browser/exercises.html`.
7. Ejecutar el arnés de navegador para los checks del lote.
8. Revisar accesibilidad y precisión técnica.
9. Registrar conteo y cobertura.
10. Actualizar `PROJECT_PLAN.md` y `CHANGELOG.md`.

Para retos, el paso 6 usa además `tests/browser/challenges.html`: starter con al menos un requisito fallido y solución con todos aprobados. Ningún lote se marca como terminado sin los pasos 6–8 ejecutados.
