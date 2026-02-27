# CrisisGraph Pro - Architecture Deep Dive

## System Design Document

This document explains the architectural decisions, design patterns, and module interactions in CrisisGraph Pro.

---

## 1. Architecture Philosophy

CrisisGraph Pro follows **Layered Architecture** with strict separation of concerns:

```
User Interface Layer
        ↓ Events
Execution Engine Layer
        ↓ Results
Algorithm Layer  
        ↓ Uses
Data Structure Layer
```

### Design Principles Applied

1. **Separation of Concerns** - UI never touches algorithm state directly
2. **Dependency Inversion** - High-level modules don't depend on low-level details
3. **Open/Closed Principle** - Easy to add new algorithms without modifying existing code
4. **Don't Repeat Yourself (DRY)** - Common logic extracted to shared modules
5. **Single Responsibility** - Each class does one thing well

---

## 2. Module Interaction Map

```
main.js (Orchestrator)
  │
  ├─→ Graph (Data Structure)
  │     ├─→ Nodes: Map<id, Node>
  │     └─→ Adjacency List: Map<id, Array<Neighbor>>
  │
  ├─→ Algorithms
  │     ├─→ BFS (uses Queue)
  │     ├─→ DFS (uses Stack)
  │     ├─→ Dijkstra (uses MinHeap)
  │     ├─→ A* (uses MinHeap)
  │     └─→ Union-Find (independent)
  │
  ├─→ Executor (Engine)
  │     ├─→ StateManager (Timeline management)
  │     ├─→ Metrics (Performance tracking)
  │     └─→ Event System (Observer pattern)
  │
  ├─→ UI Components
  │     ├─→ GraphRenderer (Canvas visualization)
  │     ├─→ PlaybackControls (Interaction)
  │     └─→ Dashboard (Information display)
  │
  └─→ Crisis Modules (Simulations)
        ├─→ VirusSpread (uses BFS)
        ├─→ EmergencyRouting (uses Dijkstra + A*)
        └─→ PowerGridFailure (uses Union-Find)
```

---

## 3. Core Data Structures

### 3.1 Graph Module (`src/core/graph.js`)

**Design Decision: Adjacency List**

```
Why adjacency list over adjacency matrix?
- Better space complexity for sparse graphs: O(V+E) vs O(V²)
- Faster neighbor iteration for most algorithms
- Industry standard for real-world graphs
- Supports dynamic edge addition/removal

Trade-off: Slower edge lookup (O(degree)) vs O(1) with matrix
Solution: Accept trade-off for space efficiency
```

**Key Methods:**

```javascript
addNode(id)              // O(1)
addEdge(from, to)        // O(1) amortized
getNeighbors(id)         // O(1) lookup, O(degree) iteration
removeEdge(id)           // O(degree)
```

**Innovation: Metadata Storage**

```javascript
// Support custom metadata on nodes/edges
node.metadata = { color, properties, etc }
// Enables crisis scenarios (infection status, power status, etc)
```

---

### 3.2 Queue Module (`src/core/queue.js`)

**Design Decision: Circular Array**

```
Standard queue issue: Inefficient dequeue (shifts all elements)
Solution: Circular array with front/rear pointers
                
[1, 2, 3, _, _]  →  Normal array
front=0, rear=2

Enqueue 4:
[1, 2, 3, 4, _]
front=0, rear=3

Dequeue:
[_, 2, 3, 4, _]  ✗ Wasteful!

With circular:
[_, 2, 3, 4, 1]
front=1, rear=0 (wraps around)
✓ No shifting required!
```

**Auto-Resizing Strategy:**

```
When size == capacity:
  Double capacity
  Copy elements to new buffer in order
  Reset front/rear pointers

When size < capacity/4:
  Halve capacity (minimum 10)
  Rebalance elements
  
Amortized O(1) with proper thresholds
```

---

### 3.3 Stack Module (`src/core/stack.js`)

**Design Decision: Linked List**

```
Why not array-based stack?
- Array resizing overhead on push()
- Memory waste for shrinking stacks

Why linked list?
- O(1) push/pop without resizing
- Better for workloads with varying depths
- Smaller memory footprint for small stacks

Node structure:
class Node {
  value      // Actual data
  next       // Reference to next node
}
```

