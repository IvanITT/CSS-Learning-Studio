# DESIGN_SYSTEM — CSS Learning Studio

Sistema visual y de componentes de la aplicación. Base para las fases 2–13.

- **Estado:** Release 1.0.0. Tokens, componentes, editor, búsqueda y persistencia implementados; auditorías de accesibilidad/responsive/seguridad completadas.
- **Fuente de verdad:** `app/styles/tokens.css` y `app/styles/*.css`.
- **Herramienta de contraste:** `npm run contrast` (29 pares, todos ≥ 4.5:1 en la última ejecución).

---

## 1. Principios

1. **Editorial, no genérico.** Papel cálido, tinta profunda, serif en titulares y sans en interfaz.
2. **Dos acentos con función.** Verde azulado para acción/estado positivo; terracota para avisos y compatibilidad.
3. **Superficies en capas.** Fondo, superficie, superficie suave y superficie inversa; bordes finos y sombras contenidas.
4. **Legibilidad primero.** Texto normal ≥ 4.5:1; todo texto pequeño usa `--muted` o `--muted-2` con contraste verificado.
5. **Movimiento discreto.** 120–320 ms, respeta `prefers-reduced-motion`.
6. **Sin activos remotos.** Fuentes del sistema, iconos SVG locales, figuras SVG propias.

---

## 2. Tokens

### 2.1 Color (tema claro)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f4f0e6` | Fondo de la aplicación |
| `--bg-deep` | `#ece5d6` | Fondo secundario / editor claro |
| `--surface` | `#fffdf8` | Tarjetas, topbar, sidebar |
| `--surface-2` | `#faf6ec` | Cabeceras, paneles suaves |
| `--surface-3` | `#f2ecdf` | Hover, chips, tracks |
| `--ink` | `#1b1a16` | Texto principal (17.1:1 sobre surface) |
| `--ink-soft` | `#413e36` | Texto secundario (10.5:1) |
| `--muted` | `#6d6759` | Texto auxiliar (5.5:1) |
| `--muted-2` | `#6a6355` | Texto muy pequeño (5.8:1) |
| `--accent` | `#0f766e` | Acción, enlaces, foco (5.4:1) |
| `--accent-soft` | `#d8f1ec` | Fondos de acento; texto accent 4.6:1 |
| `--ember` | `#b7430c` | Acento cálido, compatibilidad |
| `--ok` | `#157347` | Éxito (5.1:1 sobre `ok-soft`) |
| `--warn` | `#9a5b00` | Advertencia (4.7:1 sobre `warn-soft`) |
| `--danger` | `#b42318` | Error (5.4:1 sobre `danger-soft`) |
| `--border` | `#e1d8c6` | Bordes normales |
| `--border-strong` | `#cbbfa7` | Bordes de controles |

### 2.2 Color (tema oscuro)

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#12130f` | Fondo |
| `--surface` | `#1a1b16` | Tarjetas/topbar |
| `--surface-2` | `#201f19` | Paneles |
| `--ink` | `#f4efe3` | Texto principal (15.1:1) |
| `--ink-soft` | `#d8d3c6` | Secundario (11.6:1) |
| `--muted` | `#aaa494` | Auxiliar (7.0:1) |
| `--muted-2` | `#8d8778` | Muy pequeño (4.8:1) |
| `--accent` | `#5eead4` | Acción/acento (11.7:1) |
| `--accent-ink` | `#062a26` | Texto sobre accent |
| `--ok` | `#6ee7b7` | Éxito |
| `--warn` | `#fcd34d` | Advertencia |
| `--danger` | `#fca5a5` | Error |

Los pares se verifican con `npm run contrast`; no se aceptan cambios de token que bajen de 4.5:1 para texto normal.

### 2.3 Tipografía

| Token | Valor |
|---|---|
| `--font-ui` | `ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif` |
| `--font-display` | `"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "Times New Roman", serif` |
| `--font-mono` | `ui-monospace, "Cascadia Code", "Cascadia Mono", Consolas, "Liberation Mono", Menlo, monospace` |
| Escala | `--text-2xs` 11px → `--text-4xl` fluido hasta ~3.35rem |
| Interfaz | 0.9375rem base, línea 1.6 |
| Lectura | `--reading-max` 760px, línea 1.72 |

Sin fuentes remotas. La fuente exacta puede variar por sistema operativo; el diseño no depende de métricas precisas.

### 2.4 Espaciado, radios, sombras y movimiento

- Espaciado: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 px (`--space-1`…`--space-16`).
- Radios: 6, 9, 13, 18, 26 px y píldora.
- Sombras: `xs`, `sm`, `md`, `lg` con tinta cálida; nunca sombras de color saturado.
- Movimiento: `--dur-fast` 120ms, `--dur` 190ms, `--dur-slow` 320ms; `--ease: cubic-bezier(.2,.7,.3,1)`.
- `prefers-reduced-motion` reduce animaciones y scroll suave.

