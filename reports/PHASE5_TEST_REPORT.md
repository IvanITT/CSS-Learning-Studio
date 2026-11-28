# Informe de pruebas — Fase 5

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** motor de ejercicios, validación de checks, filtros de biblioteca, historial y arnés de navegador.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol, perfiles limpios).  
**Estado:** Fase 5 completada. Fase 6 pendiente de aprobación.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **56 tests, 56 pass, 0 fail** |
| `npm run validate` | **Passed**; 2 módulos, 4 lecciones, 1 ejercicio |
| `npm run offline` | **Passed**; 58 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |

---

## 2. Arnés de navegador

- 34 fixtures: **17 tipos × positivo/negativo**.
- Resultado global: **34/34**.
- Consola: **0 errores**.
- Fixtures de DOM en iframe aislado; source checks sin frame.
- Fallback de foco por `:focus`/`:focus-visible` tras detectar que el foco programático del iframe no activaba `:focus` en headless.
- Captura: `phase5-harness.png`.

| Tipo | Positivo | Negativo |
|---|---|---|
| syntax | Válido | Bloque sin cerrar |
| rule | color correcto | color distinto |
| computed | flex | block |
| layout | fila | columna |
| responsive | block 390 / flex 800 | flex a 390 |
| at-rule | media 48rem | condición 60rem |
| custom-property | declarada y usada | `usedBy` inexistente |
| selector-usage | `.card` | `.missing` |
| prohibited | sin float | con float |
| important | sin !important | con !important |
| function-usage | clamp | calc |
| unit-usage | rem | px |
| animation | keyframes fade | keyframes other |
| a11y-focus | outline al foco | outline none |
| contrast | 21:1 | 1.61:1 |
| dom | 2 elementos | esperado 3 |
| resources | data URI | URL externa |

---

## 3. Biblioteca y filtros

| Acción | Resultado |
|---|---|
| Búsqueda `zzzz` | 0 de 1; estado vacío visible |
| Limpiar filtros | 1 de 1; todo visible |
| Estado «Superado» | 0 de 1 (el ejercicio no estaba completado) |
| Contador | `aria-live` con «N de M ejercicios» |
| Etiquetas | Módulo, dificultad y estado con opciones explícitas |

Captura: `phase5-library.png`.

---

## 4. Historial de intentos

- Evaluación real con solución: **8/8**, estado Superado.
- Historial: 1 fila, 100%, Superado, 0 requisitos fallidos.
- Fecha localizada, tabla con cuatro columnas y cierre accesible.
- Límite de consulta: 50 intentos.
- Captura: `phase5-history.png`.

---

## 5. Esquema de checks

- `app/evaluator/schema.js` valida los 17 tipos.
- Validación recursiva de `responsive`.
- `validate-content` usa el mismo esquema que el runtime.
- `validateCheckDefinition` devuelve el primer error.
- Pruebas unitarias: 17 ejemplos válidos, tipo desconocido, campos faltantes, custom property sin `--`, prohibido vacío y responsive inválido.

---

## 6. Limitaciones

- Solo hay un ejercicio real; el motor está listo, pero la producción de 224 ejercicios llega en las fases 6–8.
- El arnés valida tipos de check, no la calidad pedagógica ni todos los ejercicios finales.
- La verificación starter/solución masiva se hará en la Fase 8.
- Firefox/Safari, desconexión física y axe siguen pendientes.
- Sin búsqueda global, referencia ni retos.

---

## 7. Conclusión

La Fase 5 deja un motor de ejercicios verificable: los 17 tipos tienen fixtures positivos y negativos, el esquema es compartido entre runtime y validación, la biblioteca filtra y el historial es visible. La Fase 6 requiere aprobación explícita.
