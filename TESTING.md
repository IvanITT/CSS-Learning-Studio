# TESTING — CSS Learning Studio

Estrategia de pruebas, comandos, matriz manual y criterios de aceptación. Ninguna prueba se marcará como superada sin haberla ejecutado.

- **Estado:** Release 1.0.0 completada y verificada.
- **Documentos relacionados:** [`PROJECT_PLAN.md`](PROJECT_PLAN.md), [`ARCHITECTURE.md`](ARCHITECTURE.md), [`CONTENT_GUIDELINES.md`](CONTENT_GUIDELINES.md).

---

## 1. Niveles de prueba

| Nivel | Herramienta | Qué cubre | Cuándo |
|---|---|---|---|
| Unitario | `node --test` | Parser, normalizador, checks puros, i18n, contenido, estadísticas, migraciones, recomendación | Cada fase y antes de cada entrega |
| Contenido | `tools/validate-content.mjs` | Esquema, IDs, bilingüismo, referencias, conteos, recursos externos | Cada lote de contenido |
| Navegador | `runner.html`, `exercises.html`, `challenges.html`, `audit.html`, `security.html` | Checks, contenido, interfaz responsive/ARIA y seguridad/resiliencia | Fases 5–13 |
| Auditoría | Lighthouse | Accesibilidad, mejores prácticas y SEO en rutas reales | Fase 12 y release |
| Manual | Checklist de este documento | Flujos completos, accesibilidad, offline, seguridad, responsive | Cada fase relevante |
| Regresión | Combinación de los anteriores | Release | Fase 13 |

---

## 2. Comandos disponibles

```powershell
cd "$env:USERPROFILE\Desktop\CSS_Learning_Studio"

npm start          # servidor local + abrir navegador
npm test           # pruebas unitarias (node --test)
npm run validate   # validación de contenido
npm run index      # genera y verifica el índice de búsqueda local
npm run stats      # conteo de módulos/lecciones/ejercicios/retos/referencia
npm run coverage   # cobertura, prerrequisitos, duplicados y enlaces
npm run offline    # auditoría estática de recursos externos
npm run contrast   # contraste WCAG AA
```

> `package.json` no tiene dependencias. Con el servidor local en marcha, los verificadores de navegador se abren en `tests/browser/runner.html`, `tests/browser/exercises.html` y `tests/browser/challenges.html`.

---

## 3. Pruebas unitarias (`node --test`)

### 3.1 Parser CSS

Casos mínimos:

- Regla simple y múltiples selectores.
- Comentarios antes, dentro y después de reglas.
- Comentarios sin cerrar (diagnóstico, sin excepción).
- Cadenas con `}` y `;` dentro.
- `url(data:image/svg+xml;...)` con paréntesis y comillas.
- Valores con funciones anidadas (`calc(min(10px, 2vw) + 1rem)`).
- `!important` con espacios y mayúsculas.
- At-rules sin bloque (`@import`, `@charset`, `@layer a, b;`).
- At-rules con bloque (`@media`, `@supports`, `@container`, `@keyframes`, `@layer`).
- Reglas anidadas (CSS Nesting).
- Llave sin cerrar, declaración sin `;`, propiedad sin valor, valor sin propiedad.
- Hoja vacía, solo comentarios, solo espacios.
- Selectores con `:is()`, `:where()`, `:has()`, `::before`, `[data-x="a,b"]`.
- Bytes/Unicode y escapes (`\26`, `\2014`).
- Entradas enormes (límite de rendimiento).

Criterio: nunca lanzar excepción; los diagnósticos incluyen línea/columna razonables.

### 3.2 Normalizador

- Longitudes: `16px` = `1rem` con raíz 16; porcentajes; `0` vs `0px`; tolerancias.
- Colores: `#fff` = `#ffffff` = `rgb(255 255 255)` = `white`; alfa; `hsl`; `oklch` cuando el navegador lo soporte.
- Tiempos: `0.3s` = `300ms`.
- Palabras clave: mayúsculas/espacios.
- Listas y shorthands.
- Valores inválidos: no lanzar; devolver no comparable con diagnóstico.

### 3.3 Checks puros

Cada check con lógica sin DOM se prueba con fixtures:

- `rule`: selector equivalente, propiedad presente, valor correcto/incorrecto, `!important`.
- `prohibited`, `important`, `function-usage`, `unit-usage`, `at-rule`, `custom-property`, `resources`.
- Validación de parámetros del esquema: tipos, campos requeridos, valores permitidos.

Los checks que requieren DOM (`computed`, `layout`, `responsive`, `a11y-focus`, `contrast`) se prueban en el arnés de navegador.

### 3.4 i18n

- Mismas claves en `es` y `en`.
- Mismos tipos y longitudes de arrays.
- Interpolación de parámetros.
- Sin cadenas vacías.
- Uso de claves inexistentes detectado en desarrollo.

### 3.5 Contenido

- IDs únicos y con formato válido.
- Cada ejercicio referencia módulo/lección existentes.
- Cada lección referencia ejercicios existentes.
- Todo texto tiene `es` y `en` no vacíos.
- Dificultad y familia dentro de los valores permitidos.
- Requisitos con IDs únicos dentro del ejercicio.
- Checks con tipo registrado y parámetros válidos.
- Sin `http://`, `https://`, `//` en HTML/CSS/contenido (salvo documentación de referencia explícita y no ejecutable).
- Sin `script`, `on*` ni `javascript:` en contenido de ejercicios.
- Conteos: 28 módulos, 84 lecciones, ≥200 (objetivo 224) ejercicios, 26 retos.
- Solución presente; starter distinto de la solución.
- Tiempo estimado en rango.

### 3.6 Estadísticas y cobertura

