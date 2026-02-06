/**
 * ============================================================================
 *  RoutePlanner.js — Unified Navigation Engine Facade
 * ============================================================================
 *
 *  Acts as the single entry point for all pathfinding algorithms.
 *  The UI layer calls RoutePlanner, which dispatches to the selected
 *  algorithm engine transparently.
 *
 *  Supported algorithms:
 *    • dijkstra       — Dijkstra's Algorithm (default)
 *    • bfs            — Breadth-First Search (unweighted)
 *    • bellman-ford   — Bellman-Ford (supports negative weights)
 *    • astar          — A* Search (heuristic-guided)
 *    • floyd-warshall — Floyd-Warshall (all-pairs, cached)
 *
 *  Common return type (RouteResult):
 *    { algorithm, algorithmFull, path, totalDistance, segments,
 *      reachable, error, metadata }
 * ============================================================================
 */

import { PriorityQueue }  from '../structs/PriorityQueue.js';
import { BFS }             from './BFS.js';
import { BellmanFord }     from './BellmanFord.js';
import { AStar }           from './AStar.js';
import { FloydWarshall }   from './FloydWarshall.js';

/**
 * @typedef {Object} RouteResult
 * @property {string}   algorithm      — Short name (e.g. "Dijkstra")
 * @property {string}   algorithmFull  — Full name
 * @property {string[]} path           — Ordered node names src → dest
 * @property {number}   totalDistance   — Cumulative weighted distance (km)
 * @property {{ from: string, to: string, distance: number }[]} segments
 * @property {boolean}  reachable
 * @property {string|null} error
 * @property {Object}   metadata       — Algorithm-specific perf data
 */

/** Algorithm descriptors for the UI. */
export const ALGORITHMS = {
    'dijkstra': {
        id: 'dijkstra',
        name: 'Dijkstra',
        fullName: "Dijkstra's Algorithm",
        icon: '⚡',
        color: '#00e5ff',
        weighted: true,
        heuristic: false,
        allPairs: false,
        negativeWeights: false,
        complexity: 'O((V+E) log V)',
        description: 'The gold-standard for single-source shortest path on graphs with non-negative weights. Uses a min-heap priority queue to always expand the nearest node.',
    },
    'bfs': {
        id: 'bfs',
        name: 'BFS',
        fullName: 'Breadth-First Search',
        icon: '🔍',
        color: '#448aff',
        weighted: false,
        heuristic: false,
        allPairs: false,
        negativeWeights: false,
        complexity: 'O(V + E)',
        description: 'Finds the path with the fewest hops (edges). Treats all edges as equal weight. Serves as a baseline comparison — NOT optimal for weighted graphs.',
    },
    'bellman-ford': {
        id: 'bellman-ford',
        name: 'Bellman-Ford',
        fullName: 'Bellman-Ford Algorithm',
        icon: '🛡️',
        color: '#ff9100',
        weighted: true,
        heuristic: false,
        allPairs: false,
        negativeWeights: true,
        complexity: 'O(V · E)',
        description: 'Handles negative edge weights and detects negative cycles. More robust than Dijkstra but slower. Relaxes all edges V−1 times.',
    },
    'astar': {
        id: 'astar',
        name: 'A*',
        fullName: 'A* (A-Star) Search',
        icon: '🎯',
        color: '#00e676',
        weighted: true,
        heuristic: true,
        allPairs: false,
        negativeWeights: false,
        complexity: 'O((V+E) log V)',
        description: 'Dijkstra + heuristic guidance. Uses f(n) = g(n) + h(n) with Euclidean distance to steer the search toward the goal. Expands fewer nodes in practice.',
    },
    'floyd-warshall': {
        id: 'floyd-warshall',
        name: 'Floyd-Warshall',
        fullName: 'Floyd-Warshall All-Pairs',
        icon: '🌐',
        color: '#e040fb',
        weighted: true,
        heuristic: false,
        allPairs: true,
        negativeWeights: true,
        complexity: 'O(V³) pre · O(V) query',
        description: 'Precomputes shortest paths between ALL pairs of nodes. Queries are instant from cache. Best when many queries are expected on the same graph.',
    },
};

export class RoutePlanner {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;

