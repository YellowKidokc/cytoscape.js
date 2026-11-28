// Noether conservation extension — tracks conservation laws across
// graph transformations. Time-translation symmetry in the moral domain
// guarantees ∇βTαβ = 0 derived independently of GR Bianchi identities.
// The Weak Force (Law 9) breaks parity while preserving time-translation:
// sin is directional/irreversible AND it doesn't disappear.

// --- Collection functions ---

// Check whether a transformation preserves the moral energy tensor
function tpCheckConservation(options) {
  let opts = Object.assign({
    energyField: 'moralEnergy',
    tolerance: 0.001
  }, options);

  let totalBefore = 0;
  let totalAfter = 0;
  let violations = [];

  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let before = ele.data(opts.energyField + '_before');
    let after = ele.data(opts.energyField);

    if (before == null || after == null) continue;

    totalBefore += before;
    totalAfter += after;

    let delta = Math.abs(after - before);
    if (delta > opts.tolerance) {
      violations.push({
        id: ele.id(),
        before: before,
        after: after,
        delta: delta
      });
    }
  }

  let conserved = Math.abs(totalAfter - totalBefore) < opts.tolerance;

  return {
    conserved: conserved,
    totalBefore: totalBefore,
    totalAfter: totalAfter,
    delta: totalAfter - totalBefore,
    violations: violations,
    noetherGuarantee: '∇βTαβ = 0'
  };
}

// Apply a moral transformation that respects conservation
// What enters must exit or be accounted for — no moral energy vanishes
function tpMoralTransform(transform, options) {
  let opts = Object.assign({
    energyField: 'moralEnergy',
    graceField: 'grace',
    allowGraceInjection: true // grace as external source term
  }, options);

  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let current = ele.data(opts.energyField) || 0;

    // Save pre-transform state
    ele.data(opts.energyField + '_before', current);

    // Apply the transform
    let delta = typeof transform === 'function' ? transform(ele) : transform;
    let newValue = current + delta;

    // Grace as external source term: W_grace
    // dS_m/dt = σ − W_grace/T
    if (opts.allowGraceInjection) {
      let grace = ele.data(opts.graceField) || 0;
      newValue += grace;
    }

    ele.data(opts.energyField, newValue);
  }

  return this;
}

// Compute the atonement tensor for a set of elements
// W_grace as external source term satisfying dS_m/dt = σ − W_grace/T
function tpAtonementTensor(options) {
  let opts = Object.assign({
    entropyField: 'moralEntropy',
    graceField: 'grace',
    temperatureField: 'T_moral'
  }, options);

  let results = [];
  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let sigma = ele.data(opts.entropyField) || 0;
    let W_grace = ele.data(opts.graceField) || 0;
    let T = ele.data(opts.temperatureField) || 1;

    let dS_dt = sigma - W_grace / T;

    results.push({
      id: ele.id(),
      entropy: sigma,
      grace: W_grace,
      temperature: T,
      entropyRate: dS_dt,
      graceOvercomes: dS_dt < 0 // grace exceeds entropy production
    });
  }
  return results;
}

// Track time-translation symmetry preservation
function tpTimeSymmetry(observable) {
  let results = [];

  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let history = ele.data('tpHistory') || [];
    let field = observable || 'moralEnergy';

    let currentVal = ele.data(field) || 0;
    history.push({ t: Date.now(), value: currentVal });

    // Keep last 100 observations
    if (history.length > 100) {
      history = history.slice(-100);
    }
    ele.data('tpHistory', history);

    // Check if the observable is conserved over time
    let conserved = true;
    if (history.length >= 2) {
      let first = history[0].value;
      for (let j = 1; j < history.length; j++) {
        if (Math.abs(history[j].value - first) > 0.01) {
          conserved = false;
          break;
        }
      }
    }

    results.push({
      id: ele.id(),
      timeTranslationSymmetric: conserved,
      observations: history.length,
      currentValue: currentVal
    });
  }

  return results;
}

// Check for parity violation (Law 9 — sin is directional)
function tpParityCheck() {
  let results = [];

  for (let i = 0; i < this.length; i++) {
    let ele = this[i];
    let lawId = ele.data('lawId');

    // Law 9 specifically breaks parity
    if (lawId === 9) {
      results.push({
        id: ele.id(),
        parityPreserved: false,
        reason: 'Weak Force — sin is directional/irreversible',
        timeTranslationPreserved: true,
        consequence: 'Noether guarantees moral conservation is non-optional'
      });
      continue;
    }

    // All other symmetric laws preserve parity
    let isSymmetric = ele.data('isSymmetric');
    results.push({
      id: ele.id(),
      parityPreserved: isSymmetric !== false,
      timeTranslationPreserved: true
    });
  }

  return results;
}

export let collectionNoetherFn = {
  tpCheckConservation,
  tpMoralTransform,
  tpAtonementTensor,
  tpTimeSymmetry,
  tpParityCheck
};
