const scenarioPath = './data/scenarios/seed.scenarios.json';
const referencesPath = './data/lore/references.json';

const slidersConfig = [
  { key: 'regulation', label: 'Regulation' },
  { key: 'compute', label: 'Compute' },
  { key: 'adoption', label: 'Adoption' },
  { key: 'geopolitics', label: 'Geopolitics' },
  { key: 'energy', label: 'Energy' }
];

const state = {
  data: null,
  refs: null,
  selectedNodeId: null,
  sliders: { regulation: 0, compute: 0, adoption: 0, geopolitics: 0, energy: 0 },
  visibleHorizons: new Set([2030, 2035, 2045]),
  adjustedById: {}
};

const clamp01 = (v) => Math.max(0, Math.min(1, v));

init();

async function init() {
  try {
    const [scenarioRes, refsRes] = await Promise.all([fetch(scenarioPath), fetch(referencesPath)]);
    state.data = await scenarioRes.json();
    state.refs = await refsRes.json();

    createSliders();
    setupHorizonFilters();
    document.getElementById('simulateBtn').addEventListener('click', simulate);

    seedBaseline();
    renderGraph();
    updateMeta();

    window.addEventListener('resize', () => {
      renderGraph();
      if (state.selectedNodeId) renderDetails(state.selectedNodeId);
    });
  } catch (err) {
    console.error(err);
    document.getElementById('graphContainer').textContent =
      'No se pudo cargar data. Sirve el proyecto con HTTP (ej. python -m http.server).';
  }
}

function seedBaseline() {
  const adjusted = {};
  for (const n of state.data.nodes) adjusted[n.id] = n.baseProbability;
  state.adjustedById = adjusted;
}

function createSliders() {
  const root = document.getElementById('sliders');
  root.innerHTML = '';

  slidersConfig.forEach(({ key, label }) => {
    const row = document.createElement('div');
    row.className = 'slider-row';
    row.innerHTML = `
      <div class="label-line"><span>${label}</span><strong id="v-${key}">0.00</strong></div>
      <input type="range" min="-1" max="1" step="0.01" value="0" data-key="${key}" />
    `;
    const input = row.querySelector('input');
    input.addEventListener('input', (e) => {
      const k = e.target.dataset.key;
      const val = Number(e.target.value);
      state.sliders[k] = val;
      document.getElementById(`v-${k}`).textContent = val.toFixed(2);
    });
    root.appendChild(row);
  });
}

function setupHorizonFilters() {
  const checks = document.querySelectorAll('.horizon-filters input[type="checkbox"]');
  checks.forEach((c) => {
    c.addEventListener('change', () => {
      const h = Number(c.value);
      if (c.checked) state.visibleHorizons.add(h);
      else state.visibleHorizons.delete(h);
      renderGraph();
      updateMeta();
    });
  });
}

function conditionSatisfied(condition, sliders) {
  if (!condition) return true;
  const current = sliders[condition.variable] ?? 0;
  switch (condition.operator) {
    case '>=': return current >= condition.value;
    case '<=': return current <= condition.value;
    case '>': return current > condition.value;
    case '<': return current < condition.value;
    case '==': return current === condition.value;
    default: return true;
  }
}

function simulate() {
  const nodes = state.data.nodes;
  const edges = state.data.edges;

  const byHorizon = [...nodes].sort((a, b) => a.horizon - b.horizon);
  const previous = {};

  byHorizon.forEach((node) => {
    const sens = node.sensitivity || {};
    let delta = 0;

    slidersConfig.forEach(({ key }) => {
      delta += (sens[key] || 0) * (state.sliders[key] || 0);
    });

    const incoming = edges.filter((e) => e.target === node.id);
    let edgeDelta = 0;
    incoming.forEach((e) => {
      const condOk = !e.conditions || e.conditions.every((c) => conditionSatisfied(c, state.sliders));
      if (!condOk) return;
      const sourceProb = previous[e.source] ?? state.data.nodes.find((n) => n.id === e.source)?.baseProbability ?? 0.5;
      edgeDelta += e.weight * (sourceProb - 0.5);
    });

    const adjusted = clamp01(node.baseProbability + delta * 0.35 + edgeDelta * 0.55);
    previous[node.id] = adjusted;
  });

  state.adjustedById = previous;
  renderGraph();
  if (state.selectedNodeId) renderDetails(state.selectedNodeId);
}

