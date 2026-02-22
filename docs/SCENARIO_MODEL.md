# Modelo de Escenario — AI Futures Atlas

## 1) Entidades principales

## `ScenarioNode`
Nodo del grafo que representa un driver, evento, política, tecnología o estado de mundo.

Campos:
- `id: string` (único)
- `title: string`
- `type: 'driver' | 'tech' | 'policy' | 'social' | 'risk' | 'outcome'`
- `horizon: 2030 | 2035 | 2045`
- `summary: string`
- `baseProbability: number` (0..1)
- `uncertainty: number` (0..1)
- `impact: { economy: number; governance: number; society: number; security: number; sustainability: number }` (cada valor -1..1)
- `tags: string[]`

## `ScenarioEdge`
Relación causal o de modulación entre nodos.

Campos:
- `id: string` (único)
- `source: string` (id nodo origen)
- `target: string` (id nodo destino)
- `relationType: 'enables' | 'accelerates' | 'inhibits' | 'shifts' | 'depends_on'`
- `weight: number` (-1..1)
- `lagYears: number` (0..15)
- `conditions?: Condition[]`

## `Condition`
Condición opcional para activar una arista.

Campos:
- `variable: 'regulation' | 'compute' | 'adoption' | 'geopolitics' | 'energy'`
- `operator: '>' | '>=' | '<' | '<='`
- `value: number` (-1..1)

---

## 2) Variables globales de simulación

Escala común: **-1..1**
- `regulation`: -1 desregulación, +1 regulación estricta/coordinada
- `compute`: -1 escasez de cómputo, +1 abundancia de cómputo
- `adoption`: -1 adopción lenta, +1 adopción masiva
- `geopolitics`: -1 cooperación alta, +1 fragmentación/conflicto
- `energy`: -1 energía escasa/cara, +1 energía abundante/limpia

---

## 3) Regla de ajuste de probabilidad

Para cada nodo `n`:

```txt
p_adj(n) = clamp(
  p_base(n)
  + Σ (edge.weight * p(source) * edgeActivation)
  + variableEffect(n),
  0,
  1
)
```

Donde:
- `edgeActivation = 1` si se cumplen condiciones de la arista; en caso contrario `0`.
- `variableEffect(n)` se calcula con sensibilidad por nodo.

Sensibilidades sugeridas por variable (por nodo):
- `sensitivity.regulation`
- `sensitivity.compute`
- `sensitivity.adoption`
- `sensitivity.geopolitics`
- `sensitivity.energy`

Fórmula:

```txt
variableEffect(n) =
  regulation   * sensitivity.regulation +
  compute      * sensitivity.compute +
  adoption     * sensitivity.adoption +
  geopolitics  * sensitivity.geopolitics +
  energy       * sensitivity.energy
```

**Recomendación:** limitar `variableEffect` a `[-0.25, 0.25]` para evitar inestabilidad.

---

## 4) Ejemplo concreto de nodo y arista

```json
{
  "id": "n11",
  "title": "Laboratorios autónomos de I+D",
  "type": "tech",
  "horizon": 2035,
  "summary": "Sistemas IA diseñan y validan hipótesis científicas con mínima intervención humana.",
  "baseProbability": 0.46,
  "uncertainty": 0.34,
  "impact": {
    "economy": 0.8,
    "governance": 0.2,
    "society": 0.3,
    "security": 0.4,
    "sustainability": 0.5
  },
  "tags": ["science", "automation", "innovation"]
}
```

```json
{
  "id": "e14",
  "source": "n6",
  "target": "n11",
  "relationType": "enables",
  "weight": 0.41,
  "lagYears": 3,
  "conditions": [
    { "variable": "compute", "operator": ">=", "value": 0.2 }
  ]
}
```

---

## 5) Reglas de validación
- IDs únicos para nodos y aristas.
- `source` y `target` deben existir.
- No permitir self-loop salvo justificación explícita.
- `horizon` obligatorio y restringido a `2030 | 2035 | 2045`.
- `baseProbability`, `uncertainty` dentro de `0..1`.
- `weight` en `-1..1`.
- Grafo preferentemente acíclico por horizonte; ciclos permitidos solo con `lagYears > 0`.

---

## 6) Tipos TypeScript de referencia

```ts
export type Horizon = 2030 | 2035 | 2045;

export type GlobalVariable =
  | 'regulation'
  | 'compute'
  | 'adoption'
  | 'geopolitics'
  | 'energy';

export interface ScenarioNode {
  id: string;
  title: string;
  type: 'driver' | 'tech' | 'policy' | 'social' | 'risk' | 'outcome';
  horizon: Horizon;
  summary: string;
  baseProbability: number;
  uncertainty: number;
  impact: {
    economy: number;
    governance: number;
    society: number;
    security: number;
    sustainability: number;
  };
  tags: string[];
}

export interface Condition {
  variable: GlobalVariable;
  operator: '>' | '>=' | '<' | '<=';
  value: number;
}

export interface ScenarioEdge {
  id: string;
  source: string;
  target: string;
  relationType: 'enables' | 'accelerates' | 'inhibits' | 'shifts' | 'depends_on';
  weight: number;
  lagYears: number;
  conditions?: Condition[];
}
```