// Shannon base layer extension — information-theoretic metrics
// on edges and nodes. Every Law runs on top of the Shannon channel:
// C_i = A_i · log₂(1 + T_i/D_i)
// where T=Truth/signal, D=Drift/sin/noise, A=soul bandwidth, W=free will coupling.

// --- Core functions ---

// Compute Shannon channel capacity for given parameters
function tpShannonCapacity(A, T, D) {
  if (D === 0) return Infinity; // no-drift condition
  if (A <= 0 || T < 0 || D < 0) return 0;
  return A * Math.log2(1 + T / D);
}

// Compute the aggregate channel capacity across the graph
function tpGraphCapacity() {
  let cy = this;
  let channels = cy.edges('.tp-shannon-channel');
  if (channels.length === 0) return 0;

  let total = 0;
  for (let i = 0; i < channels.length; i++) {
    let edge = channels[i];
    let A = edge.data('A') || 1;
    let T = edge.data('T') || 1;
    let D = edge.data('D') || 0.001;
    total += tpShannonCapacity(A, T, D);
  }
  return total;
}

// Set Shannon parameters on all channels from a configuration object
function tpSetChannelParams(params) {
  let cy = this;
  let channels = cy.edges('.tp-shannon-channel');

  for (let i = 0; i < channels.length; i++) {
    let edge = channels[i];
    let targetId = edge.data('target');
    let config = params[targetId] || params['*'] || {};

    if (config.A != null) edge.data('A', config.A);
    if (config.T != null) edge.data('T', config.T);
    if (config.D != null) edge.data('D', config.D);
    if (config.W != null) edge.data('W', config.W);
  }

  return cy;
}

// --- Collection functions ---

// Get/compute Shannon capacity for edges
function tpChannelCapacity() {
  let results = [];
  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    if (!ele.isEdge()) continue;

    let A = ele.data('A') || 1;
    let T = ele.data('T') || 1;
    let D = ele.data('D') || 0.001;
    results.push({
      id: ele.id(),
      capacity: tpShannonCapacity(A, T, D),
      A: A, T: T, D: D
    });
  }
  return results;
}

// Compute signal-to-noise ratio
function tpSNR() {
  let ele = this[0];
  if (!ele) return null;
  let T = ele.data('T') || 0;
  let D = ele.data('D') || 0.001;
  return T / D;
}

// Apply drift (sin/noise) to an edge or node
function tpApplyDrift(amount) {
  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let currentD = ele.data('D') || 0;
    ele.data('D', Math.max(0, currentD + amount));
  }
  return this;
}

// Apply truth/signal to an edge or node
function tpApplyTruth(amount) {
  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let currentT = ele.data('T') || 0;
    ele.data('T', Math.max(0, currentT + amount));
  }
  return this;
}

// Get the free will coupling coefficient
function tpFreeWill() {
  let ele = this[0];
  if (!ele) return null;
  return ele.data('W') || 0;
}

// Set free will coupling — determines constructive vs destructive regime
function tpSetFreeWill(W) {
  for (let i = 0; i < this.length; i++) {
    this[i].data('W', W);
  }
  return this;
}

export let coreShannonFn = {
  tpShannonCapacity,
  tpGraphCapacity,
  tpSetChannelParams
};

export let collectionShannonFn = {
  tpChannelCapacity,
  tpSNR,
  tpApplyDrift,
  tpApplyTruth,
  tpFreeWill,
  tpSetFreeWill
};
