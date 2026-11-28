# Informe de pruebas — Fase 9

**Proyecto:** CSS Learning Studio  
**Fecha:** 28 de noviembre de 2026  
**Alcance:** 26 retos y mini-proyectos, simulador HTML + CSS, checklist, pistas, solución, progreso, validación y regresión.  
**Navegador:** Chrome/Chromium reciente en Windows mediante DevTools Protocol.  
**Estado:** Fase 9 completada. Fase 10 pendiente de aprobación explícita.

---

## 1. Comandos ejecutados

| Comando / página | Resultado |
|---|---|
| `npm test` | **60 tests, 60 pass, 0 fail** |
| `npm run validate` | **Passed**; 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias |
| `npm run stats` | 1.029 requisitos de ejercicios; 155 requisitos de retos |
| `npm run coverage` | **Passed**; 26 retos, sin prerrequisitos rotos ni duplicados |
| `npm run offline` | **Passed**; 117 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios verificados** |
| `tests/browser/challenges.html` | **26/26 retos verificados** |

Conteo complementario obtenido de `content/challenges/challenges.json`: **155 requisitos**, **52 pistas**, **87 pasos de checklist** y **52 archivos editables**.

---

## 2. Distribución de retos

| Track | Cantidad |
|---|---:|
| `short` | 8 |
| `review` | 6 |
| `multi` | 5 |
| `project` | 6 |
| `capstone` | 1 |
| **Total** | **26** |

Cada reto incluye:

- Título, resumen, enunciado, dificultad, duración, prerrequisitos y lecciones relacionadas en español e inglés.
- `index.html` y `styles.css` editables.
- Requisitos automáticos basados en los 17 tipos de check existentes.
- Checklist manual, pistas progresivas y solución de referencia HTML/CSS.
- Feedback bilingüe, intentos, borrador y progreso persistente.

---

## 3. Verificación automática de retos

El verificador `tests/browser/challenges.html` ejecuta cada reto dos veces con `evaluateExercise`:

1. Starter (`index.html` + `styles.css`) → debe fallar al menos un requisito.
2. Solución (`solution.html` + `solution.css`) → debe pasar todos los requisitos.

Resultado de la pasada completa (`?from=1&to=26`):

- **26/26 soluciones aprobadas.**
- **26/26 starters con al menos un requisito fallido.**
- **0 excepciones o resultados técnicos inesperados.**

La corrección de contenido de esta fase fue `ch-19.r4`: el selector de foco pasó de `.field input` a `input` para localizar correctamente el control. La pasada completa posterior terminó en **26/26**.

---

## 4. Regresión de ejercicios y motor

- **224/224 ejercicios:** solución al 100% y starter fallando al menos un requisito.
- **34/34 fixtures:** los 17 tipos de check, con casos positivos y negativos.
- **60/60 unitarias:** incluyen validación de contenido, tracks de retos, archivos editables, requisitos, checklist, pistas y tipos de check.
- **Cobertura:** todas las lecciones siguen adjuntas a ejercicios; los retos tienen prerrequisitos y lecciones relacionadas válidas; no hay duplicados.
- **Contraste:** 29 pares de texto y editor cumplen 4.5:1 o más.
- **Offline estático:** 117 archivos sin referencias externas de runtime.

---

## 5. Comprobaciones de interfaz

| Vista | Comprobación | Resultado |
|---|---|---|
| Dashboard | Badge de Fase 9, métrica de retos `0/26` y nota de contenido | Correcto |
| Ajustes | Versión `0.9.0 · Fase 9`, descripción con 26 retos y matriz de funciones | Correcto |
| Biblioteca `#/challenges` | 26 tarjetas y cinco tracks | **26/26** |
| Filtros de biblioteca | Conteos por track | **8 / 6 / 5 / 6 / 1** |
| Detalle `#/challenge/ch-01` | 5 requisitos, 3 pasos de checklist, 2 pestañas y vista previa | Correcto |
| Evaluación del starter | Requisitos pendientes/fallidos y razones traducidas | Correcto |
| Consola | Dashboard, ajustes, biblioteca y detalle | **0 errores** |

Se comprobó que `reasonMessage` convierte nombres de razón kebab-case a camelCase, por lo que el detalle muestra mensajes localizados en lugar de claves `check.*`.

---

## 6. Incidencias corregidas

- Selector de foco de `ch-19.r4`.
- Icono `clock` faltante en el shell.
- Barra de progreso de las tarjetas de retos.
- Estado de cabecera «En curso» después del primer intento.
- Contador de retos completados/total en el dashboard.
- Traducción de razones de checks en el feedback por requisito.
- Textos de fase en dashboard, curso, ajustes, navegación y versión del proyecto.

---

## 7. Limitaciones honestas

- Los retos ofrecen exactamente dos archivos editables (`index.html` y `styles.css`); no son un gestor de proyectos arbitrario.
- La checklist es manual y persistente; solo los requisitos automáticos afectan a la puntuación.
- Las verificaciones de ejercicios y retos se ejecutaron en **Chromium**; Firefox y Safari siguen pendientes.
- No se ejecutó una desconexión física de red; la auditoría estática offline sí pasó sin referencias externas.
- No se ejecutó axe ni una auditoría completa de lector de pantalla; corresponde a la Fase 12.
- No se añadieron capturas nuevas en esta fase; la evidencia principal es el verificador de retos y las comprobaciones DOM/consola registradas arriba.

---

## 8. Criterio de aceptación

La Fase 9 cumple su puerta: existen los 26 retos, el simulador multiarchivo funciona con HTML + CSS, cada reto tiene requisitos/checklist/pistas/solución, todas las soluciones pasan y todos los starters fallan, la persistencia está integrada y las regresiones principales siguen en verde.

**Siguiente fase:** Fase 10 — Persistencia y progreso reforzados. No se inicia sin la aprobación explícita del usuario.
