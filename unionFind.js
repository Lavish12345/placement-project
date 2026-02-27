/**
 * Union-Find (Disjoint Set Union) Data Structure
 * Supports path compression and union by rank
 * Time Complexity: Nearly O(1) with path compression and union by rank
 * Space Complexity: O(n)
 */

class UnionFind {
  constructor(elements = []) {
    this.parent = new Map();
    this.rank = new Map();
    this.size = new Map(); // Track component size
    this.componentCount = 0;
    this.operations = 0; // For metrics

    // Initialize with provided elements or numbers 0 to n-1
    if (Array.isArray(elements) && elements.length > 0) {
      elements.forEach(el => this._makeSet(el));
    }
  }

  /**
   * Make a singleton set containing element
   * @private
   */
  _makeSet(element) {
    if (!this.parent.has(element)) {
      this.parent.set(element, element);
      this.rank.set(element, 0);
      this.size.set(element, 1);
      this.componentCount++;
    }
  }

  /**
   * Find representative (root) of set containing element
   * Uses path compression optimization
   * @param {*} element - Element to find
   * @returns {*} Root of the set
   */
  find(element) {
    this.operations++;

    if (!this.parent.has(element)) {
      this._makeSet(element);
    }

    if (this.parent.get(element) !== element) {
      // Path compression: make every element point directly to root
      this.parent.set(element, this.find(this.parent.get(element)));
    }

    return this.parent.get(element);
  }

  /**
   * Union two sets containing elements
   * Uses union by rank optimization
   * @param {*} element1 - Element from first set
   * @param {*} element2 - Element from second set
   * @returns {boolean} True if union was performed, false if already in same set
   */
  union(element1, element2) {
    this.operations++;

    const root1 = this.find(element1);
    const root2 = this.find(element2);

    if (root1 === root2) {
      return false; // Already in same set
    }

    // Union by rank: attach smaller tree under larger tree
    const rank1 = this.rank.get(root1);
    const rank2 = this.rank.get(root2);
    const size1 = this.size.get(root1);
    const size2 = this.size.get(root2);

    let root, child;

    if (rank1 < rank2) {
      root = root2;
      child = root1;
    } else if (rank1 > rank2) {
      root = root1;
      child = root2;
    } else {
      root = root1;
      child = root2;
      this.rank.set(root, rank1 + 1);
    }

    this.parent.set(child, root);
    this.size.set(root, size1 + size2);
    this.componentCount--;

    return true;
  }

  /**
   * Check if two elements are in the same set
   * @param {*} element1 - First element
   * @param {*} element2 - Second element
   * @returns {boolean}
   */
  isSameSet(element1, element2) {
    return this.find(element1) === this.find(element2);
  }

  /**
   * Get size of component containing element
   * @param {*} element - Element
   * @returns {number} Component size
   */
  getComponentSize(element) {
    const root = this.find(element);
    return this.size.get(root) || 0;
  }

  /**
   * Get all components as map of root -> members
   * @returns {Map}
   */
  getComponents() {
    const components = new Map();

    for (const [element, _] of this.parent) {
      const root = this.find(element);
      if (!components.has(root)) {
        components.set(root, []);
      }
      if (components.get(root).indexOf(element) === -1) {
        components.get(root).push(element);
      }
    }

    return components;
  }

  /**
   * Get number of components
   * @returns {number}
   */
  getComponentCount() {
    return this.componentCount;
  }

  /**
   * Get all elements
   * @returns {Array}
   */
  getElements() {
    return Array.from(this.parent.keys());
  }

  /**
   * Add new element to Union-Find
   * @param {*} element - Element to add
   */
  addElement(element) {
    this._makeSet(element);
  }

  /**
   * Get statistics
   * @returns {Object}
   */
  getStats() {
    return {
      elements: this.parent.size,
      components: this.componentCount,
      operations: this.operations
    };
  }

  /**
   * Clear the Union-Find
   */
  clear() {
    this.parent.clear();
    this.rank.clear();
    this.size.clear();
    this.componentCount = 0;
    this.operations = 0;
  }

  /**
   * Reset operation counter
   */
  resetOperationCount() {
    this.operations = 0;
  }
}

export default UnionFind;
