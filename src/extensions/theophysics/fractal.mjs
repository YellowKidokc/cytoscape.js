// Fractal coherence extension — detects self-similar patterns across scales
// in the graph. The framework exhibits fractal structure: the same relational
// logic repeats at every level (quantum → human → cosmic → divine).
// This extension finds those recurring structural isomorphisms.

// --- Collection functions ---

// Detect self-similar subgraph patterns
function tpFractalPatterns(options) {
  let opts = Object.assign({
    minSize: 3,          // minimum pattern size in nodes
    maxDepth: 4,         // max recursion depth
    similarityThreshold: 0.7, // structural similarity threshold
    compareField: 'tpType'    // field to compare for semantic similarity
  }, options);

  let patterns = [];
  let visited = {};

  // Build adjacency signature for a subgraph rooted at a node
  function signature(node, depth) {
    if (depth <= 0 || visited[node.id()]) return '';
    visited[node.id()] = true;

    let edges = node.connectedEdges();
    let parts = [node.data(opts.compareField) || 'unknown'];

    let neighbors = [];
    for (let i = 0; i < edges.length; i++) {
      let neighbor = edges[i].source().id() === node.id()
        ? edges[i].target()
        : edges[i].source();
      neighbors.push(neighbor);
    }

    neighbors.sort(function(a, b) {
      return (a.data(opts.compareField) || '').localeCompare(b.data(opts.compareField) || '');
    });

    for (let i = 0; i < neighbors.length; i++) {
      parts.push(signature(neighbors[i], depth - 1));
    }

    delete visited[node.id()];
    return parts.join(':');
  }

  // Compute signatures for all nodes in the collection
  let sigs = {};
  for (let i = 0; i < this.length; i++) {
    let node = this[i];
    if (!node.isNode()) continue;

    let sig = signature(node, opts.maxDepth);
    if (!sigs[sig]) {
      sigs[sig] = [];
    }
    sigs[sig].push(node.id());
  }

  // Patterns are signatures that occur more than once
  let keys = Object.keys(sigs);
  for (let i = 0; i < keys.length; i++) {
    let ids = sigs[keys[i]];
    if (ids.length >= 2 && keys[i].split(':').length >= opts.minSize) {
      patterns.push({
        signature: keys[i],
        instances: ids,
        count: ids.length,
        isFractal: true
      });
    }
  }

  return patterns;
}

// Measure coherence score — how well the graph's structure
// matches the expected Law-symmetry fractal pattern
function tpCoherenceScore(options) {
  let opts = Object.assign({
    weightSymmetry: 0.3,
    weightConnectivity: 0.3,
    weightPhase: 0.2,
    weightShannon: 0.2
  }, options);

  let cy = this.cy();
  let score = 0;
  let components = {};

  // Symmetry component: are symmetry pairs connected?
  let symEdges = cy.edges('.tp-symmetry');
  let totalPairs = 5; // 5 symmetry pairs
  components.symmetry = symEdges.length / Math.max(1, totalPairs);

  // Connectivity component: how well-connected is the graph?
  let nodes = this.nodes();
  let edges = this.edges();
  let avgDegree = nodes.length > 0 ? (2 * edges.length) / nodes.length : 0;
  components.connectivity = Math.min(1, avgDegree / 4); // normalize to expected ~4 connections

  // Phase component: fraction of elements in constructive regime
  let constructive = this.filter('.tp-constructive').length;
  let total = nodes.length;
  components.phase = total > 0 ? constructive / total : 0;

  // Shannon component: aggregate channel capacity (normalized)
  if (typeof cy.tpGraphCapacity === 'function') {
    let capacity = cy.tpGraphCapacity();
    components.shannon = Math.min(1, capacity / (nodes.length * 10)); // rough normalization
  } else {
    components.shannon = 0;
  }

  score = opts.weightSymmetry * components.symmetry
    + opts.weightConnectivity * components.connectivity
    + opts.weightPhase * components.phase
    + opts.weightShannon * components.shannon;

  return {
    score: score,
    components: components,
    isCoherent: score > 0.7
  };
}

