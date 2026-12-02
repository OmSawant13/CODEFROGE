/*
 * Lesson: Graphs (12 LPA, plan Days 42-47).
 * Adjacency lists and grids as implicit graphs, multi-source BFS, Kahn's topological sort
 * and 2-coloring, border-first DFS, Dijkstra's min-heap vs Bellman-Ford hop limits,
 * Union-Find and Prim's MST.
 */
import { P, arr, grid, graph, vars, text, opts, parseNumber } from './_kit.js';

// Fixed graph layouts in [0..1] for readable GraphView diagrams.
const UNDIR_NODES = ['0', '1', '2', '3', '4'];
const UNDIR_POS = [[0.12, 0.5], [0.4, 0.16], [0.4, 0.84], [0.7, 0.22], [0.88, 0.65]];
const UNDIR_EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [3, 4]];

const DAG_NODES = ['0', '1', '2', '3'];
const DAG_POS = [[0.14, 0.5], [0.46, 0.18], [0.46, 0.82], [0.84, 0.5]];
const DAG_EDGES = [[0, 1], [0, 2], [1, 3], [2, 3]];

const WT_NODES = ['0', '1', '2', '3'];
const WT_POS = [[0.12, 0.5], [0.48, 0.16], [0.48, 0.84], [0.86, 0.5]];
const WT_EDGES = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5]];

// ---------- Day 42 ----------

const BFS_GRAPH_CODE = [
  'q = deque([src]); seen = {src}       # mark seen WHEN PUSHING!',
  'while q:',
  '    u = q.popleft()',
  '    if u == dst: return True',
  '    for v in adj[u]:',
  '        if v not in seen:',
  '            seen.add(v); q.append(v)',
  'return False',
];
function simulateGraphBfs(dst) {
  const adj = Array.from({ length: 5 }, () => []);
  UNDIR_EDGES.forEach(([a, b]) => {
    adj[a].push(b);
    adj[b].push(a);
  });
  const q = [0];
  const seen = new Set([0]);
  const marks = { 0: 'current' };
  const edgeMarks = {};
  const f = [{ line: 0, say: `Start at node 0 looking for node ${dst}. Notice seen.add(0) happens immediately as we enqueue it.`, views: [graph(UNDIR_NODES, UNDIR_EDGES, { label: `graph (target = ${dst})`, pos: UNDIR_POS, marks: { ...marks } }), arr(q, { label: 'queue' })] }];
  let asked = false;
  while (q.length) {
    const u = q.shift();
    marks[u] = 'current';
    if (u === dst) {
      marks[u] = 'new';
      f.push({ line: 3, say: `Popped ${u} == ${dst}: path exists! Return true.`, views: [graph(UNDIR_NODES, UNDIR_EDGES, { label: 'found!', pos: UNDIR_POS, marks: { ...marks }, edgeMarks: { ...edgeMarks } }), text('true')] });
      return f;
    }
    for (const v of adj[u]) {
      if (!seen.has(v)) {
        if (!asked && u === 0 && v === adj[0][0]) {
          asked = true;
          f.push({
            line: 6,
            say: `Neighbor ${v} is unvisited.`,
            views: [graph(UNDIR_NODES, UNDIR_EDGES, { label: 'graph', pos: UNDIR_POS, marks: { ...marks }, edgeMarks: { ...edgeMarks, [`${u}-${v}`]: 'current' } }), arr(q, { label: 'queue' })],
            ask: {
              q: `Should we add ${v} to \`seen\` right now when pushing it, or wait until we pop ${v} later?`,
              options: opts('right now when pushing', 'wait until popping'),
              answer: 'right now when pushing',
              why: 'If you wait until popping, another neighbor in the same wave sees it as unvisited and pushes duplicates into the queue (exponential blowup on grids!).',
            },
          });
        }
        seen.add(v);
        q.push(v);
        marks[v] = 'current';
        edgeMarks[`${u}-${v}`] = 'done';
      }
    }
    marks[u] = 'done';
    f.push({ line: 6, say: `Expanded ${u}: queue is now [${q.join(', ')}].`, views: [graph(UNDIR_NODES, UNDIR_EDGES, { label: 'graph', pos: UNDIR_POS, marks: { ...marks }, edgeMarks: { ...edgeMarks } }), arr(q, { label: 'queue' })] });
  }
  f.push({ line: 7, say: `Queue empty: node ${dst} is unreachable from 0.`, views: [text('false')] });
  return f;
}

