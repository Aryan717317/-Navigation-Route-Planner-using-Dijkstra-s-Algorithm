/**
 * ============================================================================
 *  FloydWarshall.js — Floyd-Warshall All-Pairs Shortest Paths
 * ============================================================================
 *
 *  Computes shortest paths between ALL pairs of nodes simultaneously.
 *  Results are cached — subsequent queries are O(V) path reconstruction.
 *
 *  C++ parallel:
 *      double dist[V][V];
 *      int    next[V][V];
 *      for (int k = 0; k < V; k++)
 *          for (int i = 0; i < V; i++)
 *              for (int j = 0; j < V; j++)
 *                  if (dist[i][k] + dist[k][j] < dist[i][j])
 *                      dist[i][j] = dist[i][k] + dist[k][j];
 *
 *  Complexity:
 *      Precomputation: O(V³)
 *      Per query:      O(V)  — just path reconstruction
 *      Space:          O(V²)
 *
 *  Best for: small-to-medium graphs where many queries are expected.
 *  This demonstrates PRECOMPUTATION vs QUERY-TIME trade-off.
 * ============================================================================
 */

export class FloydWarshall {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;

        /** @type {Map<string, Map<string, number>> | null} */
        this._distMatrix = null;
        /** @type {Map<string, Map<string, string|null>> | null} */
        this._nextMatrix = null;
        /** @type {boolean} */
        this._computed = false;
        /** @type {number} Precomputation time in ms */
        this._precomputeTime = 0;
        /** @type {number} Precomputation iterations */
        this._precomputeIterations = 0;
    }

    /**
     * Run the full Floyd-Warshall precomputation.
     * Called once; results are cached for all subsequent queries.
     */
    precompute() {
        if (this._computed) return;

        const t0 = performance.now();
        const nodes = this.graph.getNodes();
        const n = nodes.length;

        // ── Initialize distance and next-hop matrices ─────────────────
        const dist = new Map();
        const next = new Map();

        for (const i of nodes) {
            dist.set(i, new Map());
            next.set(i, new Map());
            for (const j of nodes) {
                dist.get(i).set(j, i === j ? 0 : Infinity);
                next.get(i).set(j, null);
            }
        }

        // ── Fill in direct edges ──────────────────────────────────────
        for (const [from, neighbours] of this.graph.adjacencyList) {
            for (const { node: to, weight } of neighbours) {
                if (weight < dist.get(from).get(to)) {
                    dist.get(from).set(to, weight);
                    next.get(from).set(to, to);
                }
            }
        }

        // Self-loops: next[i][i] = i
        for (const node of nodes) {
            next.get(node).set(node, node);
        }

        // ── Core Floyd-Warshall triple loop ───────────────────────────
        let iterations = 0;

        for (const k of nodes) {
            for (const i of nodes) {
                for (const j of nodes) {
                    iterations++;
                    const throughK = dist.get(i).get(k) + dist.get(k).get(j);

                    if (throughK < dist.get(i).get(j)) {
                        dist.get(i).set(j, throughK);
                        next.get(i).set(j, next.get(i).get(k));
                    }
                }
            }
        }

        this._distMatrix = dist;
        this._nextMatrix = next;
        this._computed = true;
        this._precomputeTime = performance.now() - t0;
        this._precomputeIterations = iterations;
    }

    /**
     * Invalidate the cache (call when the graph changes).
     */
    invalidate() {
        this._computed = false;
        this._distMatrix = null;
        this._nextMatrix = null;
    }

    /**
     * Query shortest path from cached all-pairs data.
     *
     * @param {string} source
     * @param {string} destination
     * @returns {import('./RoutePlanner.js').RouteResult}
     */
    computeShortestPath(source, destination) {
        const t0 = performance.now();

        // ── Validation ────────────────────────────────────────────────
        if (!this.graph.hasNode(source)) {
            return this._result([], 0, [], false,
                `Source "${source}" not found in the map.`, 0, 0, 0);
        }
        if (!this.graph.hasNode(destination)) {
            return this._result([], 0, [], false,
                `Destination "${destination}" not found in the map.`, 0, 0, 0);
        }

        // ── Ensure precomputation is done ─────────────────────────────
        if (!this._computed) {
            this.precompute();
        }

        if (source === destination) {
            return this._result([source], 0, [], true, null, 0,
                performance.now() - t0, this._precomputeIterations);
        }

        // ── Look up from cached matrix ────────────────────────────────
        const totalDist = this._distMatrix.get(source).get(destination);

        if (totalDist === Infinity) {
            return this._result([], 0, [], false,
                `No route exists between "${source}" and "${destination}".`,
                0, performance.now() - t0, this._precomputeIterations);
        }

        // ── Reconstruct path using next-hop matrix ────────────────────
        const path = [source];
        let current = source;
        let safety = 0;
        const maxSteps = this.graph.nodeCount + 1;

        while (current !== destination && safety < maxSteps) {
            current = this._nextMatrix.get(current).get(destination);
            if (current === null) break;
            path.push(current);
            safety++;
        }

        const t1 = performance.now();

        if (current !== destination) {
            return this._result([], 0, [], false,
                `Path reconstruction failed for "${source}" → "${destination}".`,
                0, t1 - t0, this._precomputeIterations);
        }

        const segments = this._buildSegments(path);

        return this._result(
            path,
            parseFloat(totalDist.toFixed(1)),
            segments,
            true,
            null,
            0,    // query iterations are trivial (path reconstruction only)
            t1 - t0,
            this._precomputeIterations
        );
    }

    /* ── Helpers ──────────────────────────────────────────────────────── */

    _buildSegments(path) {
        const segments = [];
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to   = path[i + 1];
            const edge = this.graph.getNeighbours(from).find(e => e.node === to);
            segments.push({ from, to, distance: edge ? edge.weight : 0 });
        }
        return segments;
    }

    _result(path, totalDistance, segments, reachable, error, queryIterations, timeMs, precomputeIterations) {
        return {
            algorithm: 'Floyd-Warshall',
            algorithmFull: 'Floyd-Warshall All-Pairs',
            path,
            totalDistance,
            segments,
            reachable,
            error,
            metadata: {
                iterations: precomputeIterations,
                queryIterations,
                timeMs: parseFloat(timeMs.toFixed(3)),
                precomputeTimeMs: parseFloat(this._precomputeTime.toFixed(3)),
                cached: this._computed,
                weighted: true,
                heuristic: false,
                allPairs: true,
                optimal: true,
                supportsNegativeWeights: true,
                complexity: 'O(V³) precompute · O(V) query',
                note: 'Precomputes ALL-PAIRS shortest paths in O(V³). Subsequent queries are O(V) path reconstruction from cache. Best when many queries are needed on the same graph.',
            },
        };
    }
}
