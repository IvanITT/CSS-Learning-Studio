# Informe de pruebas — Fase 12

**Proyecto:** CSS Learning Studio  
**Fecha:** 28 de noviembre de 2026  
**Alcance:** accesibilidad, seguridad, contenido técnico, responsive y operación offline.  
**Navegador:** Chrome/Chromium reciente en Windows; Lighthouse 13.4.1.  
**Estado:** Fase 12 completada. Fase 13 pendiente de aprobación explícita.

---

## 1. Comandos ejecutados

| Comando / página | Resultado |
|---|---|
| `npm test` | **81 tests, 81 pass, 0 fail** |
| `npm run validate` | **Passed**; 28/84/224/26/180 |
| `npm run index` | **542 entradas** |
| `npm run coverage` | **Passed** |
| `npm run offline` | **Passed**; 127 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios** |
| `tests/browser/challenges.html` | **26/26 retos** |
| `tests/browser/audit.html` | **43/43 comprobaciones** |
| `tests/browser/security.html` | **12/12 comprobaciones** |

---

## 2. Accesibilidad

### Lighthouse

Se ejecutó Lighthouse en siete rutas reales:

| Ruta | Accesibilidad | Mejores prácticas | SEO |
|---|---:|---:|---:|
| Dashboard | 1.0 | 1.0 | 1.0 |
| Búsqueda | 1.0 | 1.0 | 1.0 |
| Ajustes | 1.0 | 1.0 | 1.0 |
| Lección | 1.0 | 1.0 | 1.0 |
| Ejercicio | 1.0 | 1.0 | 1.0 |
| Reto | 1.0 | 1.0 | 1.0 |
| Referencia | 1.0 | 1.0 | 1.0 |

La primera pasada del ejercicio detectó `aria-expanded` en un `<textarea>`. Se sustituyó por `aria-haspopup="listbox"` y `aria-controls`; la segunda pasada terminó en **1.0**.

### Auditoría DOM

`tests/browser/audit.html` ejecutó 43 comprobaciones:

- 13 rutas a 1280 px para estructura ARIA.
- 6 rutas × 5 anchos (1280, 1024, 768, 560, 390) para responsive.

Comprueba `lang`, un `main`, un `h1`, IDs duplicados, nombres accesibles de enlaces/botones/controles, `alt`, títulos/sandbox de iframes, referencias `aria-controls`/`aria-labelledby`, saltos de encabezado y overflow horizontal.

Resultado final: **43/43, sin errores ni avisos de encabezados**.

### Correcciones

- **Skip link:** antes cambiaba el hash a `#view` y el router mostraba 404. Ahora evita la navegación, enfoca `#view` y conserva la ruta.
- **Foco:** workspace y editor muestran outline visible.
- **Editor ARIA:** IDs de autocompletado únicos por instancia; `aria-expanded` eliminado del textarea.
- **Toasts:** cierre con botón etiquetado y teclado, manteniendo `role=status`/`alert`.
- **Paleta:** botón de cierre, IDs de opciones y `aria-activedescendant`.
- **Migas de pan:** etiqueta localizada ES/EN.
- **Selector de mayúsculas:** `aria-label` explícito.

---

## 3. Responsive

La auditoría encontró un overflow horizontal en la referencia a 390 px (120–128 px). Se corrigió con:

- `grid-template-columns: minmax(0, 1fr)`.
- `min-width: 0` en columna principal/aside.
- scroll horizontal local para bloques de código.
- valores de referencia apilados en una columna.
- ajuste de enlaces largos.

La pasada posterior terminó en **43/43**, incluyendo 390 px.

---

## 4. Seguridad y resiliencia

`tests/browser/security.html` verificó:

