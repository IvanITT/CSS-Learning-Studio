# CSS Learning Studio

Plataforma **local-first** para aprender CSS moderno de principiante a avanzado: teoría visual, simulador de código, ejercicios evaluados, retos, referencia y progreso guardado en el navegador. En español e inglés, con tema claro y oscuro, sin cuentas y sin conexión a Internet.

> **Estado actual: Release 1.0.0 completada y verificada.**  
> CSS Learning Studio incluye 28 módulos, 84 lecciones, 224 ejercicios, 26 retos, 180 entradas de referencia y búsqueda local de 542 recursos. Todo funciona en local, con respaldos, progreso, accesibilidad y seguridad verificadas. Consulta [`RELEASE_NOTES.md`](RELEASE_NOTES.md) y [`PROJECT_PLAN.md`](PROJECT_PLAN.md).

> **Repositorio pensado para GitHub y ejecución local.** GitHub se usa para alojar y versionar el código; la aplicación no necesita GitHub ni ningún servicio remoto para funcionar.

---

## Qué funciona ahora

- **Servidor local** en `127.0.0.1`, sin dependencias de runtime ni CDN.
- **Shell responsive** con barra superior, sidebar colapsable, drawer móvil, navegación por hash y 404.
- **Español e inglés** completos para la interfaz de la fase; cambiar idioma no borra progreso ni borradores.
- **Tema claro, oscuro y sistema**, con preferencia persistida; tema de editor independiente.
- **Dashboard** con progreso real, siguiente paso, actividad reciente y métricas locales.
- **Curso con 28 módulos, 84 lecciones y 224 ejercicios**; páginas de módulo, biblioteca filtrable, progreso y ajustes.
- **Prerrequisitos y navegación curricular**: lecciones y módulos se desbloquean en orden; avisos, candados y recomendación que respeta la cadena.
- **Progreso de lectura persistente** por lección, visible en curso, módulo y rail.
- **Lecciones bilingües completas**: objetivos, código, demostraciones y figuras cuando aportan, avisos de compatibilidad, comparaciones, errores comunes, pasos numerados, tablas, comprobaciones y resumen.
- **Simulador**:
  - Editor CSS con numeración, resaltado, autoindentación, `Tab`/`Shift+Tab` y deshacer nativo.
  - Pestaña `index.html` de solo lectura.
  - Vista previa en iframe con `sandbox=""` y CSP estricta.
  - Paneles editor/vista previa redimensionables con ratón, teclado y doble clic; tamaño recordado.
  - Búsqueda y reemplazo (`Ctrl+F`/`Ctrl+H`), autocompletado local (`Ctrl+Espacio`) y formato conservador (`Ctrl+Shift+F`).
  - Diagnósticos navegables de sintaxis, duplicados y recursos externos.
  - Viewport personalizado e inspector de estilos computados.
  - Presets de viewport: ajustar, escritorio, tablet y móvil.
  - Ejecutar, reiniciar y comprobar.
- **Ejercicios evaluados** con requisitos, pistas, solución bloqueada, feedback por requisito, historial completo e historial reciente. Cada solución pasa todos sus requisitos y cada starter falla al menos uno.
- **26 retos y mini-proyectos** en cinco tracks: 8 cortos, 6 repasos, 5 multiconcepto, 6 mini-proyectos y 1 capstone.
- **Simulador multiarchivo de retos** con `index.html` y `styles.css` editables, vista previa aislada, requisitos automáticos, checklist persistente, pistas, historial y solución de referencia.
- **Referencia CSS local** con propiedades, selectores, at-rules, funciones, unidades y conceptos; búsqueda sin diacríticos y filtros por tipo, categoría y estado.
- **Biblioteca de ejercicios** con búsqueda sin diacríticos y filtros por módulo, dificultad y estado.
- **17 tipos de check** con esquema declarativo; el arnés de navegador valida 34 fixtures positivos/negativos.
- **Evaluación semántica** en un iframe oculto con `allow-same-origin` **sin scripts**: estilos computados, layout, reglas CSS y sintaxis. El HTML del alumno se sanea.
- **Persistencia versionada** en IndexedDB v2 (progreso, intentos, borradores, actividad y metadatos) y localStorage (preferencias), con migraciones y autoguardado honesto.
- **Respaldos JSON locales** con exportación/importación validada, confirmación, límite de 10 MB y preferencias opcionales.
- **Salud del almacenamiento** con prueba real de escritura/borrado y cuota estimada.
- **Tiempo activo y rachas** por lecciones, ejercicios y retos, con exclusión de periodos inactivos.
- **Búsqueda local bilingüe** de 542 recursos con normalización de acentos, ranking y filtros por tipo, módulo, dificultad y track.
- **Paleta `Ctrl+K`** con resultados rápidos, navegación por teclado y enlace a la búsqueda completa.
- **Contenido relacionado** en lecciones, ejercicios, retos y referencia.
- **Recomendaciones de continuidad** que incluyen retos y respetan prerrequisitos.
- **Restauración** de borrador, resultado por requisito, progreso, tema, idioma, viewport y última ruta.
- **Reinicio de ejercicio** y **reinicio de curso** con confirmación, opciones de borradores y preferencias.
- **Ajustes** con idioma, tema, tema del editor, estado del almacenamiento, matriz de funciones y zona de riesgo.
- **Sistema de diseño** documentado en [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md), con tokens, componentes, estados y reglas de accesibilidad.
- **Contraste AA automatizado**: 29 pares de texto verificados con `npm run contrast`.
- **Auditorías de interfaz y seguridad** con páginas locales reproducibles y Lighthouse en rutas clave.
- **Foco y ARIA reforzados**: skip link funcional, foco del editor/workspace, IDs únicos de autocompletado y cierre accesible de toasts/paleta.
- **Comparación con la solución** en dos columnas, después de mostrarla.

