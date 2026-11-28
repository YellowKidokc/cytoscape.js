// Phase transition extension — implements the universal phase function
// Φ(χ) = tanh(β(χ − χ_c)) that governs transitions between spiritual states.
// Each Law's constructive/destructive regime is determined by this function
// evaluated against the coherence parameter χ.

// --- Collection functions ---

// Compute the phase value for an element given its coherence χ
function tpPhase(options) {
  let opts = Object.assign({
    beta: 1.0,     // sharpness of transition
    chi_c: 0.5,    // critical coherence threshold
    chiField: 'chi' // data field holding χ value
  }, options);

  let results = [];
  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let chi = ele.data(opts.chiField);
    if (chi == null) chi = 0;

    let phi = Math.tanh(opts.beta * (chi - opts.chi_c));
    results.push({
      id: ele.id(),
      chi: chi,
      phi: phi,
      regime: phi > 0 ? 'constructive' : 'destructive',
      atCritical: Math.abs(chi - opts.chi_c) < 0.01
    });
  }
  return results;
}

// Set the coherence value and recompute phase
function tpSetCoherence(chi, options) {
  let opts = Object.assign({
    beta: 1.0,
    chi_c: 0.5,
    chiField: 'chi',
    phiField: 'phi'
  }, options);

  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    ele.data(opts.chiField, chi);
    let phi = Math.tanh(opts.beta * (chi - opts.chi_c));
    ele.data(opts.phiField, phi);

    // Update classes to reflect regime
    ele.removeClass('tp-constructive tp-destructive tp-critical');
    if (Math.abs(chi - opts.chi_c) < 0.01) {
      ele.addClass('tp-critical');
    } else if (phi > 0) {
      ele.addClass('tp-constructive');
    } else {
      ele.addClass('tp-destructive');
    }
  }
  return this;
}

// Compute Law 5 Justice/Mercy R(offense, α) for a node
// α=1 → Justice (offender pays), α=0 → Mercy (third party pays)
// α=0 + judge=payer → Cross (both maximal, no contradiction)
function tpJusticeMercy(offense, alpha, options) {
  let opts = Object.assign({
    judgePays: false
  }, options);

  let justice = offense * alpha;
  let mercy = offense * (1 - alpha);

  let isCross = alpha === 0 && opts.judgePays;
  if (isCross) {
    justice = offense;
    mercy = offense;
  }

  return {
    offense: offense,
    alpha: alpha,
    justice: justice,
    mercy: mercy,
    isCross: isCross,
    antiJustice: isCross ? 0 : offense * (1 - alpha), // Vengeance when α misapplied
    antiMercy: isCross ? 0 : offense * alpha            // Enabling when boundaries absent
  };
}

// Compute Grace equation: G = G₀ · e^(∫r(t')dt') · (1−R(t))
function tpGrace(options) {
  let opts = Object.assign({
    G0: 1.0,          // initial grace
    resistance: 0,     // R(t) — current resistance (0 to 1)
    accumulatedRate: 0  // ∫r(t')dt' — accumulated reception rate
  }, options);

  let G = opts.G0 * Math.exp(opts.accumulatedRate) * (1 - Math.min(1, Math.max(0, opts.resistance)));
  return G;
}

// Compute the sin decay rate (Law 9: Weak Force)
// Γ_sin = (G²_fall · ψ⁵) / (192π³) · P_will
function tpSinDecayRate(options) {
  let opts = Object.assign({
    G_fall: 1.0,    // gravitational coupling of the fall
    psi: 1.0,       // wavefunction amplitude
    P_will: 1.0     // probability from free will
  }, options);

  let numerator = opts.G_fall * opts.G_fall * Math.pow(opts.psi, 5);
  let denominator = 192 * Math.pow(Math.PI, 3);
  return (numerator / denominator) * opts.P_will;
}

// Compute moral conservation: ψ_whole → ψ_broken + δ + ν_loss
function tpMoralConservation(psi_whole) {
  // The sum is always conserved — that's the Noether guarantee
  return {
    psi_whole: psi_whole,
    conserved: true,
    killCondition1: 'behavioral suppression without grace → ν_loss maximizes',
    killCondition2: 'find moral event where ledger closes without invisible remainder'
  };
}

export let collectionPhaseFn = {
  tpPhase,
  tpSetCoherence,
  tpJusticeMercy,
  tpGrace,
  tpSinDecayRate,
  tpMoralConservation
};
