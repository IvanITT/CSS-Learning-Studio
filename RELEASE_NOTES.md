# CSS Learning Studio — Release 1.0.0

**Fecha:** 28 de noviembre de 2026  
**Estado:** Release final verificada.

CSS Learning Studio es una aplicación local-first para aprender CSS moderno en español e inglés. No requiere cuentas, conexión a Internet, CDN, fuentes remotas ni paquetes de runtime.

## Contenido

- **28 módulos**
- **84 lecciones** bilingües
- **224 ejercicios** evaluados
- **26 retos y mini-proyectos**
- **180 entradas** de referencia CSS
- **542 recursos** en el índice de búsqueda local

## Funciones

- Curso con prerrequisitos, progreso de lectura y recomendaciones.
- Simulador con editor CSS/HTML, vista previa aislada, viewports, inspector, autocompletado, búsqueda/reemplazo y formato.
- Evaluación por requisitos con 17 tipos de check.
- Retos multiarchivo con checklist, pistas, solución e historial.
- Búsqueda bilingüe, filtros y paleta `Ctrl+K`.
- Contenido relacionado y continuidad de aprendizaje.
- IndexedDB v2, migraciones, autoguardado y recuperación de borradores.
- Respaldos JSON locales con exportación/importación validada.
- Tiempo activo, rachas y panel de progreso.
- Temas claro/oscuro/sistema y editor independiente.
- Accesibilidad, sandbox, CSP y saneamiento reforzados.

## Verificación de release

| Puerta | Resultado |
|---|---:|
| Unitarias | **81/81** |
| Validación de contenido | **28/84/224/26/180** |
| Fixtures del evaluador | **34/34** |
| Ejercicios | **224/224** |
| Retos | **26/26** |
| Contraste | **29/29** |
| Auditoría de interfaz | **43/43** |
| Seguridad/resiliencia | **12/12** |
| Lighthouse accesibilidad | **1.0 en 7 rutas** |
| Offline estático | **127 archivos**, 0 referencias externas |

### Instalación limpia

- Copia limpia del proyecto servida en `127.0.0.1:4187`.
- Base `cssls` v2 nueva, con progreso, intentos y borradores a cero.
- Búsqueda y evaluación de ejercicio verificadas.
- `start.bat --no-open` verificado en `127.0.0.1:4188` con HTTP 200 y CSP.

### Offline

- Chrome headless con todos los hosts externos resueltos a `0.0.0.0` y `127.0.0.1` excluido.
- La búsqueda renderizó 60 de 88 resultados para `grid`.
- Un ejercicio se resolvió con la solución de referencia: **5/5 requisitos**.
- Cero recursos externos y cero excepciones.

## Requisitos y arranque

- Windows 10/11, Node.js 20+.
- Chromium/Edge/Chrome recientes.
- Abre `start.bat` y visita `http://127.0.0.1:4173`.
- Alternativa sin Node: `python -m http.server 4173 --bind 127.0.0.1`.
- No abras `index.html` con `file://`.

## Privacidad

- Progreso y borradores se guardan en IndexedDB del navegador.
- Preferencias en localStorage.
- Respaldos JSON creados y leídos localmente.
- Sin cuentas, telemetría, analítica ni sincronización.

## Limitaciones conocidas

- Firefox y Safari no están verificados.
- No se ejecutó una prueba con lector de pantalla físico.
- La desconexión física de red no se realizó; sí se bloquearon todos los hosts externos y se verificó la operación local.
- El tiempo activo es una estimación por ventanas de actividad.
- La búsqueda es léxica local, no semántica ni difusa.
- No hay glosario independiente.
- No se genera un `.exe`; `start.bat` es el lanzador definitivo.

## Documentación

- `README.md`
- `PROJECT_PLAN.md`
- `ARCHITECTURE.md`
- `CONTENT_GUIDELINES.md`
- `TESTING.md`
- `DESIGN_SYSTEM.md`
- `reports/PHASE13_TEST_REPORT.md`