Limitaciones de la release: no hay glosario independiente; Firefox/Safari, lector de pantalla físico y desconexión física de red no están verificados. La operación offline sí se comprobó bloqueando todos los hosts externos y permitiendo solo `127.0.0.1`.

---

## Requisitos

| Componente | Requisito |
|---|---|
| Sistema | Windows 10/11 (objetivo principal); otros sistemas con Node 20+ |
| Runtime | **Node.js 20+** (recomendado) o **Python 3.10+** como alternativa |
| Navegador | Chromium/Edge/Chrome recientes; Firefox está previsto pero aún no se ha probado |
| Internet | Solo para obtener la carpeta. La aplicación no lo necesita |
| Dependencias | **Ninguna** (`npm install` no es necesario) |

Comprobado en el equipo de desarrollo: Windows, Node v22.19.0, npm 10.2.5, Python 3.13.7, Chrome/Edge recientes.

---

## Arranque

1. Abre la carpeta `CSS_Learning_Studio`.
2. Haz doble clic en `start.bat`.
3. Se inicia un servidor local en `http://127.0.0.1:4173` (o el siguiente puerto libre) y se abre el navegador.

Manual con Node:

```powershell
cd "$env:USERPROFILE\Desktop\CSS_Learning_Studio"
node server/serve.mjs
```

Para no abrir el navegador automáticamente:

```powershell
node server/serve.mjs --no-open
```

Alternativa sin Node:

```powershell
cd "$env:USERPROFILE\Desktop\CSS_Learning_Studio"
python -m http.server 4173 --bind 127.0.0.1
```

Después abre `http://127.0.0.1:4173`.

> No abras `index.html` con doble clic (`file://`): los módulos ES, la carga de contenido y el almacenamiento fiable requieren un origen HTTP local.

### Clonar desde GitHub

```bash
git clone https://github.com/TU_USUARIO/css-learning-studio.git
cd css-learning-studio
```

En Windows, después ejecuta `start.bat`. No hace falta `npm install`: el proyecto no tiene dependencias.

---

## Uso

- **Inicio:** progreso del contenido disponible, siguiente paso, actividad y estadísticas.
- **Curso:** módulos y lecciones con prerrequisitos, estados, progreso de lectura y páginas de módulo.
- **Buscar:** abre `#/search` o pulsa `Ctrl+K`; escribe en español o inglés y filtra los resultados.
- **Referencia:** abre `#/reference`, busca por nombre y filtra por tipo, categoría o estado.
- **Ejercicios:** abre el simulador; escribe CSS, `Ejecutar` actualiza la vista previa y `Comprobar` evalúa.
- **Retos:** abre `#/challenges`, filtra por track/dificultad/estado y edita HTML + CSS; `Comprobar reto` evalúa los requisitos y la checklist guarda la entrega.
- **Lección:** lee, prueba la demo, responde la comprobación y marca la lección como completada.
- **Progreso:** lecciones, ejercicios, retos, intentos, tiempo activo, rachas, borradores y desglose por módulo.
- **Ajustes:** idioma, tema, tema del editor, salud/cuota del almacenamiento, respaldos JSON y reinicio de curso.

