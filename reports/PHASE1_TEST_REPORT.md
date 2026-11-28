# Informe de pruebas — Fase 1

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** base funcional end-to-end (shell, lección, simulador, ejercicio evaluado, persistencia, reinicio).  
**Navegador principal:** Chrome reciente en Windows, viewport 1440×1000; también revisión a 800×582.  
**Estado:** Fase 1 completada. Fase 2 pendiente de aprobación.

---

## 1. Comandos y resultados

| Comando | Resultado |
|---|---|
| `npm test` | **35 tests, 35 pass, 0 fail** |
| `npm run validate` | **Passed**; 1 módulo, 1 lección, 1 ejercicio; sin errores |
| `npm run offline` | **Passed**; 51 archivos, 0 referencias externas |
| `node --check` sobre 40 módulos JS | **0 fallos de sintaxis** |

Advertencias esperadas de `validate`: los conteos están por debajo de los objetivos de release (28/84/224/26/180) porque solo existe el contenido muestra de la Fase 1. No son errores.

---

## 2. Regresión end-to-end (Chrome DevTools Protocol)

Perfil limpio, 1440×1000. Secuencia ejecutada:

1. Abrir `#/exercise/ex-m01-l01-01`.
2. Escribir la solución en el editor y comprobar.
3. Recargar.
4. Abrir la lección y marcarla como completada.
5. Abrir el dashboard.

| Paso | Evidencia medida |
|---|---|
| Evaluación con solución | `score: 8/8`, `failed: 0`, `pass: 8`, `header: Superado`, 1 intento |
| Consola | **0 errores** |
| Recarga | `score: 8/8`, `pass: 8`, borrador restaurado, header `Superado` |
| Lección | Estado completado; sidebar `100% · 1/1 lecciones · 1/1 ejercicios` |
| Dashboard | `100%`, actividad reciente 2, sidebar 100% |
| Recursos de red | Todos desde `http://127.0.0.1:4173` |

Capturas: `final-exercise.png`, `final-dashboard.png`.

---

## 3. Pruebas funcionales y manuales

- **Idioma:** ES→EN traduce nav, dashboard, lección, ejercicio, ajustes y contenido; el progreso y el borrador se conservan. EN→ES verificado en el reinicio de preferencias.
- **Tema:** claro/oscuro/sistema; `data-theme`, `color-scheme`, fondos y texto computados correctos; persistencia en localStorage.
- **Lección:** 12 secciones, 3 objetivos, demo con 3 variantes, figura SVG, comprobación correcta, resumen y CTA.
- **Demo aislada:** `sandbox=""`; contenido renderizado; CSS aplicado (fondo, radio, sombra, tipografía); `document.scripts.length === 0`.
- **Editor:** numeración, resaltado, Tab, autoindentación, pestañas CSS/HTML, HTML `readOnly`, estado de sintaxis, línea/columna y caracteres.
- **Viewport:** móvil 390×844 aplicado; preferencia persistida; escritorio/tablet disponibles.
- **Pistas:** revelado progresivo, contador 0→1 de 3, texto correcto; el uso se guarda.
- **Solución:** bloqueada hasta intento o todas las pistas; diálogo de confirmación; código mostrado; consulta registrada.
- **Reinicio de ejercicio:** diálogo, starter restaurado, borrador eliminado, progreso del ejercicio intacto.
- **Reinicio de curso:** diálogo con opciones; progreso, intentos y borradores a cero; prefs conservadas o restauradas; redirección al dashboard.
- **Progreso y dashboard:** métricas, desglose, actividad, siguiente paso y estados completados.
- **Drawer móvil:** abre con foco en cerrar, scrim visible, cierra con botón/tecla y restaura foco.
- **Responsive móvil (390×844):** sin desbordamiento horizontal; barra superior visible; navegación inferior fija en la parte baja; editor y vista previa apilados a 366 px.
- **Sidebar escritorio:** colapsa a ~0 px, persiste `sidebar: collapsed`; vuelve a 286 px.
- **404:** ruta desconocida muestra 404 localizado y enlaces de vuelta.
- **Última ruta:** recarga restaura lección/ejercicio.