- `stats.mjs`: totales por tipo, módulo, familia, dificultad e idioma.
- `coverage.mjs`: lecciones sin ejercicios, ejercicios sin lección, módulos sin lección, familias con menos del mínimo, duplicados por título/prompt, referencia con enlaces rotos.
- Salida legible y código de salida distinto de cero si falla una puerta.

### 3.7 Persistencia y lógica

- Cálculo de progreso por módulo/curso.
- Recomendación de siguiente lección con prerrequisitos.
- Racha por días locales consecutivos (sin inventar datos).
- Migraciones: versión 1 → 2 probada en Chromium con datos reales; sin pérdida de registros.
- Serialización/deserialización y validación de respaldos; migraciones; tiempo activo; rachas; cuota y escritura real.
- Índice de búsqueda, normalización, ranking, filtros, relacionados y recomendaciones con prerrequisitos.
- Funciones puras de formato de fecha/duración.

---

## 4. Arnés de navegador

`tests/browser/runner.html` se abre desde el servidor local y ejecuta pruebas en un iframe de evaluación real.

### 4.1 Estructura

- Carga `app/evaluator/engine.js` y fixtures.
- Cada fixture declara HTML, CSS, viewport, check y resultado esperado.
- Se ejecutan casos positivos y negativos por cada tipo de check.
- Resultado en tabla: tipo, caso, esperado, obtenido, estado, duración.
- Resumen: total, aprobados, fallidos.
- No usa red externa; todo local.

### 4.2 Fixtures mínimos

| Check | Positivo | Negativo |
|---|---|---|
| `computed` | `display:flex` | `display:block` |
| `layout` | dos ítems en fila con gap 16 | apilados o gap 0 |
| `responsive` | columna a 390, fila a 1024 | igual en ambos |
| `contrast` | 7:1 | 2:1 |
| `a11y-focus` | outline visible al enfocar | `outline:none` |
| `animation` | `animation: fade 1s` | sin animación |
| `custom-property` | `--gap` usada | declarada sin usar |
| `at-rule` | `@media (min-width: 48rem)` | sin media |
| `resources` | data URI | `url(https://…)` |
| `dom` | 3 tarjetas | 2 tarjetas |

### 4.3 Verificación de ejercicios

Para cada ejercicio:

1. Cargar starter → debe fallar al menos un requisito.
2. Cargar solución → debe pasar todos.
3. Comprobar que los checks no lanzan y que el feedback se genera.
4. Registrar resultado en `reports/exercise-verification.json`.

Este proceso se automatiza en la Fase 8 y se repite en la Fase 13.

### 4.4 Verificación de retos

`tests/browser/challenges.html` carga `content/challenges/challenges.json` y, para cada reto:

1. Ejecuta el starter formado por `index.html` + `styles.css`.
2. Exige que falle al menos un requisito.
3. Ejecuta `solution.html` + `solution.css` con el mismo motor.
4. Exige que todos los requisitos pasen.
5. Registra ID, estado y detalle; falla la puerta si cualquiera de los 26 no cumple.

Acepta `?from=1&to=26` para ejecutar por rangos. La Fase 9 completó **26/26**.

---

## 5. Pruebas manuales (matriz)

Se ejecutan en Chromium/Edge y Firefox; al menos una pasada en viewport móvil.

### 5.1 Arranque y navegación

- [ ] `start.bat` inicia el servidor y abre el navegador.
- [ ] Puerto ocupado: avanza al siguiente y lo informa.
- [ ] `node server/serve.mjs --no-open` funciona.
- [ ] Ruta directa (`#/lesson/...`) tras recargar.
- [ ] 404 para ruta inexistente.
- [ ] Skip link enfoca `#view` sin cambiar el hash ni romper la ruta.
- [ ] Workspace y editor muestran foco visible; ARIA del textarea es válida.
- [ ] Toasts y paleta se cierran con botón etiquetado y teclado.
- [ ] Botones atrás/adelante del navegador.
- [ ] Ningún enlace muerto ni control falso.
- [ ] Sin errores críticos en consola.

### 5.2 Idioma y tema

- [ ] Español inicial.
- [ ] Cambio a inglés traduce shell, vistas, lección y ejercicio.
- [ ] El cambio no borra progreso ni borradores.
- [ ] `documentElement.lang` correcto.
- [ ] Tema claro/oscuro/sistema; persistencia.
- [ ] Sin parpadeo al recargar.
- [ ] Tema de editor independiente.

### 5.3 Curso y lecciones

- [ ] Módulos y lecciones cargan.
- [ ] Prerrequisitos visibles.
- [ ] Lección completa: objetivos, código, demo, errores, check, resumen.
- [ ] Demos aisladas y sin scripts.
- [ ] Completar lección actualiza progreso y dashboard.
- [ ] Navegación anterior/siguiente.
- [ ] Enlaces a ejercicios y referencia.

### 5.4 Simulador

- [ ] Editar CSS actualiza la capa resaltada y la numeración.
- [ ] `Ejecutar` actualiza la vista previa.
- [ ] Vista previa aislada (sin acceso al padre).
- [ ] Presets de viewport y tamaño personalizado.
- [ ] Reiniciar ejercicio restaura el starter.
- [ ] Comparar con solución bajo confirmación.
- [ ] Buscar/reemplazar.
- [ ] Autocompletado con teclado.
- [ ] Formateo conservador.
- [ ] CSS inválido: mensaje claro, sin romper la app.
- [ ] Paneles redimensionables con ratón y teclado.

### 5.5 Evaluación

- [ ] Envío correcto: todos los requisitos en verde y progreso guardado.
- [ ] Envío incorrecto: feedback por requisito, sin revelar solución.
- [ ] Cascada/especificidad: la comprobación distingue reglas y computed.
- [ ] Layout: medición consistente en 1280, 768 y 390.
- [ ] Colores equivalentes (`#fff` vs `white`).
- [ ] `!important` y prohibiciones.
- [ ] Pistas progresivas y gating de solución.
- [ ] Historial de intentos.
- [ ] Sin falsos positivos por starter.

