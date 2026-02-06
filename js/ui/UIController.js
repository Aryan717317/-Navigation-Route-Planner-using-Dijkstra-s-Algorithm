/**
 * ============================================================================
 *  UIController.js — View Layer & DOM Interaction (Multi-Algorithm Edition)
 * ============================================================================
 *
 *  Responsible for:
 *    • Source / destination dropdowns
 *    • Algorithm selector (radio group)
 *    • Single-result display with algorithm metadata
 *    • Compare-All table with insights
 *    • Canvas map visualization with route highlighting
 *    • Error handling and input validation
 *
 *  This module knows NOTHING about pathfinding — it calls RoutePlanner
 *  through callbacks, keeping concerns cleanly separated.
 * ============================================================================
 */

import { ALGORITHMS } from '../engine/RoutePlanner.js';

export class UIController {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;

        // ── Cache DOM elements ────────────────────────────────────────
        this.sourceSelect   = document.getElementById('source-select');
        this.destSelect     = document.getElementById('dest-select');
        this.computeBtn     = document.getElementById('compute-btn');
        this.swapBtn        = document.getElementById('swap-btn');
        this.resetBtn       = document.getElementById('reset-btn');
        this.compareBtn     = document.getElementById('compare-btn');

        this.algoOptions    = document.getElementById('algo-options');
        this.algoDetail     = document.getElementById('algo-detail');

        this.resultPanel    = document.getElementById('result-panel');
        this.resultHeading  = document.getElementById('result-heading');
        this.resultAlgoBar  = document.getElementById('result-algo-bar');
        this.routeSteps     = document.getElementById('route-steps');
        this.totalDistance   = document.getElementById('total-distance');
        this.hopCount       = document.getElementById('hop-count');
        this.execTime       = document.getElementById('exec-time');
        this.iterationsEl   = document.getElementById('iterations');
        this.algoNote       = document.getElementById('algo-note');

        this.comparisonPanel = document.getElementById('comparison-panel');
        this.comparisonTbody = document.getElementById('comparison-tbody');
        this.comparisonNotes = document.getElementById('comparison-notes');

        this.errorPanel     = document.getElementById('error-panel');
        this.errorMessage   = document.getElementById('error-message');
        this.welcomePanel   = document.getElementById('welcome-panel');

        this.canvas         = document.getElementById('map-canvas');
        this.ctx            = this.canvas.getContext('2d');
        this.mapInfo        = document.getElementById('map-info');

