# Roadmap — AI Futures Atlas

## Fase 1 — Arquitectura y contratos (actual)
**Objetivo:** dejar base técnica y semántica cerrada para construir rápido sin retrabajo.

**Entregables:**
- `docs/ARCHITECTURE.md`
- `docs/SCENARIO_MODEL.md`
- `docs/API_CONTRACT.md`
- `data/scenarios/seed.scenarios.json`
- `data/lore/references.json`

**Criterio de salida:**
- Modelo de nodos/aristas definido.
- Variables globales y fórmula de ajuste de probabilidades documentadas.
- Contratos REST con schemas request/response listos.

---

## Fase 2 — UI interactiva base (MVP visual)
**Objetivo:** navegar el grafo y visualizar implicaciones por horizonte (2030/2035/2045).

**Trabajo:**
- Integración de React Flow con custom node cards.
- Panel lateral de detalle de nodo/arista.
- Filtros por horizonte, tipo y nivel de incertidumbre.
- Carga de seed JSON en cliente.

**Criterio de salida:**
- Usuario puede explorar escenarios y relaciones sin backend.

---

## Fase 3 — Simulación local en cliente
**Objetivo:** ejecutar simulación de probabilidades en modo local-json.

**Trabajo:**
- Implementar motor de propagación (iterativo por aristas + variables globales).
- Inputs globales: regulación, compute, adopción, geopolítica, energía.
- Visualización de rutas más probables y nodos críticos.

**Criterio de salida:**
- Botón “Simular” produce resultados reproducibles y trazables.

---

## Fase 4 — Pages static export (obligatoria)
**Objetivo:** desplegar demo funcional en GitHub Pages.

**Trabajo:**
- Configurar `next.config` con:
  - `output: 'export'`
  - `images.unoptimized: true`
  - `basePath`/`assetPrefix` para nombre de repositorio
- Ajustar rutas de assets y fetch local de JSON.
- Pipeline CI para build/export y publicación en Pages.

**Criterio de salida:**
- Demo navegable en URL de GitHub Pages.
- Sin dependencia de `/api` en runtime de Pages.

---

## Fase 5 — Backend real + persistencia
**Objetivo:** habilitar generación/simulación vía API y almacenamiento durable.

**Trabajo:**
- Implementar endpoints:
  - `POST /api/scenarios/generate`
  - `POST /api/simulations/run`
  - `GET /api/scenarios/seed`
- Repositorio con Prisma/PostgreSQL.
- Versionado de escenarios y registro de ejecuciones.

**Criterio de salida:**
- API cumple contratos y soporta escenarios persistentes multiusuario.

---

## Fase 6 — Hardening y calidad
**Objetivo:** llevar la app a estado productivo.

**Trabajo:**
- Tests unitarios del motor de simulación.
- Tests de contrato API.
- Observabilidad básica (errores, métricas de uso).
- Control de calidad de contenido narrativo y balance de probabilidades.

**Criterio de salida:**
- Build estable, contratos validados, métricas mínimas operativas.

---

## Dependencias y riesgos de ejecución
- **Pages estático** limita ejecución server-side; requiere modo local robusto.
- Balancear realismo de simulación vs. simplicidad para UX.
- Si se usa LLM para generación de escenarios, se necesita moderación y validación estructural antes de persistir.

## Hitos sugeridos
- H1: Fases 1-2 completadas.
- H2: Fase 3 + Fase 4 (demo pública en Pages).
- H3: Fase 5 (backend real y persistencia).
- H4: Fase 6 (productización).