### 2.5 Tema del editor

Tokens propios `--ed-*` con superficie oscura por defecto y variante clara:

| Token | Oscuro | Claro |
|---|---|---|
| `--ed-bg` | `#14161b` | `#fbfaf6` |
| `--ed-text` | `#d8dde6` | `#26251f` |
| `--ed-comment` | `#7d8a7a` | `#6f7d64` |
| `--ed-property` | `#9cdcfe` | `#0b5d8a` |
| `--ed-value` | `#ce9178` | `#a33d1c` |
| `--ed-selector` | `#d7ba7d` | `#8a5a00` |
| `--ed-number` | `#b5cea8` | `#3f6b2a` |
| `--ed-punct` | `#8b95a5` | `#797263` |

Se activan con `data-editor-theme="light"` en `<html>`.

---

## 3. Layout

| Patrón | Medida |
|---|---|
| Topbar | 62px (56px en móvil) |
| Sidebar | 286px; colapsable; drawer a ≤1024px |
| Workspace | máx. 1180px, padding fluido |
| Lectura | 760px |
| Rail de lección | 300px |
| Rail de ejercicio | 348px |
| Editor/vista previa | split 35–75%, por defecto 55%, divisor 12px |
| Breakpoints | 1240, 1180, 1100, 1024, 900, 860, 760, 620, 560px |

El workspace del ejercicio no tiene ancho máximo; usa el viewport completo. El resto de vistas se centra con `--content-max`.

---

## 4. Componentes

### Botones
- `.btn` base 40px; `.btn-primary` degradado accent; `.btn-soft`; `.btn-ghost`; `.btn-danger`; `.btn-outline-danger`.
- Tamaños `.btn-sm` (32px) y `.btn-lg` (48px); `.btn-icon` 38px.
- Estados hover, active, disabled, focus visible. Icono + texto; nunca solo icono sin `aria-label`.

### Tarjetas y paneles
- `.card`, `.card-pad`, `.card-head`, `.card-body`, `.card-foot`.
- `.panel` para fondos suaves.
- `.rail-card` para el rail de lección.

### Badges y chips
- `.badge` con variantes `accent`, `ok`, `warn`, `danger`, `ember`.
- No usar color como única señal: siempre texto.

### Progreso
- `.progress-track` + `.progress-fill` con `--p`.
- `.ring` con `conic-gradient` y etiqueta; `aria-label` con porcentaje.
- `role="progressbar"` con `aria-valuenow`.

### Callouts
- Tonos `note`, `tip`, `warning`, `compat`; icono SVG local y texto.
- Máximo 2 por lección para no saturar.

### Código
- `.code-card` oscuro con cabecera, lenguaje y copiar.
- Resaltado con tokens `token-comment`, `token-property`, `token-value`, etc.
- El código de las lecciones no es editable; el del simulador sí.

### Diálogos
- `<dialog>` nativo, `aria-labelledby`, cierre con `Esc`, botón de cierre, acciones con `data-value`.
- Foco inicial elegido cuando aplica; fondo con `::backdrop`.

### Avisos
- `.toast` con tono, icono, `role="status"` o `alert`, autocierre y cierre manual.

### Formularios
- `.field`, `.input`, `.select`, `.check-row`, `.segmented`.
- El segmented usa radios reales y `aria-label` de grupo.

### Estados
- `.empty-state`, `.error-state` (vía helpers), `.boot`, `.spinner`.
- Guardado: `idle`, `saving`, `saved`, `error`; nunca se muestra «Guardado» antes de confirmar la escritura.

### Pestañas del editor
- `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls`; paneles `role="tabpanel"`.
- Flechas izquierda/derecha cambian de pestaña.
- Pestaña HTML de solo lectura con nota visible.

### Splitter
- `role="separator"`, orientación vertical, `aria-valuemin/max/now`.
- Arrastre con puntero, flechas ±2 (Shift ±5), `Home` y doble clic restablecen a 55%.
- Se oculta a ≤900px; el layout apila editor y preview.

### Lección y curso
- Barra de lectura fija (4px) con `role="progressbar"` y porcentaje en el rail.
- `.steps` / `.step` para procesos numerados; código opcional dentro del paso.
- `.lesson-table` dentro de `.table-wrap` con scroll horizontal local; encabezados de fila y columna.
- `.prereq-list` y badges de estado; los candados siempre van acompañados de texto.
- `.module-lesson-row` muestra estado, resumen, tiempo, lectura, ejercicios y CTA.
- Los estados bloqueados son informativos: el enlace sigue disponible y la lección muestra un aviso.