// ---------- Day 43 ----------

const ROT_CODE = [
  'q = deque((r, c) for all r,c if grid[r][c] == 2)   # ALL rotten at t=0',
  'minutes = 0',
  'while q and fresh > 0:',
  '    for _ in range(len(q)):                        # one minute wave',
  '        r, c = q.popleft()',
  '        for nr, nc in 4_neighbors: rot(nr, nc)',
  '    minutes += 1',
  'return minutes if fresh == 0 else -1',
];
function simulateRotting() {
  // 0 empty, 1 fresh, 2 rotten
  const g = [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1],
  ];
  const R = 3;
  const C = 3;
  const marksOf = () => {
    const m = {};
    for (let r = 0; r < R; r += 1) {
      for (let c = 0; c < C; c += 1) {
        if (g[r][c] === 2) m[`${r},${c}`] = 'bad';
        else if (g[r][c] === 1) m[`${r},${c}`] = 'new';
        else m[`${r},${c}`] = 'dim';
      }
    }
    return m;
  };
  let fresh = 6;
  let minutes = 0;
  const q = [[0, 0]];
  const f = [{ line: 0, say: 'Multi-source BFS: push EVERY starting rotten orange (value 2) into the queue at minute 0 before the clock starts.', views: [grid(g, { label: 'minute 0 (2=rotten, 1=fresh, 0=empty)', marks: marksOf() }), vars({ minutes, fresh })] }];
  let asked = false;
  while (q.length && fresh > 0) {
    const sz = q.length;
    for (let k = 0; k < sz; k += 1) {
      const [r, c] = q.shift();
      for (const [nr, nc] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) {
        if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] === 1) {
          g[nr][nc] = 2;
          fresh -= 1;
          q.push([nr, nc]);
        }
      }
    }
    minutes += 1;
    const frame = { line: 6, say: `Minute ${minutes}: rot spreads one step outward. Fresh remaining = ${fresh}.`, views: [grid(g, { label: `after minute ${minutes}`, marks: marksOf() }), vars({ minutes, fresh })] };
    if (!asked && minutes === 1) {
      asked = true;
      frame.ask = {
        q: 'In Rotting Oranges (or 01 Matrix), why push ALL starting rotten cells (or 0s) into the queue at once instead of running separate BFS per cell?',
        options: opts('all sources spread simultaneously in O(R × C) total', 'BFS only works with one source', 'grids cannot be weighted'),
        answer: 'all sources spread simultaneously in O(R × C) total',
        why: 'When all sources enter the queue at distance 0, the very first wave that reaches a cell is automatically the shortest distance from ANY source — one O(R × C) pass total!',
      };
    }
    f.push(frame);
  }
  f.push({ line: 7, say: `All fresh oranges rotted in ${minutes} minutes.`, views: [grid(g, { label: 'finished', marks: marksOf() }), text(`Minutes: ${minutes}`)] });
  return f;
}

// ---------- Day 44 ----------

