# Informe de pruebas — Fase 8

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** producción de los 97 ejercicios restantes hasta 224, cobertura, duplicados y verificación masiva.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol).  
**Estado:** Fase 8 completada. Fase 9 pendiente de aprobación explícita.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **58 tests, 58 pass, 0 fail** |
| `npm run validate` | **Passed**; 28 módulos, 84 lecciones, 224 ejercicios, 180 referencias |
| `npm run stats` | 1.029 requisitos, 457 pistas |
| `npm run coverage` | **Passed** |
| `npm run offline` | **Passed**; 114 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios verificados** |

---

## 2. Distribución final

| Módulos | Ejercicios |
|---|---:|
| m01–m05 | 40 |
| m06–m10 | 47 |
| m11–m14 | 38 |
| m15–m19 | 43 |
| m20–m24 | 34 |
| m25–m28 | 22 |
| **Total** | **224** |

Distribución por módulo: 6, 6, 8, 10, 10, 10, 9, 9, 9, 10, 8, 10, 10, 10, 9, 8, 8, 8, 10, 8, 6, 6, 8, 6, 6, 6, 6, 4.

- **1.029 requisitos** y **457 pistas**.
- 84 lecciones, todas con al menos un ejercicio.
- La suma coincide con la tabla de 224 del plan.

---

## 3. Verificación starter/solución

Se ejecutaron cuatro rangos con el verificador real:

| Rango | Resultado |
|---|---|
| m01–m10 | **87/87** |
| m11–m14 | **38/38** |
| m15–m19 | **43/43** |
| m20–m28 | **56/56** |
| **Total** | **224/224** |

- **224/224** soluciones pasan todos sus requisitos.
- **224/224** starters fallan al menos uno.
- Consola del verificador: 0 errores.

### Correcciones de la pasada

- `ex-m13-l03-03`: `margin-left: auto` computado no era estable; se comprueba la declaración de fuente.
- `ex-m14-l02-04`: `grid-auto-flow: row dense` computado no coincidía; se comprueba la declaración de fuente.
- `ex-m04-l01-04`: duplicaba la solución de `ex-m02-l01-02`; se reemplazó por un ejercicio de título/metadatos con HTML, starter y checks propios.

Tras las correcciones, la verificación por rangos terminó limpia.

---

## 4. Cobertura y duplicados

`npm run coverage` comprueba:

- módulos sin lecciones;
- lecciones sin ejercicios;
- ejercicios no adjuntos a su lección;
- ejercicios sin requisitos o con solución vacía;
- starter idéntico a la solución;
- títulos y enunciados duplicados;
- enlaces `related` y lecciones de referencia rotos.

Resultado: **Passed**, sin lecciones vacías ni duplicados. Solo queda el aviso esperado de challenges 0 hasta la Fase 9.

`npm run stats` confirma 28 módulos, 84 lecciones, 224 ejercicios, 1.029 requisitos, 457 pistas y 180 entradas de referencia.

---

## 5. Interfaz

| Comprobación | Resultado |
|---|---|
| Biblioteca | 224 tarjetas |
| Curso | 28 módulos y 84 lecciones |
| Referencia | 180 tarjetas |
| Etiquetas i18n de familias nuevas | Completas |
| Consola | 0 mensajes |

No se añadieron capturas nuevas; la evidencia principal es el verificador y las herramientas de cobertura.

---

## 6. Limitaciones

- No hay todavía retos, proyectos multiarchivo, búsqueda global ni glosario completo.
- La verificación se ejecutó en **Chromium**; Firefox y Safari siguen pendientes.
- La desconexión física de red no se ha probado.
- La referencia usa descripciones compactas; no sustituye MDN/W3C.
- No se ha hecho una revisión editorial externa de todas las lecciones.

---

## 7. Conclusión

La Fase 8 completa la puerta de 224 ejercicios: todos tienen solución verificada y starter que falla, la cobertura está limpia y las herramientas bloquean lecciones vacías, duplicados o enlaces rotos. La Fase 9 requiere aprobación explícita y debe añadir los 26 retos/proyectos.
