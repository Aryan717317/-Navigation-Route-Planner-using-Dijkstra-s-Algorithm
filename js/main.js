/**
 * ============================================================================
 *  main.js — Application Entry Point
 * ============================================================================
 *
 *  Wires together the three major subsystems:
 *    1. MapData    → builds the weighted Graph
 *    2. RoutePlanner → Dijkstra engine operating on the Graph
 *    3. UIController → handles DOM / canvas rendering
 *
 *  This file mirrors the `int main()` of a C++ application — it owns the
 *  initialisation sequence but contains no business logic itself.
 * ============================================================================
 */

import { loadCityMap, getMapInfo } from './data/MapData.js';
import { RoutePlanner }            from './engine/RoutePlanner.js';
import { UIController }            from './ui/UIController.js';

document.addEventListener('DOMContentLoaded', () => {
    // ── 1. Load the simulated road network ────────────────────────────
    const graph   = loadCityMap();
    const mapInfo = getMapInfo();

    console.log(`[NavEngine] Loaded "${mapInfo.name}": ${graph.nodeCount} nodes, ${graph.edgeCount} edges`);
    console.log(graph.toString());

    // ── 2. Instantiate the pathfinding engine ─────────────────────────
    const planner = new RoutePlanner(graph);

    // ── 3. Instantiate the UI controller ──────────────────────────────
    const ui = new UIController(graph);
    ui.setMapInfo(mapInfo, graph.nodeCount, graph.edgeCount);

    // ── 4. Connect UI → Engine via callback ───────────────────────────
    ui.init((source, destination) => {
        console.log(`[NavEngine] Computing route: ${source} → ${destination}`);

        const t0     = performance.now();
        const result = planner.computeShortestPath(source, destination);
        const t1     = performance.now();

        console.log(`[NavEngine] Result in ${(t1 - t0).toFixed(2)} ms:`,
            result.reachable
                ? `${result.path.join(' → ')}  (${result.totalDistance} km)`
                : result.error
        );

        return result;
    });

    console.log('[NavEngine] Navigation Route Planner ready.');
});