Atajos actuales:

| Atajo | Acción |
|---|---|
| `Ctrl+Enter` | Ejecutar la vista previa |
| `Ctrl+Shift+Enter` | Comprobar el ejercicio |
| `Ctrl+S` | Guardar el borrador |
| `Ctrl+F` / `Ctrl+H` | Buscar / buscar y reemplazar |
| `Ctrl+Espacio` | Abrir sugerencias de autocompletado |
| `Ctrl+Shift+F` | Formatear CSS |
| `Tab` / `Shift+Tab` | Indentar / desindentar |
| `Enter` | Autoindentar y abrir bloque |

`Ctrl+K` abre la búsqueda rápida; dentro de la paleta, `↑`/`↓` mueven la selección, `Enter` abre y `Esc` cierra.

---

## Pruebas

```powershell
npm test           # 81 pruebas unitarias (node --test)
npm run validate   # esquema, IDs, bilingüismo, checks y enlaces internos
npm run index      # regenera content/generated/search-index.json
npm run stats      # totales por módulo, familia, dificultad, ejercicios y retos
npm run coverage   # lecciones sin ejercicios, retos, duplicados y enlaces rotos
npm run offline    # auditoría estática de recursos externos
npm run contrast   # 29 pares de contraste WCAG AA
```

Con el servidor local en marcha, abre `tests/browser/runner.html` para los 34 fixtures del motor, `tests/browser/exercises.html` para verificar solución y starter, `tests/browser/challenges.html` para verificar los 26 retos, `tests/browser/audit.html` para la auditoría responsive/ARIA y `tests/browser/security.html` para sandbox, CSP y resiliencia. El verificador de ejercicios acepta `?from=11&to=19`; el de retos, `?from=1&to=26`.

Resultados de release (28/11/2026): **81/81 unitarias**, **34/34 fixtures**, **224/224 ejercicios**, **26/26 retos**, **29/29 pares de contraste**, validación **28/84/224/26/180**, índice de **542 recursos**, auditoría de interfaz **43/43**, seguridad/resiliencia **12/12**, Lighthouse **1.0 en 7 rutas**, instalación limpia y evaluación **5/5** con hosts externos bloqueados.

El detalle está en [`reports/PHASE1_TEST_REPORT.md`](reports/PHASE1_TEST_REPORT.md), [`reports/PHASE2_TEST_REPORT.md`](reports/PHASE2_TEST_REPORT.md), [`reports/PHASE3_TEST_REPORT.md`](reports/PHASE3_TEST_REPORT.md), [`reports/PHASE4_TEST_REPORT.md`](reports/PHASE4_TEST_REPORT.md), [`reports/PHASE5_TEST_REPORT.md`](reports/PHASE5_TEST_REPORT.md), [`reports/PHASE6_TEST_REPORT.md`](reports/PHASE6_TEST_REPORT.md), [`reports/PHASE7_TEST_REPORT.md`](reports/PHASE7_TEST_REPORT.md), [`reports/PHASE8_TEST_REPORT.md`](reports/PHASE8_TEST_REPORT.md), [`reports/PHASE9_TEST_REPORT.md`](reports/PHASE9_TEST_REPORT.md), [`reports/PHASE10_TEST_REPORT.md`](reports/PHASE10_TEST_REPORT.md), [`reports/PHASE11_TEST_REPORT.md`](reports/PHASE11_TEST_REPORT.md), [`reports/PHASE12_TEST_REPORT.md`](reports/PHASE12_TEST_REPORT.md) y [`reports/PHASE13_TEST_REPORT.md`](reports/PHASE13_TEST_REPORT.md).

---

## Privacidad y datos

- Todo el progreso se guarda **en tu navegador** (IndexedDB; preferencias en localStorage).
- Los respaldos JSON se crean y leen localmente; no se suben a ningún servidor.
- Sin cuentas, servidores remotos, telemetría ni analítica.
- El servidor local solo sirve archivos del proyecto, escucha en `127.0.0.1` y no permite salir de la carpeta.
- El HTML/CSS del estudiante se renderiza en iframes aislados; no se ejecuta JavaScript del alumno.
- La vista previa visible usa `sandbox=""`; la evaluación usa `allow-same-origin` sin `allow-scripts` y CSP estricta.
- Puedes borrar el progreso desde Ajustes → Reiniciar curso.

---

## Estructura del proyecto

