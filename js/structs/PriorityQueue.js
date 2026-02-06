/**
 * ============================================================================
 *  PriorityQueue.js — Min-Heap Priority Queue
 * ============================================================================
 *
 *  Mirrors the behaviour of C++ std::priority_queue<pair<int, string>>
 *  (min-heap variant using greater<> comparator).
 *
 *  Used by Dijkstra's Algorithm to always expand the nearest unvisited node.
 *
 *  Time complexities:
 *    enqueue  — O(log n)
 *    dequeue  — O(log n)
 *    peek     — O(1)
 *    isEmpty  — O(1)
 *
 *  Data stored per entry: { priority: number, value: any }
 * ============================================================================
 */

export class PriorityQueue {
    constructor() {
        /** @type {{ priority: number, value: any }[]} Internal heap array */
        this._heap = [];
    }

    /* ── Size helpers ──────────────────────────────────────────────────── */

    /** Returns the number of elements in the queue. */
    get size() {
        return this._heap.length;
    }

    /** Returns true when the queue has no elements. */
    isEmpty() {
        return this._heap.length === 0;
    }

    /* ── Core operations ──────────────────────────────────────────────── */

    /**
     * Insert a new element with a given priority (lower = higher priority).
     * @param {any}    value    — The data payload (e.g. node name).
     * @param {number} priority — The numeric priority (e.g. distance so far).
     */
    enqueue(value, priority) {
        this._heap.push({ priority, value });
        this._bubbleUp(this._heap.length - 1);
    }

    /**
     * Remove and return the element with the smallest priority value.
     * @returns {{ priority: number, value: any } | undefined}
     */
    dequeue() {
        if (this.isEmpty()) return undefined;

        const min = this._heap[0];
        const last = this._heap.pop();

        if (!this.isEmpty() && last) {
            this._heap[0] = last;
            this._sinkDown(0);
        }
        return min;
    }

    /**
     * Return (but don't remove) the element with the smallest priority.
     * @returns {{ priority: number, value: any } | undefined}
     */
    peek() {
        return this._heap[0];
    }

    /* ── Internal heap maintenance ────────────────────────────────────── */

    /**
     * Restore heap property upward from index `idx`.
     * @param {number} idx
     */
    _bubbleUp(idx) {
        while (idx > 0) {
            const parentIdx = Math.floor((idx - 1) / 2);

            if (this._heap[parentIdx].priority <= this._heap[idx].priority) {
                break;                       // parent is already smaller → done
            }

            // Swap child with parent
            [this._heap[parentIdx], this._heap[idx]] =
                [this._heap[idx], this._heap[parentIdx]];

            idx = parentIdx;
        }
    }

    /**
     * Restore heap property downward from index `idx`.
     * @param {number} idx
     */
    _sinkDown(idx) {
        const length = this._heap.length;

        while (true) {
            let smallest = idx;
            const left = 2 * idx + 1;
            const right = 2 * idx + 2;

            if (left < length &&
                this._heap[left].priority < this._heap[smallest].priority) {
                smallest = left;
            }

            if (right < length &&
                this._heap[right].priority < this._heap[smallest].priority) {
                smallest = right;
            }

            if (smallest === idx) break;     // heap property satisfied

            [this._heap[smallest], this._heap[idx]] =
                [this._heap[idx], this._heap[smallest]];

            idx = smallest;
        }
    }
}
