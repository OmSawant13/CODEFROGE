/* Batch 6: graphs (DFS/BFS, grids, topological sort, shortest paths, MST).
 * Checkers must be self-contained (they are stored as source text). */
const { charGrid, intGrid, randomEdges } = require('../_lib');

const directedEdges = (rng, n, m, acyclic) => {
  const set = new Set(); const out = [];
  const order = rng.shuffle(Array.from({ length: n }, (_, i) => i));
  const rank = new Map(order.map((v, i) => [v, i]));
  while (out.length < m) {
    const a = rng.int(0, n - 1); const b = rng.int(0, n - 1);
    if (a === b || set.has(`${a},${b}`)) continue;
    if (acyclic && rank.get(a) > rank.get(b)) continue;
    set.add(`${a},${b}`); out.push([a, b]);
  }
  return out;
};

module.exports = [
  {
    slug: 'find-if-path-exists-in-graph',
    title: 'Find if Path Exists in Graph',
    difficulty: 'Easy',
    tags: ['Graphs'],
    leetcode: 'https://leetcode.com/problems/find-if-path-exists-in-graph/',
    statement: 'An undirected graph has `n` vertices labelled `0..n-1` and the given edges. Return `true` if there is a path from `source` to `destination`.',
    constraints: ['1 <= n <= 2 * 10^5', '0 <= edges.length <= 2 * 10^5', 'no self loops or duplicate edges'],
    signature: {
      functionName: 'validPath',
      params: [{ name: 'n', type: 'int' }, { name: 'edges', type: 'int[][]' }, { name: 'source', type: 'int' }, { name: 'destination', type: 'int' }],
      returnType: 'bool',
    },
    examples: [{ args: [3, [[0, 1], [1, 2], [2, 0]], 0, 2], output: true }, { args: [6, [[0, 1], [0, 2], [3, 5], [5, 4], [4, 3]], 0, 5], output: false }],
    edgeCases: [[1, [], 0, 0]],
    generate: (rng) => {
      const e = randomEdges(rng, 100000, 90000);
      return [[100000, e, 0, 99999], [100000, e, 5, 77777], [200000, Array.from({ length: 199999 }, (_, i) => [i, i + 1]), 0, 199999]];
    },
    reference: `class Solution:
    def validPath(self, n: int, edges: List[List[int]], source: int, destination: int) -> bool:
        parent = list(range(n))
        def find(x):
            while parent[x] != x:
                parent[x] = parent[parent[x]]; x = parent[x]
            return x
        for a, b in edges: parent[find(a)] = find(b)
        return find(source) == find(destination)`,
    hints: ['BFS/DFS from source, or union-find over all edges.'],
    complexity: { time: 'O(n + m)', space: 'O(n + m)' },
    editorial: 'Any traversal from source works. Union-find answers connectivity without building an adjacency list.',
  },
  {
    slug: 'flood-fill',
    title: 'Flood Fill',
    difficulty: 'Easy',
    tags: ['Graphs', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/flood-fill/',
    statement: 'Starting at pixel `(sr, sc)`, recolour it and every 4-directionally connected pixel of the **same original colour** to `color`. Return the image.',
    constraints: ['1 <= m, n <= 50', '0 <= image[i][j], color < 2^16'],
    signature: {
      functionName: 'floodFill',
      params: [{ name: 'image', type: 'int[][]' }, { name: 'sr', type: 'int' }, { name: 'sc', type: 'int' }, { name: 'color', type: 'int' }],
      returnType: 'int[][]',
    },
    examples: [{ args: [[[1, 1, 1], [1, 1, 0], [1, 0, 1]], 1, 1, 2], output: [[2, 2, 2], [2, 2, 0], [2, 0, 1]] }, { args: [[[0, 0, 0], [0, 0, 0]], 0, 0, 0], output: [[0, 0, 0], [0, 0, 0]] }],
    generate: (rng) => [[intGrid(rng, 50, 50, 0, 1), 25, 25, 7], [intGrid(rng, 50, 50, 0, 2), 0, 0, 2]],
    reference: `class Solution:
    def floodFill(self, image: List[List[int]], sr: int, sc: int, color: int) -> List[List[int]]:
        old = image[sr][sc]
        if old == color: return image
        st = [(sr, sc)]
        while st:
            r, c = st.pop()
            if 0 <= r < len(image) and 0 <= c < len(image[0]) and image[r][c] == old:
                image[r][c] = color
                st += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
        return image`,
    hints: ['If the new colour equals the old colour, there is nothing to do (and a naive DFS would loop forever).'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'DFS/BFS over same-coloured neighbours, recolouring as you go.',
  },
  {
    slug: 'max-area-of-island',
    title: 'Max Area of Island',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/max-area-of-island/',
    statement: 'In a 0/1 grid, an island is a group of 1s connected horizontally or vertically. Return the area of the largest island, or 0 if there is none.',
    constraints: ['1 <= m, n <= 50'],
    signature: { functionName: 'maxAreaOfIsland', params: [{ name: 'grid', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[0, 0, 1, 0, 0], [0, 1, 1, 0, 0], [0, 0, 0, 0, 1], [1, 1, 0, 0, 1]]], output: 3 }, { args: [[[0, 0, 0]]], output: 0 }],
    generate: (rng) => [[intGrid(rng, 50, 50, 0, 1)], [Array.from({ length: 50 }, () => Array(50).fill(1))]],
    reference: `class Solution:
    def maxAreaOfIsland(self, grid: List[List[int]]) -> int:
        R, C, best = len(grid), len(grid[0]), 0
        for r0 in range(R):
            for c0 in range(C):
                if grid[r0][c0] != 1: continue
                area, st = 0, [(r0, c0)]; grid[r0][c0] = 0
                while st:
                    r, c = st.pop(); area += 1
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                            grid[nr][nc] = 0; st.append((nr, nc))
                best = max(best, area)
        return best`,
    hints: ['Flood fill each unvisited land cell and count the cells you sink.'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'For each 1, run a DFS that zeroes cells as it counts them.',
  },
  {
    slug: 'number-of-islands',
    title: 'Number of Islands',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/number-of-islands/',
    statement: 'In a grid of `"1"` (land) and `"0"` (water), count the islands: groups of land connected horizontally or vertically.',
    constraints: ['1 <= m, n <= 300'],
    signature: { functionName: 'numIslands', params: [{ name: 'grid', type: 'char[][]' }], returnType: 'int' },
    examples: [
      { args: [[['1', '1', '1', '1', '0'], ['1', '1', '0', '1', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '0', '0', '0']]], output: 1 },
      { args: [[['1', '1', '0', '0', '0'], ['1', '1', '0', '0', '0'], ['0', '0', '1', '0', '0'], ['0', '0', '0', '1', '1']]], output: 3 },
    ],
    generate: (rng) => [[charGrid(rng, 300, 300, ['1', '0'], [1, 1])], [charGrid(rng, 300, 300, ['1', '0'], [3, 1])]],
    reference: `class Solution:
    def numIslands(self, grid: List[List[str]]) -> int:
        R, C, n = len(grid), len(grid[0]), 0
        for r0 in range(R):
            for c0 in range(C):
                if grid[r0][c0] != '1': continue
                n += 1; st = [(r0, c0)]; grid[r0][c0] = '0'
                while st:
                    r, c = st.pop()
                    for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                        if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == '1':
                            grid[nr][nc] = '0'; st.append((nr, nc))
        return n`,
    hints: ['Every time you find unvisited land, that is a new island: sink all of it.'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'Count DFS/BFS launches from unvisited land cells. Union-find also works.',
  },
  {
    slug: 'rotting-oranges',
    title: 'Rotting Oranges',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix', 'Queues'],
    leetcode: 'https://leetcode.com/problems/rotting-oranges/',
    statement: 'Cells hold 0 (empty), 1 (fresh orange) or 2 (rotten orange). Each minute, fresh oranges next to a rotten one (up, down, left, right) rot. Return the minutes until no fresh orange remains, or -1 if that never happens.',
    constraints: ['1 <= m, n <= 10'],
    signature: { functionName: 'orangesRotting', params: [{ name: 'grid', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[2, 1, 1], [1, 1, 0], [0, 1, 1]]], output: 4 }, { args: [[[2, 1, 1], [0, 1, 1], [1, 0, 1]]], output: -1 }, { args: [[[0, 2]]], output: 0 }],
    generate: (rng) => [[intGrid(rng, 10, 10, 0, 2)], [Array.from({ length: 10 }, (_, r) => Array.from({ length: 10 }, (_, c) => (r === 0 && c === 0 ? 2 : 1)))], [intGrid(rng, 10, 10, 1, 1)]],
    reference: `class Solution:
    def orangesRotting(self, grid: List[List[int]]) -> int:
        R, C = len(grid), len(grid[0])
        q = deque((r, c) for r in range(R) for c in range(C) if grid[r][c] == 2)
        fresh = sum(row.count(1) for row in grid); minutes = 0
        while q and fresh:
            minutes += 1
            for _ in range(len(q)):
                r, c = q.popleft()
                for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                    if 0 <= nr < R and 0 <= nc < C and grid[nr][nc] == 1:
                        grid[nr][nc] = 2; fresh -= 1; q.append((nr, nc))
        return -1 if fresh else minutes`,
    hints: ['Start a BFS from all rotten oranges at once; each BFS level is one minute.'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'Multi-source BFS. Count fresh oranges; if any remain when the queue empties, return -1.',
  },
  {
    slug: '01-matrix',
    title: '01 Matrix',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix', 'Dynamic Programming'],
    leetcode: 'https://leetcode.com/problems/01-matrix/',
    statement: 'For every cell of a 0/1 matrix, return the distance (in up/down/left/right steps) to the nearest 0. At least one 0 exists.',
    constraints: ['1 <= m · n <= 10^4'],
    signature: { functionName: 'updateMatrix', params: [{ name: 'mat', type: 'int[][]' }], returnType: 'int[][]' },
    examples: [{ args: [[[0, 0, 0], [0, 1, 0], [0, 0, 0]]], output: [[0, 0, 0], [0, 1, 0], [0, 0, 0]] }, { args: [[[0, 0, 0], [0, 1, 0], [1, 1, 1]]], output: [[0, 0, 0], [0, 1, 0], [1, 2, 1]] }],
    generate: (rng) => {
      const sparse = Array.from({ length: 100 }, () => Array(100).fill(1)); sparse[0][0] = 0;
      return [[intGrid(rng, 100, 100, 0, 1)], [sparse]];
    },
    reference: `class Solution:
    def updateMatrix(self, mat: List[List[int]]) -> List[List[int]]:
        R, C = len(mat), len(mat[0])
        dist = [[-1] * C for _ in range(R)]
        q = deque()
        for r in range(R):
            for c in range(C):
                if mat[r][c] == 0: dist[r][c] = 0; q.append((r, c))
        while q:
            r, c = q.popleft()
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < R and 0 <= nc < C and dist[nr][nc] == -1:
                    dist[nr][nc] = dist[r][c] + 1; q.append((nr, nc))
        return dist`,
    hints: ['BFS from every 0 simultaneously.'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'Multi-source BFS from all zeros; the first time a cell is reached is its distance. Two DP sweeps also work.',
  },
  {
    slug: 'course-schedule',
    title: 'Course Schedule',
    difficulty: 'Medium',
    tags: ['Graphs'],
    leetcode: 'https://leetcode.com/problems/course-schedule/',
    statement: 'There are `numCourses` courses. `[a, b]` in `prerequisites` means you must take `b` before `a`. Return `true` if you can finish every course.',
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= 5000', 'pairs are distinct'],
    signature: { functionName: 'canFinish', params: [{ name: 'numCourses', type: 'int' }, { name: 'prerequisites', type: 'int[][]' }], returnType: 'bool' },
    examples: [{ args: [2, [[1, 0]]], output: true }, { args: [2, [[1, 0], [0, 1]]], output: false }],
    edgeCases: [[1, []]],
    generate: (rng) => {
      const dag = directedEdges(rng, 2000, 5000, true);
      const cyc = dag.slice(); cyc.push([cyc[0][1], cyc[0][0]]);
      return [[2000, dag], [2000, directedEdges(rng, 2000, 5000, false)], [2000, cyc]];
    },
    reference: `class Solution:
    def canFinish(self, numCourses: int, prerequisites: List[List[int]]) -> bool:
        indeg = [0] * numCourses; adj = [[] for _ in range(numCourses)]
        for a, b in prerequisites: adj[b].append(a); indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0); done = 0
        while q:
            u = q.popleft(); done += 1
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
        return done == numCourses`,
    hints: ['You can finish everything exactly when the prerequisite graph has no cycle.'],
    complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    editorial: "**Kahn's algorithm:** repeatedly take courses with no remaining prerequisites. If some course is never taken, there is a cycle.",
  },
  {
    slug: 'course-schedule-ii',
    title: 'Course Schedule II',
    difficulty: 'Medium',
    tags: ['Graphs'],
    leetcode: 'https://leetcode.com/problems/course-schedule-ii/',
    statement: 'Same setup as Course Schedule. Return an order in which you can take all courses, or an empty array if it is impossible. Any valid order is accepted.',
    constraints: ['1 <= numCourses <= 2000', '0 <= prerequisites.length <= numCourses · (numCourses - 1)'],
    signature: { functionName: 'findOrder', params: [{ name: 'numCourses', type: 'int' }, { name: 'prerequisites', type: 'int[][]' }], returnType: 'int[]' },
    checker: (args, out, exp) => {
      const [n, pre] = args;
      if (!Array.isArray(out)) return false;
      if (exp.length === 0) return out.length === 0;
      if (out.length !== n) return false;
      const pos = new Array(n).fill(-1);
      for (let i = 0; i < n; i += 1) {
        const c = out[i];
        if (!Number.isInteger(c) || c < 0 || c >= n || pos[c] !== -1) return false;
        pos[c] = i;
      }
      return pre.every(([a, b]) => pos[b] < pos[a]);
    },
    examples: [{ args: [2, [[1, 0]]], output: [0, 1] }, { args: [4, [[1, 0], [2, 0], [3, 1], [3, 2]]], output: [0, 2, 1, 3], explanation: '[0,1,2,3] is also accepted.' }, { args: [1, []], output: [0] }],
    edgeCases: [[2, [[0, 1], [1, 0]]]],
    generate: (rng) => {
      const dag = directedEdges(rng, 2000, 6000, true);
      const cyc = dag.slice(); cyc.push([cyc[0][1], cyc[0][0]]);
      return [[2000, dag], [2000, cyc], [50, directedEdges(rng, 50, 300, true)]];
    },
    reference: `class Solution:
    def findOrder(self, numCourses: int, prerequisites: List[List[int]]) -> List[int]:
        indeg = [0] * numCourses; adj = [[] for _ in range(numCourses)]
        for a, b in prerequisites: adj[b].append(a); indeg[a] += 1
        q = deque(i for i in range(numCourses) if indeg[i] == 0); order = []
        while q:
            u = q.popleft(); order.append(u)
            for v in adj[u]:
                indeg[v] -= 1
                if indeg[v] == 0: q.append(v)
        return order if len(order) == numCourses else []`,
    hints: ['This is a topological sort.'],
    complexity: { time: 'O(V + E)', space: 'O(V + E)' },
    editorial: "Kahn's algorithm, returning the order in which courses leave the queue (or [] if a cycle blocks some).",
  },
  {
    slug: 'is-graph-bipartite',
    title: 'Is Graph Bipartite?',
    difficulty: 'Medium',
    tags: ['Graphs'],
    leetcode: 'https://leetcode.com/problems/is-graph-bipartite/',
    statement: '`graph[u]` lists the neighbours of node `u` in an undirected graph (possibly disconnected). Return `true` if the nodes can be split into two groups so every edge joins the two groups.',
    constraints: ['1 <= n <= 100', 'no self loops or parallel edges; graph is symmetric'],
    signature: { functionName: 'isBipartite', params: [{ name: 'graph', type: 'int[][]' }], returnType: 'bool' },
    examples: [{ args: [[[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]], output: false }, { args: [[[1, 3], [0, 2], [1, 3], [0, 2]]], output: true }],
    generate: (rng) => {
      const toAdj = (n, edges) => { const g = Array.from({ length: n }, () => []); for (const [a, b] of edges) { g[a].push(b); g[b].push(a); } return g; };
      const side = Array.from({ length: 100 }, () => rng.int(0, 1));
      const bip = randomEdges(rng, 100, 1500).filter(([a, b]) => side[a] !== side[b]);
      return [[toAdj(100, bip)], [toAdj(100, randomEdges(rng, 100, 150))], [toAdj(100, [...bip, ...randomEdges(rng, 100, 3).filter(([a, b]) => side[a] === side[b])])]];
    },
    reference: `class Solution:
    def isBipartite(self, graph: List[List[int]]) -> bool:
        color = [-1] * len(graph)
        for s in range(len(graph)):
            if color[s] != -1: continue
            color[s] = 0; q = deque([s])
            while q:
                u = q.popleft()
                for v in graph[u]:
                    if color[v] == -1: color[v] = color[u] ^ 1; q.append(v)
                    elif color[v] == color[u]: return False
        return True`,
    hints: ['Try to 2-colour the graph with BFS; a conflict means it is not bipartite. Remember disconnected parts.'],
    complexity: { time: 'O(V + E)', space: 'O(V)' },
    editorial: 'BFS/DFS colouring from every uncoloured node; an edge between same-coloured nodes means an odd cycle.',
  },
  {
    slug: 'surrounded-regions',
    title: 'Surrounded Regions',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/surrounded-regions/',
    statement: 'The board contains `"X"` and `"O"`. Capture every region of `"O"`s that does not touch the border by flipping it to `"X"`, **in place**. Regions are connected up/down/left/right.',
    constraints: ['1 <= m, n <= 200'],
    signature: { functionName: 'solve', params: [{ name: 'board', type: 'char[][]' }], returnType: 'void', outputParam: 'board' },
    examples: [{ args: [[['X', 'X', 'X', 'X'], ['X', 'O', 'O', 'X'], ['X', 'X', 'O', 'X'], ['X', 'O', 'X', 'X']]], output: [['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'X', 'X', 'X'], ['X', 'O', 'X', 'X']] }, { args: [[['X']]], output: [['X']] }],
    generate: (rng) => [[charGrid(rng, 200, 200, ['X', 'O'], [1, 1])], [charGrid(rng, 200, 200, ['X', 'O'], [3, 1])]],
    reference: `class Solution:
    def solve(self, board: List[List[str]]) -> None:
        R, C = len(board), len(board[0])
        st = [(r, c) for r in range(R) for c in range(C) if (r in (0, R - 1) or c in (0, C - 1)) and board[r][c] == 'O']
        while st:
            r, c = st.pop()
            if 0 <= r < R and 0 <= c < C and board[r][c] == 'O':
                board[r][c] = 'S'
                st += [(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)]
        for r in range(R):
            for c in range(C):
                board[r][c] = 'O' if board[r][c] == 'S' else 'X'`,
    hints: ['Instead of finding surrounded regions, find the safe ones: those connected to the border.'],
    complexity: { time: 'O(m·n)', space: 'O(m·n)' },
    editorial: 'Mark every O reachable from the border, then flip all unmarked O to X and restore the marked ones.',
  },
  {
    slug: 'shortest-path-in-binary-matrix',
    title: 'Shortest Path in Binary Matrix',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix', 'Queues'],
    leetcode: 'https://leetcode.com/problems/shortest-path-in-binary-matrix/',
    statement: 'In an n×n 0/1 grid, move between 0-cells in any of the **8** directions. Return the number of cells on the shortest path from the top-left to the bottom-right corner, or -1 if none exists.',
    constraints: ['1 <= n <= 100'],
    signature: { functionName: 'shortestPathBinaryMatrix', params: [{ name: 'grid', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[0, 1], [1, 0]]], output: 2 }, { args: [[[0, 0, 0], [1, 1, 0], [1, 1, 0]]], output: 4 }, { args: [[[1, 0, 0], [1, 1, 0], [1, 1, 0]]], output: -1 }],
    edgeCases: [[[[0]]], [[[1]]]],
    generate: (rng) => {
      const g = Array.from({ length: 100 }, () => Array.from({ length: 100 }, () => (rng.bool(0.3) ? 1 : 0)));
      g[0][0] = 0; g[99][99] = 0;
      return [[g], [Array.from({ length: 100 }, () => Array(100).fill(0))]];
    },
    reference: `class Solution:
    def shortestPathBinaryMatrix(self, grid: List[List[int]]) -> int:
        n = len(grid)
        if grid[0][0] or grid[n - 1][n - 1]: return -1
        q = deque([(0, 0, 1)]); grid[0][0] = 1
        while q:
            r, c, d = q.popleft()
            if r == c == n - 1: return d
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < n and 0 <= nc < n and grid[nr][nc] == 0:
                        grid[nr][nc] = 1; q.append((nr, nc, d + 1))
        return -1`,
    hints: ['Unweighted shortest path: BFS.'],
    complexity: { time: 'O(n²)', space: 'O(n²)' },
    editorial: 'BFS over 8 neighbours from the start cell, marking cells when enqueued.',
  },
  {
    slug: 'network-delay-time',
    title: 'Network Delay Time',
    difficulty: 'Medium',
    tags: ['Graphs', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/network-delay-time/',
    statement: '`times[i] = [u, v, w]` is a directed edge from node `u` to node `v` taking `w` time (nodes are 1..n). A signal starts at node `k`. Return how long until every node receives it, or -1 if some node never does.',
    constraints: ['1 <= k <= n <= 100', '1 <= times.length <= 6000', '0 <= w <= 100'],
    signature: { functionName: 'networkDelayTime', params: [{ name: 'times', type: 'int[][]' }, { name: 'n', type: 'int' }, { name: 'k', type: 'int' }], returnType: 'int' },
    examples: [{ args: [[[2, 1, 1], [2, 3, 1], [3, 4, 1]], 4, 2], output: 2 }, { args: [[[1, 2, 1]], 2, 1], output: 1 }, { args: [[[1, 2, 1]], 2, 2], output: -1 }],
    generate: (rng) => [[directedEdges(rng, 100, 6000, false).map(([a, b]) => [a + 1, b + 1, rng.int(0, 100)]), 100, 1], [directedEdges(rng, 100, 150, false).map(([a, b]) => [a + 1, b + 1, rng.int(0, 100)]), 100, 50]],
    reference: `class Solution:
    def networkDelayTime(self, times: List[List[int]], n: int, k: int) -> int:
        adj = defaultdict(list)
        for u, v, w in times: adj[u].append((v, w))
        dist = {}; h = [(0, k)]
        while h:
            d, u = heappop(h)
            if u in dist: continue
            dist[u] = d
            for v, w in adj[u]:
                if v not in dist: heappush(h, (d + w, v))
        return max(dist.values()) if len(dist) == n else -1`,
    hints: ['Single-source shortest paths with non-negative weights: Dijkstra.'],
    complexity: { time: 'O(E log V)', space: 'O(V + E)' },
    editorial: 'Run Dijkstra from k; the answer is the largest final distance, or -1 if a node is unreachable.',
  },
  {
    slug: 'path-with-minimum-effort',
    title: 'Path With Minimum Effort',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix', 'Heaps', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/path-with-minimum-effort/',
    statement: 'Walk from the top-left to the bottom-right cell of `heights`, moving up/down/left/right. A path\'s effort is the largest absolute height difference between consecutive cells on it. Return the minimum effort.',
    constraints: ['1 <= rows, cols <= 100', '1 <= heights[i][j] <= 10^6'],
    signature: { functionName: 'minimumEffortPath', params: [{ name: 'heights', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 2, 2], [3, 8, 2], [5, 3, 5]]], output: 2 }, { args: [[[1, 2, 3], [3, 8, 4], [5, 3, 5]]], output: 1 }, { args: [[[1, 2, 1, 1, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 2, 1, 2, 1], [1, 1, 1, 2, 1]]], output: 0 }],
    edgeCases: [[[[7]]]],
    generate: (rng) => [[intGrid(rng, 100, 100, 1, 1e6)], [intGrid(rng, 100, 100, 1, 10)]],
    reference: `class Solution:
    def minimumEffortPath(self, heights: List[List[int]]) -> int:
        R, C = len(heights), len(heights[0])
        best = [[float('inf')] * C for _ in range(R)]; best[0][0] = 0
        h = [(0, 0, 0)]
        while h:
            e, r, c = heappop(h)
            if (r, c) == (R - 1, C - 1): return e
            if e > best[r][c]: continue
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < R and 0 <= nc < C:
                    ne = max(e, abs(heights[nr][nc] - heights[r][c]))
                    if ne < best[nr][nc]:
                        best[nr][nc] = ne; heappush(h, (ne, nr, nc))
        return 0`,
    hints: ['Dijkstra works when the path cost is a maximum instead of a sum.'],
    complexity: { time: 'O(m·n log(m·n))', space: 'O(m·n)' },
    editorial: 'Dijkstra with cost = max(edge differences). Alternatives: binary search on effort + BFS, or union-find over sorted edges.',
  },
  {
    slug: 'cheapest-flights-within-k-stops',
    title: 'Cheapest Flights Within K Stops',
    difficulty: 'Medium',
    tags: ['Graphs', 'Dynamic Programming', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/cheapest-flights-within-k-stops/',
    statement: '`flights[i] = [from, to, price]` are one-way flights between cities `0..n-1`. Return the cheapest price from `src` to `dst` using at most `k` intermediate stops, or -1.',
    constraints: ['1 <= n <= 100', '0 <= flights.length <= n·(n-1)/2', '1 <= price <= 10^4', '0 <= k < n'],
    signature: {
      functionName: 'findCheapestPrice',
      params: [{ name: 'n', type: 'int' }, { name: 'flights', type: 'int[][]' }, { name: 'src', type: 'int' }, { name: 'dst', type: 'int' }, { name: 'k', type: 'int' }],
      returnType: 'int',
    },
    examples: [{ args: [4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1], output: 700 }, { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1], output: 200 }, { args: [3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0], output: 500 }],
    generate: (rng) => {
      const f = directedEdges(rng, 100, 2000, false).map(([a, b]) => [a, b, rng.int(1, 10000)]);
      return [[100, f, 0, 99, 2], [100, f, 5, 50, 99], [100, f, 3, 7, 0]];
    },
    reference: `class Solution:
    def findCheapestPrice(self, n: int, flights: List[List[int]], src: int, dst: int, k: int) -> int:
        cost = [float('inf')] * n; cost[src] = 0
        for _ in range(k + 1):
            nxt = cost[:]
            for a, b, p in flights:
                if cost[a] + p < nxt[b]: nxt[b] = cost[a] + p
            cost = nxt
        return -1 if cost[dst] == float('inf') else cost[dst]`,
    hints: ['Plain Dijkstra ignores the stop limit. Relax all edges k + 1 times (Bellman-Ford), using last round\'s costs.'],
    complexity: { time: 'O(k · E)', space: 'O(n)' },
    editorial: 'Bellman-Ford limited to k + 1 rounds; copying the array each round stops a path from using more edges than allowed.',
  },
  {
    slug: 'swim-in-rising-water',
    title: 'Swim in Rising Water',
    difficulty: 'Hard',
    tags: ['Graphs', 'Matrix', 'Heaps', 'Binary Search'],
    leetcode: 'https://leetcode.com/problems/swim-in-rising-water/',
    statement: '`grid[i][j]` is the elevation of a cell; all elevations are distinct values 0..n²-1. At time `t` the water depth is `t` and you may swim between adjacent cells if both elevations are at most `t` (swimming itself takes no time). Return the earliest time you can reach the bottom-right from the top-left.',
    constraints: ['1 <= n <= 50', 'grid is a permutation of 0..n²-1'],
    signature: { functionName: 'swimInWater', params: [{ name: 'grid', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[0, 2], [1, 3]]], output: 3 }, { args: [[[0, 1, 2, 3, 4], [24, 23, 22, 21, 5], [12, 13, 14, 15, 16], [11, 17, 18, 19, 20], [10, 9, 8, 7, 6]]], output: 16 }],
    edgeCases: [[[[0]]]],
    generate: (rng) => [50, 20].map((n) => {
      const p = rng.shuffle(Array.from({ length: n * n }, (_, i) => i));
      return [Array.from({ length: n }, (_, r) => p.slice(r * n, r * n + n))];
    }),
    reference: `class Solution:
    def swimInWater(self, grid: List[List[int]]) -> int:
        n = len(grid); seen = {(0, 0)}; h = [(grid[0][0], 0, 0)]; t = 0
        while h:
            e, r, c = heappop(h); t = max(t, e)
            if r == c == n - 1: return t
            for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
                if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in seen:
                    seen.add((nr, nc)); heappush(h, (grid[nr][nc], nr, nc))
        return t`,
    hints: ['The answer is the smallest possible maximum elevation along a path.'],
    complexity: { time: 'O(n² log n)', space: 'O(n²)' },
    editorial: 'Dijkstra-style: always expand the lowest reachable cell; the highest elevation popped before reaching the target is the answer.',
  },
  {
    slug: 'min-cost-to-connect-all-points',
    title: 'Min Cost to Connect All Points',
    difficulty: 'Medium',
    tags: ['Graphs', 'Heaps'],
    leetcode: 'https://leetcode.com/problems/min-cost-to-connect-all-points/',
    statement: 'Connecting two points costs their Manhattan distance |x1 - x2| + |y1 - y2|. Return the minimum total cost so that every pair of points is connected by some path.',
    constraints: ['1 <= points.length <= 1000', '-10^6 <= x, y <= 10^6', 'points are distinct'],
    signature: { functionName: 'minCostConnectPoints', params: [{ name: 'points', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]], output: 20 }, { args: [[[3, 12], [-2, 5], [-4, 1]]], output: 18 }],
    edgeCases: [[[[0, 0]]]],
    generate: (rng) => {
      const pts = []; const seen = new Set();
      while (pts.length < 1000) { const p = [rng.int(-1e6, 1e6), rng.int(-1e6, 1e6)]; const k = p.join(); if (!seen.has(k)) { seen.add(k); pts.push(p); } }
      return [[pts]];
    },
    reference: `class Solution:
    def minCostConnectPoints(self, points: List[List[int]]) -> int:
        n = len(points); best = [float('inf')] * n; used = [False] * n
        best[0] = 0; total = 0
        for _ in range(n):
            u = min((i for i in range(n) if not used[i]), key=lambda i: best[i])
            used[u] = True; total += best[u]
            ux, uy = points[u]
            for v in range(n):
                if not used[v]:
                    d = abs(points[v][0] - ux) + abs(points[v][1] - uy)
                    if d < best[v]: best[v] = d
        return total`,
    hints: ['This is a minimum spanning tree on a complete graph.', "Prim's algorithm with an array (O(n²)) beats sorting all n² edges."],
    complexity: { time: 'O(n²)', space: 'O(n)' },
    editorial: "Dense-graph Prim: keep the cheapest connection cost for every point outside the tree and add the cheapest one each round. Kruskal over all edges also works.",
  },
  {
    slug: 'number-of-provinces',
    title: 'Number of Provinces',
    difficulty: 'Medium',
    tags: ['Graphs', 'Matrix'],
    leetcode: 'https://leetcode.com/problems/number-of-provinces/',
    statement: '`isConnected[i][j] = 1` means cities `i` and `j` are directly connected. A province is a group of cities connected directly or indirectly. Return the number of provinces.',
    constraints: ['1 <= n <= 200', 'isConnected is symmetric with 1s on the diagonal'],
    signature: { functionName: 'findCircleNum', params: [{ name: 'isConnected', type: 'int[][]' }], returnType: 'int' },
    examples: [{ args: [[[1, 1, 0], [1, 1, 0], [0, 0, 1]]], output: 2 }, { args: [[[1, 0, 0], [0, 1, 0], [0, 0, 1]]], output: 3 }],
    generate: (rng) => [150, 30].map((m) => {
      const n = 200; const g = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => (i === j ? 1 : 0)));
      for (const [a, b] of randomEdges(rng, n, m)) { g[a][b] = 1; g[b][a] = 1; }
      return [g];
    }),
    reference: `class Solution:
    def findCircleNum(self, isConnected: List[List[int]]) -> int:
        n = len(isConnected); seen = [False] * n; count = 0
        for s in range(n):
            if seen[s]: continue
            count += 1; st = [s]; seen[s] = True
            while st:
                u = st.pop()
                for v in range(n):
                    if isConnected[u][v] and not seen[v]: seen[v] = True; st.append(v)
        return count`,
    hints: ['Count connected components with DFS or union-find.'],
    complexity: { time: 'O(n²)', space: 'O(n)' },
    editorial: 'Each DFS launched from an unvisited city discovers exactly one province.',
  },
];