```text
CSS_Learning_Studio/
├── .gitignore                              # exclusiones para Git
├── CSS_Learning_Studio_Master_Prompt.md   # encargo original
├── PROJECT_PLAN.md                        # memoria autoritativa y fases
├── ARCHITECTURE.md                        # arquitectura y seguridad
├── CONTENT_GUIDELINES.md                  # autoría de contenido
├── TESTING.md                             # estrategia y resultados de pruebas
├── CHANGELOG.md                           # cambios por fase
├── RELEASE_NOTES.md                       # notas y verificación de la release
├── DESIGN_SYSTEM.md                       # tokens y componentes
├── index.html                             # shell de la SPA
├── start.bat                              # lanzador Windows
├── package.json                           # scripts; sin dependencias
├── server/serve.mjs                       # servidor estático loopback
├── app/                                   # código de la aplicación
├── content/                               # currículo, ejercicios, retos, referencia, índice y manifiesto
├── assets/                                # iconos y figuras locales
├── tools/                                 # validación, offline y contraste
├── tests/unit/                            # pruebas node:test
├── tests/browser/                         # fixtures, ejercicios, retos, interfaz y seguridad
└── reports/                               # capturas e informes de verificación
```

---

## Documentación

| Documento | Contenido |
|---|---|
| [`PROJECT_PLAN.md`](PROJECT_PLAN.md) | Visión, decisiones, currículo, fases, estado y siguientes pasos |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | Componentes, modelos de datos, evaluación, seguridad, ADR |
| [`CONTENT_GUIDELINES.md`](CONTENT_GUIDELINES.md) | Cómo escribir lecciones, ejercicios, retos y referencia |
| [`TESTING.md`](TESTING.md) | Pruebas unitarias, navegador, matriz manual y puertas de calidad |
| [`CHANGELOG.md`](CHANGELOG.md) | Historial de cambios por fase |
| [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md) | Tokens, componentes, estados y accesibilidad |
| [`RELEASE_NOTES.md`](RELEASE_NOTES.md) | Contenido, funciones, verificación y limitaciones de la release |
| [`reports/PHASE1_TEST_REPORT.md`](reports/PHASE1_TEST_REPORT.md) | Resultados reales de la Fase 1 |
| [`reports/PHASE2_TEST_REPORT.md`](reports/PHASE2_TEST_REPORT.md) | Resultados reales de la Fase 2 |
| [`reports/PHASE3_TEST_REPORT.md`](reports/PHASE3_TEST_REPORT.md) | Resultados reales de la Fase 3 |
| [`reports/PHASE4_TEST_REPORT.md`](reports/PHASE4_TEST_REPORT.md) | Resultados reales de la Fase 4 |
| [`reports/PHASE5_TEST_REPORT.md`](reports/PHASE5_TEST_REPORT.md) | Resultados reales de la Fase 5 |
| [`reports/PHASE6_TEST_REPORT.md`](reports/PHASE6_TEST_REPORT.md) | Resultados reales de la Fase 6 |
| [`reports/PHASE7_TEST_REPORT.md`](reports/PHASE7_TEST_REPORT.md) | Resultados reales de la Fase 7 |
| [`reports/PHASE8_TEST_REPORT.md`](reports/PHASE8_TEST_REPORT.md) | Resultados reales de la Fase 8 |
| [`reports/PHASE9_TEST_REPORT.md`](reports/PHASE9_TEST_REPORT.md) | Resultados reales de la Fase 9 |
| [`reports/PHASE10_TEST_REPORT.md`](reports/PHASE10_TEST_REPORT.md) | Resultados reales de la Fase 10 |
| [`reports/PHASE11_TEST_REPORT.md`](reports/PHASE11_TEST_REPORT.md) | Resultados reales de la Fase 11 |
| [`reports/PHASE12_TEST_REPORT.md`](reports/PHASE12_TEST_REPORT.md) | Resultados reales de la Fase 12 |
| [`reports/PHASE13_TEST_REPORT.md`](reports/PHASE13_TEST_REPORT.md) | Verificación final y release |

---

## Publicar en GitHub

### 1. Preparar el repositorio

- Revisa que no haya credenciales, datos personales ni respaldos JSON incluidos.
- Conserva `.gitignore`: excluye `node_modules`, logs, archivos temporales y respaldos locales.
- Decide la licencia del proyecto y añade un archivo `LICENSE` antes de publicarlo como open source.
- Actualiza `TU_USUARIO` y el nombre del repositorio en los comandos de este README.

