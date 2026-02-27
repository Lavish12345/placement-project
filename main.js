/**
 * CrisisGraph Pro - Main Application
 * Orchestrates all components and manages application flow
 */

import Graph from './src/core/graph.js';
import BFS from './src/algorithms/bfs.js';
import DFS from './src/algorithms/dfs.js';
import Dijkstra from './src/algorithms/dijkstra.js';
import AStar from './src/algorithms/astar.js';
import GraphRenderer from './src/ui/renderer.js';
import PlaybackControls from './src/ui/controls.js';
import Dashboard from './src/ui/dashboard.js';
import Executor from './src/engine/executor.js';
import VirusSpread from './src/crisis/virusSpread.js';
import EmergencyRouting from './src/crisis/emergencyRouting.js';
import PowerGridFailure from './src/crisis/powerGrid.js';

class CrisisGraphApp {
  constructor() {
    this.graph = new Graph(false, false);
    this.renderer = null;
    this.controls = null;
    this.dashboard = null;
    this.executor = new Executor();
    this.currentAlgorithm = null;
    this.sourceNode = null;
    this.targetNode = null;

    this.initialize();
  }

  /**
   * Initialize the application
   */
  initialize() {
    this._setupRenderer();
    this._setupControls();
    this._setupDashboard();
    this._setupEventListeners();
    this._loadSampleGraph();
    this._updateStatus('Ready');
  }

  /**
   * Setup graph renderer
   * @private
   */
  _setupRenderer() {
    const canvas = document.getElementById('canvas');
    this.renderer = new GraphRenderer(canvas);
    this.renderer.layoutGraph(this.graph);
  }

  /**
   * Setup playback controls
   * @private
   */
  _setupControls() {
    this.controls = new PlaybackControls('playback-container');
    this.controls.setExecutor(this.executor);
    this.controls.addListener(({ event, data }) => {
      if (event === 'update') {
        const snapshot = data.snapshot;
        if (snapshot) {
          this.renderer.setCurrentNode(snapshot.currentNode);
          this.renderer.highlightNodes(snapshot.visited || []);
          const queueNodes = snapshot.queueContents || [];
          this.renderer.highlightEdges([]);
          this.renderer.render(this.graph, snapshot);
          this.dashboard.updateSnapshot(snapshot);
          this.dashboard.updateMetrics(snapshot.metrics);
        }
      }
    });
  }

  /**
   * Setup dashboard
   * @private
   */
  _setupDashboard() {
    this.dashboard = new Dashboard('dashboard-container');
  }