### 5.6 Retos y mini-proyectos

- [ ] Biblioteca muestra 26 retos y los cinco tracks.
- [ ] Búsqueda y filtros por track, dificultad y estado; limpiar y contador accesible.
- [ ] Detalle carga dos pestañas editables, vista previa, requisitos, checklist, pistas y solución.
- [ ] `Comprobar reto` evalúa HTML + CSS y muestra feedback traducido por requisito.
- [ ] Checklist, pistas, borradores, intentos y solución consultada persisten tras recargar.
- [ ] La solución permanece bloqueada hasta un intento o revelar todas las pistas.
- [ ] Reiniciar restaura los dos starters y conserva progreso/checklist.
- [ ] Capstone incluye responsive, tokens, foco y `prefers-reduced-motion` en su solución.

### 5.7 Persistencia y reinicio

- [ ] Autoguardado muestra “guardando” y luego “guardado” solo tras escribir.
- [ ] Recargar restaura código y estado.
- [ ] Cerrar y reabrir restaura la última ruta.
- [ ] Reiniciar ejercicio no afecta a otros.
- [ ] Reiniciar curso explica qué borra, pide confirmación y respeta idioma/tema.
- [ ] Cancelar no borra nada.
- [ ] Error de almacenamiento simulado: aviso, sin “guardado” falso.

### 5.8 Responsive y accesibilidad

- [ ] 1280, 1024, 768, 560 sin desbordes horizontales.
- [ ] Sidebar colapsable y drawer móvil.
- [ ] Navegación completa por teclado.
- [ ] Foco visible en todos los controles.
- [ ] Diálogos atrapan el foco y se cierran con `Esc`.
- [ ] `aria-live` anuncia guardado y feedback.
- [ ] Contraste AA (medido, no estimado).
- [ ] `prefers-reduced-motion` desactiva animaciones.
- [ ] Estados no solo por color (icono + texto).
- [ ] Zoom al 200 % sin pérdida de contenido.

### 5.9 Seguridad

- [ ] El HTML del alumno con `<script>alert(1)</script>` no ejecuta nada.
- [ ] `<img src=x onerror=alert(1)>` no ejecuta nada.
- [ ] `javascript:` en enlaces no ejecuta nada.
- [ ] `url(https://example.com/x.png)` no genera petición (DevTools/Network).
- [ ] `@import url(https://…)` bloqueado.
- [ ] `iframe`, `object`, `embed`, `base` y `meta refresh` eliminados.
- [ ] La vista previa no puede leer `parent`, cookies ni storage.
- [ ] El iframe de evaluación no ejecuta scripts.
- [ ] Sin peticiones fuera de `127.0.0.1`.
- [ ] CSP sin violaciones inesperadas.

### 5.10 Offline

- [ ] Detener la red (modo avión/DevTools offline) y recargar.
- [ ] La app, el contenido, el simulador y la evaluación funcionan.
- [ ] Búsqueda y referencia funcionan.
- [ ] No hay solicitudes pendientes ni errores de red.
- [ ] Reiniciar el servidor y repetir.

### 5.11 Almacenamiento

- [ ] IndexedDB disponible.
- [ ] Modo privado/navegador restrictivo: mensaje claro.
- [ ] Cuota llena simulada: error manejado.
- [ ] Migración de versión sin pérdida.
- [ ] Exportar respaldo JSON y validar su estructura.
- [ ] Importar un respaldo válido tras confirmación y restaurar datos/preferencias.
- [ ] Rechazar archivo inválido, versión futura, duplicados o tamaño >10 MB.
- [ ] Comprobar escritura/borrado real y cuota estimada en Ajustes.
- [ ] El tiempo activo no cuenta pestaña oculta ni periodos de inactividad.

### 5.12 Búsqueda y relacionados

- [ ] `Ctrl+K` abre la paleta y enfoca el campo.
- [ ] Búsqueda en español e inglés, con y sin acentos.
- [ ] Flechas, `Enter` y `Esc` funcionan en la paleta.
- [ ] Filtros por tipo, módulo, dificultad y track; limpiar y contador.
- [ ] Estado vacío y enlace directo a cada resultado.
- [ ] Contenido relacionado visible en lección, ejercicio, reto y referencia.
- [ ] La recomendación avanza a retos cuando lecciones/ejercicios están completos.

---

## 6. Pruebas de contenido y calidad

- Cada lección tiene objetivos, errores comunes, práctica, check y resumen.
- Cada ejercicio tiene ≥4 requisitos, ≥2 pistas, feedback y solución.
- Cada reto tiene ≥4 requisitos, ≥3 pasos de checklist, ≥2 pistas, dos archivos editables y solución.
- Starter falla; solución pasa en ejercicios y retos (verificación automatizada).
- Sin duplicados: comparación de títulos, prompts y soluciones normalizadas.
- Cobertura por familia y dificultad según `PROJECT_PLAN.md`.
- Referencia: cada entrada tiene ejemplo, estado y compatibilidad; enlaces válidos.
- Búsqueda en español e inglés devuelve resultados relevantes.
- Revisión técnica por muestreo: 10 % de lecciones + 100 % de ejercicios con checks de layout.

---

## 7. Criterios de aceptación por fase (resumen)

| Fase | Puerta mínima |
|---|---|
| 1 | Flujo end-to-end; recarga restaura; es/en; claro/oscuro; reinicio; offline; unitarias verdes |
| 2 | Tokens y componentes; responsive; teclado; contraste; sin regresiones |
| 3 | 5+ lecciones ricas; prerrequisitos; progreso |
| 4 | Búsqueda/reemplazo, autocompletado, viewport, inspector; sin errores |
| 5 | 17 checks; fixtures; biblioteca; pistas/solución |
| 6 | Módulos 01–05 completos y verificados |
| 7 | Módulos 06–10 + lecciones 11–28 + referencia |
| 8 | 224 ejercicios verificados (≥200 obligatorio); sin duplicados |
| 9 | 26 retos + capstone |
| 10 | IndexedDB v2, respaldo validado, recuperación, cuota, tiempo activo y progreso ampliado |
| 11 | Búsqueda bilingüe, paleta Ctrl+K, filtros, relacionados y continuidad |
| 12 | Auditoría a11y/seguridad/contenido/offline; 43/43 interfaz; 12/12 seguridad; Lighthouse 1.0 |
| 13 | Regresión completa y release |

