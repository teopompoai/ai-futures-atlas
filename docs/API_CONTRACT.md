# API Contract (REST mínimo) — AI Futures Atlas

## Compatibilidad con GitHub Pages (nota obligatoria)
GitHub Pages es **estático**; por lo tanto, rutas `/api/*` de Next.js **no viven ahí**.

Estrategia:
1. **Demo en Pages**: usar `local-json` (seed + simulación en cliente).
2. **Backend real (deploy alterno)**: exponer este contrato REST en Vercel/Render/Fly/infra propia.
3. El frontend selecciona modo por configuración (`NEXT_PUBLIC_API_MODE=local|remote`).

Para Pages, configurar `next.config` con `output: 'export'`, `images.unoptimized` y `basePath`/`assetPrefix` según repo.

---

## Convenciones generales
- `Content-Type: application/json`
- Errores en formato uniforme:

```json
{
  "error": {
    "code": "INVALID_REQUEST",
    "message": "Descripción breve",
    "details": []
  }
}
```

- Códigos sugeridos: `200`, `400`, `404`, `422`, `500`.

---

## 1) POST /api/scenarios/generate
Genera un escenario candidato (nodos + aristas) a partir de prompt y contexto.

### Request (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["prompt", "horizons", "maxNodes", "variables"],
  "properties": {
    "prompt": { "type": "string", "minLength": 10 },
    "horizons": {
      "type": "array",
      "items": { "enum": [2030, 2035, 2045] },
      "minItems": 1
    },
    "maxNodes": { "type": "integer", "minimum": 5, "maximum": 80 },
    "style": { "type": "string", "enum": ["balanced", "optimistic", "pessimistic"], "default": "balanced" },
    "variables": {
      "type": "object",
      "required": ["regulation", "compute", "adoption", "geopolitics", "energy"],
      "properties": {
        "regulation": { "type": "number", "minimum": -1, "maximum": 1 },
        "compute": { "type": "number", "minimum": -1, "maximum": 1 },
        "adoption": { "type": "number", "minimum": -1, "maximum": 1 },
        "geopolitics": { "type": "number", "minimum": -1, "maximum": 1 },
        "energy": { "type": "number", "minimum": -1, "maximum": 1 }
      }
    }
  }
}
```

### Response 200 (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["scenarioId", "nodes", "edges", "meta"],
  "properties": {
    "scenarioId": { "type": "string" },
    "nodes": { "type": "array", "items": { "type": "object" } },
    "edges": { "type": "array", "items": { "type": "object" } },
    "meta": {
      "type": "object",
      "required": ["generatedAt", "modelVersion"],
      "properties": {
        "generatedAt": { "type": "string", "format": "date-time" },
        "modelVersion": { "type": "string" },
        "warnings": { "type": "array", "items": { "type": "string" } }
      }
    }
  }
}
```

---

## 2) POST /api/simulations/run
Ejecuta simulación sobre un escenario existente o embebido en payload.

### Request (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["variables", "iterations"],
  "properties": {
    "scenarioId": { "type": "string" },
    "scenario": {
      "type": "object",
      "properties": {
        "nodes": { "type": "array", "items": { "type": "object" } },
        "edges": { "type": "array", "items": { "type": "object" } }
      }
    },
    "variables": {
      "type": "object",
      "required": ["regulation", "compute", "adoption", "geopolitics", "energy"],
      "properties": {
        "regulation": { "type": "number", "minimum": -1, "maximum": 1 },
        "compute": { "type": "number", "minimum": -1, "maximum": 1 },
        "adoption": { "type": "number", "minimum": -1, "maximum": 1 },
        "geopolitics": { "type": "number", "minimum": -1, "maximum": 1 },
        "energy": { "type": "number", "minimum": -1, "maximum": 1 }
      }
    },
    "iterations": { "type": "integer", "minimum": 1, "maximum": 1000 },
    "seed": { "type": "integer" }
  },
  "allOf": [
    {
      "anyOf": [
        { "required": ["scenarioId"] },
        { "required": ["scenario"] }
      ]
    }
  ]
}
```

### Response 200 (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["runId", "scenarioId", "summary", "nodeProbabilities", "paths"],
  "properties": {
    "runId": { "type": "string" },
    "scenarioId": { "type": "string" },
    "summary": {
      "type": "object",
      "required": ["topOutcomes", "criticalDrivers"],
      "properties": {
        "topOutcomes": { "type": "array", "items": { "type": "string" } },
        "criticalDrivers": { "type": "array", "items": { "type": "string" } }
      }
    },
    "nodeProbabilities": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["nodeId", "base", "adjusted"],
        "properties": {
          "nodeId": { "type": "string" },
          "base": { "type": "number" },
          "adjusted": { "type": "number" },
          "delta": { "type": "number" }
        }
      }
    },
    "paths": {
      "type": "array",
      "items": {
        "type": "object",
        "required": ["pathId", "nodeIds", "probability"],
        "properties": {
          "pathId": { "type": "string" },
          "nodeIds": { "type": "array", "items": { "type": "string" } },
          "probability": { "type": "number" }
        }
      }
    }
  }
}
```

---

## 3) GET /api/scenarios/seed
Retorna el escenario semilla para bootstrap de UI/demo.

### Response 200 (JSON Schema)
```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["version", "nodes", "edges"],
  "properties": {
    "version": { "type": "string" },
    "nodes": { "type": "array", "items": { "type": "object" } },
    "edges": { "type": "array", "items": { "type": "object" } },
    "meta": { "type": "object" }
  }
}
```

---

## Implementación por entorno
- **Pages**: `GET /api/scenarios/seed` se reemplaza por lectura local de `data/scenarios/seed.scenarios.json`; `POST` se resuelve en cliente.
- **Backend real**: endpoints REST expuestos y conectados a repositorio Prisma/PostgreSQL.
- En ambos casos se mantiene la misma forma de datos para evitar divergencia entre demo y producción.