        // ── State ─────────────────────────────────────────────────────
        this._lastResult     = null;
        this._selectedAlgo   = 'dijkstra';
    }

    /* ── Initialization ───────────────────────────────────────────────── */

    /**
     * @param {function} onCompute     — (source, dest, algoId) → RouteResult
     * @param {function} onCompareAll  — (source, dest) → RouteResult[]
     */
    init(onCompute, onCompareAll) {
        this._populateDropdowns();
        this._buildAlgoSelector();
        this._resizeCanvas();
        this.drawMap();

        // ── Compute single ────────────────────────────────────────────
        this.computeBtn.addEventListener('click', () => {
            const { valid, src, dest } = this._validateInputs();
            if (!valid) return;

            this._hideError();
            this._hideWelcome();
            this._hideComparison();

            const result = onCompute(src, dest, this._selectedAlgo);
            this._lastResult = result;

            if (!result.reachable) {
                this.showError(result.error);
                this._hideResult();
                this.drawMap();
            } else {
                this.showResult(result);
                this.drawMap(result);
            }
        });

        // ── Compare All ───────────────────────────────────────────────
        this.compareBtn.addEventListener('click', () => {
            const { valid, src, dest } = this._validateInputs();
            if (!valid) return;

            this._hideError();
            this._hideWelcome();
            this._hideResult();

            const results = onCompareAll(src, dest);

            // Show the comparison panel
            this.showComparison(results);

            // Highlight the Dijkstra result on the map (or first reachable)
            const primary = results.find(r => r.algorithm === 'Dijkstra' && r.reachable)
                || results.find(r => r.reachable);
            this._lastResult = primary || null;
            this.drawMap(primary);
        });

        // ── Swap ──────────────────────────────────────────────────────
        this.swapBtn.addEventListener('click', () => {
            const tmp = this.sourceSelect.value;
            this.sourceSelect.value = this.destSelect.value;
            this.destSelect.value   = tmp;
        });

        // ── Reset ─────────────────────────────────────────────────────
        this.resetBtn.addEventListener('click', () => {
            this.sourceSelect.value = '';
            this.destSelect.value   = '';
            this._hideResult();
            this._hideComparison();
            this._hideError();
            this._showWelcome();
            this._lastResult = null;
            this.drawMap();
        });

        // ── Resize ────────────────────────────────────────────────────
        window.addEventListener('resize', () => {
            this._resizeCanvas();
            this.drawMap(this._lastResult);
        });
    }

    /* ── Input validation ─────────────────────────────────────────────── */

    _validateInputs() {
        const src  = this.sourceSelect.value;
        const dest = this.destSelect.value;

        this._hideError();
        this._hideWelcome();

        if (!src || !dest) {
            this.showError('Please select both a source and a destination.');
            return { valid: false };
        }
        if (src === dest) {
            this.showError('Source and destination cannot be the same location.');
            return { valid: false };
        }
        return { valid: true, src, dest };
    }

    /* ── Dropdowns ────────────────────────────────────────────────────── */

    _populateDropdowns() {
        const nodes = this.graph.getNodes();
        const placeholder = '<option value="">— Select Location —</option>';
        const options = nodes.map(n => `<option value="${n}">${n}</option>`).join('');
        this.sourceSelect.innerHTML = placeholder + options;
        this.destSelect.innerHTML   = placeholder + options;
    }

    /* ── Algorithm Selector ───────────────────────────────────────────── */

    _buildAlgoSelector() {
        let html = '';

        for (const [id, algo] of Object.entries(ALGORITHMS)) {
            const selected = id === this._selectedAlgo ? ' selected' : '';
            const badges = this._buildBadges(algo);

            html += `
                <label class="algo-option${selected}" data-algo="${id}">
                    <input type="radio" name="algorithm" value="${id}"
                           ${id === this._selectedAlgo ? 'checked' : ''} />
                    <div class="algo-radio"><div class="algo-radio-dot"></div></div>
                    <span class="algo-option-icon">${algo.icon}</span>
                    <div class="algo-option-info">
                        <div class="algo-option-name">${algo.fullName}</div>
                        <div class="algo-option-complexity">${algo.complexity}</div>
                    </div>
                    <div class="algo-badges">${badges}</div>
                </label>
            `;
        }

        this.algoOptions.innerHTML = html;

        // Detail for default
        this._updateAlgoDetail(this._selectedAlgo);

        // Event delegation
        this.algoOptions.addEventListener('click', (e) => {
            const label = e.target.closest('.algo-option');
            if (!label) return;

            const algoId = label.dataset.algo;
            this._selectedAlgo = algoId;

            // Update radio visual
            this.algoOptions.querySelectorAll('.algo-option').forEach(el => {
                el.classList.toggle('selected', el.dataset.algo === algoId);
            });

            // Check the hidden radio
            const radio = label.querySelector('input[type="radio"]');
            if (radio) radio.checked = true;

            this._updateAlgoDetail(algoId);
        });
    }

    _buildBadges(algo) {
        const badges = [];
        if (algo.weighted) {
            badges.push('<span class="algo-badge algo-badge--weighted">Weighted</span>');
        } else {
            badges.push('<span class="algo-badge algo-badge--unweighted">Unweighted</span>');
        }
        if (algo.heuristic) {
            badges.push('<span class="algo-badge algo-badge--heuristic">Heuristic</span>');
        }
        if (algo.allPairs) {
            badges.push('<span class="algo-badge algo-badge--allpairs">All-Pairs</span>');
        }
        if (algo.negativeWeights) {
            badges.push('<span class="algo-badge algo-badge--negweights">Neg. Weights</span>');
        }
        return badges.join('');
    }

    _updateAlgoDetail(algoId) {
        const algo = ALGORITHMS[algoId];
        if (!algo) return;
        this.algoDetail.innerHTML = `<strong>${algo.icon} ${algo.name}:</strong> ${algo.description}`;
    }

    /* ── Single Result ────────────────────────────────────────────────── */

    showResult(result) {
        const algo = ALGORITHMS[Object.keys(ALGORITHMS).find(
            k => ALGORITHMS[k].name === result.algorithm
        )] || {};

        // Algo bar
        this.resultAlgoBar.innerHTML = `
            <span class="result-algo-name" style="color:${algo.color || 'var(--accent)'}">
                ${algo.icon || '⚡'} ${result.algorithmFull || result.algorithm}
            </span>
            ${this._buildBadges(algo)}
        `;

        // Summary stats
        this.totalDistance.textContent = `${result.totalDistance} km`;
        this.hopCount.textContent      = result.segments.length;
        this.execTime.textContent      = `${result.metadata.timeMs} ms`;
        this.iterationsEl.textContent  = result.metadata.iterations ?? '—';

        // Note
        this.algoNote.textContent = result.metadata.note || '';

        // Route steps
        this._renderRouteSteps(result);

        this.resultPanel.classList.remove('hidden');
        this.resultPanel.classList.add('fade-in');
    }

    _renderRouteSteps(result) {
        let html = '';

        html += `
            <div class="route-step route-step--start">
                <div class="step-icon">🟢</div>
                <div class="step-info">
                    <span class="step-label">START</span>
                    <span class="step-name">${result.path[0]}</span>
                </div>
            </div>
        `;

        for (let i = 0; i < result.segments.length; i++) {
            const seg = result.segments[i];
            const isLast = i === result.segments.length - 1;

            html += `
                <div class="route-connector">
                    <div class="connector-line"></div>
                    <div class="connector-distance">${seg.distance} km</div>
                </div>
                <div class="route-step ${isLast ? 'route-step--end' : ''}">
                    <div class="step-icon">${isLast ? '🔴' : '🔵'}</div>
                    <div class="step-info">
                        <span class="step-label">${isLast ? 'DESTINATION' : 'VIA'}</span>
                        <span class="step-name">${seg.to}</span>
                    </div>
                </div>
            `;
        }

        this.routeSteps.innerHTML = html;
    }

    /* ── Comparison Panel ─────────────────────────────────────────────── */

    showComparison(results) {
        // Find best weighted distance (from optimal algorithms only)
        const reachableWeighted = results.filter(r => r.reachable && r.metadata.weighted);
        const bestDist = reachableWeighted.length > 0
            ? Math.min(...reachableWeighted.map(r => r.totalDistance))
            : null;

        // Find fastest time
        const reachable = results.filter(r => r.reachable);
        const bestTime = reachable.length > 0
            ? Math.min(...reachable.map(r => r.metadata.timeMs))
            : null;

        let tbodyHTML = '';

        for (const r of results) {
            const algo = ALGORITHMS[Object.keys(ALGORITHMS).find(
                k => ALGORITHMS[k].name === r.algorithm
            )] || {};

            const isBestDist = r.reachable && r.metadata.weighted
                && r.totalDistance === bestDist;
            const rowClass = isBestDist ? ' class="best-row"' : '';

            const distClass = !r.reachable ? 'cmp-na'
                : r.totalDistance === bestDist ? 'cmp-optimal'
                : r.totalDistance > bestDist ? 'cmp-suboptimal' : '';

            tbodyHTML += `
                <tr${rowClass} data-algo="${algo.id || ''}" title="Click to view this route">
                    <td>
                        <div class="cmp-algo-cell">
                            <span class="cmp-algo-dot" style="background:${algo.color || '#888'}"></span>
                            ${algo.icon || ''} ${r.algorithm}
                        </div>
                    </td>
                    <td class="cmp-value ${distClass}">
                        ${r.reachable ? r.totalDistance + ' km' : 'N/A'}
                    </td>
                    <td class="cmp-value">
                        ${r.reachable ? r.segments.length : '—'}
                    </td>
                    <td class="cmp-value">
                        ${r.metadata.timeMs !== undefined ? r.metadata.timeMs + ' ms' : '—'}
                    </td>
                    <td class="cmp-value">
                        ${r.metadata.iterations ?? '—'}
                    </td>
                    <td>
                        ${r.metadata.optimal === true
                            ? '<span class="cmp-optimal">✅ Yes</span>'
                            : r.metadata.optimal === false
                                ? '<span class="cmp-suboptimal">⚠️ No</span>'
                                : '—'}
                    </td>
                </tr>
            `;
        }

        this.comparisonTbody.innerHTML = tbodyHTML;

        // ── Generate insights ────────────────────────────────────────
        this.comparisonNotes.innerHTML = this._generateInsights(results, bestDist);

        // ── Row click → show that algo's result on the map ───────────
        this.comparisonTbody.querySelectorAll('tr').forEach(row => {
            row.addEventListener('click', () => {
                const algoId = row.dataset.algo;
                const result = results.find(r => {
                    const key = Object.keys(ALGORITHMS).find(k => ALGORITHMS[k].id === algoId);
                    return key && ALGORITHMS[key].name === r.algorithm;
                });
                if (result && result.reachable) {
                    this._hideResult();
                    this.showResult(result);
                    this.resultPanel.classList.remove('hidden');
                    this._lastResult = result;
                    this.drawMap(result);
                }
            });
        });

        this.comparisonPanel.classList.remove('hidden');
        this.comparisonPanel.classList.add('fade-in');
    }

    _generateInsights(results, bestDist) {
        const insights = [];

        // BFS vs Dijkstra distance difference
        const bfs = results.find(r => r.algorithm === 'BFS' && r.reachable);
        const dijkstra = results.find(r => r.algorithm === 'Dijkstra' && r.reachable);

        if (bfs && dijkstra && bfs.totalDistance !== dijkstra.totalDistance) {
            const diff = (bfs.totalDistance - dijkstra.totalDistance).toFixed(1);
            insights.push({
                icon: '⚠️',
                text: `<strong>BFS vs Dijkstra:</strong> BFS found a path ${diff} km longer (${bfs.totalDistance} km vs ${dijkstra.totalDistance} km). BFS minimizes <em>hops</em>, not <em>distance</em> — it ignores edge weights.`,
            });
        } else if (bfs && dijkstra && bfs.totalDistance === dijkstra.totalDistance) {
            insights.push({
                icon: '✅',
                text: `<strong>BFS vs Dijkstra:</strong> Both found the same distance (${dijkstra.totalDistance} km). The hop-optimal path happens to also be weight-optimal for this query.`,
            });
        }

        // A* vs Dijkstra node comparison
        const astar = results.find(r => r.algorithm === 'A*' && r.reachable);
        if (astar && dijkstra) {
            const aNodes = astar.metadata.nodesExpanded || astar.metadata.iterations;
            const dNodes = dijkstra.metadata.nodesExpanded || dijkstra.metadata.iterations;
            if (aNodes < dNodes) {
                insights.push({
                    icon: '🎯',
                    text: `<strong>A* efficiency:</strong> A* expanded ${aNodes} nodes vs Dijkstra's ${dNodes}. The Euclidean heuristic guided the search, skipping ${dNodes - aNodes} unnecessary nodes.`,
                });
            } else {
                insights.push({
                    icon: '🎯',
                    text: `<strong>A* vs Dijkstra:</strong> Both explored a similar number of nodes (${aNodes} vs ${dNodes}). The heuristic provided limited guidance for this particular query.`,
                });
            }
        }

        // Floyd-Warshall precompute note
        const fw = results.find(r => r.algorithm === 'Floyd-Warshall' && r.reachable);
        if (fw && fw.metadata.precomputeTimeMs !== undefined) {
            insights.push({
                icon: '🌐',
                text: `<strong>Floyd-Warshall:</strong> Precomputed all ${this.graph.nodeCount}×${this.graph.nodeCount} = ${this.graph.nodeCount ** 2} pairs in ${fw.metadata.precomputeTimeMs} ms. Query time was ${fw.metadata.timeMs} ms (cached lookup).`,
            });
        }

        // Bellman-Ford robustness
        const bf = results.find(r => r.algorithm === 'Bellman-Ford' && r.reachable);
        if (bf && dijkstra) {
            insights.push({
                icon: '🛡️',
                text: `<strong>Bellman-Ford:</strong> Used ${bf.metadata.iterations} iterations (edge relaxations) vs Dijkstra's ${dijkstra.metadata.iterations}. Slower but supports negative weights — essential for financial/routing networks.`,
            });
        }

        // Path difference detection
        const paths = results.filter(r => r.reachable).map(r => ({
            name: r.algorithm,
            pathStr: r.path.join(' → '),
        }));
        const uniquePaths = [...new Set(paths.map(p => p.pathStr))];
        if (uniquePaths.length > 1) {
            insights.push({
                icon: '🔀',
                text: `<strong>Path difference detected:</strong> ${uniquePaths.length} distinct routes were found. Different algorithms optimize different criteria (hops vs distance vs heuristic guidance).`,
            });
        }

        if (insights.length === 0) return '';

        return insights.map(i => `
            <div class="comparison-insight">
                <span class="insight-icon">${i.icon}</span>
                <span>${i.text}</span>
            </div>
        `).join('');
    }

    /* ── Error / visibility helpers ───────────────────────────────────── */

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorPanel.classList.remove('hidden');
        this.errorPanel.classList.add('fade-in');
    }

    _hideError()      { this.errorPanel.classList.add('hidden'); }
    _hideResult()     { this.resultPanel.classList.add('hidden'); }
    _hideComparison() { this.comparisonPanel.classList.add('hidden'); }
    _hideWelcome()    { if (this.welcomePanel) this.welcomePanel.classList.add('hidden'); }
    _showWelcome()    { if (this.welcomePanel) this.welcomePanel.classList.remove('hidden'); }

    /* ── Canvas Map ───────────────────────────────────────────────────── */

    _resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width  = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    drawMap(result = null) {
        const ctx = this.ctx;
        const W   = this.canvas.width;
        const H   = this.canvas.height;

        ctx.clearRect(0, 0, W, H);

        const coords = this.graph.coordinates;
        let minX = Infinity, maxX = -Infinity;
        let minY = Infinity, maxY = -Infinity;

        for (const { x, y } of coords.values()) {
            minX = Math.min(minX, x);
            maxX = Math.max(maxX, x);
            minY = Math.min(minY, y);
            maxY = Math.max(maxY, y);
        }

        const pad = 50;
        const scaleX = (W - pad * 2) / (maxX - minX || 1);
        const scaleY = (H - pad * 2) / (maxY - minY || 1);
        const scale  = Math.min(scaleX, scaleY);

        const offsetX = (W - (maxX - minX) * scale) / 2;
        const offsetY = (H - (maxY - minY) * scale) / 2;

        const tx = (x) => (x - minX) * scale + offsetX;
        const ty = (y) => (y - minY) * scale + offsetY;

        // Determine route colour based on algorithm
        let routeColor = '#00e5ff';
        if (result && result.reachable) {
            const algoKey = Object.keys(ALGORITHMS).find(
                k => ALGORITHMS[k].name === result.algorithm
            );
            if (algoKey) routeColor = ALGORITHMS[algoKey].color;
        }

        // Highlighted edges
        const highlightedEdges = new Set();
        if (result && result.reachable && result.path.length > 1) {
            for (let i = 0; i < result.path.length - 1; i++) {
                const key = [result.path[i], result.path[i + 1]].sort().join('|||');
                highlightedEdges.add(key);
            }
        }

        // Draw edges
        for (const [node, edges] of this.graph.adjacencyList) {
            const from = coords.get(node);
            if (!from) continue;

            for (const { node: neighbour, weight } of edges) {
                const to = coords.get(neighbour);
                if (!to) continue;
                if (node > neighbour) continue;

                const edgeKey = [node, neighbour].sort().join('|||');
                const isHighlighted = highlightedEdges.has(edgeKey);

                ctx.beginPath();
                ctx.moveTo(tx(from.x), ty(from.y));
                ctx.lineTo(tx(to.x), ty(to.y));

                if (isHighlighted) {
                    ctx.strokeStyle = routeColor;
                    ctx.lineWidth   = 3.5;
                    ctx.shadowColor = routeColor;
                    ctx.shadowBlur  = 10;
                } else {
                    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
                    ctx.lineWidth   = 1;
                    ctx.shadowBlur  = 0;
                }
                ctx.stroke();
                ctx.shadowBlur = 0;

                if (isHighlighted) {
                    const midX = (tx(from.x) + tx(to.x)) / 2;
                    const midY = (ty(from.y) + ty(to.y)) / 2 - 8;
                    ctx.font      = '10px Inter, sans-serif';
                    ctx.fillStyle = routeColor;
                    ctx.textAlign = 'center';
                    ctx.fillText(`${weight} km`, midX, midY);
                }
            }
        }

        // Determine highlighted nodes
        const routeNodes = result && result.reachable ? new Set(result.path) : new Set();
        const startNode  = result && result.reachable ? result.path[0] : null;
        const endNode    = result && result.reachable ? result.path[result.path.length - 1] : null;

        // Draw nodes
        for (const [name, pos] of coords) {
            const cx = tx(pos.x);
            const cy = ty(pos.y);

            let radius = 5;
            let color  = 'rgba(255,255,255,0.4)';
            let border = 'rgba(255,255,255,0.15)';

            if (name === startNode) {
                radius = 9; color = '#00e676'; border = '#00e676';
            } else if (name === endNode) {
                radius = 9; color = '#ff1744'; border = '#ff1744';
            } else if (routeNodes.has(name)) {
                radius = 7; color = routeColor; border = routeColor;
            }

            if (routeNodes.has(name)) {
                ctx.beginPath();
                ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
                ctx.fillStyle = color.replace(')', ', 0.2)').replace('rgb', 'rgba');
                ctx.fill();
            }

            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.fillStyle   = color;
            ctx.strokeStyle = border;
            ctx.lineWidth   = 1.5;
            ctx.fill();
            ctx.stroke();

            ctx.font      = routeNodes.has(name)
                ? 'bold 11px Inter, sans-serif'
                : '10px Inter, sans-serif';
            ctx.fillStyle = routeNodes.has(name) ? '#ffffff' : 'rgba(255,255,255,0.55)';
            ctx.textAlign = 'center';
            ctx.fillText(name, cx, cy - radius - 6);
        }
    }

    setMapInfo(info, nodeCount, edgeCount) {
        if (!this.mapInfo) return;
        this.mapInfo.innerHTML = `
            <strong>${info.name}</strong><br>
            <small>${nodeCount} locations · ${Math.round(edgeCount)} roads · 5 algorithms</small>
        `;
    }
}