### Editor avanzado
- Barra de búsqueda flotante con contador, Aa, anterior/siguiente, reemplazo y cierre; `Ctrl+F`/`Ctrl+H`.
- Autocompletado contextual (`role="listbox"`, opciones con tipo y detalle); `Ctrl+Espacio`, flechas, Enter/Tab, Esc.
- Diagnósticos con botones navegables y severidad por icono + texto.
- Formato conservador con botón y `Ctrl+Shift+F`; no reordena ni rompe selectores.
- Viewport personalizado con entradas An/Al y validación 240–1920 × 320–1400.
- Inspector en diálogo de solo lectura con 15 propiedades computadas.
- Comparación en dos columnas con bloques de código copiables.

### Biblioteca e historial
- Barra de filtros con búsqueda, módulo, dificultad y estado; contador `aria-live` y limpieza.
- Las tarjetas usan `data-*` para filtrar sin recargar la vista.
- El historial abre un diálogo ancho con tabla de fecha, puntuación, estado y requisitos fallidos.

---

## 5. Accesibilidad

- Objetivo WCAG 2.2 AA; Lighthouse 1.0 en siete rutas y auditoría DOM 43/43 en Fase 12.
- Landmarks: `header`, `nav`, `aside`, `main`; skip link bilingüe que enfoca `#view` sin cambiar el hash.
- Foco visible global `:focus-visible` con outline de 2px y offset; refuerzo en workspace/editor.
- Contraste: 29 pares medidos ≥ 4.5:1 (`npm run contrast`).
- Navegación completa por teclado; drawer con foco en cerrar; diálogo nativo atrapa foco.
- `aria-live` en guardado, feedback y toasts; cierre de toast con botón etiquetado.
- Estados no solo por color: iconos + texto + `data-state`.
- `prefers-reduced-motion` respetado.
- Selector de idioma actualiza `documentElement.lang`.
- El editor es un `<textarea>` etiquetado; los números de línea y el resaltado son decorativos (`aria-hidden`); el listbox de sugerencias usa IDs únicos y `aria-controls`.
- El contenido del alumno nunca ejecuta scripts; iframes aislados con CSP.

### Matriz de teclado

| Elemento | Teclas |
|---|---|
| Navegación/links | Tab, Enter |
| Drawer | Tab, Esc, Enter |
| Diálogos | Tab, Shift+Tab, Esc |
| Editor | Tab/Shift+Tab, Ctrl+Enter, Ctrl+Shift+Enter, Ctrl+S, Ctrl+F, Ctrl+H, Ctrl+Espacio, Ctrl+Shift+F, Esc |
| Autocompletado | Flechas, Enter/Tab, Esc |
| Búsqueda | Enter, Shift+Enter, Esc |
| Pestañas | Tab, flechas |
| Splitter | Tab, flechas, Shift+flechas, Home |
| Radios/checks | Tab, flechas/Espacio |

---

## 6. Responsive

- **≥1181px:** nav con etiquetas, sidebar fija, rail lateral.
- **1025–1180px:** nav solo iconos con `aria-label`, sidebar fija.
- **761–1024px:** sidebar drawer, rail del ejercicio debajo, editor y preview a ancho completo.
- **≤900px:** stage apilado; splitter oculto.
- **≤760px:** topbar compacta; navegación inferior fija; workspace con padding inferior; sin `backdrop-filter` en topbar para no atrapar elementos fijos.
- **≤620px:** tarjetas a una columna, CTAs a ancho completo, demo más baja.

Verificado sin desbordamiento horizontal a 1440, 800 y 390 px.

---

## 7. Reglas de composición

- Un `h1` por vista.
- Jerarquía: kicker → h1 → lead → contenido.
- Máximo 2 niveles de tarjetas anidadas.
- No usar emoji como icono principal; usar el sprite SVG.
- No introducir colores fuera de tokens.
- No usar `!important` en CSS de la app salvo utilidades documentadas.
- Textos visibles siempre vía i18n o contenido bilingüe.
- Las animaciones no deben ser la única señal de estado.

---

## 8. Límites y pendientes (Fase 5)

- La auditoría con lector de pantalla y axe queda para la Fase 12.
- La matriz de contraste cubre los pares principales; los nuevos componentes deben añadir sus pares a `tools/check-contrast.mjs`.
- El editor no es VS Code: sin multcursor, minimapa, plegado, LSP ni extensiones.
- El autocompletado es un dataset local, no un lenguaje completo.
- La búsqueda es literal, no regex.
- El formato es conservador y no reordena declaraciones.
- El inspector muestra propiedades seleccionadas, no todos los estilos del navegador.
- No hay búsqueda global ni panel de referencia todavía.
- Los paneles redimensionables se limitan a editor/preview.