---

## 8. Plantilla de informe de pruebas

Al final de cada fase:

```text
Fecha:
Fase:
Comandos ejecutados:        (copiar salida resumida)
Resultado unitario:         X/Y
Resultado de contenido:     X/Y
Arnés de navegador:         X/Y
Manual:                     X/Y (enumerar)
Offline:                    Sí/No (cómo se desconectó)
Navegadores:                Chromium x, Firefox y
Fallos conocidos:           (con repro)
Limitaciones:               (honestas)
```

No se usa “todo pasa” sin la salida o la captura correspondiente.

---

## 9. Riesgos de prueba y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Falsos positivos de layout por fuentes/scrollbars | Contenedores de tamaño fijo, tolerancias, ocultar scrollbars en el frame de pruebas |
| Timings de animación | Comprobar propiedades/keyframes; límites documentados |
| Diferencias entre navegadores | Matriz Chromium + Firefox; notas de compatibilidad |
| Contenido no verificado por volumen | Verificación automatizada starter/solución + muestreo humano |
| Offline no probado | Fase 1 y Fase 13 con red desconectada; registrar evidencia |
| Seguridad del iframe same-origin | Pruebas explícitas de scripts/red/padre/storage en Fase 12 |
| Accesibilidad del editor | Pruebas con teclado y lector; límites documentados |

---

## 10. Resultados de la Fase 1 (2026-11-27)

### Comandos ejecutados

```text
npm test           → 35 tests, 35 pass, 0 fail
npm run validate   → Content validation passed (1 módulo, 1 lección, 1 ejercicio)
npm run offline    → Offline audit passed: 51 files scanned, no external runtime references
```

### Regresión de navegador (Chrome 1440×1000, protocolo DevTools)

| Comprobación | Resultado |
|---|---|
| Arranque del shell | `app-shell` sin estado de carga; H1 del dashboard correcto |
| Ejercicio con solución | 8/8 requisitos, feedback de éxito, 0 fallos, 1 intento registrado |
| Recarga tras resolver | 8/8 restaurado, 8 requisitos en verde, borrador restaurado |
| Lección completada | Estado «Completada», sidebar 1/1 lecciones |
| Dashboard | 100%, 2 de 2, actividad reciente, módulo al 100% |
| Consola | 0 errores durante la regresión |
| Recursos | Todos desde `http://127.0.0.1:4173` |

### Pruebas manuales / de navegador ejecutadas

- Cambio ES→EN con progreso intacto y contenido traducido.
- Tema claro→oscuro, persistencia y colores computados correctos.
- Demo de lección: tres variantes, CSS aplicado, 0 scripts en el iframe.
- Comprobación de conocimiento: respuesta correcta y explicación.
- Pestañas CSS/HTML, HTML de solo lectura, Tab/Shift+Tab y autoindentación.
- Presets de viewport: móvil 390×844 aplicado y persistido.
- Drawer móvil: apertura, foco en cerrar, scrim y cierre.
- Reinicio de ejercicio: starter restaurado, borrador eliminado, progreso conservado.
- Reinicio de curso: confirmación, progreso/intentos/borradores a cero, preferencias conservadas o restauradas según opción.
- Ruta 404.
- Recarga de la última ruta (lección/ejercicio).
- Seguridad: `<script>`, `onerror`, `javascript:` eliminados; CSP bloquea `img-src` externa; iframe de evaluación sin scripts; sin recursos externos.
- Offline simulado: Chrome con `--host-resolver-rules=MAP * 0.0.0.0, EXCLUDE 127.0.0.1`; arranque y evaluación 8/8, 0 recursos externos.

### Capturas

- `reports/final-dashboard.png`
- `reports/final-exercise.png`
- `reports/desktop-lesson.png`
- `reports/desktop-course.png`
- `reports/desktop-exercises.png`
- `reports/desktop-progress.png`
- `reports/desktop-settings.png`
- `reports/offline-exercise.png`

### No verificado todavía

- Firefox y Safari.
- Desconexión física de la red (sí se bloquearon todos los hosts externos).
- Lector de pantalla y auditoría axe.
- Currículo completo, 200+ ejercicios, retos, referencia y búsqueda (no existen aún).

No se declara superada ninguna prueba que no se haya ejecutado. El informe ampliado está en [`reports/PHASE1_TEST_REPORT.md`](reports/PHASE1_TEST_REPORT.md).

---

## 11. Resultados de la Fase 2 (2026-11-27)

### Comandos

