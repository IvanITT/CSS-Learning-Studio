# Informe de pruebas — Fase 2

**Proyecto:** CSS Learning Studio  
**Fecha:** 27 de noviembre de 2026  
**Alcance:** sistema de diseño, shell responsive, accesibilidad básica, contraste y paneles redimensionables.  
**Navegador:** Chrome reciente en Windows (protocolo DevTools y viewport emulado).  
**Estado:** Fase 2 completada. Fase 3 pendiente de aprobación.

---

## 1. Comandos

| Comando | Resultado |
|---|---|
| `npm test` | **36 tests, 36 pass, 0 fail** |
| `npm run validate` | **Passed** |
| `npm run offline` | **Passed**; 52 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |

El mínimo de contraste medido es **4.62:1** (accent sobre accent-soft en tema claro).

---

## 2. Splitter editor/vista previa

| Acción | Resultado |
|---|---|
| Estado inicial | `aria-valuenow=55`, `--split=55` |
| `ArrowLeft` | 53; `panelSplit: 53` persistido |
| Arrastre simulado al 63% | 63; `panelSplit: 63` persistido |
| Doble clic | 55 |
| Columnas a 1440 | `411.39px 12px 324.61px` |
| 1280 | stage a ancho completo: `523.59px 12px 416.41px` |
| ≤900 px | splitter `display:none`, stage de una columna, sin overflow |

El rail del ejercicio pasa debajo a ≤1360 px para que el editor no quede estrecho en portátiles de 1280.

---

## 3. Responsive

| Ancho | Overflow | Sidebar | Splitter | Nav |
|---|---|---|---|---|
| 1280×900 | No | Fija | Visible | Estática |
| 1024×900 | No | Drawer | Visible | Estática |
| 768×900 | No | Drawer | Oculta | Estática |
| 560×900 | No | Drawer | Oculta | Fija inferior |
| 390×844 | No | Drawer | Oculta | Fija inferior |

Capturas: `tablet-dashboard.png`, `mobile-viewport.png`, `mobile-exercise-viewport.png`.

Se corrigió un fallo real: el `backdrop-filter` del topbar creaba un bloque contenedor y colocaba la navegación inferior móvil arriba (y = −18 px). Ahora el nav está a `bottom: 12px` (y ≈ 771 en 390×844).

---

## 4. Contraste

Pares verificados (29):

- Tema claro: ink, ink-soft, muted, muted-2, accent, accent-soft, accent-ink, ok, warn, danger.
- Tema oscuro: los equivalentes.
- Editor: texto, comentario, propiedad, valor, selector, número y puntuación.

Todos ≥ 4.5:1. El script falla con código 1 si un par baja del umbral, por lo que se puede usar como puerta de calidad.

---

## 5. Accesibilidad y teclado

- Nav con `aria-label` aunque los textos se oculten a ≤1180 px.
- Pestañas del editor con `role="tablist"`, `role="tab"`, `aria-selected`, `aria-controls` y paneles `tabpanel`.
- Segmented de Ajustes con `role="radiogroup"` y `aria-label`.
- Splitter con `role="separator"`, `aria-valuemin/max/now`, foco visible, flechas, Shift y Home.
- Drawer con foco en cerrar y restauración de foco.
- Diálogos nativos con foco atrapado y `Esc`.
- Skip link y `aria-live` existentes desde Fase 1.
- `prefers-reduced-motion` respetado.

No se ha ejecutado todavía axe ni un lector de pantalla real; queda para la Fase 12.

---

## 6. Regresión funcional

- Ejercicio con solución: **8/8**, 0 fallos, 0 errores de consola.
- Recarga: **8/8** restaurado y borrador conservado.
- Lección completada y dashboard **100%**.
- Capturas actualizadas `final-exercise.png` y `final-dashboard.png`.

---

## 7. Capturas

| Archivo | Contenido |
|---|---|
| `final-exercise.png` | Ejercicio 8/8 con splitter |
| `final-dashboard.png` | Dashboard al 100% |
| `desktop-split.png` | Splitter en escritorio |
| `tablet-dashboard.png` | Dashboard 768 px |
| `mobile-viewport.png` | Topbar y nav inferior 390 px |
| `mobile-exercise-viewport.png` | Simulador móvil |
| `desktop-course.png` | Curso |
| `desktop-exercises.png` | Biblioteca |
| `desktop-progress.png` | Progreso |
| `desktop-settings.png` | Ajustes |
| `desktop-lesson.png` | Lección |

---

## 8. Limitaciones honestas

- Solo existe el contenido muestra de la Fase 1.
- Firefox/Safari y desconexión física de red siguen pendientes.
- Sin axe/lector de pantalla hasta Fase 12.
- El splitter solo divide editor/preview; no hay rejilla multpanel.
- La captura headless de iframes `sandbox=""` sale vacía; el contenido se verifica en el frame.
- La búsqueda, el autocompletado y el formato del editor siguen en fases posteriores.

---

## 9. Conclusión

La Fase 2 cumple sus criterios: sistema de diseño documentado, contraste AA, shell responsive sin desbordamiento, navegación accesible y paneles redimensionables con persistencia y teclado. La Fase 3 requiere aprobación explícita.