**Space Efficiency:**

```
Array-based: [x, _, _, _] → 4 cells allocated
Linked: x → → Node allocated on-demand
```

---

### 3.4 Min Heap Module (`src/core/minHeap.js`)

**Design Decision: Array with NodeMap**

```
Problem with naive binary heap:
- Can't efficiently update existing elements
- No O(1) lookup for element position
- Needed for Dijkstra's decreaseKey()

Solution: Maintain parallel nodeMap
nodeMap: NodeId → HeapIndex

Insert (A, 5):    heap[0] = {A, 5}    nodeMap[A] = 0
Insert (B, 3):    heap[1] = {B, 3}    nodeMap[B] = 1
Insert (C, 1):    heap[2] = {C, 1}    nodeMap[C] = 2
                  (after bubbling)

DecreaseKey(A, 2):
  index = nodeMap[A] = 0
  heap[0].value = 2
  bubbleUp(0)
  ✓ O(log n) instead of O(n) search
```

**Array Layout:**

```
        0(min)
       /      \
      1        2
     / \      / \
    3   4    5   6

parent(i) = floor((i-1)/2)
left(i)   = 2*i + 1
right(i)  = 2*i + 2
```

---

### 3.5 Union-Find Module (`src/core/unionFind.js`)

**Design Decisions: Path Compression + Union by Rank**

```
Naive Union-Find:
  parent[i] = i
  find(x): while x != parent[x]: x = parent[x]
  Worst case: O(n) linear chain

Optimization 1: Path Compression
  find(x):
    if parent[x] != x:
      parent[x] = find(parent[x])  ← Flatten tree!
    return parent[x]
  
  Effect: After first find(), tree becomes flatter
  Repeated finds become O(1)

Optimization 2: Union by Rank
  Instead of attaching randomly:
  - Attach smaller tree under larger tree
  - Prevents rank = n (linear chains)
  - Maintains balanced structure

Combined Effect:
  Nearly O(1) amortized - inverse Ackermann α(n)
  α(n) ≤ 4 for all practical n
```

**Use Case in Power Grid:**

```
Initial: Each node = separate component
  Components: {1}, {2}, {3}, {4}, {5}

Union(1,2):
  {1,2}, {3}, {4}, {5}

Union(2,3):
  {1,2,3}, {4}, {5}

After failures, detect:
- Isolated nodes: find(x) returns singleton
- Connected components: find(x) groups
- Network fragmentation: component count
```

---

## 4. Algorithm Layer

### 4.1 BFS Algorithm Pattern

```javascript
execute(source) {
  // Initialize
  visited = new Set()
  queue = new Queue()
  distance = new Map()
  
  // Start
  queue.enqueue(source)
  visited.add(source)
  distance[source] = 0
  
  // Process
  while (!queue.isEmpty()) {
    current = queue.dequeue()
    
    for neighbor in graph.getNeighbors(current):
      if not visited[neighbor]:
        visited.add(neighbor)
        distance[neighbor] = distance[current] + 1
        queue.enqueue(neighbor)
        CAPTURE_SNAPSHOT()  ← Key difference!
  
  return {visited, distance, snapshots, metrics}
}
```

**Why Snapshots?**

```
Traditional: Return only final result
CrisisGraph: Capture state at EACH step

Enables:
- Step-by-step playback
- Understanding algorithm behavior
- Educational visualization
- Debug intermediate states
```

### 4.2 Dijkstra Algorithm Pattern

```javascript
execute(source) {
  // Key optimization: Use custom MinHeap
  distance = new Map()        // Shortest distance found so far
  heap = new MinHeap()        // Priority queue
  parent = new Map()          // Path reconstruction
  
  // Initialize all distances to infinity
  for node in graph.getNodes():
    distance[node] = Infinity
  distance[source] = 0
  
  heap.insert(source, 0)
  
  // Main loop: Always process minimum distance node
  while !heap.isEmpty():
    current = heap.extractMin()     // O(log V)
    
    for neighbor in graph.getNeighbors(current):
      weight = graph.getEdgeWeight(current, neighbor)
      newDist = distance[current] + weight
      
      if newDist < distance[neighbor]:
        distance[neighbor] = newDist
        parent[neighbor] = current
        
        if neighbor in heap:
          heap.decreaseKey(neighbor, newDist)  ← Custom operation!
        else:
          heap.insert(neighbor, newDist)
  
  return {distance, parent, snapshots, metrics}
```

