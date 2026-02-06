# 🧭 Navigation Route Planner — Dijkstra's Algorithm

<div align="center">

![Status](https://img.shields.io/badge/Status-Production--Ready-00e676?style=for-the-badge)
![Algorithm](https://img.shields.io/badge/Algorithm-Dijkstra's-00e5ff?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-448aff?style=for-the-badge)
![JS](https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)

**A production-ready, web-based automotive navigation system that computes the shortest route
between locations using Dijkstra's Algorithm on a weighted graph.**

[Live Demo](#-getting-started) · [Architecture](#-system-architecture) · [Algorithm](#-dijkstras-algorithm-deep-dive) · [Contributing](#-contributing)

</div>

---

## 📸 Overview

Navigation Route Planner simulates a real-world **automotive infotainment navigation system**. Users select a source and destination from a city road network, and the system computes the **optimal shortest path** using Dijkstra's Algorithm — the same core algorithm powering GPS devices and mapping software worldwide.

### ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🗺️ **Interactive Map Canvas** | HTML5 Canvas visualization of the road network with route highlighting |
| ⚡ **Dijkstra's Algorithm** | Optimal shortest-path computation with O((V+E) log V) complexity |
| 📍 **25 Locations** | Simulated metro city with Downtown, Residential, Industrial & Suburban zones |
| 🛣️ **45+ Roads** | Weighted bidirectional edges representing real road distances (km) |
| 📱 **Responsive Design** | Dark automotive-themed UI that works on desktop and mobile |
| 🔄 **Swap & Reset** | Quick route reversal and clearing controls |
| 🧩 **Modular Architecture** | Clean separation of concerns mirroring C++ embedded system design |

---

## 🏗️ System Architecture

The project follows a **layered architecture** inspired by automotive embedded software design,
with clean separation between data structures, business logic, UI, and data layers.

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        🖥️  PRESENTATION LAYER                          │
│                                                                         │
│   ┌──────────────┐    ┌──────────────────┐    ┌──────────────────────┐  │
│   │  index.html  │    │   styles.css     │    │   UIController.js   │  │
│   │  (Layout &   │    │  (Automotive     │    │  (DOM Events,       │  │
│   │   Structure) │    │   Dark Theme)    │    │   Canvas Renderer,  │  │
│   │              │    │                  │    │   Result Display)   │  │
│   └──────┬───────┘    └──────────────────┘    └─────────┬────────────┘  │
│          │                                              │               │
│          └──────────────────┬────────────────────────────┘               │
│                             │ User Events (click, select)               │
├─────────────────────────────┼───────────────────────────────────────────┤
│                             ▼                                           │
│                    🔌  INTEGRATION LAYER                                │
│                                                                         │
│                    ┌──────────────────┐                                  │
│                    │    main.js       │                                  │
│                    │  (Entry Point)   │                                  │
│                    │                  │                                  │
│                    │  Wires UI ←→     │                                  │
│                    │  Engine via      │                                  │
│                    │  callback        │                                  │
│                    └────────┬─────────┘                                  │
│                             │                                           │
├─────────────────────────────┼───────────────────────────────────────────┤
│                             ▼                                           │
│                     ⚙️  ENGINE LAYER                                    │
│                                                                         │
│                    ┌──────────────────┐                                  │
│                    │ RoutePlanner.js  │                                  │
│                    │                  │                                  │
│                    │ • computeShort-  │                                  │
│                    │   estPath()      │                                  │
│                    │ • computeAll-    │                                  │
│                    │   Distances()    │                                  │
│                    │ • _reconstruct-  │                                  │
│                    │   Path()         │                                  │
│                    └────────┬─────────┘                                  │
│                             │ uses                                      │
├─────────────────────────────┼───────────────────────────────────────────┤
│                             ▼                                           │
│                 📦  DATA STRUCTURES LAYER                               │
│                                                                         │
│        ┌──────────────────┐       ┌──────────────────┐                  │
│        │ PriorityQueue.js │       │    Graph.js       │                  │
│        │                  │       │                   │                  │
│        │ • enqueue()      │       │ • addNode()       │                  │
│        │ • dequeue()      │       │ • addEdge()       │                  │
│        │ • _bubbleUp()    │       │ • getNeighbours() │                  │
│        │ • _sinkDown()    │       │ • getNodes()      │                  │
│        │                  │       │ • updateEdge-     │                  │
│        │  (Min-Heap)      │       │   Weight()        │                  │
│        │                  │       │  (Adjacency List) │                  │
│        └──────────────────┘       └──────────────────┘                  │
│                                                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│                      💾  DATA LAYER                                     │
│                                                                         │
│                    ┌──────────────────┐                                  │
│                    │   MapData.js     │                                  │
│                    │                  │                                  │
│                    │ • loadCityMap()  │                                  │
│                    │ • getMapInfo()   │                                  │
│                    │                  │                                  │
│                    │  (25 nodes,      │                                  │
│                    │   45+ edges,     │                                  │
│                    │   coordinates)   │                                  │
│                    └──────────────────┘                                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

### Module Dependency Graph

```
                          ┌───────────┐
                          │  main.js  │
                          └─────┬─────┘
                   ┌────────────┼────────────┐
                   ▼            ▼            ▼
            ┌────────────┐ ┌─────────┐ ┌──────────────┐
            │ MapData.js │ │ Route-  │ │ UIController  │
            │            │ │ Planner │ │   .js         │
            └──────┬─────┘ └────┬────┘ └──────┬───────┘
                   │            │             │
                   ▼            ▼             ▼
              ┌─────────┐ ┌──────────────┐ ┌─────────┐
              │ Graph.js │ │ Priority-    │ │ Graph.js│
              └─────────┘ │ Queue.js     │ └─────────┘
                          └──────────────┘
```

### C++ Architecture Parallel

The JavaScript implementation directly mirrors C++ automotive software patterns:

```
┌──────────────────────────────┬──────────────────────────────────────────────┐
│      C++ Equivalent          │        JavaScript Implementation            │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ std::priority_queue<         │ PriorityQueue class                         │
│   pair<int,string>,          │   • enqueue(value, priority)                │
│   vector<...>,               │   • dequeue() → { value, priority }        │
│   greater<>>                 │   • Binary min-heap with _bubbleUp/sinkDown │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ std::unordered_map<string,   │ Graph class                                 │
│   vector<pair<string,        │   • adjacencyList = new Map()               │
│   double>>>                  │   • addEdge(from, to, weight)               │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ struct DijkstraResult {      │ RouteResult object:                         │
│   vector<string> path;       │   { path: string[],                        │
│   double totalDistance;      │     totalDistance: number,                  │
│   bool reachable;            │     segments: [{from, to, distance}],      │
│ };                           │     reachable: boolean }                    │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ int main() { ... }           │ main.js → DOMContentLoaded callback         │
├──────────────────────────────┼──────────────────────────────────────────────┤
│ #include "Graph.h"           │ import { Graph } from './structs/Graph.js'  │
└──────────────────────────────┴──────────────────────────────────────────────┘
```

---

## 🔬 Dijkstra's Algorithm — Deep Dive

### What Is Dijkstra's Algorithm?

**Dijkstra's Algorithm** (1956, by Edsger W. Dijkstra) is a **greedy graph search algorithm** that
finds the shortest path from a single source node to all other nodes in a weighted graph with
**non-negative edge weights**.

It is the backbone of:
- 🚗 GPS navigation systems
- 🌐 Internet packet routing (OSPF protocol)
- 🎮 Game AI pathfinding
- 🏭 Robotics motion planning
- 📡 Telecommunications network design

### How It Works — Step by Step

```
INPUT:  Weighted Graph G = (V, E),  Source node S,  Destination node D
OUTPUT: Shortest path S → D and total distance

──────────────────────────────────────────────────────────────────────

STEP 1: INITIALIZATION
        ┌─────────────────────────────────────────────────┐
        │  For every node v in V:                         │
        │     dist[v]    ← ∞         (unknown distance)   │
        │     prev[v]    ← NULL      (no predecessor)     │
        │     visited[v] ← false                          │
        │                                                 │
        │  dist[S] ← 0               (source to itself)   │
        │  PQ.enqueue(S, 0)          (start with source)  │
        └─────────────────────────────────────────────────┘

STEP 2: MAIN LOOP
        ┌─────────────────────────────────────────────────┐
        │  While PQ is not empty:                         │
        │     u ← PQ.dequeue()   (node with min distance) │
        │                                                 │
        │     If u == D:                                  │
        │        STOP — shortest path found ✓             │
        │                                                 │
        │     If visited[u]: SKIP (already finalized)     │
        │     visited[u] ← true                           │
        │                                                 │
        │     For each neighbour v of u:                  │
        │        newDist ← dist[u] + weight(u, v)        │
        │                                                 │
        │        If newDist < dist[v]:       ← RELAXATION │
        │           dist[v] ← newDist                     │
        │           prev[v] ← u                           │
        │           PQ.enqueue(v, newDist)                │
        └─────────────────────────────────────────────────┘

STEP 3: PATH RECONSTRUCTION
        ┌─────────────────────────────────────────────────┐
        │  path ← empty list                              │
        │  current ← D                                    │
        │                                                 │
        │  While current ≠ NULL:                          │
        │     path.prepend(current)                       │
        │     current ← prev[current]                     │
        │                                                 │
        │  Return path, dist[D]                           │
        └─────────────────────────────────────────────────┘
```

### Walkthrough Example

Consider this small subgraph from our city map:

```
                    3.2 km
    City Center ─────────────── Central Station
        │  \                        │
        │   \  2.0 km               │ 4.5 km
        │    \                      │
   3.5  │     Main Square           │
   km   │         │                 │
        │         │ 5.0 km          │
        ▼         ▼                 ▼
   Business    Hospital ◄───── Hospital
   District                   (already there)
```

**Goal:** Shortest path from `City Center` → `Hospital`

```
ITERATION 1:  Dequeue City Center (dist = 0)
              ┌──────────────────────────────────────────────┐
              │  Relax neighbours:                           │
              │    Central Station: 0 + 3.2 = 3.2  ✓ update │
              │    Main Square:     0 + 2.0 = 2.0  ✓ update │
              │    Business Dist:   0 + 3.5 = 3.5  ✓ update │
              │                                              │
              │  PQ: [(Main Square,2.0), (Central Stn,3.2),  │
              │       (Business Dist,3.5)]                   │
              └──────────────────────────────────────────────┘

ITERATION 2:  Dequeue Main Square (dist = 2.0)
              ┌──────────────────────────────────────────────┐
              │  Relax neighbours:                           │
              │    Hospital: 2.0 + 5.0 = 7.0  ✓ update      │
              │                                              │
              │  PQ: [(Central Stn,3.2), (Business Dist,3.5),│
              │       (Hospital,7.0)]                        │
              └──────────────────────────────────────────────┘

ITERATION 3:  Dequeue Central Station (dist = 3.2)
              ┌──────────────────────────────────────────────┐
              │  Relax neighbours:                           │
              │    Hospital: 3.2 + 4.5 = 7.7  ✗ (7.7 > 7.0)│
              │                                              │
              │  No improvement — Hospital stays at 7.0      │
              └──────────────────────────────────────────────┘

...

RESULT:  City Center → Main Square → Hospital
         Total Distance: 7.0 km  ✓
```

### Complexity Analysis

```
┌────────────────────────┬──────────────────────────────────────────┐
│  Metric                │  Value                                   │
├────────────────────────┼──────────────────────────────────────────┤
│  Time Complexity       │  O((V + E) · log V)                     │
│                        │  V = vertices, E = edges                │
│                        │  log V from priority queue operations   │
├────────────────────────┼──────────────────────────────────────────┤
│  Space Complexity      │  O(V + E)                               │
│                        │  dist[], prev[], visited[], PQ, graph   │
├────────────────────────┼──────────────────────────────────────────┤
│  Our City Map          │  V = 25, E = 45                         │
│                        │  ≈ O(70 · 4.6) ≈ 322 operations        │
│                        │  Executes in < 1 ms                     │
├────────────────────────┼──────────────────────────────────────────┤
│  Optimality            │  ✅ Guaranteed shortest path            │
│                        │  (for non-negative weights)             │
├────────────────────────┼──────────────────────────────────────────┤
│  Limitation            │  ❌ Cannot handle negative edge weights │
│                        │  (Use Bellman-Ford for that)            │
└────────────────────────┴──────────────────────────────────────────┘
```

### Data Structures Used

#### 1. Min-Heap Priority Queue

```
Purpose: Always extract the unvisited node with the smallest distance

                    (2.0, Main Sq)           ← min at root
                   /              \
          (3.2, Central)    (3.5, Business)
         /          \
   (7.0, Hospital)  (7.7, Hospital*)         ← duplicate (lazy deletion)

Operations:
  enqueue(node, dist)  →  O(log n)  — insert + bubble up
  dequeue()            →  O(log n)  — extract min + sink down
  peek()               →  O(1)     — read root
```

#### 2. Adjacency List Graph

```
Purpose: Efficiently store the road network

  City Center    → [(Central Station, 3.2), (Main Square, 2.0),
                     (Business District, 3.5), (Shopping Mall, 4.1), ...]

  Central Station → [(City Center, 3.2), (Main Square, 2.5),
                      (Hospital, 4.5), (Police HQ, 4.0)]

  Hospital       → [(Central Station, 4.5), (Main Square, 5.0),
                     (Elm Residency, 3.8)]
  ...

Space: O(V + E) — much better than O(V²) adjacency matrix
Lookup: O(degree(v)) for neighbours of node v
```

### Why Dijkstra's Over Other Algorithms?

```
┌──────────────────┬────────────────┬──────────────┬────────────────────────┐
│  Algorithm       │  Time          │  Neg. Edges? │  Use Case              │
├──────────────────┼────────────────┼──────────────┼────────────────────────┤
│  Dijkstra's      │ O((V+E)log V) │  ❌ No       │ GPS, road networks     │
│  Bellman-Ford    │ O(V · E)      │  ✅ Yes      │ Financial arbitrage    │
│  A* Search       │ O((V+E)log V) │  ❌ No       │ Game AI, heuristics    │
│  Floyd-Warshall  │ O(V³)         │  ✅ Yes      │ All-pairs, small graphs│
│  BFS (unweight.) │ O(V + E)      │  N/A         │ Unweighted graphs only │
└──────────────────┴────────────────┴──────────────┴────────────────────────┘

✅ Dijkstra's is ideal for road networks because:
   • All distances are positive (non-negative weights)
   • We need single-source shortest path (one origin)
   • Priority queue makes it efficient for sparse graphs
   • Greedy approach guarantees optimality
```

---

## 📂 Project Structure

```
Navigation-Route-Planner/
│
├── 📄 index.html                    ← Main HTML page (entry point)
├── 📄 README.md                     ← This file
│
├── 📁 css/
│   └── 📄 styles.css                ← Dark automotive-themed responsive CSS
│
└── 📁 js/
    ├── 📄 main.js                   ← Application entry point (int main)
    │
    ├── 📁 structs/                  ← Core data structures
    │   ├── 📄 PriorityQueue.js      ← Min-heap (C++ std::priority_queue)
    │   └── 📄 Graph.js              ← Adjacency list (C++ unordered_map)
    │
    ├── 📁 engine/                   ← Pathfinding algorithms
    │   └── 📄 RoutePlanner.js       ← Dijkstra's Algorithm implementation
    │
    ├── 📁 data/                     ← Map / graph data
    │   └── 📄 MapData.js            ← Simulated city with 25 locations
    │
    └── 📁 ui/                       ← User interface layer
        └── 📄 UIController.js       ← DOM events, canvas rendering
```

---

## 🚀 Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge, Safari)
- A local HTTP server (ES Modules require `http://`, not `file://`)

### Option 1 — Using `npx serve` (Recommended)

```bash
# Clone the repository
git clone https://github.com/Aryan717317/-Navigation-Route-Planner-using-Dijkstra-s-Algorithm.git

# Navigate to the project folder
cd -Navigation-Route-Planner-using-Dijkstra-s-Algorithm

# Start a local server
npx serve .

# Open the URL shown in terminal (e.g. http://localhost:3000)
```

### Option 2 — Using Python

```bash
# Python 3
python -m http.server 8000

# Then open http://localhost:8000
```

### Option 3 — VS Code Live Server

1. Install the **Live Server** extension in VS Code
2. Right-click `index.html` → **Open with Live Server**

---

## 🎮 Usage

1. **Select a Source** — Pick a starting location from the dropdown (e.g., "City Center")
2. **Select a Destination** — Pick an ending location (e.g., "Airport")
3. **Click "Compute Route"** — The system runs Dijkstra's Algorithm
4. **View Results** — See the step-by-step route, total distance, and highlighted path on the map
5. **Swap** (⇅) — Reverse source and destination
6. **Reset** (✕) — Clear everything and start over

---

## 🗺️ City Map Data

The simulated **Metro City Network** contains 4 districts:

```
  🏙️ Downtown Core        │  🏘️ Residential Zone
  ─────────────────────── │  ──────────────────────
  • City Center            │  • Elm Residency
  • Central Station        │  • Maple Heights
  • City Hall              │  • Oak Valley
  • Main Square            │  • Pine Gardens
  • Business District      │  • Cedar Lane
                           │
  🏥 Services & Public     │  🏭 Industrial Belt
  ─────────────────────── │  ──────────────────────
  • Hospital               │  • Industrial Zone
  • University             │  • Warehouse District
  • Police HQ              │  • Factory Road
  • Fire Station           │
  • Shopping Mall          │  🌳 Suburban Outskirts
  • Market Street          │  ──────────────────────
  • Tech Park              │  • Airport
                           │  • Lakeside Park
                           │  • Highway Junction
                           │  • Stadium
                           │  • Riverside
```

---

## 🔮 Future Expansion

The modular architecture is designed for easy extension:

| Feature | How to Implement |
|---------|-----------------|
| 🚦 **Traffic Simulation** | Use `graph.updateEdgeWeight()` to dynamically change road costs |
| 🚧 **Road Closures** | Use `graph.removeEdge()` to block routes |
| ↗️ **One-Way Streets** | Pass `directed = true` to `graph.addEdge()` |
| 🏙️ **Multiple Cities** | Create additional `loadXxxMap()` functions in `MapData.js` |
| 🔍 **A\* Search** | Extend `RoutePlanner` with heuristic-based search using coordinates |
| 📡 **Real-Time Updates** | WebSocket feed to modify edge weights live |
| 🗣️ **Voice Navigation** | Use Web Speech API for turn-by-turn audio instructions |

---

## 🧪 Technical Details

### Algorithm Implementation (RoutePlanner.js)

```javascript
// Simplified pseudocode of our Dijkstra implementation:

computeShortestPath(source, destination) {
    dist[source] = 0;               // Distance to self is 0
    PQ.enqueue(source, 0);          // Start with source node

    while (!PQ.isEmpty()) {
        current = PQ.dequeue();     // Get nearest unvisited node

        if (current == destination)  // Early exit optimization
            break;

        for (neighbour of graph.getNeighbours(current)) {
            newDist = dist[current] + edge.weight;

            if (newDist < dist[neighbour]) {    // RELAXATION
                dist[neighbour] = newDist;
                prev[neighbour] = current;
                PQ.enqueue(neighbour, newDist);
            }
        }
    }

    return reconstructPath(prev, source, destination);
}
```

### Priority Queue (Min-Heap) Operations

```
INSERT (enqueue):                    EXTRACT-MIN (dequeue):
                                     
  Add to end → Bubble Up              Remove root → Move last to root
                                                   → Sink Down
       (2)                                  (7)
      /   \          ←─ swap ─→           /   \
    (5)   (7)                           (5)   (8)
   /                                   /
 (3) ← new element                   After sink: (5) becomes root
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/traffic-simulation`
3. **Commit** your changes: `git commit -m 'Add traffic simulation'`
4. **Push** to the branch: `git push origin feature/traffic-simulation`
5. **Open** a Pull Request

---

## 📜 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Aryan** — [GitHub Profile](https://github.com/Aryan717317)

---

<div align="center">

**Built with ❤️ and Dijkstra's Algorithm**

*Navigation Route Planner · Graph-Based Pathfinding · 2026*

</div>