1. Eliminación de `script`, `iframe`, `object`, `embed`, `base`, `meta refresh`, handlers y URLs `javascript:`/externas.
2. Conservación de HTML semántico seguro.
3. CSP de evaluación con `script-src 'none'`, `connect-src 'none'`, `frame-src 'none'`, `form-action 'none'` y `base-uri 'none'`.
4. Detección de `url()` y `@import` externos.
5. Vista previa con `sandbox=""`, origen opaco y `referrerpolicy=no-referrer`.
6. Evaluación con `sandbox="allow-same-origin"`, sin `allow-scripts`, y payloads que no se ejecutan.
7. Cabeceras CSP, `nosniff` y `no-referrer`.
8. Rechazo de POST y rutas codificadas fuera de raíz.
9. Bloqueo de `fetch` externo por CSP.
10. JSON malformado → `ContentError(invalid-json)`.
11. Contenido 404 → `ContentError(http-error)`.
12. Cero recursos de red externos observados.

Resultado: **12/12**.

Los mensajes de consola de imagen bloqueada y POST 405 son esperados dentro del arnés de seguridad; no son errores de la aplicación.

---

## 5. Contenido técnico

- Validación estructural, bilingüismo, IDs, checks, enlaces y cobertura: sin errores.
- Muestras revisadas:
  - Flexbox: ejes, `flex`, wrap, `align-content`, márgenes automáticos.
  - Grid: tracks, `fr`, colocación, áreas, `auto-fit`/`auto-fill`, `subgrid`.
  - Accesibilidad: foco, nombres accesibles, contraste y `prefers-reduced-motion`.
  - Compatibilidad: `:has()`, colores modernos, container queries y mejora progresiva.
  - Referencia: `display`, `grid-template-columns`, `:has()`, `@layer`, `dvh` y conceptos.
- Estado del catálogo: **180 entradas estables**; 174 `widely-available`, 6 `newly-available`.
- Las seis entradas nuevas incluyen nota de fallback/compatibilidad conservadora.

No se detectaron incorrecciones técnicas en las muestras revisadas. Esta revisión no sustituye una auditoría editorial externa completa.

---

## 6. Teclado y movimiento

- Skip link enfocado y activado: `document.activeElement.id === "view"`, hash intacto.
- Paleta abierta con botón/`Ctrl+K`; flechas, `Enter` y `Esc` probados con eventos de teclado reales.
- Pestañas del editor: `ArrowRight` cambia `aria-selected` y enfoca el editor activo.
- Toast: botón de cierre accionable con `Enter`.
- `prefers-reduced-motion` está presente en `base.css`; no se emuló la preferencia del sistema operativo.

---

## 7. Offline

- Auditoría estática: **127 archivos**, sin referencias externas.
- La CSP bloquea `fetch` externo en runtime.
- No se observaron recursos de red externos.
- La desconexión física de red no se ejecutó en esta fase; queda para la release final.

---

## 8. Regresión

- **81/81** unitarias.
- **34/34** fixtures del evaluador.
- **224/224** ejercicios con solución que pasa y starter que falla.
- **26/26** retos con solución que pasa y starter que falla.
- **29/29** pares de contraste.
- **0 errores críticos de consola** en las vistas de aplicación comprobadas.

---

## 9. Limitaciones honestas

- Lighthouse y la auditoría DOM no sustituyen una prueba con lector de pantalla físico ni una revisión WCAG manual completa.
- Firefox y Safari no se probaron.
- No se emuló `prefers-reduced-motion` desde el sistema operativo.
- La desconexión física de red queda para Fase 13.
- No hay glosario independiente.
- No se añadieron capturas nuevas; la evidencia principal son los informes Lighthouse, las tablas de auditoría y los verificadores.

---

## 10. Criterio de aceptación

La Fase 12 cumple su puerta: accesibilidad automatizada en verde, sandbox/CSP/saneamiento verificados, contenido técnico muestreado, responsive sin overflow en la matriz y operación offline estática/aislada confirmada. Las regresiones de currículo, ejercicios, retos y contraste siguen en verde.

**Siguiente fase:** Fase 13 — Verificación final y release. No se inicia sin la aprobación explícita del usuario.
