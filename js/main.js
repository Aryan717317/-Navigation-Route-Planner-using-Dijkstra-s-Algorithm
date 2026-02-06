/**
 * ============================================================================
 *  main.js — Application Entry-Point  (Multi-Algorithm Edition)
 * ============================================================================
 *
 *  Bootstraps the application:
 *    1.  Load the city map graph.
 *    2.  Create the RoutePlanner (facade over all 5 algorithms).
 *    3.  Create the UIController and wire callbacks.
 *    4.  Draw the initial map and display info.
 * ============================================================================
 */

import { loadCityMap, getMapInfo } from './data/MapData.js';
import { RoutePlanner }            from './engine/RoutePlanner.js';
import { UIController }            from './ui/UIController.js';

/* ── 1. Load graph ──────────────────────────────────────────────────────── */
const graph   = loadCityMap();
const mapInfo = getMapInfo();

/* ── 2. Create engine ───────────────────────────────────────────────────── */
const planner = new RoutePlanner(graph);

/* ── 3. Create UI ───────────────────────────────────────────────────────── */
const ui = new UIController(graph);

/* ── 4. Wire callbacks & start ──────────────────────────────────────────── */
ui.init(
    // onCompute — single algorithm run
    (source, destination, algoId) => {
        return planner.computeShortestPath(source, destination, algoId);
    },

    // onCompareAll — run all 5 algorithms
    (source, destination) => {
        return planner.compareAll(source, destination);
    }
);

/* ── 5. Map info panel ──────────────────────────────────────────────────── */
const nodeCount = graph.getNodes().length;
const edgeCount = [...graph.adjacencyList.values()]
    .reduce((sum, edges) => sum + edges.length, 0) / 2;

ui.setMapInfo(mapInfo, nodeCount, edgeCount);

console.log(
    '%c🗺️ Navigation Route Planner (Multi-Algorithm Edition) loaded!',
    'color: #00e5ff; font-size: 14px; font-weight: bold'
);
console.log(`   ${nodeCount} locations, ${Math.round(edgeCount)} roads, 5 algorithms ready.`);
