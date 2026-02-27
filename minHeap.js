/**
 * Custom Min Heap Implementation
 * Binary heap using array representation
 * Supports decrease-key operation essential for Dijkstra's algorithm
 * Time Complexity: O(log n) for insert, extractMin, decreaseKey
 * Space Complexity: O(n)
 */

class MinHeap {
  constructor(compareFn = null) {
    this.heap = [];
    this.nodeMap = new Map(); // Map<nodeId, heapIndex> for O(1) decrease-key
    this.compareFn = compareFn || ((a, b) => a - b);
  }

  /**
   * Insert element into heap
   * @param {*} element - Element to insert
   * @param {*} key - Sort key (node id)
   */
  insert(element, key = null) {
    const node = {
      element,
      value: key !== null ? key : element,
      key: key
    };

    const index = this.heap.length;
    this.heap.push(node);
    this.nodeMap.set(key !== null ? key : element, index);
    this._bubbleUp(index);
  }

  /**
   * Extract minimum element
   * @returns {*} Minimum element or undefined if empty
   */
  extractMin() {
    if (this.heap.length === 0) {
      return undefined;
    }

    if (this.heap.length === 1) {
      const node = this.heap.pop();
      this.nodeMap.delete(node.key !== null ? node.key : node.element);
      return node.element;
    }

    const minNode = this.heap[0];
    const lastNode = this.heap.pop();
    this.heap[0] = lastNode;
    this.nodeMap.set(lastNode.key !== null ? lastNode.key : lastNode.element, 0);
    this.nodeMap.delete(minNode.key !== null ? minNode.key : minNode.element);
    this._bubbleDown(0);

    return minNode.element;
  }

  /**
   * Peek at minimum element without removing
   * @returns {*} Minimum element or undefined if empty
   */
  peek() {
    return this.heap.length > 0 ? this.heap[0].element : undefined;
  }

  /**
   * Decrease key of existing element
   * Used heavily in Dijkstra's algorithm
   * @param {*} key - Node identifier
   * @param {number} newValue - New value (must be less than current)
   */
  decreaseKey(key, newValue) {
    const index = this.nodeMap.get(key);
    
    if (index === undefined) {
      console.warn(`Key ${key} not found in heap`);
      return;
    }

    if (this.compareFn(newValue, this.heap[index].value) >= 0) {
      console.warn(`New value must be less than current value`);
      return;
    }

    this.heap[index].value = newValue;
    this._bubbleUp(index);
  }

  /**
   * Check if heap is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.heap.length === 0;
  }

  /**
   * Get heap size
   * @returns {number}
   */
  size() {
    return this.heap.length;
  }

  /**
   * Check if key exists in heap
   * @param {*} key - Node identifier
   * @returns {boolean}
   */
  contains(key) {
    return this.nodeMap.has(key);
  }

  /**
   * Get value for a key
   * @param {*} key - Node identifier
   * @returns {*} Value or undefined if not found
   */
  getValue(key) {
    const index = this.nodeMap.get(key);
    return index !== undefined ? this.heap[index].value : undefined;
  }

  /**
   * Clear the heap
   */
  clear() {
    this.heap = [];
    this.nodeMap.clear();
  }

  /**
   * Get all elements in heap order
   * @returns {Array}
   */
  toArray() {
    return this.heap.map(node => ({
      element: node.element,
      value: node.value
    }));
  }

  /**
   * Bubble up operation for inserting elements
   * @private
   */
  _bubbleUp(index) {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      
      if (this.compareFn(this.heap[index].value, this.heap[parentIndex].value) < 0) {
        this._swap(index, parentIndex);
        index = parentIndex;
      } else {
        break;
      }
    }
  }

  /**
   * Bubble down operation for extracting minimum
   * @private
   */
  _bubbleDown(index) {
    while (true) {
      let minIndex = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (leftChild < this.heap.length &&
          this.compareFn(this.heap[leftChild].value, this.heap[minIndex].value) < 0) {
        minIndex = leftChild;
      }

      if (rightChild < this.heap.length &&
          this.compareFn(this.heap[rightChild].value, this.heap[minIndex].value) < 0) {
        minIndex = rightChild;
      }

      if (minIndex !== index) {
        this._swap(index, minIndex);
        index = minIndex;
      } else {
        break;
      }
    }
  }

  /**
   * Swap two elements in heap
   * @private
   */
  _swap(i, j) {
    // Update node map
    this.nodeMap.set(
      this.heap[i].key !== null ? this.heap[i].key : this.heap[i].element,
      j
    );
    this.nodeMap.set(
      this.heap[j].key !== null ? this.heap[j].key : this.heap[j].element,
      i
    );

    // Swap elements
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
}

export default MinHeap;
