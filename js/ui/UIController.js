/**
 * ============================================================================
 *  UIController.js — View Layer & DOM Interaction
 * ============================================================================
 *
 *  Responsible for:
 *    • Populating source / destination dropdowns
 *    • Handling user interactions (button clicks, swaps)
 *    • Rendering route results (step list, total distance)
 *    • Drawing the graph on an HTML5 Canvas
 *    • Error display and input validation
 *
 *  This module knows NOTHING about pathfinding — it only calls the
 *  RoutePlanner through a callback, keeping concerns cleanly separated.
 * ============================================================================
 */

export class UIController {
    /**
     * @param {import('../structs/Graph.js').Graph} graph
     */
    constructor(graph) {
        this.graph = graph;

        // ── Cache DOM elements ────────────────────────────────────────
        this.sourceSelect      = document.getElementById('source-select');
        this.destSelect        = document.getElementById('dest-select');
        this.computeBtn        = document.getElementById('compute-btn');
        this.swapBtn           = document.getElementById('swap-btn');
        this.resetBtn          = document.getElementById('reset-btn');
        this.resultPanel       = document.getElementById('result-panel');
        this.routeSteps        = document.getElementById('route-steps');
        this.totalDistance      = document.getElementById('total-distance');
        this.errorPanel        = document.getElementById('error-panel');
        this.errorMessage      = document.getElementById('error-message');
        this.canvas            = document.getElementById('map-canvas');
        this.ctx               = this.canvas.getContext('2d');
        this.mapInfo           = document.getElementById('map-info');
        this.welcomePanel      = document.getElementById('welcome-panel');

        // ── State ─────────────────────────────────────────────────────
        this._lastResult = null;
    }

    /* ── Initialization ───────────────────────────────────────────────── */

    /**
     * Populate dropdowns, draw the initial map, set up event listeners.
     * @param {function} onCompute — Callback(source, dest) → RouteResult
     */
    init(onCompute) {
        this._populateDropdowns();
        this._resizeCanvas();
        this.drawMap();

        // Compute button
        this.computeBtn.addEventListener('click', () => {
            const src  = this.sourceSelect.value;
            const dest = this.destSelect.value;

            this._hideError();
            this._hideWelcome();

            if (!src || !dest) {
                this.showError('Please select both a source and a destination.');
                return;
            }
            if (src === dest) {
                this.showError('Source and destination cannot be the same location.');
                return;
            }

            const result = onCompute(src, dest);
            this._lastResult = result;

            if (!result.reachable) {
                this.showError(result.error);
                this._hideResult();
                this.drawMap();               // reset map highlight
            } else {
                this.showResult(result);
                this.drawMap(result);          // highlight route
            }
        });

        // Swap button
        this.swapBtn.addEventListener('click', () => {
            const tmp = this.sourceSelect.value;
            this.sourceSelect.value = this.destSelect.value;
            this.destSelect.value   = tmp;
        });

        // Reset button
        this.resetBtn.addEventListener('click', () => {
            this.sourceSelect.value = '';
            this.destSelect.value   = '';
            this._hideResult();
            this._hideError();
            this._showWelcome();
            this._lastResult = null;
            this.drawMap();
        });

        // Redraw on window resize
        window.addEventListener('resize', () => {
            this._resizeCanvas();
            this.drawMap(this._lastResult);
        });
    }

    /* ── Dropdown population ──────────────────────────────────────────── */

    _populateDropdowns() {
        const nodes = this.graph.getNodes();
        const placeholder = '<option value="">— Select Location —</option>';

        const options = nodes.map(n =>
            `<option value="${n}">${n}</option>`
        ).join('');

        this.sourceSelect.innerHTML = placeholder + options;
        this.destSelect.innerHTML   = placeholder + options;
    }

    /* ── Result display ───────────────────────────────────────────────── */

