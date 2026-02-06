/**
 * ============================================================================
 *  BFS.js — Breadth-First Search (Unweighted Shortest Path)
 * ============================================================================
 *
 *  BFS treats ALL edges as having equal weight (weight = 1 hop).
 *  It finds the path with the fewest number of edges (hops), NOT the
 *  shortest weighted distance.
 *
 *  This serves as a BASELINE comparison against weighted algorithms.
 *
 *  C++ parallel:
 *      std::queue<std::string> frontier;
 *      std::unordered_set<std::string> visited;
 *      std::unordered_map<std::string, std::string> prev;
 *
 *  Complexity:
 *      Time:  O(V + E)
 *      Space: O(V)
 *
 *  Limitation: Ignores edge weights — not optimal for weighted graphs.
 * ============================================================================
 */

export class BFS {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;
    }

    /**
     * Find the shortest path by hop count (unweighted) using BFS.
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
                `Source "${source}" not found in the map.`, 0, 0);
        }
        if (!this.graph.hasNode(destination)) {
            return this._result([], 0, [], false,
                `Destination "${destination}" not found in the map.`, 0, 0);
        }
        if (source === destination) {
            return this._result([source], 0, [], true, null, 0, performance.now() - t0);
        }

        // ── BFS using a FIFO queue (mirrors C++ std::queue) ───────────
        const queue   = [source];          // FIFO frontier
        const visited = new Set([source]); // already-seen nodes
        const prev    = new Map();         // predecessor map
        let iterations = 0;

        while (queue.length > 0) {
            const current = queue.shift();  // dequeue front
            iterations++;

            if (current === destination) break;

            for (const { node: neighbour } of this.graph.getNeighbours(current)) {
                if (!visited.has(neighbour)) {
                    visited.add(neighbour);
                    prev.set(neighbour, current);
                    queue.push(neighbour);   // enqueue back
                }
            }
        }

        // ── Reconstruct path ──────────────────────────────────────────
        if (!prev.has(destination) && source !== destination) {
            return this._result([], 0, [], false,
                `No route exists between "${source}" and "${destination}".`,
                iterations, performance.now() - t0);
        }

        const path = [];
        let current = destination;
        while (current !== undefined && current !== null) {
            path.unshift(current);
            current = prev.get(current);
        }

        // BFS "distance" = number of hops (unweighted)
        // But we also compute the real weighted distance along this path
        const segments = this._buildSegments(path);
        const totalDistance = parseFloat(
            segments.reduce((sum, s) => sum + s.distance, 0).toFixed(1)
        );

        const t1 = performance.now();

        return this._result(path, totalDistance, segments, true, null,
            iterations, t1 - t0);
    }

    /* ── Helpers ──────────────────────────────────────────────────────── */

    _buildSegments(path) {
        const segments = [];
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to   = path[i + 1];
            const edge = this.graph.getNeighbours(from).find(e => e.node === to);
            segments.push({ from, to, distance: edge ? edge.weight : 1 });
        }
        return segments;
    }

    _result(path, totalDistance, segments, reachable, error, iterations, timeMs) {
        return {
            algorithm: 'BFS',
            algorithmFull: 'Breadth-First Search',
            path,
            totalDistance,
            segments,
            reachable,
            error,
            metadata: {
                iterations,
                timeMs: parseFloat(timeMs.toFixed(3)),
                weighted: false,
                heuristic: false,
                allPairs: false,
                optimal: false,   // NOT optimal for weighted graphs
                complexity: 'O(V + E)',
                note: 'Finds the fewest-hop path. Ignores edge weights — the total distance shown is the weighted distance along the BFS hop-optimal path, which may NOT be the shortest weighted path.',
            },
        };
    }
}