```text
npm test           → 36 tests, 36 pass, 0 fail
npm run validate   → Content validation passed
npm run offline    → 52 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Matriz responsive

| Ancho | Overflow | Sidebar | Splitter | Nav |
|---|---|---|---|---|
| 1280 | No | Fija | Visible (523 / 416 px) | Estática |
| 1024 | No | Drawer | Visible | Estática |
| 768 | No | Drawer | Oculta, stage apilado | Estática |
| 560 | No | Drawer | Oculta | Fija abajo |
| 390 | No | Drawer | Oculta | Fija abajo |

### Splitter

- Estado inicial 55%.
- `ArrowLeft` → 53%; preferencia persistida.
- Arrastre simulado a 63%; preferencia persistida.
- Doble clic → 55%.
- `Home` → 55%; oculto a ≤900 px.

### Contraste

29 pares medidos, incluidos texto principal, secundario, muted, acentos, badges, tema oscuro y tokens del editor. Todos ≥ 4.5:1. El mínimo actual es 4.62:1 (accent sobre accent-soft en claro).

### Incidencias corregidas

- Nav inferior móvil atrapado por `backdrop-filter` del topbar.
- Cierre de sidebar visible en escritorio.
- Hero de progreso con altura excesiva.
- Tarjetas estrechas en curso/ejercicios.
- Ayudas duplicadas en Ajustes.
- Contraste bajo de `--muted-2`.
- CTA «Continuar» con 0%.
- Editor demasiado estrecho a 1280 (rail debajo).

### Capturas

- `reports/final-exercise.png` (con splitter)
- `reports/desktop-split.png`
- `reports/tablet-dashboard.png`
- `reports/mobile-viewport.png`
- `reports/mobile-exercise-viewport.png`

### Pendiente

- Lector de pantalla, axe y auditoría completa (Fase 12).
- Firefox/Safari.
- Desconexión física de red.

El informe ampliado está en [`reports/PHASE2_TEST_REPORT.md`](reports/PHASE2_TEST_REPORT.md).

---

## 12. Resultados de la Fase 3 (2026-11-27)

### Comandos

```text
npm test           → 38 tests, 38 pass, 0 fail
npm run validate   → 2 módulos, 4 lecciones, 1 ejercicio
npm run offline    → 54 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Curso y prerrequisitos

| Comprobación | Resultado |
|---|---|
| Dos módulos y cuatro lecciones | Cargan en curso, sidebar y módulo |
| Orden curricular | m01-l01 → l02 → l03 → m02-l01 |
| Bloqueo inicial | l02/l03/m02-l01 bloqueadas; l01 disponible |
| Completar l01 | l02 se desbloquea y desaparece el aviso |
| Prerrequisito de módulo | m02 muestra m01 «PENDIENTE» y luego «CUMPLIDO» |
| CTA de módulo bloqueado | «Ver módulo» en curso; sin CTA de inicio hasta desbloquear |
| Siguiente lección | Incluye icono de bloqueo cuando corresponde |

### Progreso de lectura

- Scroll parcial en l02 → 43% visible; al completar → 100%.
- m02-l01: 35% tras recarga; el porcentaje se conserva y no retrocede al volver arriba.
- La lectura nunca retrocede; `saveLessonReading` guarda el máximo.
- Barra fija, rail, curso y módulo muestran el porcentaje.

### Contenido y bloques

- l02: 5 pasos, demo de selector coincidente/no coincidente, comprobación y resumen.
- l03: tabla de 4 estados, 3 pasos de mejora progresiva, bloque de código, comparación y comprobación.
- m02-l01: tabla comparativa de métodos, código, 4 pasos, comparación y errores.
- Código inline en tablas corregido.
- Validación de tablas, pasos, prerrequisitos y lecciones relacionadas.

### Regresión

- Solución 8/8 y recarga 8/8.
- l01 completada, l02 desbloqueada, lectura 43→100, l03 completada.
- m02 desbloqueado; dashboard **4/5 (80%)**; siguiente m02-l01.
- **0 errores de consola**.

### Responsive

- 390 px sin desbordamiento en curso, módulo y lección.
- Tabla 476 px dentro de contenedor de 356 px con scroll horizontal local, sin desbordar la página.
- 1440/1280/1024/768 sin overflow.

### Capturas

- `reports/final-phase3-dashboard.png`
- `reports/desktop-course.png`
- `reports/desktop-module.png`
- `reports/desktop-module-locked.png`
- `reports/desktop-lesson-steps.png`
- `reports/desktop-lesson-table.png`
- `reports/mobile-module.png`
- `reports/mobile-lesson-table.png`

### Pendiente

- Firefox/Safari y desconexión física de red.
- Lector de pantalla, axe y auditoría completa (Fase 12).
- Producción del resto del currículo y de los 200+ ejercicios (fases 6–8).

El informe ampliado está en [`reports/PHASE3_TEST_REPORT.md`](reports/PHASE3_TEST_REPORT.md).

---

## 13. Resultados de la Fase 4 (2026-11-27)

### Comandos

