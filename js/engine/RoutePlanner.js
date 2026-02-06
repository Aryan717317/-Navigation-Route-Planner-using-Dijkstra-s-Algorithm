/**
 * ============================================================================
 *  RoutePlanner.js — Dijkstra's Shortest-Path Engine
 * ============================================================================
 *
 *  This module mirrors the logic of a C++ automotive navigation engine:
 *
 *      struct DijkstraResult {
 *          std::vector<std::string> path;
 *          double                   totalDistance;
 *          bool                     reachable;
 *      };
 *
 *      DijkstraResult computeShortestPath(
 *          const Graph& graph,
 *          const std::string& source,
 *          const std::string& destination
 *      );
 *
 *  Algorithm:  Dijkstra's Algorithm (greedy, non-negative weights only)
 *  Complexity: O((V + E) log V) with a binary-heap priority queue
 *
 *  Returns an object containing:
 *    • path           — ordered list of nodes from source → destination
 *    • totalDistance   — sum of edge weights along the path (km)
 *    • segments        — per-hop details [{ from, to, distance }]
 *    • reachable       — false when no path exists
 * ============================================================================
 */

import { PriorityQueue } from '../structs/PriorityQueue.js';

/**
 * @typedef {Object} RouteResult
 * @property {string[]}  path          — Ordered node names from source → dest.
 * @property {number}    totalDistance  — Cumulative distance in km.
 * @property {{ from: string, to: string, distance: number }[]} segments
 * @property {boolean}   reachable     — True if destination is reachable.
 */

export class RoutePlanner {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        /** @type {import('../structs/Graph.js').Graph} */
        this.graph = graph;
    }

    /* ── Public API ───────────────────────────────────────────────────── */

    /**
     * Compute the shortest path between two locations using Dijkstra's
     * Algorithm.
     *
     * @param {string} source      — Starting location name.
     * @param {string} destination — Target location name.
     * @returns {RouteResult}
     */
    computeShortestPath(source, destination) {
        // ── Validation ────────────────────────────────────────────────
        if (!this.graph.hasNode(source)) {
            return this._unreachableResult(source, destination,
                `Source "${source}" not found in the map.`);
        }
        if (!this.graph.hasNode(destination)) {
            return this._unreachableResult(source, destination,
                `Destination "${destination}" not found in the map.`);
        }
        if (source === destination) {
            return {
                path: [source],
                totalDistance: 0,
                segments: [],
                reachable: true,
                error: null,
            };
        }

        // ── Data structures (mirroring C++ maps) ──────────────────────
        /** dist[node] = shortest known distance from source */
        const dist = new Map();
        /** prev[node] = previous node on the shortest path */
        const prev = new Map();
        /** visited set — once finalized, never revisit */
        const visited = new Set();

        // Initialize all distances to Infinity
        for (const node of this.graph.getNodes()) {
            dist.set(node, Infinity);
            prev.set(node, null);
        }
        dist.set(source, 0);

        // ── Priority queue (min-heap by distance) ─────────────────────
        const pq = new PriorityQueue();
        pq.enqueue(source, 0);

        // ── Main loop ─────────────────────────────────────────────────
        while (!pq.isEmpty()) {
            const { value: current, priority: currentDist } = pq.dequeue();

            // Skip if already finalized
            if (visited.has(current)) continue;
            visited.add(current);

            // Early exit — destination reached with optimal distance
            if (current === destination) break;

            // Relax neighbours
            for (const { node: neighbour, weight } of this.graph.getNeighbours(current)) {
                if (visited.has(neighbour)) continue;

                const newDist = currentDist + weight;

                if (newDist < dist.get(neighbour)) {
                    dist.set(neighbour, newDist);
                    prev.set(neighbour, current);
                    pq.enqueue(neighbour, newDist);
                }
            }
        }

        // ── Reconstruct path ──────────────────────────────────────────
        if (dist.get(destination) === Infinity) {
            return this._unreachableResult(source, destination,
                `No route exists between "${source}" and "${destination}".`);
        }

        const path = this._reconstructPath(prev, source, destination);
        const segments = this._buildSegments(path);

        return {
            path,
            totalDistance: parseFloat(dist.get(destination).toFixed(1)),
            segments,
            reachable: true,
            error: null,
        };
    }

    /**
     * Compute shortest paths from a single source to ALL other nodes.
     * Useful for future "nearest POI" features.
     *
     * @param {string} source
     * @returns {Map<string, number>}  — Map of node → shortest distance.
     */
    computeAllDistances(source) {
        const dist = new Map();
        const visited = new Set();
        const pq = new PriorityQueue();

        for (const node of this.graph.getNodes()) {
            dist.set(node, Infinity);
        }
        dist.set(source, 0);
        pq.enqueue(source, 0);

        while (!pq.isEmpty()) {
            const { value: current, priority: currentDist } = pq.dequeue();
            if (visited.has(current)) continue;
            visited.add(current);

            for (const { node: neighbour, weight } of this.graph.getNeighbours(current)) {
                if (visited.has(neighbour)) continue;
                const newDist = currentDist + weight;
                if (newDist < dist.get(neighbour)) {
                    dist.set(neighbour, newDist);
                    pq.enqueue(neighbour, newDist);
                }
            }
        }

        return dist;
    }

    /* ── Private helpers ──────────────────────────────────────────────── */

    /**
     * Walk the `prev` map backwards from destination to source.
     * @param {Map<string, string|null>} prev
     * @param {string} source
     * @param {string} destination
     * @returns {string[]}
     */
    _reconstructPath(prev, source, destination) {
        const path = [];
        let current = destination;

        while (current !== null) {
            path.unshift(current);
            current = prev.get(current);
        }

        return path;
    }

    /**
     * Build per-hop segment details from the ordered path.
     * @param {string[]} path
     * @returns {{ from: string, to: string, distance: number }[]}
     */
    _buildSegments(path) {
        const segments = [];
        for (let i = 0; i < path.length - 1; i++) {
            const from = path[i];
            const to   = path[i + 1];
            const edge = this.graph.getNeighbours(from)
                .find(e => e.node === to);
            segments.push({
                from,
                to,
                distance: edge ? edge.weight : 0,
            });
        }
        return segments;
    }

    /**
     * Factory for a "no route" result object.
     * @param {string} source
     * @param {string} destination
     * @param {string} message
     * @returns {RouteResult}
     */
    _unreachableResult(source, destination, message) {
        return {
            path: [],
            totalDistance: 0,
            segments: [],
            reachable: false,
            error: message,
        };
    }
}