const TOPO_CODE = [
  'q = deque(u for u in range(n) if indeg[u] == 0)',
  'order = []',
  'while q:',
  '    u = q.popleft(); order.append(u)',
  '    for v in adj[u]:',
  '        indeg[v] -= 1',
  '        if indeg[v] == 0: q.append(v)',
  'return len(order) == n              # false => cycle!',
];
function simulateTopo() {
  const indeg = [0, 1, 1, 2];
  const adj = [[1, 2], [3], [3], []];
  const q = [0];
  const order = [];
  const marks = {};
  const notes = () => Object.fromEntries(indeg.map((d, i) => [i, `in=${d}`]));
  const f = [{ line: 0, say: "Kahn's Topological Sort: indeg[v] = how many prerequisites v still waits on. Start with every course having indeg == 0.", views: [graph(DAG_NODES, DAG_EDGES, { directed: true, label: 'course dependencies', pos: DAG_POS, notes: notes() }), arr(q, { label: 'ready queue (indeg=0)' })] }];
  let asked = false;
  while (q.length) {
    const u = q.shift();
    order.push(u);
    marks[u] = 'done';
    for (const v of adj[u]) {
      indeg[v] -= 1;
      if (indeg[v] === 0) q.push(v);
    }
    const frame = { line: 6, say: `Took course ${u}. Unlock neighbors: updated indegrees -> queue [${q.join(', ')}].`, views: [graph(DAG_NODES, DAG_EDGES, { directed: true, label: 'course dependencies', pos: DAG_POS, marks: { ...marks }, notes: notes() }), arr(q, { label: 'ready queue' }), arr(order, { label: 'order' })] };
    if (!asked && u === 0) {
      asked = true;
      frame.ask = {
        q: 'Course 3 now has `in=2` -> wait, 1 and 2 still point to it! If a graph has a cycle (A -> B -> A), what happens to the nodes inside the cycle?',
        options: opts('their indegree never hits 0 so len(order) < n', 'they enter the queue twice', 'indegree becomes negative'),
        answer: 'their indegree never hits 0 so len(order) < n',
        why: 'Each node in a cycle waits on another node inside the cycle, so none ever drops to indegree 0. Checking `len(order) == n` detects any cycle automatically!',
      };
    }
    f.push(frame);
  }
  f.push({ line: 7, say: `Order [${order.join(' -> ')}] finished all 4 courses: acyclic!`, views: [text(`Valid order: ${order.join(' -> ')}`)] });
  return f;
}

// ---------- Day 46 ----------

const DIJK_CODE = [
  'dist = [inf] * n; dist[src] = 0',
  'pq = [(0, src)]',
  'while pq:',
  '    d, u = heappop(pq)',
  '    if d > dist[u]: continue             # stale duplicate entry',
  '    for v, w in adj[u]:',
  '        if d + w < dist[v]:',
  '            dist[v] = d + w; heappush(pq, (dist[v], v))',
];
function simulateDijkstra() {
  const adj = [[[1, 4], [2, 1]], [[3, 1]], [[1, 2], [3, 5]], []];
  const dist = [0, Infinity, Infinity, Infinity];
  const notes = () => Object.fromEntries(dist.map((d, i) => [i, `d=${d === Infinity ? '∞' : d}`]));
  const pq = [[0, 0]];
  const marks = {};
  const edgeMarks = {};
  const f = [{ line: 0, say: 'Weighted graph (non-negative weights): pop the closest unfinalized node from a min-heap.', views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'weighted graph (src = 0)', pos: WT_POS, notes: notes() })] }];
  let asked = false;
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0]);
    const [d, u] = pq.shift();
    if (d > dist[u]) {
      f.push({ line: 4, say: `Popped stale (${d}, node ${u}) since dist[${u}] is already ${dist[u]}. Skip it!`, views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'weighted graph', pos: WT_POS, marks: { ...marks }, notes: notes(), edgeMarks: { ...edgeMarks } })] });
      continue;
    }
    marks[u] = 'current';
    f.push({ line: 3, say: `Popped smallest (${d}, node ${u}). Distance to node ${u} is now finalized at ${d}.`, views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'weighted graph', pos: WT_POS, marks: { ...marks }, notes: notes(), edgeMarks: { ...edgeMarks } })] });
    for (const [v, w] of adj[u]) {
      if (d + w < dist[v]) {
        const old = dist[v];
        dist[v] = d + w;
        pq.push([dist[v], v]);
        edgeMarks[`${u}-${v}`] = 'new';
        if (!asked && old !== Infinity) {
          asked = true;
          f.push({
            line: 7,
            say: `Via ${u}, node ${v} drops from ${old} down to ${d} + ${w} = ${dist[v]}! Both (${old}, ${v}) and (${dist[v]}, ${v}) sit in the heap.`,
            views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'edge relaxed!', pos: WT_POS, marks: { ...marks }, notes: notes(), edgeMarks: { ...edgeMarks } })],
            ask: {
              q: `When the old stale entry (${old}, ${v}) later pops out of the heap, what does \`if d > dist[${v}]: continue\` do?`,
              options: opts(`skips it because dist[${v}] is already ${dist[v]}`, 'overwrites dist with the older value', 'deletes the node'),
              answer: `skips it because dist[${v}] is already ${dist[v]}`,
              why: 'Instead of hunting inside the heap to decrease-key, pushing the better pair and lazily skipping any entry with `d > dist[u]` is simpler and equally fast.',
            },
          });
        } else {
          f.push({ line: 7, say: `Relax ${u} -> ${v} (w=${w}): dist[${v}] = ${dist[v]}.`, views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'weighted graph', pos: WT_POS, marks: { ...marks }, notes: notes(), edgeMarks: { ...edgeMarks } })] });
        }
      }
    }
    marks[u] = 'done';
  }
  f.push({ line: 2, say: `Final shortest distances from 0: [${dist.join(', ')}].`, views: [graph(WT_NODES, WT_EDGES, { directed: true, label: 'shortest distances', pos: WT_POS, marks, notes }), text(`dist = [${dist.join(', ')}]`)] });
  return f;
}

