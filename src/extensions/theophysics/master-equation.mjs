// Master Equation integration — computes the unified state of the graph
// by integrating across all 10 Law variables and the Shannon base layer.
// The Master Equation ties physics and theology as dual projections of
// a single substrate: divinely ordered relational logic.

import { MASTER_EQUATION_VARS } from './constants.mjs';

// --- Core functions ---

// Evaluate the Master Equation state across the graph
function tpMasterState() {
  let cy = this;
  let state = {
    variables: {},
    shannonCapacity: 0,
    totalCoherence: 0,
    regimeBalance: 0, // positive = constructive, negative = destructive
    domains: { physical: 0, bridge: 0, spiritual: 0 }
  };

  // Gather variable values from nodes
  for (let i = 0; i < MASTER_EQUATION_VARS.length; i++) {
    let v = MASTER_EQUATION_VARS[i];
    let nodes = cy.nodes('[symbol = "' + v.symbol + '"]');
    let value = 0;

    if (nodes.length > 0) {
      value = nodes[0].data('value') || 0;
    }

    state.variables[v.symbol] = {
      name: v.name,
      domain: v.domain,
      value: value
    };

    state.domains[v.domain] = (state.domains[v.domain] || 0) + value;
  }

  // Compute aggregate Shannon capacity
  if (typeof cy.tpGraphCapacity === 'function') {
    state.shannonCapacity = cy.tpGraphCapacity();
  }

  // Compute coherence (χ is the master variable)
  let chiNodes = cy.nodes('[symbol = "χ"]');
  if (chiNodes.length > 0) {
    state.totalCoherence = chiNodes[0].data('value') || 0;
  }

  // Compute regime balance from free will W across all nodes
  let allNodes = cy.nodes('[W]');
  for (let i = 0; i < allNodes.length; i++) {
    let w = allNodes[i].data('W') || 0;
    state.regimeBalance += w > 0 ? 1 : -1;
  }
  if (allNodes.length > 0) {
    state.regimeBalance /= allNodes.length;
  }

  return state;
}

// Compute the energy tensor for the graph — physical + spiritual coupling
function tpEnergyTensor() {
  let cy = this;
  let state = cy.tpMasterState();

  // Simplified 2x2 tensor coupling physical and spiritual domains
  // T_αβ where α,β ∈ {physical, spiritual}
  let T = {
    physical_physical: state.domains.physical,
    physical_spiritual: state.domains.bridge,
    spiritual_physical: state.domains.bridge,
    spiritual_spiritual: state.domains.spiritual,
    trace: state.domains.physical + state.domains.spiritual,
    divergence: 0 // ∇βTαβ = 0 by Noether's theorem
  };

  return T;
}

// Propagate a signal through the graph following Shannon channels
function tpPropagate(sourceId, signal, options) {
  let cy = this;
  let opts = Object.assign({
    decay: 0.9,     // signal decay per hop
    maxHops: 10,
    respectChannelCapacity: true
  }, options);

  let visited = {};
  let queue = [{ id: sourceId, signal: signal, hops: 0 }];
  let results = [];

  while (queue.length > 0) {
    let current = queue.shift();
    if (visited[current.id] || current.hops > opts.maxHops) continue;
    visited[current.id] = true;

    let node = cy.getElementById(current.id);
    if (node.empty()) continue;

    results.push({
      id: current.id,
      signal: current.signal,
      hops: current.hops
    });

    // Propagate along connected edges
    let edges = node.connectedEdges();
    for (let i = 0; i < edges.length; i++) {
      let edge = edges[i];
      let neighborId = edge.source().id() === current.id
        ? edge.target().id()
        : edge.source().id();

      if (visited[neighborId]) continue;

      let propagatedSignal = current.signal * opts.decay;

      // If Shannon channel, limit by capacity
      if (opts.respectChannelCapacity && edge.hasClass('tp-shannon-channel')) {
        let A = edge.data('A') || 1;
        let T = edge.data('T') || 1;
        let D = edge.data('D') || 0.001;
        let capacity = A * Math.log2(1 + T / D);
        propagatedSignal = Math.min(propagatedSignal, capacity);
      }

      queue.push({
        id: neighborId,
        signal: propagatedSignal,
        hops: current.hops + 1
      });
    }
  }

  return results;
}

export let coreMasterFn = {
  tpMasterState,
  tpEnergyTensor,
  tpPropagate
};