  /**
   * Setup event listeners
   * @private
   */
  _setupEventListeners() {
    // Algorithm selection
    document.getElementById('algorithm-select').addEventListener('change', (e) => {
      this._selectAlgorithm(e.target.value);
    });

    // Node and target selection
    document.getElementById('btn-set-source').addEventListener('click', () => {
      this.sourceNode = document.getElementById('source-node').value;
      this._updateStatus(`Source set to: ${this.sourceNode}`);
    });

    document.getElementById('btn-set-target').addEventListener('click', () => {
      this.targetNode = document.getElementById('target-node').value;
      this._updateStatus(`Target set to: ${this.targetNode}`);
    });

    // Graph builder
    document.getElementById('btn-add-node').addEventListener('click', () => {
      this._showAddNodeModal();
    });

    document.getElementById('btn-clear-graph').addEventListener('click', () => {
      this.graph.clear();
      this.renderer.layoutGraph(this.graph);
      this.renderer.render(this.graph);
      this._updateStatus('Graph cleared');
    });

    // Sample graphs
    document.getElementById('btn-sample-small').addEventListener('click', () => {
      this._loadSampleGraph('small');
    });

    document.getElementById('btn-sample-medium').addEventListener('click', () => {
      this._loadSampleGraph('medium');
    });

    document.getElementById('btn-sample-large').addEventListener('click', () => {
      this._loadSampleGraph('large');
    });

    // Execute
    document.getElementById('btn-execute').addEventListener('click', () => {
      this._executeAlgorithm();
    });

    // Compare
    document.getElementById('btn-compare').addEventListener('click', () => {
      this._compareAlgorithms();
    });

    // Performance test
    document.getElementById('btn-performance-test').addEventListener('click', () => {
      this._runPerformanceTest();
    });

    // Scenario selection
    document.getElementById('scenario-select').addEventListener('change', (e) => {
      this._selectScenario(e.target.value);
    });

    // View controls
    document.getElementById('btn-reset-view').addEventListener('click', () => {
      this.renderer.resetView();
      this.renderer.render(this.graph);
    });

    document.getElementById('btn-export').addEventListener('click', () => {
      this._exportVisualization();
    });

    // Modal close buttons
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.target.closest('.modal').classList.remove('active');
      });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        if (this.executor.playbackState === 'running') {
          this.executor.pause();
        } else if (this.executor.playbackState !== 'running') {
          this.executor.play();
        }
      }
    });
  }

  /**
   * Select and instantiate algorithm
   * @private
   */
  _selectAlgorithm(algoType) {
    switch (algoType) {
      case 'bfs':
        this.currentAlgorithm = new BFS(this.graph);
        break;
      case 'dfs-iter':
        this.currentAlgorithm = new DFS(this.graph);
        this.currentAlgorithm.useRecursive = false;
        break;
      case 'dfs-rec':
        this.currentAlgorithm = new DFS(this.graph);
        this.currentAlgorithm.useRecursive = true;
        break;
      case 'dijkstra':
        this.currentAlgorithm = new Dijkstra(this.graph);
        break;
      case 'astar':
        this.currentAlgorithm = new AStar(this.graph);
        // Set a simple Manhattan distance heuristic
        this.currentAlgorithm.setHeuristic((node, target) => {
          // Simple heuristic: assume nodes have numeric IDs
          return Math.abs(parseInt(node) - parseInt(target));
        });
        break;
      default:
        this.currentAlgorithm = null;
        this.dashboard.clear();
    }

    if (this.currentAlgorithm) {
      this.dashboard.updateAlgorithmInfo(
        this.currentAlgorithm,
        this.graph.getStats()
      );
    }
  }

  /**
   * Execute selected algorithm
   * @private
   */
  _executeAlgorithm() {
    if (!this.currentAlgorithm) {
      this._updateStatus('Please select an algorithm');
      return;
    }

    if (!this.sourceNode) {
      this._updateStatus('Please set a source node');
      return;
    }

    try {
      let result;
      this._updateStatus('Executing algorithm...');

      if (this.currentAlgorithm instanceof DFS) {
        if (this.currentAlgorithm.useRecursive) {
          result = this.currentAlgorithm.executeRecursive(this.sourceNode);
        } else {
          result = this.currentAlgorithm.executeIterative(this.sourceNode);
        }
      } else if (this.currentAlgorithm instanceof AStar) {
        if (!this.targetNode) {
          this._updateStatus('A* requires a target node');
          return;
        }
        result = this.executor.execute(this.currentAlgorithm, this.sourceNode, this.targetNode);
      } else {
        result = this.executor.execute(this.currentAlgorithm, this.sourceNode);
      }

      this.controls.reset();
      this.renderer.render(this.graph);
      this._updateStatus(`Execution complete: ${result.metrics.operations} operations`);
    } catch (error) {
      this._updateStatus(`Error: ${error.message}`);
      console.error(error);
    }
  }

  /**
   * Compare algorithms side-by-side
   * @private
   */
  _compareAlgorithms() {
    if (!this.sourceNode) {
      this._updateStatus('Please set a source node');
      return;
    }

    try {
      this._updateStatus('Comparing algorithms...');

      const bfs = new BFS(this.graph);
      const dfs = new DFS(this.graph);
      const dijkstra = new Dijkstra(this.graph);

      const bfsResult = bfs.execute(this.sourceNode);
      const dfsResult = dfs.executeIterative(this.sourceNode);
      const dijkstraResult = dijkstra.execute(this.sourceNode);

      const comparison = {
        BFS: bfsResult.metrics,
        DFS: dfsResult.metrics,
        Dijkstra: dijkstraResult.metrics
      };

      console.table(comparison);
      this._updateStatus('Comparison complete. Check console for details.');
    } catch (error) {
      this._updateStatus(`Error: ${error.message}`);
      console.error(error);
    }
  }

  /**
   * Run performance test
   * @private
   */
  _runPerformanceTest() {
    const maxNodes = parseInt(document.getElementById('test-nodes').value) || 100;
    this._updateStatus(`Running performance test (up to ${maxNodes} nodes)...`);

    const results = [];

    for (let n = 10; n <= maxNodes; n += Math.ceil(maxNodes / 10)) {
      // Create graph with n nodes
      const testGraph = this._generateRandomGraph(n, Math.ceil(n * 1.5));

      const bfs = new BFS(testGraph);
      const dijkstra = new Dijkstra(testGraph);

      const bfsResult = bfs.execute(testGraph.getNodes()[0]);
      const dijkstraResult = dijkstra.execute(testGraph.getNodes()[0]);

      results.push({
        nodes: n,
        edges: testGraph.getStats().edges,
        bfs_ops: bfsResult.metrics.operations,
        bfs_time: bfsResult.metrics.duration,
        dijkstra_ops: dijkstraResult.metrics.operations,
        dijkstra_time: dijkstraResult.metrics.duration
      });
    }

    console.table(results);
    this._updateStatus('Performance test complete. Check console for results.');
  }

  /**
   * Load sample graph
   * @private
   */
  _loadSampleGraph(size = 'small') {
    this.graph.clear();

    const graphs = {
      small: {
        nodes: [1, 2, 3, 4, 5],
        edges: [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]]
      },
      medium: {
        nodes: Array.from({ length: 12 }, (_, i) => i + 1),
        edges: [
          [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7],
          [4, 8], [5, 8], [6, 9], [7, 9], [8, 10], [9, 11], [10, 12], [11, 12]
        ]
      },
      large: {
        nodes: Array.from({ length: 20 }, (_, i) => i + 1),
        edges: [
          [1, 2], [1, 3], [2, 4], [2, 5], [3, 6], [3, 7], [4, 8], [4, 9],
          [5, 10], [5, 11], [6, 12], [6, 13], [7, 14], [7, 15], [8, 16],
          [9, 16], [10, 17], [11, 17], [12, 18], [13, 18], [14, 19], [15, 20],
          [16, 20], [17, 19], [18, 19], [19, 20]
        ]
      }
    };

    const sampleData = graphs[size] || graphs.small;

    // Add nodes
    sampleData.nodes.forEach(nodeId => {
      this.graph.addNode(nodeId);
    });

    // Add edges
    sampleData.edges.forEach(([from, to]) => {
      this.graph.addEdge(from, to);
    });

    this.renderer.layoutGraph(this.graph);
    this.renderer.render(this.graph);
    this.sourceNode = sampleData.nodes[0];
    document.getElementById('source-node').value = this.sourceNode;
    this._updateStatus(`Loaded ${size} sample graph (${sampleData.nodes.length} nodes, ${sampleData.edges.length} edges)`);
  }

  /**
   * Generate random graph
   * @private
   */
  _generateRandomGraph(nodeCount, edgeCount) {
    const g = new Graph(false, false);

    // Add nodes
    for (let i = 0; i < nodeCount; i++) {
      g.addNode(i);
    }

    // Add random edges
    let edgesAdded = 0;
    while (edgesAdded < edgeCount) {
      const from = Math.floor(Math.random() * nodeCount);
      const to = Math.floor(Math.random() * nodeCount);

      if (from !== to && !g.hasEdge(from, to)) {
        g.addEdge(from, to);
        edgesAdded++;
      }
    }

    return g;
  }

  /**
   * Show add node modal
   * @private
   */
  _showAddNodeModal() {
    const modal = document.getElementById('modal-add-node');
    modal.classList.add('active');

    const input = document.getElementById('modal-node-id');
    const btn = document.getElementById('modal-btn-add');

    input.value = '';
    input.focus();

    const handler = () => {
      const nodeId = input.value.trim();
      if (nodeId) {
        this.graph.addNode(nodeId);
        this.renderer.layoutGraph(this.graph);
        this.renderer.render(this.graph);
        modal.classList.remove('active');
      }
    };

    btn.onclick = handler;
    input.onkeypress = (e) => {
      if (e.key === 'Enter') handler();
    };
  }

  /**
   * Select crisis scenario
   * @private
   */
  _selectScenario(scenario) {
    switch (scenario) {
      case 'virus':
        this._runVirusSpreadSimulation();
        break;
      case 'routing':
        this._runEmergencyRoutingSimulation();
        break;
      case 'power-grid':
        this._runPowerGridSimulation();
        break;
      case 'custom':
        this._loadSampleGraph('medium');
        break;
    }
  }

  /**
   * Run virus spread simulation
   * @private
   */
  _runVirusSpreadSimulation() {
    this._loadSampleGraph('medium');
    const sources = [this.graph.getNodes()[0]];
    const virus = new VirusSpread(this.graph);
    const result = virus.execute(sources, { infectionRate: 0.9, timeSteps: 10 });

    console.log('Virus Spread Simulation:', result.statistics);
    this._updateStatus('Virus spread simulation loaded');
  }

  /**
   * Run emergency routing simulation
   * @private
   */
  _runEmergencyRoutingSimulation() {
    this._loadSampleGraph('medium');
    const nodes = this.graph.getNodes();
    const source = nodes[0];
    const target = nodes[nodes.length - 1];

    const routing = new EmergencyRouting(this.graph);
    const result = routing.execute(source, target, (n, t) => Math.abs(parseInt(n) - parseInt(t)));

    console.log('Emergency Routing:', result.comparison);
    this._updateStatus('Emergency routing simulation loaded');
  }

  /**
   * Run power grid failure simulation
   * @private
   */
  _runPowerGridSimulation() {
    this._loadSampleGraph('medium');
    const grid = new PowerGridFailure(this.graph);
    const result = grid.execute([], { analyzeProgressively: true });

    console.log('Power Grid Analysis:', result.criticalPoints);
    this._updateStatus('Power grid simulation loaded');
  }

  /**
   * Export visualization as image
   * @private
   */
  _exportVisualization() {
    const dataUrl = this.renderer.exportAsImage();
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'crisigraph-visualization.png';
    link.click();
    this._updateStatus('Visualization exported');
  }

  /**
   * Update status message
   * @private
   */
  _updateStatus(message) {
    document.getElementById('status-message').textContent = message;
  }
}

// Initialize application on load
document.addEventListener('DOMContentLoaded', () => {
  new CrisisGraphApp();
});