// ---------- syntax ----------

const SYN_GRAPH = {
  type: 'syntax',
  title: 'Building an adjacency list & running BFS/DFS',
  code: {
    py: ['adj = [[] for _ in range(n)]', 'for u, v in edges:', '    adj[u].append(v); adj[v].append(u)', 'seen = set([src]); q = deque([src])'],
    java: ['List<List<Integer>> adj = new ArrayList<>();', 'for (int i = 0; i < n; i++) adj.add(new ArrayList<>());', 'for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }', 'boolean[] seen = new boolean[n]; Queue<Integer> q = new ArrayDeque<>();'],
    cpp: ['vector<vector<int>> adj(n);', 'for (auto& e : edges) { adj[e[0]].push_back(e[1]); adj[e[1]].push_back(e[0]); }', 'vector<char> seen(n, 0); queue<int> q;', 'seen[src] = 1; q.push(src);'],
    js: ['const adj = Array.from({ length: n }, () => []);', 'for (const [u, v] of edges) { adj[u].push(v); adj[v].push(u); }', 'const seen = new Uint8Array(n); const q = [src];', 'seen[src] = 1;'],
  },
  notes: {
    py: { 0: 'Never write `[[]] * n`: that copies the SAME inner list `n` times!' },
    java: { 3: '`boolean[] seen` is far faster than `HashSet<Integer>` when nodes are `0..n-1`.' },
    cpp: { 0: '`vector<vector<int>> adj(n)` initializes `n` independent empty lists.' },
    js: { 0: 'Never write `Array(n).fill([])` — all rows would share one reference.' },
  },
};

// ---------- the lesson ----------

const REP = P('Graphs, adjacency lists & grid DFS/BFS', [
  {
    type: 'story',
    title: 'Maps of cities — and grids in disguise',
    body: [
      'A **graph** is just nodes (places) connected by edges (roads). In code, we rarely build node objects — we build an **adjacency list** `adj[u]` listing all neighbors of `u`.',
      'A **2D grid** (`flood-fill`, `max-area-of-island`, `number-of-islands`) IS already a graph: each cell `(r, c)` is a node connected to its 4 neighbors `(r±1, c), (r, c±1)`. No adjacency list needed.',
    ],
    views: [graph(UNDIR_NODES, UNDIR_EDGES, { label: 'undirected graph (nodes 0..4)', pos: UNDIR_POS })],
    note: 'graphs can have cycles -> track seen!',
  },
  {
    type: 'dryrun',
    title: 'Dry run: BFS path check',
    intro: 'Target node `0..4` from node `0` (try `4`). Notice `seen` updates at ENQUEUE time.',
    code: BFS_GRAPH_CODE,
    simulate: simulateGraphBfs,
    input: 4,
    inputLabel: 'destination node (0 to 4)',
    parseInput: (t) => parseNumber(t, { min: 0, max: 4 }),
    formatInput: (v) => String(v),
  },
  SYN_GRAPH,
]);

const GRIDS = P('Multi-source BFS & grid islands', [
  {
    type: 'dryrun',
    title: 'Dry run: Rotting Oranges (multi-source BFS)',
    intro: 'Watch every wave advance 1 minute at a time across the grid.',
    code: ROT_CODE,
    simulate: simulateRotting,
    input: 0,
  },
  {
    type: 'mistake',
    title: 'Waiting to mark a grid cell visited when popping from the queue',
    body: [
      'On a grid with 4 neighbors per cell, if cell `(1, 1)` stays unmarked until popped, BOTH `(0, 1)` and `(1, 0)` enqueue it — causing an exponential flood of duplicates (`TLE`).',
      'Always flip `grid[nr][nc]` (or `seen.add`) **the instant you push `(nr, nc)`**.',
    ],
    wrong: ['r, c = q.popleft(); grid[r][c] = 2     # duplicates already entered q!'],
    right: ['grid[nr][nc] = 2; q.append((nr, nc))   # claim BEFORE pushing'],
  },
]);