// Find structural isomorphisms between two subgraphs
function tpIsomorphism(other, options) {
  let opts = Object.assign({
    compareField: 'tpType',
    tolerance: 0.8
  }, options);

  let nodesA = this.nodes();
  let nodesB = other.nodes();

  if (nodesA.length !== nodesB.length) {
    return { isomorphic: false, reason: 'size mismatch', similarity: 0 };
  }

  // Compare degree sequences
  let degsA = [];
  let degsB = [];
  for (let i = 0; i < nodesA.length; i++) {
    degsA.push(nodesA[i].degree());
  }
  for (let i = 0; i < nodesB.length; i++) {
    degsB.push(nodesB[i].degree());
  }

  degsA.sort(function(a, b) { return a - b; });
  degsB.sort(function(a, b) { return a - b; });

  let matches = 0;
  for (let i = 0; i < degsA.length; i++) {
    if (degsA[i] === degsB[i]) matches++;
  }

  let similarity = matches / Math.max(1, degsA.length);

  // Compare type distributions
  let typesA = {};
  let typesB = {};
  for (let i = 0; i < nodesA.length; i++) {
    let t = nodesA[i].data(opts.compareField) || 'unknown';
    typesA[t] = (typesA[t] || 0) + 1;
  }
  for (let i = 0; i < nodesB.length; i++) {
    let t = nodesB[i].data(opts.compareField) || 'unknown';
    typesB[t] = (typesB[t] || 0) + 1;
  }

  let allTypes = Object.keys(Object.assign({}, typesA, typesB));
  let typeMatches = 0;
  for (let i = 0; i < allTypes.length; i++) {
    let k = allTypes[i];
    if ((typesA[k] || 0) === (typesB[k] || 0)) typeMatches++;
  }
  let typeSimilarity = allTypes.length > 0 ? typeMatches / allTypes.length : 0;

  let combined = (similarity + typeSimilarity) / 2;

  return {
    isomorphic: combined >= opts.tolerance,
    similarity: combined,
    degreeSimilarity: similarity,
    typeSimilarity: typeSimilarity
  };
}

// Detect cross-scale self-similarity (quantum → human → cosmic)
function tpCrossScaleCoherence(options) {
  let opts = Object.assign({
    scales: ['quantum', 'human', 'cosmic', 'divine'],
    scaleField: 'scale'
  }, options);

  let scaleGroups = {};
  for (let i = 0; i < opts.scales.length; i++) {
    scaleGroups[opts.scales[i]] = this.filter('[' + opts.scaleField + ' = "' + opts.scales[i] + '"]');
  }

  let comparisons = [];
  for (let i = 0; i < opts.scales.length; i++) {
    for (let j = i + 1; j < opts.scales.length; j++) {
      let a = scaleGroups[opts.scales[i]];
      let b = scaleGroups[opts.scales[j]];
      if (a.length === 0 || b.length === 0) continue;

      let result = a.tpIsomorphism(b);
      comparisons.push({
        scaleA: opts.scales[i],
        scaleB: opts.scales[j],
        similarity: result.similarity,
        isomorphic: result.isomorphic
      });
    }
  }

  let avgSimilarity = 0;
  if (comparisons.length > 0) {
    for (let i = 0; i < comparisons.length; i++) {
      avgSimilarity += comparisons[i].similarity;
    }
    avgSimilarity /= comparisons.length;
  }

  return {
    comparisons: comparisons,
    averageSimilarity: avgSimilarity,
    fractalCoherence: avgSimilarity > 0.7,
    description: 'Same relational logic repeats at every level'
  };
}

export let collectionFractalFn = {
  tpFractalPatterns,
  tpCoherenceScore,
  tpIsomorphism,
  tpCrossScaleCoherence
};
