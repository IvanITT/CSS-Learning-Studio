# Informe de pruebas — Fase 4

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** búsqueda/reemplazo, autocompletado, formato, diagnósticos, viewport personalizado, inspector y comparación con la solución.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol, perfiles limpios).  
**Estado:** Fase 4 completada. Fase 5 pendiente de aprobación.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **52 tests, 52 pass, 0 fail** |
| `npm run validate` | **Passed**; 2 módulos, 4 lecciones, 1 ejercicio |
| `npm run offline` | **Passed**; 57 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |

---

## 2. Editor

### Autocompletado

| Caso | Resultado |
|---|---|
| Propiedad | `body {` + `dis` → `display`; Enter acepta y deja `display: ` |
| Valor | `display: ` + `Ctrl+Espacio` → block, inline, flex, grid, none, contents y funciones |
| At-rule | `@med` → `@media` (prueba unitaria) |
| Pseudo | `a:hov` → `:hover` sin duplicar los dos puntos (prueba unitaria) |
| Comentarios/cadenas | Sin sugerencias dentro de comentarios o strings (prueba unitaria) |

### Búsqueda y reemplazo

- `Ctrl+F` abre la barra; `Ctrl+H` abre con reemplazo.
- Contador `1/2` para `.a` en dos reglas.
- Reemplazo total `.a` → `.b` en ambas reglas; contador a `0/0`.
- Botones Aa, anterior/siguiente, toggle de reemplazo y cierre.
- Cerrar devuelve el foco al textarea.

### Formato

- `.card{color:red;padding:1rem;}` → reglas indentadas y separadas.
- Comentarios y cadenas preservados.
- Data URL con `;` y `{}` preservada.
- `.a:hover` no se convierte en `.a: hover`.
- `Ctrl+Shift+F` formatea; el botón también.

### Diagnósticos

- Error de sintaxis (`color red`) con línea/columna.
- Propiedad duplicada como warning (prueba unitaria).
- Recurso externo como warning (prueba unitaria).
- La lista navega al pulsar una entrada y cambia a la pestaña CSS.
- El formato se bloquea si hay errores de sintaxis.

---

## 3. Viewport e inspector

| Función | Evidencia |
|---|---|
| Viewport personalizado | 500×700; `--preview-w/h`; iframe 500×700; etiqueta 500 × 700 |
| Persistencia | Recarga mantiene custom y valores |
| Inspector | Diálogo abierto, 6 elementos, 15 propiedades computadas |
| Aislamiento | Contexto en iframe de evaluación sin scripts; disposal al cerrar |
| Comparación | Dos columnas «Your CSS» / «Reference solution»; 2 code cards |

---

## 4. Regresión limpia

Perfil nuevo, 1440×1000, sin URLs externas en el CSS de prueba:

- Autocompletado: `display` aceptado.
- Búsqueda: `1/2`; reemplazo total correcto.
- Formato: CSS formateado.
- Diagnósticos: 1 error de sintaxis navegable.
- Viewport: 500×700.
- Inspector: 6 elementos / 15 filas.
- **0 errores de consola**.

Captura: `phase4-final.png`.

---

## 5. Responsive

- 1280/1024/768/560 sin desbordamiento horizontal en el ejercicio.
- Splitter oculto ≤900; barra de paneles envuelve controles.
- Barra de búsqueda y autocompletado con ancho limitado en móvil.
- Viewport personalizado puede ser mayor que el panel: la etapa de vista previa hace scroll local.

---

## 6. Limitaciones

- El autocompletado es un dataset local, no un LSP; no conoce todas las propiedades ni valores.
- La búsqueda es literal (con opción de mayúsculas), no regex.
- El formateo es conservador; no reordena ni valida gramática completa.
- El inspector muestra 15 propiedades por elemento, no el árbol completo de estilos.
- Sin búsqueda global, referencia, retos ni 200+ ejercicios.
- Firefox/Safari, desconexión física y axe siguen pendientes.

---

## 7. Conclusión

La Fase 4 entrega un editor sustancialmente más útil sin dependencias: búsqueda/reemplazo, autocompletado contextual, formato seguro, diagnósticos, viewports, inspector y comparación. La regresión limpia pasa con 0 errores. La Fase 5 requiere aprobación explícita.
