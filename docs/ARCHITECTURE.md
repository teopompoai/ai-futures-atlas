# Arquitectura — AI Futures Atlas (Fase 1)

## 1) Objetivo técnico
Construir una app web interactiva tipo decision tree para explorar futuros de IA, con:
- **UI visual** de nodos/aristas (React Flow).
- **Motor de simulación** reproducible en TypeScript.
- **Capa API** mínima para generación y ejecución de simulaciones.
- **Persistencia dual**: producción con Prisma/PostgreSQL, demo/local con JSON.

---

## 2) Stack y decisiones

### Frontend
- **Next.js (App Router) + TypeScript**
  - Estructura clara por rutas, componentes y server/client boundaries.
  - Tipado fuerte para contratos de escenarios y simulaciones.
- **React Flow**
  - Render de grafos dirigido a decisión interactiva.
  - Buen soporte para custom nodes, edges y layouts incrementales.

### Lógica de dominio
- **Core compartido en TypeScript (`/lib/domain`)**
  - Modelos de `ScenarioNode`, `ScenarioEdge`, `SimulationContext`, `SimulationResult`.
  - Reglas de probabilidad y propagación de efectos separadas de la UI.

### Capa API
- Endpoints REST mínimos:
  - `POST /api/scenarios/generate`
  - `POST /api/simulations/run`
  - `GET /api/scenarios/seed`
- Contrato estable y serializable para poder mover backend sin romper frontend.

### Persistencia
- **Primaria sugerida (deploy backend real): Prisma + PostgreSQL**
  - Versionado de escenarios, auditoría de ejecuciones, escalabilidad y consultas.
- **Fallback demo/local (incluido en repo): JSON files**
  - `data/scenarios/seed.scenarios.json`
  - `data/lore/references.json`
  - Útil para demo estática y desarrollo offline.

---

## 3) Diagrama lógico (capas)

1. **Presentation Layer**
   - Next.js pages/components
   - React Flow canvas
2. **Application Layer**
   - Casos de uso: `generateScenario`, `runSimulation`, `loadSeed`
3. **Domain Layer**
   - Reglas de probabilidad condicionadas por variables globales
4. **Infrastructure Layer**
   - `ScenarioRepository` (interface)
   - `JsonScenarioRepository` (demo/pages)
   - `PrismaScenarioRepository` (backend real)

La UI consume interfaces de aplicación; no depende de Prisma ni del origen de datos.

---

## 4) Deployment explícito en GitHub Pages

### Restricción clave
GitHub Pages sirve contenido estático. No ejecuta rutas `Next.js API` (`/api/*`).

### Configuración recomendada para export estático
`next.config` (ejemplo):

```js
/** @type {import('next').NextConfig} */
const repo = 'ai-futures-atlas';

const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  basePath: process.env.GITHUB_PAGES ? `/${repo}` : '',
  assetPrefix: process.env.GITHUB_PAGES ? `/${repo}/` : '',
};

module.exports = nextConfig;
```

### Estrategia de ejecución en Pages
- En Pages: modo `local-json`.
  - Carga seed desde `data/scenarios/seed.scenarios.json`.
  - Simulación corre en cliente con motor TS (sin backend).
- En deploy alterno (Vercel/Render/Fly/etc.): modo `remote-api`.
  - Mismos contratos REST definidos en `docs/API_CONTRACT.md`.

---

## 5) Estructura de proyecto sugerida

```txt
src/
  app/
    (routes)
    api/                 # solo para deploy con servidor (no Pages)
  components/
    graph/
    simulation/
  lib/
    domain/
      models.ts
      probability.ts
      simulation.ts
    application/
      useCases.ts
    infrastructure/
      repositories/
        scenarioRepository.ts
        jsonScenarioRepository.ts
        prismaScenarioRepository.ts

data/
  scenarios/seed.scenarios.json
  lore/references.json

docs/
  ARCHITECTURE.md
  ROADMAP.md
  SCENARIO_MODEL.md
  API_CONTRACT.md

next.config.js           # output: export, images.unoptimized, basePath/assetPrefix
```

---

## 6) Decisiones técnicas críticas
- Mantener **contratos API y modelos** como fuente única de verdad.
- Diseñar el motor de simulación como librería pura para reutilizarlo en cliente (Pages) y servidor.
- Evitar lock-in de infraestructura mediante repositorio abstracto.
- Priorizar demo pública reproducible en Pages sin perder ruta de escalamiento a backend real.