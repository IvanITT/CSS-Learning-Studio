# Informe de pruebas — Fase 6

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** currículo inicial, módulos 01–05, 15 lecciones y 40 ejercicios bilingües.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol, perfiles limpios).  
**Estado:** Fase 6 completada. Fase 7 pendiente de aprobación explícita.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **56 tests, 56 pass, 0 fail** |
| `npm run validate` | **Passed**; 5 módulos, 15 lecciones, 40 ejercicios |
| `npm run offline` | **Passed**; 65 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **40/40 ejercicios verificados** |

---

## 2. Contenido producido

| Módulo | Lecciones | Ejercicios | Requisitos | Pistas |
|---|---:|---:|---:|---:|
| 01 — Introducción a CSS | 3 | 6 | 28 | 16 |
| 02 — Conectar CSS con HTML | 3 | 6 | 24 | 15 |
| 03 — Sintaxis, reglas y valores | 3 | 8 | 32 | 18 |
| 04 — Selectores | 3 | 10 | 40 | 20 |
| 05 — Pseudo-clases y pseudo-elementos | 3 | 10 | 40 | 20 |
| **Total** | **15** | **40** | **164** | **89** |

- Todos los campos textuales tienen `es` y `en`.
- Cada lección declara objetivos, prerrequisitos, secciones, ejercicios y lecciones relacionadas.
- Cada ejercicio declara módulo, lección, familia, dificultad, HTML, starter, requisitos, pistas, feedback y solución.
- Prerrequisitos de módulo: m02 → m03 → m04 → m05.
- Prerrequisitos de lección en cadena dentro de cada módulo.

---

## 3. Verificación starter/solución

### Método

`tests/browser/exercises.html` carga el manifiesto, ejecuta cada solución y cada starter con `evaluateExercise` en el motor real y registra:

- solución al 100% de sus requisitos;
- starter fallando al menos un requisito;
- detalle de requisitos fallidos cuando algo no cumple.

### Resultado

```text
40/40 exercises verified
solution passes · starter fails
```

| Comprobación | Resultado |
|---|---|
| Soluciones que pasan todos sus requisitos | **40/40** |
| Starters que fallan al menos un requisito | **40/40** |
| Consola del verificador | 0 errores |
| Tipos de check usados | source, computed, responsive, a11y-focus, function-usage, unit-usage, prohibited, important, resources |

### Correcciones encontradas durante la verificación

La primera pasada dio **29/40**. Los fallos eran de contenido, no del motor:

1. `rule` busca selectores individuales, no cadenas agrupadas como `h1, h2`; los requisitos de agrupación se reformularon con `selector-usage` y comprobaciones por tipo.
2. `padding` shorthand se computa como varios valores; los checks que esperaban un solo píxel se cambiaron a `padding-top`.
3. Algunas soluciones usaban `background` mientras el check pedía `background-color`.
4. El estado de foco necesitaba longhands de `outline` para que las comprobaciones de fuente fueran deterministas.
5. Faltaban colores base en elementos que debían conservar su estado (`.subtitle`, `.minor`, `h2`).
6. `::before` se comprobaba con el tamaño del elemento padre; se cambió a una comprobación de la regla del pseudo-elemento.
7. La biblioteca mostraba claves crudas para las familias nuevas `states`, `units` y `pseudo-elements`; se añadieron a ambos diccionarios.

Tras corregir, la segunda pasada dio **40/40**.

---

## 4. Regresión de interfaz

| Comprobación | Resultado |
|---|---|
| Curso carga 5 módulos y 15 lecciones | Sí |
| Progreso del shell | 3/15 lecciones y 1/40 ejercicios con el perfil de prueba |
| Biblioteca lista los 40 ejercicios | Sí |
| Ejercicio `ex-m05-l03-03` abre con título, módulo y familia | Sí |
| Consola de curso | 0 mensajes |
| Consola de ejercicio | 0 mensajes |

No se añadieron capturas nuevas en esta fase; la evidencia principal es el verificador de ejercicios y los comandos anteriores.

---

## 5. Calidad pedagógica y límites

- Los ejercicios cubren declaraciones, corrección de errores, unidades, selectores, atributos, combinadores, estados, pseudo-elementos y selectores funcionales.
- La dificultad se mantiene en principiante; la variedad aumenta de m01 a m05.
- Se evitaron duplicados literales; varios ejercicios comparten tema pero cambian selector, comprobación y solución.
- No se ha hecho una revisión editorial externa ni una prueba con estudiantes.
- La verificación es semántica y de contenido; no mide calidad didáctica ni comprensión del alumno.

---

## 6. Limitaciones

- Solo se han producido los módulos 01–05; faltan los módulos 06–28 y ~184 ejercicios.
- La puerta de 224 ejercicios se completará en la Fase 8.
- Firefox y Safari siguen sin probarse.
- La desconexión física de red no se ha probado; sí la auditoría offline y la ausencia de referencias externas.
- No hay búsqueda global, referencia CSS ni retos.
- Algunas lecciones nuevas no incluyen demo o figura; se usan tablas, pasos y code blocks cuando aportan.

---

## 7. Conclusión

La Fase 6 deja un currículo inicial real y verificable: 5 módulos, 15 lecciones y 40 ejercicios bilingües. Las 40 soluciones pasan todos sus requisitos y los 40 starters fallan al menos uno, comprobado en el motor real. La validación estructural, las 56 pruebas unitarias, los 34 fixtures, el contraste y la auditoría offline siguen en verde.

La Fase 7 requiere aprobación explícita del usuario.