```text
npm test           → 52 tests, 52 pass, 0 fail
npm run validate   → 2 módulos, 4 lecciones, 1 ejercicio
npm run offline    → 57 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Editor

| Función | Evidencia |
|---|---|
| Autocompletado de propiedad | `body { dis` → `display`; Enter inserta `display: ` |
| Autocompletado de valor | `display: ` + Ctrl+Space → block/inline/flex/grid… |
| Búsqueda | `body` → contador `1/2` |
| Reemplazo total | `.a` → `.b` en dos reglas |
| Formato | `.card{color:red;padding:1rem}` → reglas indentadas |
| Pseudo-selectores | `.a:hover` permanece `.a:hover` |
| Atajo de formato | `Ctrl+Shift+F` formatea |
| Diagnósticos | 1 error de sintaxis, navegable a línea/columna |
| Viewport personalizado | 500×700, iframe 500×700, persistido |
| Inspector | 6 elementos, 15 propiedades computadas |
| Comparación | Dos columnas: «Tu CSS» y «Solución de referencia» |
| Consola | 0 errores en regresión limpia |

### Capturas

- `reports/phase4-autocomplete.png`
- `reports/phase4-search.png`
- `reports/phase4-diagnostics.png`
- `reports/phase4-inspector.png`
- `reports/phase4-custom-viewport.png`
- `reports/phase4-final.png`

### Pendiente

- Búsqueda global, referencia, retos y 200+ ejercicios.
- Firefox/Safari, desconexión física y axe (fases 12–13).

El informe ampliado está en [`reports/PHASE4_TEST_REPORT.md`](reports/PHASE4_TEST_REPORT.md).

---

## 14. Resultados de la Fase 5 (2026-11-27)

### Comandos

```text
npm test           → 56 tests, 56 pass, 0 fail
npm run validate   → 2 módulos, 4 lecciones, 1 ejercicio
npm run offline    → 58 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Arnés de navegador

| Métrica | Resultado |
|---|---|
| Fixtures | **34/34** |
| Tipos cubiertos | **17/17** (positivo y negativo) |
| Consola | 0 errores |
| Página | `tests/browser/runner.html` |

Casos: syntax, rule, computed, layout, responsive, at-rule, custom-property, selector-usage, prohibited, important, function-usage, unit-usage, animation, a11y-focus, contrast, dom y resources.

### Biblioteca

- Búsqueda `zzzz` → 0 de 1, estado vacío visible.
- Limpiar → 1 de 1.
- Filtro de estado `completed` → 0 de 1.
- Filtros etiquetados por módulo/dificultad/estado.
- Contador y `aria-live`.

### Historial

- Intento real 100%, pasado, 0 requisitos fallidos.
- Diálogo con fecha, puntuación, estado y fallos.
- Filas desde IndexedDB (hasta 50 intentos).

### Esquema

- 17 tipos con ejemplo válido.
- Rechazo de tipo desconocido, campos faltantes, custom property inválida, prohibido vacío y responsive recursivo.
- `validate-content` usa el mismo esquema que el runtime.

### Capturas

- `reports/phase5-harness.png`
- `reports/phase5-library.png`
- `reports/phase5-history.png`

### Pendiente

- Verificación masiva starter/solución de los 224 ejercicios (Fase 8).
- Firefox/Safari, desconexión física y axe.
- Búsqueda global, referencia, retos y producción de contenido.

El informe ampliado está en [`reports/PHASE5_TEST_REPORT.md`](reports/PHASE5_TEST_REPORT.md).

---

## 15. Resultados de la Fase 6 (2026-11-27)

### Comandos

```text
npm test           → 56 tests, 56 pass, 0 fail
npm run validate   → 5 módulos, 15 lecciones, 40 ejercicios
npm run offline    → 65 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Verificación de ejercicios

| Métrica | Resultado |
|---|---|
| Ejercicios | **40** |
| Soluciones que pasan todos sus requisitos | **40/40** |
| Starters que fallan al menos un requisito | **40/40** |
| Requisitos totales | 164 |
| Pistas totales | 89 |
| Página | `tests/browser/exercises.html` |
| Navegador | Chromium real, motor de evaluación |

Se ejecutaron los 40 ejercicios con solución y starter en el motor real. Los fallos iniciales fueron de contenido, no del motor: selector agrupado no localizable por `rule`, padding shorthand comparado como un valor único, outline declarado como shorthand, fondos base ausentes y `background` frente a `background-color`. Corregidos y reverificados.

### Contenido

- Cinco módulos con 3 lecciones cada uno: m01–m05.
- Reparto: 6 + 6 + 8 + 10 + 10 = 40 ejercicios.
- Todos los textos, requisitos, pistas y feedback tienen `es` y `en`.
- Manifiesto y lecciones actualizados; validación estructural sin errores.
- Curso carga los cinco módulos; biblioteca muestra los 40 ejercicios.

### Arnés existente

- **34/34 fixtures** de los 17 tipos de check, sin regresiones.
- El verificador de ejercicios es una puerta adicional, no sustituye el arnés de tipos.

### Capturas

- No se añadieron capturas nuevas en esta fase; la evidencia principal es el verificador de ejercicios y la tabla de resultados.

### Pendiente

- Módulos 06–28, 184 ejercicios restantes, retos y referencia.
- Firefox/Safari, desconexión física y axe.
- Búsqueda global y pruebas de la Fase 7.

El informe ampliado está en [`reports/PHASE6_TEST_REPORT.md`](reports/PHASE6_TEST_REPORT.md).

---

## 16. Resultados de la Fase 7 (2026-11-27)

### Comandos

```text
npm test           → 57 tests, 57 pass, 0 fail
npm run validate   → 28 módulos, 84 lecciones, 127 ejercicios, 180 referencias
npm run offline    → 114 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Verificación de ejercicios

| Métrica | Resultado |
|---|---|
| Ejercicios | **127** |
| Soluciones que pasan todos sus requisitos | **127/127** |
| Starters que fallan al menos un requisito | **127/127** |
| Requisitos totales | 561 |
| Pistas totales | 263 |
| Página | `tests/browser/exercises.html` |
| Navegador | Chromium real, motor de evaluación |

La primera pasada detectó tres ejercicios con soluciones que no pasaban: un `background-repeat` no localizado, un centrado con `margin: auto` que no se reflejaba en el computed y una animación que dejaba `opacity: 0` en el estado evaluado. Se corrigieron y la segunda pasada terminó en **127/127**.

### Contenido

- 28 módulos y 84 lecciones bilingües.
- Reparto de ejercicios: m01–m05 40; m06–m10 47; m11–m28 40 de muestra; total 127.
- Referencia: 180 entradas (100 propiedades, 20 selectores, 10 at-rules, 20 funciones, 12 unidades, 18 conceptos).
- Validación estructural sin errores; todas las entradas de referencia tienen lección relacionada.

### Referencia CSS

| Comprobación | Resultado |
|---|---|
| Tarjetas renderizadas | **180** |
| Búsqueda `grid` | **19 de 180** |
| Detalle `ref-property-display` | Sintaxis, ejemplo, valores, notas, accesibilidad, compatibilidad, relaciones y lección |
| Consola | 0 mensajes |
| Filtros | Tipo, categoría y estado, con contador `aria-live` |

### Arnés existente

- **34/34 fixtures** de los 17 tipos de check, sin regresiones.
- El verificador de ejercicios cubre los 127 actuales; la puerta de 224 se completará en la Fase 8.

### Pendiente

- ~97 ejercicios restantes hasta 224, retos y proyectos.
- Firefox/Safari, desconexión física, axe y búsqueda global.
- Revisión editorial más profunda de las 54 lecciones teóricas de m11–m28.

El informe ampliado está en [`reports/PHASE7_TEST_REPORT.md`](reports/PHASE7_TEST_REPORT.md).

---

## 17. Resultados de la Fase 8 (2026-11-27)

### Comandos

```text
npm test           → 58 tests, 58 pass, 0 fail
npm run validate   → 28 módulos, 84 lecciones, 224 ejercicios, 180 referencias
npm run stats      → 1.029 requisitos, 457 pistas
npm run coverage   → Passed: every lesson attached; no duplicate titles/prompts
npm run offline    → 114 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Verificación de ejercicios

| Métrica | Resultado |
|---|---|
| Ejercicios | **224** |
| Soluciones que pasan todos sus requisitos | **224/224** |
| Starters que fallan al menos un requisito | **224/224** |
| Requisitos totales | 1.029 |
| Pistas totales | 457 |
| Página | `tests/browser/exercises.html` |
| Rangos ejecutados | 1–10: 87/87; 11–14: 38/38; 15–19: 43/43; 20–28: 56/56 |

La primera pasada de los 97 nuevos detectó dos checks que comparaban valores computados no estables (`margin-left: auto` en Flexbox y `grid-auto-flow: row dense`). Se cambiaron a comprobaciones de fuente equivalentes; también se sustituyó un ejercicio de agrupación duplicado por uno de título/metadatos. La segunda pasada completa terminó en **224/224**.

### Cobertura

- 28 módulos y 84 lecciones; todas las lecciones tienen al menos un ejercicio.
- Todos los ejercicios están adjuntos a su lección.
- Sin títulos ni enunciados duplicados.
- Sin soluciones vacías ni starters idénticos a la solución.
- Enlaces de referencia y lecciones resueltos.
- `npm run coverage` termina con código 0.

### Contenido

- Distribución final por módulo: 6, 6, 8, 10, 10, 10, 9, 9, 9, 10, 8, 10, 10, 10, 9, 8, 8, 8, 10, 8, 6, 6, 8, 6, 6, 6, 6, 4.
- Total: **224 ejercicios**, 1.029 requisitos, 457 pistas.
- Referencia: 180 entradas.

### Pendiente

- 26 retos/proyectos, simulador multiarchivo y búsqueda global.
- Firefox/Safari, desconexión física, axe y revisión editorial externa.

El informe ampliado está en [`reports/PHASE8_TEST_REPORT.md`](reports/PHASE8_TEST_REPORT.md).

---

## 18. Resultados de la Fase 9 (2026-11-28)

### Comandos

```text
npm test           → 60 tests, 60 pass, 0 fail
npm run validate   → 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias
npm run stats      → 1.029 requisitos de ejercicios; 155 de retos; 52 pistas; 87 checklist; 52 archivos
npm run coverage   → Passed: 26 retos, sin duplicados ni enlaces/prerrequisitos rotos
npm run offline    → 117 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Verificación de navegador

| Métrica | Resultado |
|---|---|
| Fixtures del motor | **34/34** |
| Ejercicios | **224/224** soluciones pasan; **224/224** starters fallan |
| Retos | **26/26** soluciones pasan; **26/26** starters fallan |
| Biblioteca de retos | 26 tarjetas; filtros 8/6/5/6/1 |
| Detalle `ch-01` | 5 requisitos, 3 pasos de checklist, 2 pestañas editables y vista previa |
| Consola | 0 errores en dashboard, ajustes, biblioteca y detalle |

### Incidencias corregidas

- `ch-19.r4` usa `selector: "input"` para que el check de foco encuentre el control.
- Añadido el icono `clock`, corregida la barra de progreso de tarjetas y actualizado el estado del reto tras el primer intento.
- `reasonMessage` convierte claves kebab-case a camelCase; el detalle muestra feedback localizado en lugar de claves `check.*`.
- Textos ES/EN, dashboard, curso, ajustes y versión actualizados a Fase 9 / `0.9.0`.

### Pendiente

- Firefox/Safari, desconexión física de red, axe y revisión editorial externa.
- Persistencia reforzada y respaldos (Fase 10); búsqueda global (Fase 11).

El informe ampliado está en [`reports/PHASE9_TEST_REPORT.md`](reports/PHASE9_TEST_REPORT.md).

---

## 19. Resultados de la Fase 10 (2026-11-28)

### Comandos

```text
npm test           → 72 tests, 72 pass, 0 fail
npm run validate   → 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias
npm run stats      → 28/84/224/26/180; 1.029 requisitos de ejercicios; 155 de retos
npm run coverage   → Passed
npm run offline    → 121 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Persistencia y respaldo

| Comprobación | Resultado |
|---|---|
| Migración real v1→v2 | **Correcta**; `progress.refId` y `attempts.challengeId` creados |
| Prueba real de escritura/borrado | **Correcta**; Ajustes muestra IndexedDB v2 y cuota |
| Exportación UI | **Correcta**; respaldo generado y toast visible |
| Importación UI válida | **Correcta**; diálogo, resumen, reemplazo transaccional y restauración |
| Importación inválida | **Correcta**; rechazada sin abrir diálogo de confirmación |
| Restauración sin pérdida | Conteos previos restaurados tras exportar/importar/reiniciar |
| Borrador tras recarga | **Correcto**; marcador recuperado en `styles.css` |
| Reinicio con autoguardado pendiente | **Correcto**; borrador de prueba no resucitó |
| Tiempo activo | **Correcto**; `activeMs` persistido y visible en Progreso |

### Regresión

- **72/72** unitarias, incluidas migraciones, validación de respaldos, tamaño, actividad, rachas y concurrencia lógica.
- **34/34** fixtures del evaluador.
- **224/224** ejercicios y **26/26** retos con solución que pasa y starter que falla.
- **0 errores de consola** en Ajustes, Progreso, dashboard y detalle de reto comprobados.

### Pendiente

- Firefox/Safari, desconexión física, axe y revisión editorial externa.
- Búsqueda global y glosario (Fase 11).

El informe ampliado está en [`reports/PHASE10_TEST_REPORT.md`](reports/PHASE10_TEST_REPORT.md).

---

## 20. Resultados de la Fase 11 (2026-11-28)

### Comandos

```text
npm test           → 81 tests, 81 pass, 0 fail
npm run validate   → 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias
npm run index      → 542 entries (28 module, 84 lesson, 224 exercise, 26 challenge, 180 reference)
npm run coverage   → Passed
npm run offline    → 127 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Búsqueda y navegación

| Comprobación | Resultado |
|---|---|
| Índice runtime y artefacto JSON | **542/542**, idénticos |
| Búsqueda `grid` | 88 resultados; 60 mostrados con límite |
| Búsqueda `cascada` / `cascade` | Resultados en ambos idiomas |
| Filtro tipo `reference` | Solo entradas de referencia |
| Filtro track `capstone` | 1 resultado |
| Consulta sin resultados | Estado vacío visible |
| Paleta `Ctrl+K` | 8 resultados rápidos; teclado y cierre correctos |
| Contenido relacionado | 5 en lección/ejercicio/reto; 6 en referencia |
| Recomendación tras completar curso | Primer reto `ch-01` |
| Consola | 0 errores en búsqueda, paleta y vistas relacionadas |

### Regresión

- **81/81** unitarias; **34/34** fixtures; **224/224** ejercicios; **26/26** retos; **29/29** contraste.
- Offline: **127 archivos**, sin referencias externas.

### Pendiente

- Búsqueda semántica/difusa y glosario independiente no forman parte de esta fase.
- Firefox/Safari, desconexión física, axe y auditoría completa corresponden a la Fase 12.

El informe ampliado está en [`reports/PHASE11_TEST_REPORT.md`](reports/PHASE11_TEST_REPORT.md).

---

## 21. Resultados de la Fase 12 (2026-11-28)

### Comandos y puertas

```text
npm test           → 81 tests, 81 pass, 0 fail
npm run validate   → 28/84/224/26/180, sin errores
npm run index      → 542 entradas
npm run coverage   → Passed
npm run offline    → 127 files scanned, 0 external references
npm run contrast   → 29/29 pares ≥ 4.5:1
```

### Auditorías de navegador

| Auditoría | Resultado |
|---|---|
| `tests/browser/audit.html` | **43/43** rutas/anchos |
| `tests/browser/security.html` | **12/12** |
| Lighthouse accesibilidad | **1.0** en dashboard, búsqueda, ajustes, lección, ejercicio, reto y referencia |
| Fixtures del evaluador | **34/34** |
| Ejercicios | **224/224** |
| Retos | **26/26** |

### Incidencias corregidas

- Skip link cambiaba el hash y activaba 404; ahora enfoca `#view` sin navegar.
- El editor no tenía foco visible y usaba `aria-expanded` no permitido en `<textarea>`.
- Autocompletado con IDs duplicados en vistas de dos editores; ahora son únicos.
- Toasts y paleta carecían de cierre accesible; ahora tienen botón etiquetado y teclado.
- Referencia producía overflow horizontal de 120–128 px a 390 px; corregido con `minmax(0,1fr)`, scroll local y valores apilados.
- Lighthouse detectó `aria-allowed-attr` en el editor; la puntuación pasó a 1.0.

### Contenido y compatibilidad

- Validación estructural y cobertura completas.
- Muestras revisadas: Flexbox, Grid, foco/contraste/movimiento, compatibilidad y referencia.
- 180 entradas estables: 174 `widely-available`, 6 `newly-available`; notas de fallback conservadoras.

### Pendiente

- Firefox/Safari y lector de pantalla físico.
- Desconexión física de red y auditoría WCAG manual completa.
- Glosario independiente.

El informe ampliado está en [`reports/PHASE12_TEST_REPORT.md`](reports/PHASE12_TEST_REPORT.md).

---

## 22. Verificación final — Release 1.0.0 (2026-11-28)

### Regresión

| Puerta | Resultado |
|---|---:|
| Unitarias | **81/81** |
| Validación | **28/84/224/26/180** |
| Índice de búsqueda | **542** |
| Fixtures | **34/34** |
| Ejercicios | **224/224** |
| Retos | **26/26** |
| Interfaz/responsive | **43/43** |
| Seguridad/resiliencia | **12/12** |
| Lighthouse accesibilidad | **1.0 en 7 rutas** |
| Contraste | **29/29** |
| Offline estático | **127 archivos**, 0 referencias externas |

### Instalación limpia

- Copia limpia servida en `127.0.0.1:4187`.
- IndexedDB v2 nueva: progreso, intentos y borradores a cero.
- Búsqueda `grid`: 60 de 88 resultados renderizados.
- Ejercicio `ex-m13-l01-01` con solución: **5/5 requisitos**, estado «Superado».
- `start.bat --no-open` en `127.0.0.1:4188`: HTTP 200, título correcto y CSP presente.

### Offline runtime

- Chrome headless con `MAP * 0.0.0.0, EXCLUDE 127.0.0.1`.
- Búsqueda renderizada y ejercicio evaluado 5/5.
- 0 recursos externos y 0 excepciones.

### Limitaciones

- No se realizó desconexión física de red; se bloquearon todos los hosts externos.
- Firefox/Safari y lector de pantalla físico siguen pendientes.
- No se genera `.exe`; `start.bat` es el lanzador final.

El informe final está en [`reports/PHASE13_TEST_REPORT.md`](reports/PHASE13_TEST_REPORT.md) y las notas en [`RELEASE_NOTES.md`](../RELEASE_NOTES.md).