        // ── Instantiate all algorithm engines ─────────────────────────
        this._engines = {
            'dijkstra':       null,       // implemented inline (original)
            'bfs':            new BFS(graph),
            'bellman-ford':   new BellmanFord(graph),
            'astar':          new AStar(graph),
            'floyd-warshall': new FloydWarshall(graph),
        };

        // Pre-warm Floyd-Warshall cache
        this._engines['floyd-warshall'].precompute();
    }

    /* ── Public API ───────────────────────────────────────────────────── */

    /**
     * Compute shortest path using the specified algorithm.
     *
     * @param {string} source
     * @param {string} destination
     * @param {string} [algorithmId='dijkstra']
     * @returns {RouteResult}
     */
    computeShortestPath(source, destination, algorithmId = 'dijkstra') {
        if (algorithmId === 'dijkstra') {
            return this._dijkstra(source, destination);
        }

        const engine = this._engines[algorithmId];
        if (!engine) {
            return this._unreachableResult(source, destination,
                `Unknown algorithm "${algorithmId}".`);
        }

        return engine.computeShortestPath(source, destination);
    }

    /**
     * Run ALL algorithms on the same source/destination and return
     * a comparison array.
     *
     * @param {string} source
     * @param {string} destination
     * @returns {RouteResult[]}
     */
    compareAll(source, destination) {
        const results = [];
        for (const algoId of Object.keys(ALGORITHMS)) {
            results.push(this.computeShortestPath(source, destination, algoId));
        }
        return results;
    }

    /* ── Dijkstra (inline, original implementation) ───────────────────── */

    /**
     * @param {string} source
     * @param {string} destination
     * @returns {RouteResult}
     */
    _dijkstra(source, destination) {
        const t0 = performance.now();

        if (!this.graph.hasNode(source)) {
            return this._metaResult([], 0, [], false,
                `Source "${source}" not found in the map.`, 0, 0, 0);
        }
        if (!this.graph.hasNode(destination)) {
            return this._metaResult([], 0, [], false,
                `Destination "${destination}" not found in the map.`, 0, 0, 0);
        }
        if (source === destination) {
            return this._metaResult([source], 0, [], true, null, 0,
                performance.now() - t0, 0);
        }

        const dist    = new Map();
        const prev    = new Map();
        const visited = new Set();
        let iterations    = 0;
        let nodesExpanded = 0;

        for (const node of this.graph.getNodes()) {
            dist.set(node, Infinity);
            prev.set(node, null);
        }
        dist.set(source, 0);

        const pq = new PriorityQueue();
        pq.enqueue(source, 0);

        while (!pq.isEmpty()) {
            const { value: current, priority: currentDist } = pq.dequeue();
            iterations++;

            if (visited.has(current)) continue;
            visited.add(current);
            nodesExpanded++;

            if (current === destination) break;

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

        const t1 = performance.now();

        if (dist.get(destination) === Infinity) {
            return this._metaResult([], 0, [], false,
                `No route exists between "${source}" and "${destination}".`,
                iterations, t1 - t0, nodesExpanded);
        }

        const path = this._reconstructPath(prev, source, destination);
        const segments = this._buildSegments(path);

        return this._metaResult(
            path,
            parseFloat(dist.get(destination).toFixed(1)),
            segments,
            true,
            null,
            iterations,
            t1 - t0,
            nodesExpanded
        );
    }

    /* ── Private helpers ──────────────────────────────────────────────── */

    _reconstructPath(prev, source, destination) {
        const path = [];
        let current = destination;
        while (current !== null) {
            path.unshift(current);
            current = prev.get(current);
        }
        return path;
    }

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

    _metaResult(path, totalDistance, segments, reachable, error, iterations, timeMs, nodesExpanded) {
        return {
            algorithm: 'Dijkstra',
            algorithmFull: "Dijkstra's Algorithm",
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
                heuristic: false,
                allPairs: false,
                optimal: true,
                complexity: 'O((V+E) log V)',
                note: 'The gold-standard shortest-path algorithm for non-negative weights. Uses a min-heap priority queue (greedy expansion).',
            },
        };
    }

    _unreachableResult(source, destination, message) {
        return {
            algorithm: 'Unknown',
            algorithmFull: 'Unknown',
            path: [],
            totalDistance: 0,
            segments: [],
            reachable: false,
            error: message,
            metadata: {},
        };
    }
}
