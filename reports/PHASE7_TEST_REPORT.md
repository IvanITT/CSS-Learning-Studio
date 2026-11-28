# Informe de pruebas — Fase 7

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** currículo avanzado (módulos 06–28), 127 ejercicios y referencia CSS de 180 entradas.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol).  
**Estado:** Fase 7 completada. Fase 8 pendiente de aprobación explícita.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **57 tests, 57 pass, 0 fail** |
| `npm run validate` | **Passed**; 28 módulos, 84 lecciones, 127 ejercicios, 180 referencias |
| `npm run offline` | **Passed**; 114 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **127/127 ejercicios verificados** |

---

## 2. Contenido producido

| Bloque | Módulos | Lecciones | Ejercicios |
|---|---:|---:|---:|
| Fundamentos (m01–m05) | 5 | 15 | 40 |
| Profundización (m06–m10) | 5 | 15 | 47 |
| Currículo avanzado (m11–m28) | 18 | 54 | 40 de muestra |
| **Total** | **28** | **84** | **127** |

- **561 requisitos** y **263 pistas** en los 127 ejercicios.
- Módulos 06–10: cascada/herencia/especificidad, valores/unidades/funciones, color/fondos, tipografía/texto y modelo de caja.
- Módulos 11–28: display/overflow, posicionamiento, Flexbox, Grid, responsive, container queries, custom properties, color moderno, animación, filtros/efectos, propiedades lógicas, arquitectura, accesibilidad, compatibilidad, debugging, proyectos, layout avanzado y capstone.
- Todas las lecciones tienen objetivos, texto bilingüe, código, tabla o pasos, errores comunes, comprobación y resumen.
- Prerrequisitos de módulos y lecciones validados; m28 exige m01–m27.

---

## 3. Verificación starter/solución

### Método

`tests/browser/exercises.html` carga los 28 archivos de ejercicios, ejecuta cada solución y cada starter con `evaluateExercise` en el motor real y exige:

- solución con el 100% de sus requisitos;
- starter fallando al menos uno.

### Resultado

```text
127/127 exercises verified
solution passes · starter fails
```

| Comprobación | Resultado |
|---|---|
| Soluciones correctas | **127/127** |
| Starters que fallan | **127/127** |
| Requisitos | 561 |
| Pistas | 263 |
| Consola del verificador | 0 errores |

### Correcciones de la primera pasada

1. `ex-m08-l02-03`: `background-repeat` no se localizaba por una lectura prematura del archivo durante la generación; se confirmó la regla y el check.
2. `ex-m10-l02-01`: los márgenes `auto` no producían el computed esperado en la primera pasada; se confirmó con 400px dentro de 800px.
3. `ex-m19-l03-01`: la animación dejaba `opacity: 0` en el estado evaluado. Se eliminó `opacity` de los keyframes y se mantuvo el desplazamiento `translateY`, de modo que la tarjeta es visible sin animación y sigue animándose.

La segunda pasada completa terminó en **127/127**.

---

## 4. Referencia CSS

| Comprobación | Resultado |
|---|---|
| Entradas | **180** |
| Propiedades | 100 |
| Selectores | 20 |
| At-rules | 10 |
| Funciones | 20 |
| Unidades | 12 |
| Conceptos | 18 |
| Búsqueda `grid` | **19 de 180** |
| Entrada de detalle | `ref-property-display` carga sintaxis, ejemplo, valores, notas, accesibilidad, compatibilidad, relaciones y lección |
| Consola | 0 mensajes |
| Filtros | Tipo, categoría y estado con contador `aria-live` |

- Todas las entradas tienen `purpose`, `notes`, `a11y` y `compat` en español e inglés.
- Los 525 enlaces `related` resuelven.
- Las 180 entradas tienen al menos una lección relacionada.
- El validador comprueba IDs, tipo, estado, baseline, ejemplo, valores, relaciones y lecciones.

---

## 5. Interfaz

| Comprobación | Resultado |
|---|---|
| Curso carga 28 módulos y 84 lecciones | Sí |
| Biblioteca lista 127 ejercicios | Sí |
| Referencia lista 180 tarjetas | Sí |
| Búsqueda y filtros de referencia | Sí |
| Detalle de referencia | Sí |
| Navegación superior/lateral a referencia | Sí |
| Consola de curso, biblioteca, referencia y detalle | 0 mensajes |

No se añadieron capturas nuevas en esta fase; la evidencia principal es el verificador y las comprobaciones de interfaz.

---

## 6. Limitaciones

- Quedan **~97 ejercicios** para alcanzar 224; los módulos 11–28 tienen solo 40 ejercicios de muestra.
- No hay retos, proyectos multiarchivo, búsqueda global ni glosario completo.
- La verificación se ejecutó en **Chromium**; Firefox y Safari siguen pendientes.
- La desconexión física de red no se ha probado; sí la auditoría estática y la ausencia de URLs externas.
- La referencia usa descripciones compactas; no sustituye la documentación completa de MDN/W3C.
- No se ha hecho una revisión editorial externa de las 54 lecciones teóricas.

---

## 7. Conclusión

La Fase 7 deja el currículo completo (28 módulos, 84 lecciones), 127 ejercicios verificados y una referencia CSS funcional de 180 entradas. La validación, las 57 pruebas unitarias, los 34 fixtures, el contraste y la auditoría offline están en verde. La Fase 8 requiere aprobación explícita y debe completar los ejercicios restantes hasta 224.