const TOPO_BIPARTITE = P('Topological sort & Bipartite 2-coloring', [
  {
    type: 'explain',
    title: 'Ordering dependencies and splitting into two teams',
    body: [
      '**Course Schedule I & II:** a directed graph has a valid course order **if and only if it has no cycle**. Count each node\'s incoming prerequisites (`indegree[]`), enqueue all `0`s, and peel dependencies off layer by layer (`Kahn\'s algorithm`).',
      '**Is Graph Bipartite:** color nodes `0` or `1` with BFS/DFS. Every edge `(u, v)` forces `color[v] = 1 - color[u]`. If you ever meet an edge where `color[v] == color[u]`, the graph has an odd cycle and cannot be 2-colored!',
    ],
    views: [arr(['0: indeg=0', '1: indeg=1', '2: indeg=1', '3: indeg=2'], { label: 'Kahn starts with zero-indegree nodes', showIndex: false, marks: { 0: 'new' } })],
  },
  {
    type: 'dryrun',
    title: "Dry run: Kahn's Topological Sort",
    code: TOPO_CODE,
    simulate: simulateTopo,
    input: 0,
  },
]);

const SHORTEST_BASICS = P('Border-first DFS & shortest paths', [
  {
    type: 'explain',
    title: 'Surrounded Regions & Shortest Path in Binary Matrix',
    body: [
      '**Surrounded Regions:** checking whether an interior `O` reaches a border from the inside is awkward. Flip the perspective: start DFS/BFS **from every `O` sitting on the 4 borders**, mark safe cells `#`, then sweep the grid (`O -> X`, `# -> O`).',
      '**Shortest Path in Binary Matrix:** all moves cost `1` (`8` directions). Unweighted shortest path ALWAYS belongs to **BFS** (`O(n²)`), NOT DFS (DFS could take an exponentially long detour before finding the short one!).',
      '**Network Delay Time:** edges carry positive weights `w > 0`. BFS counts edges instead of weights — switch to **Dijkstra** (min-heap on `(total_dist, node)`).',
    ],
    views: [vars({ 'Unweighted edges (cost 1)': 'BFS', 'Non-negative weights': 'Dijkstra', 'Negative weights / <= K edges': 'Bellman-Ford' })],
    note: 'pick the shortest-path engine by edge type!',
  },
]);

