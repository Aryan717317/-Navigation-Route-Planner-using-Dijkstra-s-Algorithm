/**
 * ============================================================================
 *  Graph.js — Weighted Directed / Undirected Graph (Adjacency List)
 * ============================================================================
 *
 *  Mirrors the C++ pattern:
 *      std::unordered_map<std::string,
 *          std::vector<std::pair<std::string, double>>> adjacencyList;
 *
 *  Each node is a string key (location name).
 *  Each edge is stored as { node: string, weight: number }.
 *
 *  The graph defaults to UNDIRECTED: addEdge(A, B, w) adds both A→B and B→A.
 *  Pass `directed = true` to addEdge() for one-way roads.
 *
 *  Future-proof:
 *    • updateEdgeWeight() lets you simulate traffic / dynamic weights.
 *    • removeEdge() supports road closures.
 *    • Coordinates per node enable canvas visualization.
 * ============================================================================
 */

export class Graph {
    constructor() {
        /**
         * Adjacency list.
         * Key   = node name (string)
         * Value = array of { node: string, weight: number }
         * @type {Map<string, { node: string, weight: number }[]>}
         */
        this.adjacencyList = new Map();

        /**
         * Optional coordinates for visualization.
         * Key   = node name
         * Value = { x: number, y: number }
         * @type {Map<string, { x: number, y: number }>}
         */
        this.coordinates = new Map();
    }

    /* ── Node operations ──────────────────────────────────────────────── */

    /**
     * Add a node (location) to the graph.
     * @param {string} name — Unique location name.
     * @param {number} [x]  — Optional x-coordinate for rendering.
     * @param {number} [y]  — Optional y-coordinate for rendering.
     */
    addNode(name, x = 0, y = 0) {
        if (!this.adjacencyList.has(name)) {
            this.adjacencyList.set(name, []);
        }
        this.coordinates.set(name, { x, y });
    }

    /**
     * Return all node names as an array (sorted alphabetically).
     * @returns {string[]}
     */
    getNodes() {
        return [...this.adjacencyList.keys()].sort();
    }

    /**
     * Check whether a node exists.
     * @param {string} name
     * @returns {boolean}
     */
    hasNode(name) {
        return this.adjacencyList.has(name);
    }

    /* ── Edge operations ──────────────────────────────────────────────── */

    /**
     * Add a weighted edge between two nodes.
     * @param {string}  from     — Source node.
     * @param {string}  to       — Destination node.
     * @param {number}  weight   — Distance / cost of the edge.
     * @param {boolean} [directed=false] — If true, only adds from→to.
     */
    addEdge(from, to, weight, directed = false) {
        // Ensure both nodes exist
        if (!this.adjacencyList.has(from)) this.addNode(from);
        if (!this.adjacencyList.has(to))   this.addNode(to);

        this.adjacencyList.get(from).push({ node: to, weight });

        if (!directed) {
            this.adjacencyList.get(to).push({ node: from, weight });
        }
    }

    /**
     * Get all neighbours of a given node.
     * @param {string} node
     * @returns {{ node: string, weight: number }[]}
     */
    getNeighbours(node) {
        return this.adjacencyList.get(node) || [];
    }

    /**
     * Update the weight of an existing edge (e.g. traffic simulation).
     * @param {string} from
     * @param {string} to
     * @param {number} newWeight
     */
    updateEdgeWeight(from, to, newWeight) {
        const edgesFrom = this.adjacencyList.get(from);
        if (edgesFrom) {
            const edge = edgesFrom.find(e => e.node === to);
            if (edge) edge.weight = newWeight;
        }
        // Also update reverse for undirected graphs
        const edgesTo = this.adjacencyList.get(to);
        if (edgesTo) {
            const edge = edgesTo.find(e => e.node === from);
            if (edge) edge.weight = newWeight;
        }
    }

    /**
     * Remove an edge between two nodes.
     * @param {string}  from
     * @param {string}  to
     * @param {boolean} [directed=false]
     */
    removeEdge(from, to, directed = false) {
        const edgesFrom = this.adjacencyList.get(from);
        if (edgesFrom) {
            const idx = edgesFrom.findIndex(e => e.node === to);
            if (idx !== -1) edgesFrom.splice(idx, 1);
        }
        if (!directed) {
            const edgesTo = this.adjacencyList.get(to);
            if (edgesTo) {
                const idx = edgesTo.findIndex(e => e.node === from);
                if (idx !== -1) edgesTo.splice(idx, 1);
            }
        }
    }

    /* ── Utility ──────────────────────────────────────────────────────── */

    /** Total number of nodes. */
    get nodeCount() {
        return this.adjacencyList.size;
    }

    /** Total number of edges (undirected counted once). */
    get edgeCount() {
        let total = 0;
        for (const edges of this.adjacencyList.values()) {
            total += edges.length;
        }
        return total / 2;   // each undirected edge is stored twice
    }

    /** Pretty-print the graph for debugging. */
    toString() {
        let result = '';
        for (const [node, edges] of this.adjacencyList) {
            const connections = edges
                .map(e => `${e.node}(${e.weight}km)`)
                .join(', ');
            result += `${node} → ${connections}\n`;
        }
        return result;
    }
}
