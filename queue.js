/**
 * Custom Queue Implementation using Circular Array
 * FIFO (First-In-First-Out) data structure
 * Time Complexity: O(1) for enqueue, dequeue, peek
 * Space Complexity: O(n)
 */

class Queue {
  constructor(initialCapacity = 10) {
    this.buffer = new Array(initialCapacity);
    this.front = 0;
    this.rear = -1;
    this.size = 0;
    this.capacity = initialCapacity;
  }

  /**
   * Add element to the back of queue
   * @param {*} element - Element to enqueue
   */
  enqueue(element) {
    // Resize if needed
    if (this.size === this.capacity) {
      this._resize();
    }

    this.rear = (this.rear + 1) % this.capacity;
    this.buffer[this.rear] = element;
    this.size++;
  }

  /**
   * Remove and return element from front of queue
   * @returns {*} Front element or undefined if empty
   */
  dequeue() {
    if (this.isEmpty()) {
      return undefined;
    }

    const element = this.buffer[this.front];
    this.buffer[this.front] = undefined; // Help garbage collection
    this.front = (this.front + 1) % this.capacity;
    this.size--;

    // Shrink if needed
    if (this.size > 0 && this.size <= this.capacity / 4 && this.capacity > 10) {
      this._shrink();
    }

    return element;
  }

  /**
   * View front element without removing
   * @returns {*} Front element or undefined if empty
   */
  peek() {
    return this.isEmpty() ? undefined : this.buffer[this.front];
  }

  /**
   * Check if queue is empty
   * @returns {boolean}
   */
  isEmpty() {
    return this.size === 0;
  }

  /**
   * Get current size
   * @returns {number}
   */
  getSize() {
    return this.size;
  }

  /**
   * Get all elements in order
   * @returns {Array}
   */
  toArray() {
    const result = [];
    for (let i = 0; i < this.size; i++) {
      result.push(this.buffer[(this.front + i) % this.capacity]);
    }
    return result;
  }

  /**
   * Clear the queue
   */
  clear() {
    this.buffer = new Array(this.capacity);
    this.front = 0;
    this.rear = -1;
    this.size = 0;
  }

  /**
   * Resize buffer when capacity exceeded
   * @private
   */
  _resize() {
    const newCapacity = this.capacity * 2;
    const newBuffer = new Array(newCapacity);

    // Copy elements to new buffer
    for (let i = 0; i < this.size; i++) {
      newBuffer[i] = this.buffer[(this.front + i) % this.capacity];
    }

    this.buffer = newBuffer;
    this.front = 0;
    this.rear = this.size - 1;
    this.capacity = newCapacity;
  }

  /**
   * Shrink buffer when utilization is low
   * @private
   */
  _shrink() {
    const newCapacity = Math.max(10, Math.floor(this.capacity / 2));
    const newBuffer = new Array(newCapacity);

    // Copy elements to new buffer
    for (let i = 0; i < this.size; i++) {
      newBuffer[i] = this.buffer[(this.front + i) % this.capacity];
    }

    this.buffer = newBuffer;
    this.front = 0;
    this.rear = this.size - 1;
    this.capacity = newCapacity;
  }

  /**
   * Check if element exists in queue
   * @param {*} element - Element to find
   * @returns {boolean}
   */
  contains(element) {
    for (let i = 0; i < this.size; i++) {
      if (this.buffer[(this.front + i) % this.capacity] === element) {
        return true;
      }
    }
    return false;
  }
}

export default Queue;