const DIJKSTRA_BF = P('Dijkstra variants & Bellman-Ford', [
  {
    type: 'dryrun',
    title: "Dry run: Dijkstra's algorithm",
    intro: 'Watch edge `2 -> 1` lower node `1` from distance `4` down to `3` before node `1` settles.',
    code: DIJK_CODE,
    simulate: simulateDijkstra,
    input: 0,
  },
  {
    type: 'explain',
    title: 'Min Effort, Swim in Rising Water & Cheapest Flights Within K Stops',
    body: [
      '**Path With Minimum Effort / Swim in Rising Water:** same Dijkstra min-heap! Just swap `d + w` for `max(effort, abs(h[r][c] - h[nr][nc]))` or `max(t, grid[nr][nc])`. Whenever `max` along a path never decreases, Dijkstra remains 100% valid.',
      '**Cheapest Flights Within K Stops:** `K` stops means at most **`K + 1` edges**. Plain Dijkstra breaks because a cheaper path using too many stops might clobber a slightly pricier path with fewer stops. Run `K + 1` rounds of **Bellman-Ford**, reading from `prevDist` and writing to a fresh `nextDist = prevDist[:]` each round!',
    ],
    code: [
      '# Bellman-Ford with hop limit (K stops = K + 1 rounds):',
      'dist = [inf] * n; dist[src] = 0',
      'for _ in range(k + 1):',
      '    nxt = dist[:]                        # snapshot! do NOT read edges written this round',
      '    for u, v, w in flights:',
      '        if dist[u] + w < nxt[v]: nxt[v] = dist[u] + w',
      '    dist = nxt',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: snapshot in Bellman-Ford',
    ask: {
      q: 'In `Cheapest Flights Within K Stops`, why must you write relaxed distances into a copy `nxt` instead of updating `dist` in-place inside each round?',
      options: opts('in-place updates can chain multiple flights inside a single stop-round', 'to save memory', 'because flights can have negative prices here'),
      answer: 'in-place updates can chain multiple flights inside a single stop-round',
      why: 'If `A -> B` updates `dist[B]` and later in the same round `B -> C` reads that new `dist[B]`, one iteration secretly adds 2 edges instead of 1, breaking the `K` stops limit.',
    },
  },
]);

const MST_UF = P('Union-Find, Prim MST & Word Ladder', [
  {
    type: 'explain',
    title: 'Connecting components: Union-Find, MST & Word Ladder',
    body: [
      '**Number of Provinces:** count connected components using DFS, or **Union-Find** (`find(x)` with path compression + `union(a, b)` merging parents; start `components = n` and subtract `1` on every successful union).',
      '**Min Cost to Connect All Points (MST):** **Prim\'s** runs like Dijkstra with a min-heap storing `(edge_cost_to_point, point)` until all `n` points are in `visited`, summing edge costs.',
      '**Word Ladder:** every word is a node; edges link words differing by 1 letter. Pre-group words by wildcard (`*ot`, `h*t`, `ho*`) in a dictionary and run **BFS** from `beginWord` to `endWord` for minimum transformations!',
    ],
    code: [
      '# Union-Find with path compression:',
      'def find(x):',
      '    while p[x] != x: p[x] = p[p[x]]; x = p[x]',
      '    return x',
      'def union(a, b):',
      '    ra, rb = find(a), find(b)',
      '    if ra == rb: return False',
      '    p[rb] = ra; return True',
    ],
  },
  {
    type: 'quiz',
    title: 'Quick check: matching the problem to the algorithm',
    ask: {
      q: 'Which algorithm finds the shortest path when edges all have cost 1 (like `Word Ladder` or `Shortest Path in Binary Matrix`)?',
      options: opts('Plain BFS (FIFO queue)', 'Dijkstra (priority queue)', 'Bellman-Ford (V-1 passes)', 'Topological sort'),
      answer: 'Plain BFS (FIFO queue)',
      why: 'With unit weights, a FIFO queue automatically explores nodes in non-decreasing distance order in `O(V + E)` without the `O(log V)` heap overhead.',
    },
  },
]);

export default {
  id: 'graphs',
  days: {
    42: [REP],
    43: [GRIDS],
    44: [TOPO_BIPARTITE],
    45: [SHORTEST_BASICS],
    46: [DIJKSTRA_BF],
    47: [MST_UF],
  },
  uses: {
    'find-if-path-exists-in-graph': 'adjacency list + BFS/DFS with seen set',
    'flood-fill': '4-direction grid DFS from starting pixel',
    'max-area-of-island': 'grid DFS returning 1 + sum of 4 neighbor areas',
    'number-of-islands': 'count DFS components sweeping a grid of 1s',
    'rotting-oranges': 'multi-source BFS enqueuing all rotten cells at t=0',
    '01-matrix': 'multi-source BFS from every 0 cell outward',
    'course-schedule': "Kahn's topological sort -> check visited == n",
    'course-schedule-ii': "Kahn's topological sort returning the order",
    'is-graph-bipartite': 'BFS 2-coloring checking for same-color neighbors',
    'surrounded-regions': 'border-first DFS protecting edge-connected O cells',
    'shortest-path-in-binary-matrix': '8-direction unweighted BFS',
    'network-delay-time': 'Dijkstra min-heap from source node k',
    'path-with-minimum-effort': 'Dijkstra minimizing max edge diff along path',
    'cheapest-flights-within-k-stops': 'K+1 rounds of Bellman-Ford with round snapshot',
    'swim-in-rising-water': 'Dijkstra minimizing max elevation along path',
    'min-cost-to-connect-all-points': "Prim's MST with a min-heap (or Kruskal + Union-Find)",
    'word-ladder': 'unweighted BFS over wildcard buckets (*ot)',
    'number-of-provinces': 'Union-Find (or DFS) counting connected components',
  },
};
