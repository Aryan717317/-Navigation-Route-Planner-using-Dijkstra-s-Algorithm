/**
 * ============================================================================
 *  BellmanFord.js — Bellman-Ford Shortest Path Algorithm
 * ============================================================================
 *
 *  Supports NEGATIVE edge weights and detects negative-weight cycles.
 *  More robust but slower than Dijkstra's.
 *
 *  C++ parallel:
 *      for (int i = 0; i < V - 1; i++)
 *          for (auto& [u, edges] : adjList)
 *              for (auto& [v, w] : edges)
 *                  if (dist[u] + w < dist[v])
 *                      dist[v] = dist[u] + w;
 *
 *  Complexity:
 *      Time:  O(V · E)
 *      Space: O(V)
 *
 *  Detects negative cycles on the V-th pass.
 * ============================================================================
 */

export class BellmanFord {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;
    }

    /**
     * Compute shortest path using Bellman-Ford algorithm.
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
                `Source "${source}" not found in the map.`, 0, 0, false);
        }
        if (!this.graph.hasNode(destination)) {
            return this._result([], 0, [], false,
                `Destination "${destination}" not found in the map.`, 0, 0, false);
        }
        if (source === destination) {
            return this._result([source], 0, [], true, null, 0,
                performance.now() - t0, false);
        }

        const nodes = this.graph.getNodes();
        const V = nodes.length;

        // ── Initialize distances ──────────────────────────────────────
        const dist = new Map();
        const prev = new Map();

        for (const node of nodes) {
            dist.set(node, Infinity);
            prev.set(node, null);
        }
        dist.set(source, 0);

        // ── Collect all edges (for iteration) ─────────────────────────
        const allEdges = [];
        for (const [from, neighbours] of this.graph.adjacencyList) {
            for (const { node: to, weight } of neighbours) {
                allEdges.push({ from, to, weight });
            }
        }

        // ── Relax edges V-1 times ─────────────────────────────────────
        let iterations = 0;
        let updated = false;

        for (let i = 0; i < V - 1; i++) {
            updated = false;

            for (const { from, to, weight } of allEdges) {
                iterations++;
                if (dist.get(from) === Infinity) continue;

                const newDist = dist.get(from) + weight;
                if (newDist < dist.get(to)) {
                    dist.set(to, newDist);
                    prev.set(to, from);
                    updated = true;
                }
            }

            // Early termination — no changes in this pass
            if (!updated) break;
        }

        // ── Check for negative-weight cycles (V-th pass) ─────────────
        let hasNegativeCycle = false;
        for (const { from, to, weight } of allEdges) {
            if (dist.get(from) === Infinity) continue;
            if (dist.get(from) + weight < dist.get(to)) {
                hasNegativeCycle = true;
                break;
            }
        }

        const t1 = performance.now();

        if (hasNegativeCycle) {
            return this._result([], 0, [], false,
                'Negative-weight cycle detected! Shortest path is undefined.',
                iterations, t1 - t0, true);
        }

        // ── Reconstruct path ──────────────────────────────────────────
        if (dist.get(destination) === Infinity) {
            return this._result([], 0, [], false,
                `No route exists between "${source}" and "${destination}".`,
                iterations, t1 - t0, false);
        }

        const path = [];
        let current = destination;
        while (current !== null) {
            path.unshift(current);
            current = prev.get(current);
        }

        const segments = this._buildSegments(path);

        return this._result(
            path,
            parseFloat(dist.get(destination).toFixed(1)),
            segments,
            true,
            null,
            iterations,
            t1 - t0,
            false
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

    _result(path, totalDistance, segments, reachable, error, iterations, timeMs, negativeCycle) {
        return {
            algorithm: 'Bellman-Ford',
            algorithmFull: 'Bellman-Ford Algorithm',
            path,
            totalDistance,
            segments,
            reachable,
            error,
            metadata: {
                iterations,
                timeMs: parseFloat(timeMs.toFixed(3)),
                weighted: true,
                heuristic: false,
                allPairs: false,
                optimal: true,
                negativeCycleDetected: negativeCycle,
                supportsNegativeWeights: true,
                complexity: 'O(V · E)',
                note: 'Supports negative edge weights and detects negative cycles. Slower than Dijkstra but more robust.',
            },
        };
    }
}