### 2. Crear el repositorio en GitHub

1. Abre <https://github.com/new>.
2. Nombre recomendado: `css-learning-studio`.
3. No inicialices el repositorio con README, `.gitignore` ni LICENSE si ya vas a subir los archivos locales.
4. Elige visibilidad pública o privada.

Descripción sugerida: **Plataforma local-first bilingüe para aprender CSS con 224 ejercicios, 26 retos, búsqueda y respaldos locales.**

Topics sugeridos: `css`, `education`, `javascript`, `indexeddb`, `local-first`, `accessibility`, `spanish`.

### 3. Subir la release 1.0.0

Desde la carpeta del proyecto:

```bash
git init
git add .
git commit -m "Release 1.0.0"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/css-learning-studio.git
git push -u origin main
```

Crear la etiqueta de release:

```bash
git tag -a v1.0.0 -m "CSS Learning Studio 1.0.0"
git push origin v1.0.0
```

En GitHub, abre **Releases → New release** y selecciona la etiqueta `v1.0.0`. Puedes copiar el resumen de [`RELEASE_NOTES.md`](RELEASE_NOTES.md).

### 4. Verificar una clonación limpia

```bash
git clone https://github.com/TU_USUARIO/css-learning-studio.git
cd css-learning-studio
npm test
npm run validate
npm run coverage
npm run offline
npm run contrast
```

Después inicia `start.bat` y comprueba curso, búsqueda y un ejercicio.

### 5. Integración continua opcional

GitHub Actions puede ejecutar estas puertas en cada `push` y `pull_request`:

```yaml
name: quality
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm test
      - run: npm run validate
      - run: npm run index
      - run: npm run coverage
      - run: npm run offline
      - run: npm run contrast
```

Guarda el archivo como `.github/workflows/quality.yml`.

### GitHub Pages

No es necesario para usar la aplicación. El medio recomendado es el servidor local `start.bat`, porque añade CSP, `nosniff`, `no-referrer`, protección de rutas y escucha loopback. Si se publica en GitHub Pages, funcionará como demo estática, pero no heredará esas cabeceras del servidor Node.

---

## Contribuir

- Mantén el proyecto sin dependencias de runtime, CDN, fuentes o APIs remotas.
- Añade todo texto visible en español e inglés.
- Edita el contenido en `content/`, no dentro de las vistas.
- Ejecuta `npm test`, `npm run validate`, `npm run index`, `npm run coverage`, `npm run offline` y `npm run contrast`.
- Para cambios de evaluador o interfaz, ejecuta también los arneses de `tests/browser/`.
- No incluyas datos de usuario, respaldos JSON ni capturas con información privada.

## Seguridad

La aplicación no tiene backend ni cuentas. Para reportar una vulnerabilidad, usa **GitHub → Security → Advisories → Report a vulnerability** de forma privada; no publiques exploits ni datos personales en issues públicos.

## Licencia y terceros

- **Licencia pendiente de elección.** Este repositorio no incluye un archivo `LICENSE`; añade la licencia que quieras conceder antes de presentarlo como open source.
- Código y contenido originales de este proyecto.
- Sin dependencias de runtime ni recursos externos.
- Si en el futuro se vendoriza una biblioteca para desarrollo, se documentará su licencia en `THIRD_PARTY_NOTICES.md`.
- Las fuentes de referencia (W3C, MDN) se consultan durante la autoría; no se incluyen ni se cargan en tiempo de ejecución.

---

## Estado

| Fase | Estado |
|---|---|
| 0 — Inspección y definición | **Completada** |
| 1 — Base funcional | **Completada** |
| 2 — Sistema de diseño y shell responsive | **Completada** |
| 3 — Motor de curso y experiencia de lección | **Completada** |
| 4 — Mejoras del simulador/editor | **Completada** |
| 5 — Motor de ejercicios | **Completada** |
| 6 — Currículo inicial | **Completada** |
| 7 — Currículo avanzado y referencia | **Completada** |
| 8 — Producción de 200+ ejercicios | **Completada** |
| 9 — Retos y mini-proyectos | **Completada** |
| 10 — Persistencia y progreso reforzados | **Completada** |
| 11 — Búsqueda, navegación y recomendaciones | **Completada** |
| 12 — Calidad, accesibilidad y seguridad | **Completada** |
| 13 — Verificación final y release | **Completada** |

**CSS Learning Studio 1.0.0 está listo para usar.**
