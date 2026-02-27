/**
 * Custom Graph Implementation
 * Supports directed/undirected, weighted/unweighted graphs
 * Uses adjacency list representation for optimal space-time complexity
 */

class Graph {
  constructor(isDirected = false, isWeighted = false) {
    this.isDirected = isDirected;
    this.isWeighted = isWeighted;
    this.nodes = new Map(); // Map<nodeId, Node>
    this.edges = new Map(); // Map<edgeId, Edge>
    this.adjacencyList = new Map(); // Map<nodeId, Array<{neighbor, weight}>
    this.nodeCount = 0;
    this.edgeCount = 0;
  }

  /**
   * Add a node to the graph
   * @param {*} id - Unique node identifier
   * @param {Object} metadata - Optional metadata for the node
   */
  addNode(id, metadata = {}) {
    if (this.nodes.has(id)) {
      console.warn(`Node ${id} already exists`);
      return;
    }
    
    this.nodes.set(id, {
      id,
      metadata,
      createdAt: Date.now()
    });
    
    this.adjacencyList.set(id, []);
    this.nodeCount++;
  }

  /**
   * Remove a node and all its associated edges
   * @param {*} id - Node identifier
   */
  removeNode(id) {
    if (!this.nodes.has(id)) {
      console.warn(`Node ${id} does not exist`);
      return;
    }

    // Remove all edges connected to this node
    const edgesToRemove = [];
    for (const [edgeId, edge] of this.edges.entries()) {
      if (edge.from === id || edge.to === id) {
        edgesToRemove.push(edgeId);
      }
    }

    edgesToRemove.forEach(edgeId => this.removeEdge(edgeId));
    
    // Remove from adjacency list
    this.adjacencyList.delete(id);
    this.nodes.delete(id);
    this.nodeCount--;
  }

  /**
   * Add an edge between two nodes
   * @param {*} from - Source node
   * @param {*} to - Destination node
   * @param {number} weight - Edge weight (default 1)
   * @param {Object} metadata - Optional metadata
   */
  addEdge(from, to, weight = 1, metadata = {}) {
    if (!this.nodes.has(from) || !this.nodes.has(to)) {
      console.warn(`One or both nodes (${from}, ${to}) do not exist`);
      return;
    }

    const edgeId = `${from}->${to}`;
    
    if (this.edges.has(edgeId)) {
      console.warn(`Edge ${edgeId} already exists`);
      return;
    }

    const edge = {
      id: edgeId,
      from,
      to,
      weight: this.isWeighted ? weight : 1,
      metadata,
      createdAt: Date.now()
    };

    this.edges.set(edgeId, edge);
    
    // Add to adjacency list
    this.adjacencyList.get(from).push({
      neighbor: to,
      weight: edge.weight,
      edgeId
    });

    // If undirected, add reverse edge
    if (!this.isDirected) {
      const reverseEdgeId = `${to}->${from}`;
      this.adjacencyList.get(to).push({
        neighbor: from,
        weight: edge.weight,
        edgeId: reverseEdgeId
      });
    }

    this.edgeCount++;
  }

  /**
   * Remove an edge
   * @param {string} edgeId - Edge identifier (format: "from->to")
   */
  removeEdge(edgeId) {
    if (!this.edges.has(edgeId)) {
      console.warn(`Edge ${edgeId} does not exist`);
      return;
    }

    const edge = this.edges.get(edgeId);
    this.edges.delete(edgeId);

    // Remove from adjacency list
    const fromList = this.adjacencyList.get(edge.from);
    const toIndex = fromList.findIndex(e => e.neighbor === edge.to);
    if (toIndex !== -1) {
      fromList.splice(toIndex, 1);
    }

    // If undirected, remove reverse
    if (!this.isDirected) {
      const toList = this.adjacencyList.get(edge.to);
      const fromIndex = toList.findIndex(e => e.neighbor === edge.from);
      if (fromIndex !== -1) {
        toList.splice(fromIndex, 1);
      }
    }

    this.edgeCount--;
  }

  /**
   * Get all neighbors of a node
   * @param {*} nodeId - Node identifier
   * @returns {Array} Array of neighbor objects
   */
  getNeighbors(nodeId) {
    if (!this.adjacencyList.has(nodeId)) {
      return [];
    }
    return this.adjacencyList.get(nodeId);
  }

  /**
   * Get edge weight between two nodes
   * @param {*} from - Source node
   * @param {*} to - Destination node
   * @returns {number|null} Edge weight or null if no edge exists
   */
  getEdgeWeight(from, to) {
    const neighbors = this.getNeighbors(from);
    const neighbor = neighbors.find(n => n.neighbor === to);
    return neighbor ? neighbor.weight : null;
  }

  /**
   * Check if edge exists
   * @param {*} from - Source node
   * @param {*} to - Destination node
   * @returns {boolean}
   */
  hasEdge(from, to) {
    return this.getEdgeWeight(from, to) !== null;
  }

  /**
   * Get all nodes
   * @returns {Array} Array of node IDs
   */
  getNodes() {
    return Array.from(this.nodes.keys());
  }

  /**
   * Get all edges
   * @returns {Array} Array of edge objects
   */
  getEdges() {
    return Array.from(this.edges.values());
  }

  /**
   * Get node metadata
   * @param {*} nodeId - Node identifier
   * @returns {Object} Node metadata
   */
  getNodeMetadata(nodeId) {
    const node = this.nodes.get(nodeId);
    return node ? node.metadata : null;
  }

  /**
   * Update node metadata
   * @param {*} nodeId - Node identifier
   * @param {Object} metadata - New metadata
   */
  updateNodeMetadata(nodeId, metadata) {
    if (this.nodes.has(nodeId)) {
      Object.assign(this.nodes.get(nodeId).metadata, metadata);
    }
  }

  /**
   * Get graph statistics
   * @returns {Object} Graph stats
   */
  getStats() {
    return {
      nodes: this.nodeCount,
      edges: this.edgeCount,
      directed: this.isDirected,
      weighted: this.isWeighted,
      density: this.nodeCount > 0 ? (this.edgeCount / (this.nodeCount * (this.nodeCount - 1))) : 0
    };
  }

  /**
   * Clone the graph
   * @returns {Graph} New graph with same structure
   */
  clone() {
    const cloned = new Graph(this.isDirected, this.isWeighted);
    
    // Clone nodes
    for (const [nodeId, node] of this.nodes) {
      cloned.addNode(nodeId, { ...node.metadata });
    }

    // Clone edges
    for (const [edgeId, edge] of this.edges) {
      if (!cloned.edges.has(edgeId)) {
        cloned.addEdge(edge.from, edge.to, edge.weight, { ...edge.metadata });
      }
    }

    return cloned;
  }

  /**
   * Clear the entire graph
   */
  clear() {
    this.nodes.clear();
    this.edges.clear();
    this.adjacencyList.clear();
    this.nodeCount = 0;
    this.edgeCount = 0;
  }

  /**
   * Convert to JSON representation
   * @returns {Object} JSON representation
   */
  toJSON() {
    return {
      directed: this.isDirected,
      weighted: this.isWeighted,
      nodes: Array.from(this.nodes.values()),
      edges: Array.from(this.edges.values())
    };
  }
}

export default Graph;
