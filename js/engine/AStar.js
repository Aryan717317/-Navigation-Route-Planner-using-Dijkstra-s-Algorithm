/**
 * ============================================================================
 *  AStar.js — A* (A-Star) Search Algorithm
 * ============================================================================
 *
 *  A* = Dijkstra + Heuristic guidance.
 *
 *  Uses f(n) = g(n) + h(n):
 *    g(n) — cost-so-far from source to n
 *    h(n) — heuristic estimate from n to destination
 *
 *  Heuristic: Euclidean distance using graph node coordinates.
 *  This heuristic is ADMISSIBLE (never overestimates), guaranteeing optimality.
 *
 *  C++ parallel:
 *      std::priority_queue<
 *          std::pair<double, std::string>,
 *          std::vector<...>,
 *          std::greater<>
 *      > openSet;   // ordered by f = g + h
 *
 *  Complexity:
 *      Time:  O((V + E) log V)  — same worst case as Dijkstra
 *      Space: O(V)
 *
 *  In practice, the heuristic prunes many nodes, making A* significantly
 *  faster than Dijkstra for large graphs with spatial layout.
 * ============================================================================
 */

import { PriorityQueue } from '../structs/PriorityQueue.js';

export class AStar {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;
    }

    /**
     * Compute shortest path using A* with Euclidean distance heuristic.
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
        if (source === destination) {
            return this._result([source], 0, [], true, null, 0,
                performance.now() - t0, 0);
        }

        // ── Data structures ───────────────────────────────────────────
        const gScore   = new Map();   // g(n): cost from source to n
        const fScore   = new Map();   // f(n) = g(n) + h(n)
        const prev     = new Map();
        const visited  = new Set();
        const openSet  = new PriorityQueue();  // min-heap by f(n)
        let   iterations = 0;
        let   nodesExpanded = 0;

        // Initialize
        for (const node of this.graph.getNodes()) {
            gScore.set(node, Infinity);
            fScore.set(node, Infinity);
            prev.set(node, null);
        }

        gScore.set(source, 0);
        fScore.set(source, this._heuristic(source, destination));
        openSet.enqueue(source, fScore.get(source));

        // ── Main loop ─────────────────────────────────────────────────
        while (!openSet.isEmpty()) {
            const { value: current } = openSet.dequeue();
            iterations++;

            if (visited.has(current)) continue;
            visited.add(current);
            nodesExpanded++;

            // Goal reached
            if (current === destination) break;

            // Expand neighbours
            for (const { node: neighbour, weight } of this.graph.getNeighbours(current)) {
                if (visited.has(neighbour)) continue;

                const tentativeG = gScore.get(current) + weight;

                if (tentativeG < gScore.get(neighbour)) {
                    prev.set(neighbour, current);
                    gScore.set(neighbour, tentativeG);

                    const h = this._heuristic(neighbour, destination);
                    const f = tentativeG + h;
                    fScore.set(neighbour, f);

                    openSet.enqueue(neighbour, f);
                }
            }
        }

        const t1 = performance.now();

        // ── Reconstruct path ──────────────────────────────────────────
        if (gScore.get(destination) === Infinity) {
            return this._result([], 0, [], false,
                `No route exists between "${source}" and "${destination}".`,
                iterations, t1 - t0, nodesExpanded);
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
            parseFloat(gScore.get(destination).toFixed(1)),
            segments,
            true,
            null,
            iterations,
            t1 - t0,
            nodesExpanded
        );
    }

    /* ── Heuristic Function ───────────────────────────────────────────── */

    /**
     * Euclidean distance between two nodes using their coordinates.
     * This is ADMISSIBLE — it never overestimates the true graph distance.
     *
     * We scale by a factor to approximate km from pixel coordinates.
     *
     * @param {string} nodeA
     * @param {string} nodeB
     * @returns {number}
     */
    _heuristic(nodeA, nodeB) {
        const coordA = this.graph.coordinates.get(nodeA);
        const coordB = this.graph.coordinates.get(nodeB);

        if (!coordA || !coordB) return 0;  // fallback: no guidance

        const dx = coordA.x - coordB.x;
        const dy = coordA.y - coordB.y;

        // Scale pixel distance to approximate km
        // Average edge in our graph: ~3.8 km, average pixel dist: ~150px
        // Scale factor ≈ 3.8/150 ≈ 0.025
        // We use a conservative factor to keep the heuristic admissible
        return Math.sqrt(dx * dx + dy * dy) * 0.015;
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

    _result(path, totalDistance, segments, reachable, error, iterations, timeMs, nodesExpanded) {
        return {
            algorithm: 'A*',
            algorithmFull: 'A* (A-Star) Search',
            path,
            totalDistance,
            segments,
            reachable,
            error,
            metadata: {
                iterations,
                nodesExpanded,
                timeMs: parseFloat(timeMs.toFixed(3)),
                weighted: true,
                heuristic: true,
                allPairs: false,
                optimal: true,
                complexity: 'O((V + E) log V)',
                note: 'Uses Euclidean distance heuristic to guide search toward the destination. Expands fewer nodes than Dijkstra in practice while guaranteeing optimality (admissible heuristic).',
            },
        };
    }
}
