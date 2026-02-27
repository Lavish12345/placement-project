# CrisisGraph Pro - Quick Start Guide

Get up and running in 5 minutes!

---

## ⚡ 1-Minute Setup

### Step 1: Start a Server

Choose one (easiest first):

**Python (Recommended)**
```bash
cd palcement\ project
python -m http.server 8000
# Open: http://localhost:8000
```

**Node.js**
```bash
npm install -g serve
cd palcement\ project
serve .
# Open: http://localhost:3000
```

**Browser**
```bash
# Drag index.html into your browser
# (Limited functionality without server)
```

### Step 2: Open Application

```
http://localhost:8000
```

✅ **Done!** The app is running.

---

## 🎮 Basic Usage (5 Minutes)

### Load a Graph

1. Click **"Small Graph"** button in sidebar
2. Graph loads with 5 nodes

### Run an Algorithm

```
1. Select "Breadth-First Search" from Algorithm dropdown
2. Click "Execute Algorithm"
3. Use playback controls:
   - Play ▶️
   - Pause ⏸️
   - Next Step ⏩
   - Speed slider
```

### See the Results

- **Left**: Graph visualization (nodes turn colors as algorithm executes)
- **Bottom-left**: Playback controls with metrics
- **Bottom-right**: Algorithm info and complexity

---

## 📊 Understanding the UI

```
┌─────────────────────────────────────────────────────────┐
│ Header: CrisisGraph Pro                                 │
├─────────────────────────────────────────────────────────┤
│                                        │                 │
│  ┌─────────────────────────────┐      │  ┌────────────┐ │
│  │                             │      │  │ Algorithm  │ │
│  │  Graph Visualization        │      │  │ Selection  │ │
│  │  (Canvas - Interactive)     │      │  │            │ │
│  │                             │      │  │ Node Inputs│ │
│  ├─────────────────────────────┤      │  │            │ │
│  │ Play ▶ | Pause | Next Step  │      │  │ Graph      │ │
│  │ Progress: [████░░░░░░░░░░] │      │  │ Tools      │ │
│  │ Ops: 42 | Nodes: 5 | Edges │      │  │            │ │
│  └─────────────────────────────┘      │  └────────────┘ │
│                                        │                 │
│  ┌─────────────────────────────────────────────────────┐ │
│  │ Algorithm Info | Metrics | Current State | Pseudo  │ │
│  └─────────────────────────────────────────────────────┘ │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

### Node Colors During Execution

| Color | Meaning |
|-------|---------|
| ⚪ White | Unvisited |
| 🟡 Yellow | In queue/stack |
| 🟢 Green | Visited |
| 🟠 Orange | Currently processing |

---

## 🧪 5-Minute Experiments

### Experiment 1: Compare Algorithms

```
1. Load "Medium Graph"
2. Click "Compare Algorithms"
3. Check browser console (F12) for comparison table
```

**What you'll see:**
- BFS and DFS have same operations (O(V+E))
- Different node visit order
- Educational value: understand algorithm differences

### Experiment 2: Performance Scaling

```
1. Set "Max nodes: 100" in Performance Test section
2. Click "Run Performance Test"
3. Check console for results
```

**What you'll see:**
- How algorithms scale with graph size
- BFS/DFS stay linear: O(V+E)
- Dijkstra polynomial: O((V+E)log V)

### Experiment 3: Crisis Simulations

```
1. Open Scenario selector (top right)
2. Choose "Virus Spread"
3. Watch BFS model disease spread
4. Check console: console.log shows timeline
```

**Scenarios:**
- Virus Spread - Disease propagation model
- Emergency Routing - Dijkstra vs A* routing
- Power Grid - Network failure analysis

---

## 🔍 Understanding Metrics

### What Each Number Means

```
Total Operations: 42
  → Number of comparisons + assignments during execution
  → Lower is better (more efficient)
  → Compare between algorithms

Node Visits: 5
  → How many unique nodes were processed
  → Also called "nodes explored"
  → For connected graphs: ≤ V (total nodes)

Edge Checks: 12
  → How many edge relationships were examined
  → For sparse graphs: ≈ E (total edges)

Execution Time: 2ms
  → Wall-clock time on this machine
  → Varies by hardware, less meaningful than operation count
```

### Interpreting Results

```
Dijkstra on 20-node graph:

Operations: 156
  → Confirms O((V+E)log V): ~20 + edges × log(20)
  
Edge Checks: 34
  → Slightly more than edges, normal for Dijkstra
  
Compared to BFS:
  → BFS: 76 operations (more edges, no heap overhead)
  → Dijkstra: 156 operations (heap overhead justified by correctness)
```

---

## 💡 Algorithm Quick Reference

### BFS - Best for Unweighted Graphs
```
When to use: Shortest path in unweighted graph
Example: Social network connections (everyone connected "costs" 1)
Complexity: O(V + E) time, O(V) space
Output: Shortest distance from source to all nodes
```

### DFS - Best for Cycle Detection
```
When to use: Detect cycles, topological sorting
Example: Course prerequisites (can I take all courses?)
Complexity: O(V + E) time, O(V) space
Output: Visited order (discovery/finish times)
```

### Dijkstra - Best for Weighted Shortest Path
```
When to use: Shortest path with weights (not negative)
Example: GPS navigation (roads have travel times)
Complexity: O((V+E)log V) time with heap, O(V) space
Output: Shortest distance from source to all nodes
Note: Doesn't work with negative edge weights
```

### A* Search - Best with Heuristic
```
When to use: Goal-directed search with heuristic
Example: Game pathfinding (moving toward target)
Complexity: O((V+E)log V) worst case, better average
Output: Shortest path from source to target
Requires: Good heuristic function (Manhattan distance, Euclidean, etc)
```

---

## 🚀 Advanced Features (10 Minutes)

### Feature 1: Custom Graph

```
1. Click "Add Node" button
2. Enter node IDs (1, 2, 3, A, B, etc)
3. Right-click canvas to add edges
4. Run algorithms on your custom graph!
```

### Feature 2: Algorithm Comparison

```
1. Load graph
2. Click "Compare Algorithms"
3. See console output:
   - Same correctness
   - Different efficiency metrics
   - Learn when to use each
