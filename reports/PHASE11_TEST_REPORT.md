# Informe de pruebas — Fase 11

**Proyecto:** CSS Learning Studio  
**Fecha:** 28 de noviembre de 2026  
**Alcance:** búsqueda local bilingüe, filtros, paleta `Ctrl+K`, contenido relacionado y recomendaciones de continuidad.  
**Navegador:** Chrome/Chromium reciente en Windows mediante DevTools Protocol.  
**Estado:** Fase 11 completada. Fase 12 pendiente de aprobación explícita.

---

## 1. Comandos ejecutados

| Comando / página | Resultado |
|---|---|
| `npm test` | **81 tests, 81 pass, 0 fail** |
| `npm run validate` | **Passed**; 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias |
| `npm run index` | **542 entradas** generadas |
| `npm run stats` | 28/84/224/26/180; 1.029 requisitos de ejercicios; 155 de retos |
| `npm run coverage` | **Passed** |
| `npm run offline` | **Passed**; 127 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios verificados** |
| `tests/browser/challenges.html` | **26/26 retos verificados** |

---

## 2. Índice de búsqueda

| Tipo | Entradas |
|---|---:|
| Módulos | 28 |
| Lecciones | 84 |
| Ejercicios | 224 |
| Retos | 26 |
| Referencia | 180 |
| **Total** | **542** |

- El runtime construye el índice desde el contenido ya cargado.
- `npm run index` genera `content/generated/search-index.json`.
- Una prueba unitaria compara el artefacto JSON con el builder runtime: **542/542 idénticos**.
- Cada entrada incluye título, resumen, cuerpo, etiquetas y metadatos de navegación/filtro en español e inglés.

---

## 3. Búsqueda y filtros

| Comprobación | Resultado |
|---|---|
| `grid` | 88 resultados; 60 mostrados por página |
| `cascada` | Resultados en español |
| `cascade` | Resultados en inglés |
| `tipografia` | Encuentra contenido con «Tipografía» |
| Tipo `reference` | Solo entradas de referencia |
| Track `capstone` | 1 resultado |
| Consulta `zzzzzz` | Estado vacío visible |
| Limpiar filtros | Vuelve a 542 recursos y URL `#/search` |

La búsqueda normaliza mayúsculas y diacríticos, exige que todos los tokens coincidan y ordena por título exacto/prefijo/contiene, etiquetas y cuerpo.

---

## 4. Paleta `Ctrl+K`

- `Ctrl+K` abre el diálogo y enfoca el campo.
- Una consulta muestra hasta 8 resultados rápidos.
- `↑` / `↓` cambian la opción activa.
- `Enter` abre el resultado o la búsqueda completa.
- `Esc` cierra la paleta.
- «Ver todos» abre `#/search` con la consulta.
- La paleta se elimina del DOM al cerrar o navegar.

Durante la verificación se detectó y corrigió un error de renderizado que convertía los elementos de resultado en texto; la pasada posterior mostró **8 resultados reales** y cerró correctamente.

---

## 5. Contenido relacionado

| Vista | Resultado |
|---|---|
| Lección `m25-l02` | 5 relacionados |
| Ejercicio `ex-m13-l01-01` | 5 relacionados |
| Reto `ch-01` | 5 relacionados |
| Referencia `ref-property-display` | 6 relacionados |

El algoritmo combina relaciones explícitas, mismo módulo, misma lección y etiquetas compartidas. Excluye el elemento actual y respeta el límite configurado.

---

## 6. Recomendaciones

- La secuencia continúa con lección → ejercicio → reto.
- `recommendNext` comprueba prerrequisitos de lecciones y retos.
- Con todas las lecciones y ejercicios completados, recomienda `ch-01`.
- La prueba unitaria verifica el bloqueo por prerrequisito de reto y su desbloqueo tras completarlo.
- El dashboard y la página de búsqueda muestran la recomendación de continuidad.

---

## 7. Regresión

- **81/81** unitarias, incluidas búsqueda, filtros, índice generado, relacionados y recomendaciones.
- **34/34** fixtures del evaluador.
- **224/224** ejercicios y **26/26** retos con solución que pasa y starter que falla.
- **29/29** pares de contraste.
- Offline: **127 archivos**, sin referencias externas.
- **0 errores de consola** en búsqueda, paleta, lección, ejercicio, reto y referencia comprobados.

---

## 8. Limitaciones honestas

- La búsqueda es **léxica local**, no semántica ni difusa; no corrige errores tipográficos arbitrarios.
- No existe una fuente de glosario independiente; los conceptos siguen disponibles en Referencia.
- Las pruebas de navegador se ejecutaron en **Chromium**; Firefox y Safari siguen pendientes.
- No se ejecutó desconexión física de red, axe ni auditoría completa de lector de pantalla.
- No se añadieron capturas nuevas; la evidencia principal son los flujos DOM, el índice y los verificadores registrados arriba.

---

## 9. Criterio de aceptación

La Fase 11 cumple su puerta: búsqueda local bilingüe completa, filtros, paleta `Ctrl+K`, contenido relacionado y recomendaciones de continuidad funcionan sin red. El índice de 542 recursos está verificado y las regresiones de ejercicios, retos, contraste y offline siguen en verde.

**Siguiente fase:** Fase 12 — Calidad, accesibilidad y seguridad. No se inicia sin la aprobación explícita del usuario.
