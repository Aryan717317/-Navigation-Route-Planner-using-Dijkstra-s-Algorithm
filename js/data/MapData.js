/**
 * ============================================================================
 *  MapData.js — Simulated City Road Network
 * ============================================================================
 *
 *  This module provides preloaded map data simulating a metropolitan area
 *  road network. It feeds the Graph with:
 *
 *    • 25 locations (nodes) with (x, y) canvas coordinates
 *    • 40+ bidirectional roads (edges) with distance weights in km
 *
 *  The data is organized into districts to reflect real urban planning:
 *    🏙️  Downtown Core
 *    🏘️  Residential Zone
 *    🏭  Industrial / Commercial Belt
 *    🌳  Suburban Outskirts
 *
 *  Future Expansion:
 *    • Dynamic weight updates (traffic simulation)
 *    • One-way roads (directed edges)
 *    • Multiple map presets (small town, highway network)
 * ============================================================================
 */

import { Graph } from '../structs/Graph.js';

/**
 * Build and return a fully populated Graph representing a simulated city.
 * @returns {Graph}
 */
export function loadCityMap() {
    const graph = new Graph();

    // ══════════════════════════════════════════════════════════════════
    //  NODES — Locations with canvas coordinates (x, y) for rendering
    // ══════════════════════════════════════════════════════════════════

    // 🏙️ Downtown Core
    graph.addNode('City Center',          500, 300);
    graph.addNode('Central Station',      420, 250);
    graph.addNode('City Hall',            580, 250);
    graph.addNode('Main Square',          500, 200);
    graph.addNode('Business District',    600, 350);

    // 🏥 Services & Public
    graph.addNode('Hospital',             350, 180);
    graph.addNode('University',           650, 180);
    graph.addNode('Police HQ',            300, 300);
    graph.addNode('Fire Station',         700, 300);

    // 🛒 Commercial
    graph.addNode('Shopping Mall',        400, 400);
    graph.addNode('Market Street',        550, 420);
    graph.addNode('Tech Park',            700, 420);

    // 🏘️ Residential
    graph.addNode('Elm Residency',        250, 200);
    graph.addNode('Maple Heights',        200, 350);
    graph.addNode('Oak Valley',           150, 450);
    graph.addNode('Pine Gardens',         300, 480);
    graph.addNode('Cedar Lane',           750, 200);

    // 🏭 Industrial
    graph.addNode('Industrial Zone',      150, 550);
    graph.addNode('Warehouse District',   300, 580);
    graph.addNode('Factory Road',         500, 560);

    // 🌳 Suburban Outskirts
    graph.addNode('Airport',              800, 480);
    graph.addNode('Lakeside Park',        650, 530);
    graph.addNode('Highway Junction',     400, 550);
    graph.addNode('Stadium',              550, 130);
    graph.addNode('Riverside',            100, 300);

    // ══════════════════════════════════════════════════════════════════
    //  EDGES — Roads with distance weights (km)
    // ══════════════════════════════════════════════════════════════════

    // Downtown interconnections
    graph.addEdge('City Center',       'Central Station',    3.2);
    graph.addEdge('City Center',       'City Hall',          2.8);
    graph.addEdge('City Center',       'Main Square',        2.0);
    graph.addEdge('City Center',       'Business District',  3.5);
    graph.addEdge('City Center',       'Shopping Mall',      4.1);
    graph.addEdge('City Center',       'Market Street',      3.0);
    graph.addEdge('Central Station',   'Main Square',        2.5);
    graph.addEdge('City Hall',         'Main Square',        2.2);
    graph.addEdge('City Hall',         'University',         4.0);
    graph.addEdge('City Hall',         'Business District',  2.7);

    // Services & Public connections
    graph.addEdge('Central Station',   'Hospital',           4.5);
    graph.addEdge('Hospital',          'Main Square',        5.0);
    graph.addEdge('Hospital',          'Elm Residency',      3.8);
    graph.addEdge('University',        'Stadium',            3.5);
    graph.addEdge('University',        'Cedar Lane',         4.2);
    graph.addEdge('Police HQ',         'Central Station',    4.0);
    graph.addEdge('Police HQ',         'Maple Heights',      3.2);
    graph.addEdge('Police HQ',         'Riverside',          5.5);
    graph.addEdge('Fire Station',      'Business District',  3.0);
    graph.addEdge('Fire Station',      'Tech Park',          3.8);
    graph.addEdge('Fire Station',      'Cedar Lane',         4.0);

    // Commercial connections
    graph.addEdge('Shopping Mall',     'Police HQ',          4.5);
    graph.addEdge('Shopping Mall',     'Market Street',      3.2);
    graph.addEdge('Shopping Mall',     'Pine Gardens',       4.0);
    graph.addEdge('Market Street',     'Business District',  2.5);
    graph.addEdge('Market Street',     'Factory Road',       4.8);
    graph.addEdge('Tech Park',         'Business District',  3.2);
    graph.addEdge('Tech Park',         'Airport',            5.5);
    graph.addEdge('Tech Park',         'Lakeside Park',      4.0);

    // Residential connections
    graph.addEdge('Elm Residency',     'Riverside',          5.0);
    graph.addEdge('Elm Residency',     'Main Square',        6.0);
    graph.addEdge('Maple Heights',     'Oak Valley',         3.5);
    graph.addEdge('Maple Heights',     'Shopping Mall',      4.8);
    graph.addEdge('Oak Valley',        'Industrial Zone',    3.0);
    graph.addEdge('Oak Valley',        'Pine Gardens',       3.2);
    graph.addEdge('Pine Gardens',      'Warehouse District', 3.5);
    graph.addEdge('Pine Gardens',      'Highway Junction',   4.0);
    graph.addEdge('Cedar Lane',        'Stadium',            6.0);

    // Industrial connections
    graph.addEdge('Industrial Zone',   'Warehouse District', 2.5);
    graph.addEdge('Warehouse District','Factory Road',       4.0);
    graph.addEdge('Warehouse District','Highway Junction',   3.2);
    graph.addEdge('Factory Road',      'Highway Junction',   2.8);
    graph.addEdge('Factory Road',      'Lakeside Park',      4.5);

    // Suburban connections
    graph.addEdge('Highway Junction',  'Lakeside Park',      5.0);
    graph.addEdge('Lakeside Park',     'Airport',            6.0);
    graph.addEdge('Airport',           'Fire Station',       6.5);
    graph.addEdge('Stadium',           'Main Square',        3.0);
    graph.addEdge('Riverside',         'Maple Heights',      5.5);

    return graph;
}

/**
 * Returns metadata about the map for display in the UI.
 * @returns {{ name: string, description: string, nodeCount: number, edgeCount: number }}
 */
export function getMapInfo() {
    return {
        name: 'Metro City Network',
        description: 'A simulated metropolitan road network with 25 locations and 45+ roads.',
        version: '1.0.0',
    };
}
