# 🧭 Navigation Route Planner — Multi-Algorithm Engine

<div align="center">

![Status](https://img.shields.io/badge/Status-Production--Ready-00e676?style=for-the-badge)
![Algorithms](https://img.shields.io/badge/Algorithms-5_Supported-00e5ff?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-448aff?style=for-the-badge)
![JS](https://img.shields.io/badge/JavaScript-ES_Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)

**A production-ready, web-based automotive navigation system that computes and compares shortest paths using 5 different graph algorithms.**

[Live Demo](#-getting-started) · [Architecture](#-system-architecture) · [Algorithms](#-supported-algorithms) · [Contributing](#-contributing)

</div>

---

## 📸 Overview

Navigation Route Planner is an **algorithm comparison platform** used to simulate an automotive navigation system. Users select a source and destination from a simulated city road network, and the system can compute the route using **any of 5 pathfinding algorithms** or **compare them all side-by-side**.

Crucially, it demonstrates **why different algorithms produce different results** (e.g., BFS finding fewest hops vs Dijkstra finding shortest distance) and **visualizes the trade-offs** between execution time, iterations, and accuracy.

### ✨ Key Features

| Feature | Description |
|---------|-------------|
| ⚡ **5 Algorithms** | BFS, Dijkstra, Bellman-Ford, A*, and Floyd-Warshall fully implemented |
| 📊 **Compare All Mode** | Run all algorithms simultaneously to compare performance and results |
| 🗺️ **Interactive Map** | HTML5 Canvas visualization with algorithm-specific route coloring |
| 🧠 **Smart Insights** | Auto-generated explanations of why paths differ (e.g. "BFS ignored edge weights") |
| 📍 **25 Locations** | Simulated metro city with Downtown, Residential, Industrial & Suburban zones |
| 🛣️ **Weighted Graph** | Bidirectional edges representing real road distances (km) |
| 🧩 **Modular Facade** | `RoutePlanner` acts as a unified facade for interchangeable algorithm engines |

---

## 🏗️ System Architecture

The project follows a **layered architecture** inspired by automotive embedded software design, with a facade pattern managing the complexity of multiple algorithm engines.

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        🖥️  PRESENTATION LAYER                          │
│                                                                         │
│   ┌──────────────┐    ┌──────────────────┐    ┌──────────────────────┐  │
│   │  index.html  │    │   styles.css     │    │   UIController.js   │  │
│   │  (Layout &   │    │  (Algo Badges,   │    │  (Algo Selection,   │  │
│   │   Selector)  │    │   Comparison)    │    │   Canvas Renderer,  │  │
│   │              │    │                  │    │   Insight Generator)│  │
│   └──────┬───────┘    └──────────────────┘    └─────────┬────────────┘  │
│          │                                              │               │
│          └──────────────────┬────────────────────────────┘               │
│                             │ User Events (Compute, Compare)            │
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
│                    │  Facade          │                                  │
│                    └────────┬─────────┘                                  │
│                             │ calls facade                              │
├─────────────────────────────┼───────────────────────────────────────────┤
│                             ▼                                           │
│                     ⚙️  ENGINE LAYER (Facade)                           │
│                                                                         │
│                    ┌──────────────────┐                                  │
│                    │ RoutePlanner.js  │                                  │
│                    │ (Unified Facade) │                                  │
│                    │                  │                                  │
│                    │ • computeShort-  │                                  │
│                    │   estPath(algo)  │                                  │
│                    │ • compareAll()   │                                  │
│                    └────┬────┬────┬───┘                                  │
│                         │    │    │ Dispatches to specific engine        │
│          ┌──────────────┘    │    └──────────────┐                       │
│          ▼                   ▼                   ▼                       │
│    ┌──────────┐        ┌───────────┐       ┌───────────┐                 │
│    │  BFS.js  │        │ AStar.js  │       │ Floyd-    │                 │
│    │          │        │           │       │ Warshall  │                 │
│    └──────────┘        └───────────┘       └───────────┘                 │
│                                              (and others)                │
├─────────────────────────────┼───────────────────────────────────────────┤
│                             ▼                                           │
│                 📦  DATA STRUCTURES LAYER                               │
│                                                                         │
│        ┌──────────────────┐       ┌──────────────────┐                  │
│        │ PriorityQueue.js │       │    Graph.js       │                  │
│        │ (Min-Heap)       │       │ (Adjacency List)  │                  │
│        └──────────────────┘       └──────────────────┘                  │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 🧮 Supported Algorithms

The engine supports 5 distinct pathfinding algorithms, each with specific characteristics and use-cases.

| Algorithm | Type | Complexity | Key Characteristics |
|-----------|------|------------|---------------------|
| **Dijkstra** | Weighted | O((V+E) log V) | The gold standard. Guarantees the shortest path on non-negative weighted graphs. Uses a Min-Heap. |
| **BFS** | Unweighted | O(V + E) | Breadth-First Search. Finds the path with the **fewest hops**, ignoring road distances. Often suboptimal for navigation. |
| **A* (A-Star)** | Heuristic | O((V+E) log V) | Uses a heuristic function (Euclidean distance) to guide the search toward the goal. Often faster than Dijkstra. |
| **Bellman-Ford** | Weighted | O(V · E) | Slower, but supports **negative edge weights** and detects negative cycles. More robust, less efficient. |
| **Floyd-Warshall** | All-Pairs | O(V³) | Precomputes distances between **all pairs** of nodes. Queries are instant (O(1)) after O(V³) setup. |

---

## 🔬 Dijkstra's Algorithm — Deep Dive

*(Since this is the core algorithm, we provide a detailed breakdown)*

**Dijkstra's Algorithm** is a greedy graph search algorithm that solves the single-source shortest path problem for a graph with non-negative edge weights.

### How It Works — Step by Step

1.  **Initialization**: Set distance to source = 0, all others = ∞. Mark all nodes unvisited.
2.  **Selection**: Pick the unvisited node with the smallest known distance (using a Priority Queue).
3.  **Relaxation**: For every neighbor of this node, calculate the distance. If `current_dist + edge_weight < neighbor_dist`, update the neighbor's distance and set its predecessor to the current node.
4.  **Completion**: Mark current node as visited. Repeating until destination is reached or queue is empty.

### C++ Architecture Parallel

The JavaScript implementation directly mirrors C++ automotive software patterns:

```javascript
/* JavaScript Implementation */
import { PriorityQueue } from './structs/PriorityQueue.js';

// Mirrors std::priority_queue<pair<int,string>, vector<...>, greater<>>
const pq = new PriorityQueue((a, b) => a.priority < b.priority);
```

---

## 🚀 Getting Started

1.  **Clone the repository**
    ```bash
    git clone https://github.com/Aryan717317/-Navigation-Route-Planner-using-Dijkstra-s-Algorithm.git
    cd Navigation
    ```

2.  **Run the local server** (requires Node.js)
    ```bash
    npx serve
    ```

3.  **Open in Browser**
    Go to `http://localhost:3000` (or the port shown in terminal).

4.  **Compare Algorithms**
    *   Select Source & Destination
    *   Click **Compare All**
    *   View the table and read the auto-generated insights!

---

## 🤝 Contributing

Contributions are welcome! Please fork the repository and submit a pull request for any enhancements.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

---

<div align="center">
  <sub>Built with ❤️ by Aryan</sub>
</div>