**Complexity Analysis:**

```
Time: O((V + E) log V)
  - V extractMin calls: O(V log V)
  - E decreaseKey/insert: O(E log V)
  - Total: O((V+E) log V)

Space: O(V)
  - distance map: O(V)
  - parent map: O(V)
  - heap: O(V)

Why not Floyd-Warshall? O(V³) much slower
Why not Bellman-Ford? O(VE) slower for dense graphs
```

### 4.3 A* Algorithm Pattern

```javascript
execute(source, target, heuristic) {
  // g-score: actual distance from source
  // h-score: estimated distance to target
  // f-score: g + h (total estimated cost)
  
  gScore = new Map()        // Actual costs
  fScore = new Map()        // Estimated total
  heap = new MinHeap()
  
  gScore[source] = 0
  fScore[source] = heuristic(source, target)
  openSet = {source}
  
  while !openSet.isEmpty():
    // Always explore node with lowest f-score
    current = heap.extractMin()
    
    if current == target:
      return reconstructPath(parent, target)  ← Found!
    
    openSet.remove(current)
    
    for neighbor in graph.getNeighbors(current):
      tentativeG = gScore[current] + distance(current, neighbor)
      
      if tentativeG < gScore[neighbor]:
        parent[neighbor] = current
        gScore[neighbor] = tentativeG
        fScore[neighbor] = gScore[neighbor] + heuristic(neighbor, target)
        
        if neighbor not in openSet:
          openSet.add(neighbor)
  
  return failure  // No path found
}
```

**Heuristic Function Design:**

```
Requirements for A* to work correctly:
1. Admissible: h(x) ≤ actual distance to target
2. Consistent: h(x) ≤ cost(x→y) + h(y)

Example - Manhattan Distance:
  heuristic(node, target) = |node.x - target.x| + |node.y - target.y|
  
  Works when:
  - Nodes have (x,y) coordinates  
  - Movement cost ≥ Manhattan distance
  - Never overestimates true distance
```

---

## 5. Execution Engine

### 5.1 Executor Pattern

```javascript
class Executor {
  execute(algorithm, source, target) {
    // 1. Run algorithm
    result = algorithm.execute(source, target)
    
    // 2. Store state for playback
    this.stateManager.initialize(result.snapshots)
    
    // 3. Record metrics
    this.metrics.recordExecution(algorithm, result.metrics)
    
    // 4. Notify UI
    this.emit('execution-complete', result)
  }
  
  play() {
    this.playbackState = 'running'
    this._scheduleNextStep()
  }
  
  nextStep() {
    success = this.stateManager.nextStep()
    if (success):
      this.emit('step-changed', {
        snapshot: this.stateManager.getCurrentSnapshot(),
        progress: this.stateManager.getProgress()
      })
  }
}
```

### 5.2 State Management

```
Execution Timeline (List of Snapshots):

Snapshot[0]:   {state at step 0}
Snapshot[1]:   {state at step 1}
...
Snapshot[n]:   {final state}

StateManager maintains:
- currentStep pointer
- snapshots array
- Navigation methods (next, prev, jump, reset)

Benefits:
- True step-by-step replay
- No recalculation needed
- Memory efficient for small graphs
- Educational transparency
```

### 5.3 Metrics System

```javascript
class Metrics {
  recordExecution(algorithmName, metrics, graphStats) {
    record = {
      timestamp: now(),
      algorithm: algorithmName,
      metrics: {
        operations: total operations
        nodeVisits: unique nodes processed
        edgeChecks: edges examined  
        duration: wall-clock time
      },
      efficiency: {
        opsPerEdge: operations / edges
        opsPerNode: operations / nodes
      }
    }
    
    this.executionHistory.push(record)
  }
  
  compareExecutions() {
    // Statistical comparison
    // Identifies best algorithm for given graph
    // Visualizes performance tradeoffs
  }
}
```