    /**
     * Render the computed route in the result panel.
     * @param {import('../engine/RoutePlanner.js').RouteResult} result
     */
    showResult(result) {
        // Build step-by-step HTML
        let stepsHTML = '';

        // Source marker
        stepsHTML += `
            <div class="route-step route-step--start">
                <div class="step-icon">🟢</div>
                <div class="step-info">
                    <span class="step-label">START</span>
                    <span class="step-name">${result.path[0]}</span>
                </div>
            </div>
        `;

        // Intermediate segments
        for (let i = 0; i < result.segments.length; i++) {
            const seg = result.segments[i];
            const isLast = i === result.segments.length - 1;

            stepsHTML += `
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

        this.routeSteps.innerHTML  = stepsHTML;
        this.totalDistance.textContent = `${result.totalDistance} km`;
        this.resultPanel.classList.remove('hidden');
        this.resultPanel.classList.add('fade-in');

        // Update stats
        const hopCount = document.getElementById('hop-count');
        if (hopCount) hopCount.textContent = result.segments.length;
    }

    /* ── Error display ────────────────────────────────────────────────── */

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorPanel.classList.remove('hidden');
        this.errorPanel.classList.add('fade-in');
    }

    _hideError() {
        this.errorPanel.classList.add('hidden');
        this.errorPanel.classList.remove('fade-in');
    }

    _hideResult() {
        this.resultPanel.classList.add('hidden');
        this.resultPanel.classList.remove('fade-in');
    }

    _hideWelcome() {
        if (this.welcomePanel) this.welcomePanel.classList.add('hidden');
    }

    _showWelcome() {
        if (this.welcomePanel) this.welcomePanel.classList.remove('hidden');
    }

    /* ── Canvas Map Visualization ─────────────────────────────────────── */

    _resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width  = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    /**
     * Draw the full graph on the canvas. Optionally highlight a route.
     * @param {import('../engine/RoutePlanner.js').RouteResult | null} [result=null]
     */
    drawMap(result = null) {
        const ctx = this.ctx;
        const W   = this.canvas.width;
        const H   = this.canvas.height;

        ctx.clearRect(0, 0, W, H);

        // ── Compute scaling to fit all nodes in the canvas ────────────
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

        /** Transform graph coordinates → canvas pixels */
        const tx = (x) => (x - minX) * scale + offsetX;
        const ty = (y) => (y - minY) * scale + offsetY;

        // ── Build highlighted edge set for the route ──────────────────
        const highlightedEdges = new Set();
        if (result && result.reachable && result.path.length > 1) {
            for (let i = 0; i < result.path.length - 1; i++) {
                const key = [result.path[i], result.path[i + 1]].sort().join('|||');
                highlightedEdges.add(key);
            }
        }

        // ── Draw edges ────────────────────────────────────────────────
        for (const [node, edges] of this.graph.adjacencyList) {
            const from = coords.get(node);
            if (!from) continue;

            for (const { node: neighbour, weight } of edges) {
                const to = coords.get(neighbour);
                if (!to) continue;

                // Avoid drawing each undirected edge twice
                if (node > neighbour) continue;

                const edgeKey = [node, neighbour].sort().join('|||');
                const isHighlighted = highlightedEdges.has(edgeKey);

                ctx.beginPath();
                ctx.moveTo(tx(from.x), ty(from.y));
                ctx.lineTo(tx(to.x), ty(to.y));

                if (isHighlighted) {
                    ctx.strokeStyle = '#00e5ff';
                    ctx.lineWidth   = 3.5;
                    ctx.shadowColor = '#00e5ff';
                    ctx.shadowBlur  = 10;
                } else {
                    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
                    ctx.lineWidth   = 1;
                    ctx.shadowBlur  = 0;
                }
                ctx.stroke();
                ctx.shadowBlur = 0;

                // Edge weight label
                if (isHighlighted) {
                    const mx = (tx(from.x) + tx(to.x)) / 2;
                    const my = (tx(from.y) + ty(to.y)) / 2 - 2;
                    // small offset
                    const midX = (tx(from.x) + tx(to.x)) / 2;
                    const midY = (ty(from.y) + ty(to.y)) / 2 - 8;
                    ctx.font      = '10px Inter, sans-serif';
                    ctx.fillStyle = '#00e5ff';
                    ctx.textAlign = 'center';
                    ctx.fillText(`${weight} km`, midX, midY);
                }
            }
        }

        // ── Determine highlighted nodes ───────────────────────────────
        const routeNodes = result && result.reachable
            ? new Set(result.path) : new Set();
        const startNode = result && result.reachable ? result.path[0] : null;
        const endNode   = result && result.reachable
            ? result.path[result.path.length - 1] : null;

        // ── Draw nodes ────────────────────────────────────────────────
        for (const [name, pos] of coords) {
            const cx = tx(pos.x);
            const cy = ty(pos.y);

            let radius = 5;
            let color  = 'rgba(255,255,255,0.4)';
            let border = 'rgba(255,255,255,0.15)';

            if (name === startNode) {
                radius = 9;
                color  = '#00e676';    // green
                border = '#00e676';
            } else if (name === endNode) {
                radius = 9;
                color  = '#ff1744';    // red
                border = '#ff1744';
            } else if (routeNodes.has(name)) {
                radius = 7;
                color  = '#00e5ff';    // cyan
                border = '#00e5ff';
            }

            // Glow for route nodes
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

            // Label
            ctx.font      = routeNodes.has(name)
                ? 'bold 11px Inter, sans-serif'
                : '10px Inter, sans-serif';
            ctx.fillStyle = routeNodes.has(name) ? '#ffffff' : 'rgba(255,255,255,0.55)';
            ctx.textAlign = 'center';
            ctx.fillText(name, cx, cy - radius - 6);
        }
    }

    /**
     * Display map meta-information in the sidebar.
     * @param {{ name: string, description: string }} info
     * @param {number} nodeCount
     * @param {number} edgeCount
     */
    setMapInfo(info, nodeCount, edgeCount) {
        if (!this.mapInfo) return;
        this.mapInfo.innerHTML = `
            <strong>${info.name}</strong><br>
            <small>${nodeCount} locations · ${Math.round(edgeCount)} roads</small>
        `;
    }
}