```

### Feature 3: Heuristic Adjustment (A*)

```
// In code: src/ui/dashboard.js
// Can modify or create new heuristics

Example heuristics:
- zeroHeuristic = () => 0        (becomes Dijkstra)
- distanceHeuristic = |n - t|    (simple distance)
- manhattanDistance = |x1-x2| + |y1-y2|
```

### Feature 4: Export Visualization

```
1. Click "Export as Image" button
2. PNG snapshot saved
3. Great for presentations/blog posts
```

---

## 🐛 Troubleshooting

### Problem: Slow Performance

**Cause:** Too many nodes (>200)  
**Solution:** Use smaller graphs for visualization

### Problem: Graph Not Showing

**Cause:** Server not running properly  
**Solution:** Check terminal for errors, restart server

### Problem: Metrics Not Updating

**Cause:** Playback not running  
**Solution:** Click "Execute Algorithm" first, then use playback controls

### Problem: Algorithm Takes Forever

**Cause:** Large dense graph  
**Solution:** Reduce node count or wait longer

---

## 📚 Learning Resources

### Understand Each Algorithm

Read the pseudocode in Dashboard:
1. Run algorithm
2. Look at bottom-right panel
3. See pseudocode as execution happens
4. Click through steps to see each line execute

### Study Data Structures

Review source code:
- `src/core/graph.js` - Graph implementation
- `src/core/queue.js` - Queue (BFS uses this)
- `src/core/stack.js` - Stack (DFS uses this)
- `src/core/minHeap.js` - Min Heap (Dijkstra uses this)

Key insight: **Algorithm choice depends on data structures!**

---

## 🎓 Interview Preparation

### What to Know About This Project

**When asked "Tell me about a project":**

```
"I built CrisisGraph Pro, an algorithm visualization engine.
It implements 5 custom data structures and 4 graph algorithms 
from first principles. The project demonstrates:

1. DSA Mastery: Custom implementations of Graph, Queue, Stack,
   Min Heap, and Union-Find without external libraries.

2. Algorithm Expertise: BFS, DFS, Dijkstra, A* with full execution
   tracing, metrics collection, and step-by-step visualization.

3. Software Architecture: Layered architecture separating UI, 
   engine, algorithms, and data structures with clean interfaces.

4. Real-World Application: Three crisis simulations (virus spread,
   emergency routing, power grid failure) showing practical use.

Key technical decisions I made:
- Circular array queue for O(1) operations
- Custom MinHeap with decrease-key for Dijkstra optimization
- Event-driven architecture for UI decoupling
- Snapshot-based state management for playback
"
```

### How to Explain Code

**Example: Dijkstra's Algorithm**

```
"Dijkstra finds shortest paths in weighted graphs using relaxation.
The key insight is always processing the closest unvisited node next.

Implementation details:
- Uses MinHeap (not array) for O(log V) optimal node selection
- Maintains distance and parent maps for path reconstruction
- Tracks metrics: operations, edge checks, relaxations
- Captures snapshots for educational visualization

Algorithm walkthrough:
1. Initialize distances to infinity except source (0)
2. While unvisited nodes remain:
   - Extract minimum distance node from heap
   - For each neighbor:
     - If new path is shorter: update distance
3. Return shortest distances (can reconstruct path via parent map)

Complexity: O((V+E)log V) with heap vs O(V²) with array
"
```

---

## 🎯 Next Steps

### To Deepen Understanding

1. **Read ARCHITECTURE.md** (10 min)
   - System design decisions
   - Module interactions
   - Design patterns used

2. **Study the Code** (30 min)
   - Start with src/algorithms/bfs.js
   - Then src/core/minHeap.js
   - Finally src/engine/executor.js

3. **Modify and Experiment** (60 min)
   - Change graph layout algorithm
   - Add new heuristic to A*
   - Implement new crisis module
   - Extend UI with new controls

4. **Deploy Publicly** (10 min)
   - Push to GitHub
   - Deploy to Netlify/Vercel/GitHub Pages
   - Share link in portfolio/resume

---

## 📞 Quick Reference

### File Locations

```
index.html              ← Open this file
main.js                 ← Application entry
src/core/*.js          ← Data structures
src/algorithms/*.js    ← Graph algorithms
src/engine/*.js        ← Execution engine
src/ui/*.js            ← UI components
src/crisis/*.js        ← Simulations
README.md              ← Full documentation
ARCHITECTURE.md        ← Design deep-dive
DEPLOYMENT.md          ← How to deploy
```

### Key Classes

```
Graph              - Graph data structure
BFS/DFS/Dijkstra/AStar - Algorithms
Executor           - Algorithm executor with playback
StateManager       - Stepped execution
GraphRenderer      - Canvas visualization
PlaybackControls   - UI interaction
Dashboard          - Info display
```

### Starting Development

```bash
# 1. Make changes to code
# 2. Save file (auto-reload in browser)
# 3. Test in browser
# 4. Check console (F12) for errors
# 5. Commit to git
```

---

## ✅ You're Ready!

You now know enough to:
- ✅ Run the application
- ✅ Understand each algorithm
- ✅ Modify code and test changes
- ✅ Explain it in interviews
- ✅ Deploy publicly
- ✅ Extend with new features

**Happy coding!** 🚀

