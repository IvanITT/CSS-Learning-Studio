# Informe de pruebas — Fase 10

**Proyecto:** CSS Learning Studio  
**Fecha:** 28 de noviembre de 2026  
**Alcance:** persistencia versionada, respaldos locales, recuperación, cuota/errores, tiempo activo, rachas y progreso ampliado.  
**Navegador:** Chrome/Chromium reciente en Windows mediante DevTools Protocol.  
**Estado:** Fase 10 completada. Fase 11 pendiente de aprobación explícita.

---

## 1. Comandos ejecutados

| Comando / página | Resultado |
|---|---|
| `npm test` | **72 tests, 72 pass, 0 fail** |
| `npm run validate` | **Passed**; 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 referencias |
| `npm run stats` | 28/84/224/26/180; 1.029 requisitos de ejercicios; 155 de retos |
| `npm run coverage` | **Passed** |
| `npm run offline` | **Passed**; 121 archivos, 0 referencias externas |
| `npm run contrast` | **29/29 pares ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios verificados** |
| `tests/browser/challenges.html` | **26/26 retos verificados** |

---

## 2. Migración y almacenamiento

- La base existente `cssls` v1 se actualizó en el navegador a **v2**.
- Se verificaron los índices:
  - `progress`: `kind`, `refId`, `updatedAt`.
  - `attempts`: `exerciseId`, `challengeId`, `at`.
- `meta.schemaVersion` quedó en 2.
- Ajustes ejecutó una escritura/borrado real y mostró: **IndexedDB v2 disponible**, con uso y cuota estimada.
- Las actualizaciones de progreso usan transacciones read-modify-write para evitar carreras entre tiempo activo, completados e intentos.

---

## 3. Respaldos JSON

### Exportación

- El botón **Exportar respaldo** generó el respaldo JSON local.
- La UI mostró el toast «Respaldo exportado.».
- El respaldo incluye progreso, intentos, borradores, actividad, metadatos y preferencias.

### Importación válida

Se probó el flujo completo con un respaldo sintético:

1. Selección de archivo.
2. Validación y diálogo con recuentos/fecha.
3. Confirmación de reemplazo.
4. Importación transaccional.
5. Restauración del respaldo original.

Resultado: los conteos sintéticos fueron `progress: 1`, `attempts: 0`, `drafts: 0`, `activity: 0`, `meta: 1`; después se restauraron exactamente los conteos previos. **No hubo pérdida de datos.**

### Importación inválida

- Archivo `{}` rechazado con el mensaje localizado «El archivo no es un respaldo válido…».
- No se abrió el diálogo de confirmación ni se modificó la base.
- Las pruebas unitarias rechazan formato incorrecto, versión de esquema futura, IDs duplicados, puntuaciones inválidas y tamaños superiores a 10 MB.

---

## 4. Recuperación y reinicio

### Autoguardado

- Se editó `styles.css` de `ch-02` añadiendo un marcador.
- La UI mostró «Guardado».
- Tras recargar, el marcador seguía presente en el editor.
- El borrador de prueba se eliminó al terminar la comprobación.

### Reinicio con escritura pendiente

- Se encoló un borrador de prueba y se ejecutó `resetCourse({ clearDrafts: true })`.
- Después de esperar el debounce, el borrador no existía.
- El respaldo original se restauró y los conteos volvieron a coincidir.

---

## 5. Tiempo activo y analítica

- En una lección se generó actividad y se esperó un tick de 15 s.
- El registro `lesson:m01-l01` persistió `activeMs` (> 0).
- La página de Progreso mostró el tiempo acumulado.
- Las pruebas unitarias verifican que:
  - una ventana de actividad cuenta tiempo;
  - una pestaña oculta no cuenta;
  - un periodo largo de inactividad no se añade al volver.
- Progreso incluye retos, intentos, tiempo activo, racha actual/mejor y borradores.
- Los intentos de retos muestran el título del reto, no solo su ID.

---

## 6. Regresión de aplicación

| Vista / flujo | Resultado |
|---|---|
| Ajustes | Versión `0.10.0 · Fase 10`, salud v2, exportar/importar y matriz de funciones |
| Progreso | 6 métricas principales, mini-métricas y esfuerzos recientes |
| Dashboard | Badge de Fase 10 y mención de respaldos locales |
| Detalle `ch-01` | Evaluación del starter, feedback traducido y estado «En curso» |
| Consola | **0 errores** en las vistas comprobadas |

---

## 7. Pruebas unitarias añadidas

- Versión de base y último registro de migración.
- Creación de índices en la migración v2.
- Respaldo válido round-trip.
- Rechazo de formato, esquema futuro, duplicados, puntuación y tamaño.
- Formato de bytes.
- Ventanas de tiempo activo y callback estructurado.
- Rachas por días locales.
- Resumen de progreso con retos.
- Formato compacto de duración.

---

## 8. Limitaciones honestas

- El respaldo tiene un límite de **10 MB**.
- Importar reemplaza todos los datos locales previos y exige confirmación.
- El tiempo activo es una estimación por ventanas de actividad, no un cronómetro exacto.
- Las pruebas de navegador y persistencia se ejecutaron en **Chromium**; Firefox y Safari siguen pendientes.
- No se ejecutó una desconexión física de red, axe ni una auditoría completa de lector de pantalla.
- No se añadieron capturas nuevas; la evidencia principal son los flujos DOM/IndexedDB y los verificadores registrados arriba.

---

## 9. Criterio de aceptación

La Fase 10 cumple su puerta: almacenamiento v2 migrable, respaldo local validado y reversible, recuperación de borradores, health check de escritura/cuota, reinicio sin autoguardado resucitado, tiempo activo persistido y analítica ampliada. Las regresiones de ejercicios, retos, contraste y offline siguen en verde.

**Siguiente fase:** Fase 11 — Búsqueda, navegación y recomendaciones. No se inicia sin la aprobación explícita del usuario.