---

## 6. UI Architecture

### 6.1 Rendering Pipeline

```
Algorithm Result
      ↓
StateManager (Current Snapshot)
      ↓
GraphRenderer (Canvas Operations)
      ├─ Draw Edges (highlighted based on traversal)
      ├─ Draw Nodes (colored by state)
      └─ Draw Labels
      ↓
Canvas
```

### 6.2 Event Flow

```
User Action (Click Button)
      ↓
PlaybackControls (Capture event)
      ↓
Executor.play()
      ↓
Emit 'step-changed'
      ↓
PlaybackControls (Update UI counters)
Dashboard (Update metrics)
GraphRenderer (Render snapshot)
      ↓
Screen Update
```

### 6.3 Component Communication

```
main.js (Orchestrator)
  │
  ├─ Creates: Graph, Executor, UI components
  │
  ├─ Wires events:
  │   PlaybackControls → Executor
  │   Executor → Dashboard
  │   Executor → GraphRenderer
  │
  └─ Handles user actions:
      Algorithm selection
      Graph loading
      Scenario execution
```

---

## 7. Crisis Module Architecture

### 7.1 Virus Spread

```
Multi-source BFS Model:
1. Start from multiple infection sources
2. Use BFS to model infection spread
3. Track infection time for each node
4. Analyze epidemic curves

Output Timeline:
- Time 0: Initial infected
- Time 1: First-degree contacts
- Time 2: Second-degree contacts
- ...
- Cumulative infection rate

Use Cases:
- Disease modeling (COVID-19, flu, etc)
- Rumor spreading in networks
- Malware propagation
```

### 7.2 Emergency Routing

```
Algorithm Comparison:
1. Dijkstra: Guaranteed optimal path
2. A*: Heuristic-based faster approximation

Metrics Comparison:
- Path length (equal for both)
- Nodes explored (A* explores fewer)
- Time taken (A* faster with good heuristic)
- Operations count

Educational Value:
- Shows algorithm selection tradeoff
- Heuristic impact visualization
- When to use each algorithm
```

### 7.3 Power Grid Failure

```
Union-Find Application:
1. Initialize: Each node = separate component
2. Add edges: Union components (network connectivity)
3. Remove edges: Observe fragmentation
4. Analyze: Network integrity metrics

Critical Events Detection:
- Major component split
- Isolated node surge
- Network fragmentation cascade

Real-World Parallel:
- Grid resilience analysis
- Cascade failure prediction
- Critical infrastructure protection
```

---

## 8. Design Patterns Used

### 8.1 Observer Pattern
```javascript
// EventEmitter-like pattern
Executor broadcasts events
UI components listen for specific events
Decouples UI from algorithm logic
```

### 8.2 Strategy Pattern
```javascript
// Different algorithms implement same interface
BFS.execute(source)
DFS.execute(source)
Dijkstra.execute(source)
A*.execute(source, target)

Main app doesn't need to know algorithm details
Can switch algorithms dynamically
```

### 8.3 State Pattern
```javascript
// StateManager encapsulates stepped execution
playbackState: 'stopped', 'running', 'paused'
Transitions handled internally
UI just calls nextStep(), play(), etc
```

### 8.4 Factory Pattern
```javascript
// Algorithm creation
_selectAlgorithm(type) {
  switch(type):
    'bfs': return new BFS(graph)
    'dijkstra': return new Dijkstra(graph)
    ...
}
```

---

## 9. Performance Considerations

### 9.1 Algorithm Optimization

```javascript
// BFS/DFS: O(V+E) can't be improved
// Dijkstra: O(E log V) with MinHeap vs O(V²) array
// A*: Heuristic quality directly impacts performance

Custom MinHeap enables:
- O(log V) instead of O(V) decrease-key
- Critical for Dijkstra on dense graphs
```

### 9.2 Memory Optimization

