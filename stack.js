/**
 * Custom Stack Implementation using Linked List
 * LIFO (Last-In-First-Out) data structure
 * Time Complexity: O(1) for push, pop, peek
 * Space Complexity: O(n)
 */

class Node {
  constructor(value) {
    this.value = value;
    this.next = null;
  }
}

class Stack {
  constructor() {
    this.top = null;
    this.size = 0;
  }

  /**
   * Push element onto stack
   * @param {*} element - Element to push
   */
  push(element) {
    const newNode = new Node(element);
    newNode.next = this.top;
    this.top = newNode;
    this.size++;
  }

  /**
   * Remove and return top element
   * @returns {*} Top element or undefined if empty
   */
  pop() {
    if (this.isEmpty()) {
      return undefined;
    }

    const value = this.top.value;
    this.top = this.top.next;
    this.size--;
    return value;
  }

  /**
   * View top element without removing
   * @returns {*} Top element or undefined if empty
   */
  peek() {
    return this.isEmpty() ? undefined : this.top.value;
  }

  /**
   * Check if stack is empty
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
   * Get all elements from top to bottom
   * @returns {Array}
   */
  toArray() {
    const result = [];
    let current = this.top;
    while (current !== null) {
      result.push(current.value);
      current = current.next;
    }
    return result;
  }

  /**
   * Clear the stack
   */
  clear() {
    this.top = null;
    this.size = 0;
  }

  /**
   * Check if element exists
   * @param {*} element - Element to find
   * @returns {boolean}
   */
  contains(element) {
    let current = this.top;
    while (current !== null) {
      if (current.value === element) {
        return true;
      }
      current = current.next;
    }
    return false;
  }

  /**
   * Get element at position (0 = top)
   * @param {number} index - Position from top
   * @returns {*} Element or undefined if index out of bounds
   */
  getAt(index) {
    if (index < 0 || index >= this.size) {
      return undefined;
    }

    let current = this.top;
    for (let i = 0; i < index; i++) {
      current = current.next;
    }
    return current.value;
  }
}

export default Stack;
