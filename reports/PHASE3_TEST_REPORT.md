# Informe de pruebas — Fase 3

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** motor de curso, módulos, lecciones, prerrequisitos, navegación y progreso de lectura.  
**Navegador:** Chrome reciente en Windows (DevTools Protocol, perfiles limpios).  
**Estado:** Fase 3 completada. Fase 4 pendiente de aprobación.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **38 tests, 38 pass, 0 fail** |
| `npm run validate` | **Passed**; 2 módulos, 4 lecciones, 1 ejercicio |
| `npm run offline` | **Passed**; 54 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |

---

## 2. Curso y prerrequisitos

| Escenario | Evidencia |
|---|---|
| Carga del curso | 2 tarjetas, 4 lecciones, 4/4 y 1/3 disponibles |
| Orden | m01-l01 → m01-l02 → m01-l03 → m02-l01 |
| Bloqueo inicial | l02, l03 y m02-l01 bloqueadas; l01 disponible |
| Completar l01 | l02 desbloqueada; aviso de prerrequisito eliminado |
| Aviso en l02 directa | «Prerrequisitos pendientes» con enlace a l01 |
| Prerrequisito de módulo m02 | m01 «PENDIENTE»; tras completar m01, «CUMPLIDO» |
| CTA de módulo bloqueado | «Ver módulo» en curso, sin CTA de inicio |
| Siguiente lección | Icono de candado si el destino sigue bloqueado |
| Recomendación | l01 → l02 → l03 → m02-l01, sin saltos |

---

## 3. Progreso de lectura

- l02: scroll parcial → **43%**; completar → **100%**.
- m02-l01: **35%** persistido; al recargar se mantiene y no se sobrescribe con 0.
- Barra fija `role="progressbar"`, porcentaje en rail, curso y módulo.
- La lectura es monótona: el máximo alcanzado no se pierde al volver arriba.
- Completar una lección fuerza 100%.

---

## 4. Contenido

| Lección | Elementos verificados |
|---|---|
| m01-l02 | 5 pasos, demo con selector correcto/incorrecto, callout, errores, check, resumen |
| m01-l03 | Tabla de 4 estados, 3 pasos de mejora progresiva, código, comparación, check |
| m02-l01 | Tabla de 3 métodos, código `<link>`, 4 pasos, comparación, errores, check |
| m01-l01 | Ejercicio 8/8 y enlace bidireccional lección ↔ ejercicio |

La tabla de l03 muestra código inline sin backticks; en 390 px el contenedor mide 356 px y la tabla 476 px con scroll interno, sin desbordar la página.

---

## 5. Regresión end-to-end (perfil limpio)

1. Ejercicio con solución → **8/8**, 8 requisitos, cabecera «Superado».
2. Recarga → **8/8** y requisitos restaurados.
3. Completar l01 → l02 desbloqueada.
4. Leer l02 → 43%; completar → 100%; recarga conserva completada/100%.
5. Completar l03 → tabla de 4 filas.
6. m02 → prerrequisito «CUMPLIDO», CTA «Empezar módulo», lección sin bloqueo.
7. Dashboard → **80%**, **4 de 5**, «Tres formas de conectar CSS».
8. Consola → **0 errores**.

Captura: `final-phase3-dashboard.png`.

---

## 6. Responsive

| Vista | 390 px | 768 px | 1024 px | 1280/1440 |
|---|---|---|---|---|
| Curso | Sin overflow | Sin overflow | Sin overflow | Sin overflow |
| Módulo | Sin overflow | — | — | Sin overflow |
| Lección con tabla | Sin overflow de página | — | — | Sin overflow |
| Sidebar | Drawer | Drawer | Drawer | Fija |

Capturas: `mobile-module.png`, `mobile-module-locked.png`, `mobile-lesson-table.png`.

---

## 7. Correcciones de la fase

- Orden de lecciones al cruzar módulos.
- Lectura sobrescrita a 0 al recargar.
- CTA de módulo bloqueado hacia lección pendiente.
- Enlaces de módulo desde dashboard/curso/sidebar.
- Backticks visibles en tablas.

---

## 8. Limitaciones

- Solo existen 2 módulos y 4 lecciones; el currículo real y los 200+ ejercicios llegan en fases 6–8.
- Firefox/Safari y desconexión física de red pendientes.
- Sin búsqueda, autocompletado, inspector ni retos.
- La lectura se guarda en el rail y el curso, pero no hay historial de secciones.
- El aviso de prerrequisitos no impide completar una lección desbloqueada manualmente; la recomendación y los estados sí respetan la cadena.

---

## 9. Conclusión

La Fase 3 cumple el motor de curso: módulos y lecciones reales, prerrequisitos, navegación, progreso de lectura, bloques ricos, validación y regresión sin errores. La Fase 4 requiere aprobación explícita.