```javascript
// Snapshots: Store deltas instead of full state?
// Currently: Store full state per step
// Trade: Memory (O(V × steps)) vs simplicity

For 100 nodes × 100 steps:
  ~100K snapshot entries
  Modern browsers can handle ~100M objects
  Not a concern for reasonable graph sizes
```

### 9.3 Rendering Optimization

```javascript
// Canvas rendering is O(V + E)
// For 200+ nodes: noticeable lag

Optimizations possible:
- WebGL for faster rendering
- Spatial partitioning (quadtree)
- Incremental updates
- Currently deemed unnecessary for educational app
```

---

## 10. Extension Points

### Adding New Algorithm

```javascript
// 1. Create src/algorithms/newAlgo.js
class NewAlgorithm {
  constructor(graph) { this.graph = graph }
  
  execute(source, target) {
    // Your implementation
    // Return: {result, metrics, snapshots}
  }
  
  getInfo() {
    return {
      name: 'Algorithm Name',
      timeComplexity: 'O(...)',
      spaceComplexity: 'O(...)'
    }
  }
}

// 2. Register in main.js
case 'newalgo':
  this.currentAlgorithm = new NewAlgorithm(this.graph)
```

### Adding New Crisis Module

```javascript
// 1. Create src/crisis/newModule.js
class NewCrisis {
  execute(sources, config) {
    // Your simulation logic
    return {simulation data}
  }
}

// 2. Add to main.js scenario handler
case 'newcrisis':
  this._runNewCrisisSimulation()
```

---

## 11. Testing Strategy (Conceptual)

```javascript
// Unit Tests for Data Structures
Graph.test.js
  - addNode/removeNode
  - addEdge/removeEdge
  - getNeighbors
  
Queue.test.js
  - enqueue/dequeue FIFO
  - Auto-resizing
  
MinHeap.test.js
  - insert/extractMin consistency
  - decreaseKey correctness

// Integration Tests for Algorithms
BFS.test.js
  - Correct distance array
  - Complete node coverage
  - Correct predecessors
  
Dijkstra.test.js
  - Optimal path guarantee
  - Handles weighted edges
  
// UI Tests
PlaybackControls.test.js
  - Play/pause state transitions
  - Step increments correctly
  
// Performance Tests
Performance.test.js
  - Algorithm scales correctly
  - Metric calculations accurate
  - GUI doesn't block on 100+ node graphs
```

---

## 12. Key Insights & Lessons

### Design Decisions That Matter

1. **Custom MinHeap for Dijkstra**
   - Naive O(V²) algorithm becomes O((V+E)log V)
   - Huge difference on dense graphs (edges = V²)
   - Shows importance of data structure choice

2. **Adjacency List over Matrix**
   - O(V+E) space vs O(V²)
   - Industry standard for reason
   - Trade-off: slower edge lookup acceptable

3. **Snapshots for Visualization**
   - Could recalculate from algorithm state
   - Immutable snapshots simpler for UI
   - Educational transparency worth the memory

4. **Modular Architecture**
   - Could combine UI + algorithm logic
   - Separation makes testing easier
   - Each component independently understandable

### Complexity Trade-Offs

```
BFS vs DFS:
  Same O(V+E) complexity
  Different memory patterns
  BFS uses queue (breadth), DFS uses stack (depth)
  
Dijkstra vs A*:
  Same worst-case O((V+E)log V)
  A* better average with good heuristic
  Trade: code complexity + heuristic function design

Array Queue vs Linked Stack:
  Both O(1) amortized
  Array: better cache locality but more complex
  Stack: simpler implementation, acceptable for typical use
```

---

## Summary

CrisisGraph Pro demonstrates:

✅ **Solid Algorithmic Knowledge** - Core algorithms correctly implemented  
✅ **Data Structure Mastery** - Custom implementations with deep understanding  
✅ **Software Architecture** - Layered, modular, event-driven design  
✅ **Performance Awareness** - Complexity analysis and optimization decisions  
✅ **User Experience** - Professional UI with educational visualization  

The code is interview-ready and demonstrates architecture-level thinking beyond just algorithm implementation.

