# Informe final — Release 1.0.0

**Proyecto:** CSS Learning Studio  
**Fecha:** 28 de noviembre de 2026  
**Alcance:** regresión final, instalación limpia, lanzador, operación offline y documentación de release.  
**Estado:** Release 1.0.0 completada y verificada.

---

## 1. Regresión final

| Puerta | Resultado |
|---|---:|
| `npm test` | **81/81** |
| `npm run validate` | **28/84/224/26/180** |
| `npm run index` | **542 entradas** |
| `npm run stats` | 1.029 requisitos de ejercicios; 155 de retos |
| `npm run coverage` | **Passed** |
| `npm run offline` | **127 archivos**, 0 referencias externas |
| `npm run contrast` | **29/29 ≥ 4.5:1** |
| `tests/browser/runner.html` | **34/34 fixtures** |
| `tests/browser/exercises.html` | **224/224 ejercicios** |
| `tests/browser/challenges.html` | **26/26 retos** |
| `tests/browser/audit.html` | **43/43** |
| `tests/browser/security.html` | **12/12** |

Lighthouse se repitió en dashboard, búsqueda, ajustes, lección, ejercicio, reto y referencia: **accesibilidad 1.0, mejores prácticas 1.0 y SEO 1.0** en las siete rutas.

---

## 2. Instalación limpia

Se copió el proyecto completo a una carpeta temporal nueva y se sirvió en `127.0.0.1:4187`.

- La base `cssls` se creó en versión 2.
- Progreso, intentos y borradores iniciales: **0**.
- Ajustes mostró **Versión 1.0.0 · Release**.
- Búsqueda `grid`: **60 de 88 resultados**.
- Ejercicio `ex-m13-l01-01` resuelto con la solución de referencia:
  - **5/5 requisitos** en verde.
  - Estado «Superado».
  - Feedback de éxito visible.
- Consola: **0 errores**.

---

## 3. Lanzador

En la copia limpia se ejecutó:

```bat
start.bat --no-open
```

con `PORT=4188`.

Resultado:

- HTTP **200**.
- Título correcto.
- Cabecera CSP presente.
- Servidor accesible solo en `127.0.0.1`.

No se genera un `.exe`; `start.bat` es el lanzador final.

---

## 4. Offline runtime

Se lanzó Chrome headless con:

```text
--host-resolver-rules="MAP * 0.0.0.0, EXCLUDE 127.0.0.1"
```

Esto bloquea la resolución de todos los hosts externos y permite el servidor local.

### Búsqueda

- Ruta `#/search?q=grid` renderizada.
- Título y H1 correctos.
- **60 de 88 resultados**.
- Texto **Release 1.0** presente.
- **0 recursos externos**.
- **0 excepciones**.

### Evaluación

- Ejercicio `ex-m13-l01-01` cargado desde la copia limpia.
- Solución aplicada mediante el editor.
- Evaluación completada: **5/5 requisitos**.
- Feedback «Ejercicio superado».
- **0 recursos externos**.
- **0 excepciones**.

No se realizó una desconexión física del adaptador de red; la prueba bloquea todos los hosts externos y verifica que la aplicación y el evaluador funcionan solo con loopback.

---

## 5. Contenido final

| Métrica | Total |
|---|---:|
| Módulos | 28 |
| Lecciones | 84 |
| Ejercicios | 224 |
| Retos/mini-proyectos | 26 |
| Referencia | 180 |
| Recursos buscables | 542 |
| Requisitos de ejercicios | 1.029 |
| Requisitos de retos | 155 |
| Pistas de retos | 52 |
| Pasos de checklist | 87 |

Tracks de retos: **8 short / 6 review / 5 multi / 6 project / 1 capstone**.

---

## 6. Documentación final

Actualizados:

- `README.md`
- `PROJECT_PLAN.md`
- `ARCHITECTURE.md`
- `CONTENT_GUIDELINES.md`
- `TESTING.md`
- `CHANGELOG.md`
- `DESIGN_SYSTEM.md`

Creados:

- `RELEASE_NOTES.md`
- `reports/PHASE13_TEST_REPORT.md`

---

## 7. Limitaciones de la release

- Firefox y Safari no están verificados.
- No se ejecutó una prueba con lector de pantalla físico.
- No se realizó desconexión física de red; sí se bloqueó toda resolución externa.
- El tiempo activo es una estimación por ventanas de actividad.
- La búsqueda es léxica local, no semántica ni difusa.
- No hay glosario independiente.
- No se genera `.exe`.

---

## 8. Dictamen

**CSS Learning Studio 1.0.0 cumple los criterios finales:** no hay errores críticos en las vistas comprobadas, no hay navegación rota en las rutas auditadas, las funciones esenciales están implementadas, 224 ejercicios y 26 retos tienen solución/starter verificados, el contenido core está en español e inglés y la operación local/offline aislada funciona.

La release está lista para usar mediante `start.bat`.