function renderGraph() {
  const container = document.getElementById('graphContainer');
  container.innerHTML = '';

  const nodes = state.data.nodes.filter((n) => state.visibleHorizons.has(n.horizon));
  const visibleIds = new Set(nodes.map((n) => n.id));
  const edges = state.data.edges.filter((e) => visibleIds.has(e.source) && visibleIds.has(e.target));

  const virtualPresent = {
    id: 'present',
    title: 'Presente (2026)',
    horizon: 2026,
    summary: 'Nodo de arranque del mapa. Desde aquí se observan ramas 2030, 2035 y 2045.',
    baseProbability: 1,
    impact: { economy: 0, governance: 0, society: 0, security: 0, sustainability: 0 },
    tags: ['inicio']
  };

  const horizonOrder = [2026, 2030, 2035, 2045].filter((h) => h === 2026 || state.visibleHorizons.has(h));
  const byHorizon = new Map(horizonOrder.map((h) => [h, []]));
  byHorizon.get(2026).push(virtualPresent);
  nodes.forEach((n) => byHorizon.get(n.horizon)?.push(n));

  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  const colGap = isMobile ? 220 : 300;
  const rowGap = isMobile ? 105 : 95;
  const margin = isMobile
    ? { top: 54, left: 52, right: 42, bottom: 44 }
    : { top: 60, left: 70, right: 70, bottom: 60 };
  const maxRows = Math.max(...[...byHorizon.values()].map((arr) => arr.length));
  const minWidth = margin.left + margin.right + colGap * Math.max(1, horizonOrder.length - 1) + (isMobile ? 120 : 180);
  const width = Math.max(minWidth, container.clientWidth || 0);
  const height = margin.top + margin.bottom + rowGap * Math.max(1, maxRows);

  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));

  const positions = {};

  horizonOrder.forEach((h, col) => {
    const list = byHorizon.get(h) || [];
    list.forEach((node, row) => {
      const x = margin.left + col * colGap;
      const y = margin.top + row * rowGap + 40;
      positions[node.id] = { x, y, node };
    });

    const label = document.createElementNS(ns, 'text');
    label.setAttribute('x', String(margin.left + col * colGap - 35));
    label.setAttribute('y', '28');
    label.setAttribute('fill', '#9aa3c7');
    label.setAttribute('font-size', '13');
    label.textContent = h === 2026 ? 'Presente' : String(h);
    svg.appendChild(label);
  });

  const allEdges = [...edges];
  const first2030 = nodes.filter((n) => n.horizon === 2030).map((n) => n.id);
  first2030.forEach((id, idx) => {
    allEdges.push({ id: `entry-${idx}`, source: 'present', target: id, weight: 0, relationType: 'entry' });
  });

  allEdges.forEach((e) => {
    const a = positions[e.source];
    const b = positions[e.target];
    if (!a || !b) return;

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('class', `edge ${e.weight < 0 ? 'negative' : ''}`);
    const c1x = a.x + 90;
    const c1y = a.y;
    const c2x = b.x - 70;
    const c2y = b.y;
    path.setAttribute('d', `M ${a.x + 20} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x - 20} ${b.y}`);
    svg.appendChild(path);
  });

  Object.values(positions).forEach(({ x, y, node }) => {
    const g = document.createElementNS(ns, 'g');
    g.setAttribute('class', `node ${node.id === state.selectedNodeId ? 'selected' : ''}`);
    g.style.cursor = 'pointer';

    const circle = document.createElementNS(ns, 'circle');
    circle.setAttribute('cx', String(x));
    circle.setAttribute('cy', String(y));
    circle.setAttribute('r', '18');

    const title = document.createElementNS(ns, 'text');
    title.setAttribute('x', String(x + 28));
    title.setAttribute('y', String(y - 2));
    title.textContent = node.title.length > 34 ? `${node.title.slice(0, 31)}...` : node.title;

    const prob = node.id === 'present' ? 1 : (state.adjustedById[node.id] ?? node.baseProbability);
    const probLabel = document.createElementNS(ns, 'text');
    probLabel.setAttribute('x', String(x + 28));
    probLabel.setAttribute('y', String(y + 14));
    probLabel.setAttribute('class', 'prob-label');
    probLabel.textContent = `P: ${(prob * 100).toFixed(1)}%`;

    g.addEventListener('click', () => {
      state.selectedNodeId = node.id;
      renderGraph();
      renderDetails(node.id, node.id === 'present' ? node : state.data.nodes.find((n) => n.id === node.id));
    });

    g.appendChild(circle);
    g.appendChild(title);
    g.appendChild(probLabel);
    svg.appendChild(g);
  });

  container.appendChild(svg);
}

function renderDetails(nodeId, providedNode = null) {
  const node = providedNode || state.data.nodes.find((n) => n.id === nodeId);
  if (!node) return;

  const adjusted = state.adjustedById[node.id] ?? node.baseProbability;
  const impact = node.impact || {};
  const tags = node.tags || [];
  const refs = (state.refs?.references || []).slice(0, 3).map((r) => r.themes?.[0]).filter(Boolean);

  document.getElementById('detailsContent').innerHTML = `
    <h3>${node.title}</h3>
    <p>${node.summary || ''}</p>
    <p><strong>Horizonte:</strong> ${node.horizon || 'Presente'}</p>
    <p><strong>Probabilidad base:</strong> ${((node.baseProbability || 0) * 100).toFixed(1)}%</p>
    <p><strong>Probabilidad ajustada:</strong> ${(adjusted * 100).toFixed(1)}%</p>
    <p><strong>Tags:</strong><br/>${tags.map((t) => `<span class="chip">${t}</span>`).join('') || '—'}</p>
    <p><strong>Impacto:</strong></p>
    <ul class="impact-list">
      ${Object.entries(impact).map(([k, v]) => `<li>${k}: ${v}</li>`).join('')}
    </ul>
    <p><strong>Referencia temática:</strong> ${refs.join(' · ') || 'N/A'}</p>
  `;
}

function updateMeta() {
  const visible = state.data.nodes.filter((n) => state.visibleHorizons.has(n.horizon)).length;
  document.getElementById('graphMeta').textContent = `${visible} nodos visibles`;
}