---

## 4. Seguridad

| Prueba | Resultado |
|---|---|
| `<script>` en HTML del alumno | Eliminado por saneamiento y bloqueado por CSP/sandbox |
| `<img onerror=...>` | Atributo eliminado; no se ejecuta |
| `href="javascript:..."` | Eliminado |
| `</style><script>` en CSS | Secuencia escapada; no rompe el documento |
| Scripts en iframe de evaluación | `doc.scripts.length === 0` |
| CSP de la app | Presente en la respuesta HTML |
| Recursos externos | 0 peticiones externas; `img-src data:` bloquea imágenes remotas |
| Traversal en servidor | Ruta codificada `../` responde 404; no sale de la carpeta |
| `allow-same-origin` | Usado sin `allow-scripts`; padre lee estilos computados |

La violación CSP observada durante el intento malicioso es el comportamiento esperado del test.

---

## 5. Offline

Método aplicado (simulación estricta): Chrome headless con

```text
--host-resolver-rules=MAP * 0.0.0.0, EXCLUDE 127.0.0.1
```

Resultado:

- Dashboard arranca con H1 y sin estado de carga.
- Evaluación del ejercicio: **8/8**, 0 fallos.
- `performance.getEntriesByType("resource")` solo contiene URLs `http://127.0.0.1:4173/...`.
- **0 recursos externos**, **0 errores**.
- Auditoría estática independiente: 51 archivos, 0 referencias externas.

Captura: `offline-exercise.png`.

> No se ha probado aún la desconexión física del adaptador de red. Se hará en la Fase 13. No se afirma más de lo verificado.

---

## 6. Capturas revisadas

| Archivo | Contenido |
|---|---|
| `final-dashboard.png` | Dashboard al 100% con actividad y módulo completo |
| `final-exercise.png` | Ejercicio 8/8, requisitos en verde, preview y editor |
| `desktop-lesson.png` | Lección completa con rail, demo, figura y errores |
| `desktop-course.png` | Curso con módulo muestra |
| `desktop-exercises.png` | Biblioteca con ejercicio |
| `desktop-progress.png` | Progreso, desglose e intentos |
| `desktop-settings.png` | Ajustes, matriz de funciones y zona de riesgo |
| `offline-exercise.png` | Evaluación 8/8 con hosts externos bloqueados |
| `mobile-viewport.png` | Barra superior y navegación inferior en viewport móvil 390×844 |

Se corrigieron durante la revisión visual: cierre de sidebar visible en escritorio, tarjetas de curso/ejercicio demasiado estrechas, hero de progreso demasiado alto, CTA «Continuar» a 0%, duplicación de ayudas en Ajustes, contraste de texto pequeño y navegación inferior atrapada por el `backdrop-filter` del topbar en móvil.

---

## 7. Limitaciones honestas

- Solo existe **1 módulo, 1 lección y 1 ejercicio**.
- **Firefox/Safari** no probados.
- **Desconexión física** de red pendiente; sí se bloquearon todos los hosts externos.
- Arnés de navegador automatizado y verificación masiva starter/solución pendientes (Fases 5 y 8).
- Sin búsqueda, autocompletado, formato, paneles redimensionables ni inspector.
- El rail de requisitos puede requerir scroll en pantallas bajas.
- La captura headless de iframes `sandbox=""` sale vacía por aislamiento; el contenido se inspeccionó en el frame y en el navegador real.
- Tiempo activo y racha aún no implementados.

---

## 8. Conclusión

La Fase 1 cumple sus criterios de aceptación: flujo completo lección → ejercicio → evaluación → progreso, recarga con restauración, bilingüismo, temas, reinicio, seguridad básica, evaluación offline simulada y 0 errores de consola. La Fase 2 requiere aprobación explícita.
