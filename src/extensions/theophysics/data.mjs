// Theophysics data model extension — adds core and collection functions
// for creating and querying Law nodes, axiom nodes, spiritual terms,
// Shannon channels, and Master Equation variables.

import {
  LAWS, FRUITS, ANTI_FRUITS, SYMMETRY_PAIRS,
  SEVEN_QUESTIONS, SHANNON_BASE, MASTER_EQUATION_VARS,
  GRACE_EQUATION, LOVE_OVERLAYER
} from './constants.mjs';

// --- Core functions ---

function tpLaws() {
  return LAWS.slice();
}

function tpFruits() {
  return FRUITS.slice();
}

function tpSymmetryPairs() {
  return SYMMETRY_PAIRS.slice();
}

function tpSevenQuestions() {
  return SEVEN_QUESTIONS.slice();
}

function tpMasterEquationVars() {
  return MASTER_EQUATION_VARS.slice();
}

function tpShannonBase() {
  return Object.assign({}, SHANNON_BASE);
}

function tpGraceEquation() {
  return Object.assign({}, GRACE_EQUATION);
}

function tpLoveOverlayer() {
  return Object.assign({}, LOVE_OVERLAYER);
}

// Build the full 10-law graph with symmetry edges
function tpBuildLawGraph(options) {
  let cy = this;
  let opts = Object.assign({
    prefix: 'law-',
    includeSymmetry: true,
    includeFruits: false,
    includeAnti: false
  }, options);

  let elements = { nodes: [], edges: [] };

  // Create law nodes
  for (let i = 0; i < LAWS.length; i++) {
    let law = LAWS[i];
    elements.nodes.push({
      group: 'nodes',
      data: {
        id: opts.prefix + law.id,
        label: 'Law ' + law.id + ': ' + law.name,
        lawId: law.id,
        physics: law.physics,
        theology: law.theology,
        equation: law.equation,
        symmetryIndex: law.symmetry,
        isSymmetric: law.symmetric,
        spiritualFamily: law.spiritualFamily,
        antiTerm: law.antiTerm,
        derived: !!law.derived,
        sovereign: !!law.sovereign,
        noether: !!law.noether,
        tpType: 'law'
      },
      classes: 'tp-law' + (law.sovereign ? ' tp-sovereign' : '') + (law.noether ? ' tp-noether' : '')
    });
  }

  // Create symmetry pair edges
  if (opts.includeSymmetry) {
    for (let i = 0; i < SYMMETRY_PAIRS.length; i++) {
      let pair = SYMMETRY_PAIRS[i];
      elements.edges.push({
        group: 'edges',
        data: {
          id: opts.prefix + 'sym-' + pair[0] + '-' + pair[1],
          source: opts.prefix + pair[0],
          target: opts.prefix + pair[1],
          label: 'Symmetry ↔',
          tpType: 'symmetry',
          symmetryIndex: LAWS[pair[0] - 1].symmetry
        },
        classes: 'tp-symmetry'
      });
    }
  }

  // Add fruit nodes under Law 4 if requested
  if (opts.includeFruits) {
    for (let i = 0; i < FRUITS.length; i++) {
      let fruit = FRUITS[i];
      elements.nodes.push({
        group: 'nodes',
        data: {
          id: opts.prefix + 'fruit-' + fruit.greek,
          label: fruit.name + ' (' + fruit.greek + ')',
          equation: fruit.equation,
          parentLaw: 4,
          tpType: 'fruit',
          parent: opts.prefix + 4
        },
        classes: 'tp-fruit'
      });

      if (opts.includeAnti) {
        let anti = ANTI_FRUITS[i];
        elements.nodes.push({
          group: 'nodes',
          data: {
            id: opts.prefix + 'anti-' + fruit.greek,
            label: anti,
            parentLaw: 4,
            tpType: 'anti-fruit',
            parent: opts.prefix + 4
          },
          classes: 'tp-anti-fruit'
        });

        elements.edges.push({
          group: 'edges',
          data: {
            id: opts.prefix + 'fruit-anti-' + fruit.greek,
            source: opts.prefix + 'fruit-' + fruit.greek,
            target: opts.prefix + 'anti-' + fruit.greek,
            label: fruit.name + ' ↔ ' + anti,
            tpType: 'fruit-anti'
          },
          classes: 'tp-fruit-anti'
        });
      }
    }
  }

  cy.add(elements);
  return cy;
}

// Build a Master Equation variable graph
function tpBuildMasterGraph(options) {
  let cy = this;
  let opts = Object.assign({ prefix: 'meq-' }, options);
  let elements = { nodes: [], edges: [] };

  for (let i = 0; i < MASTER_EQUATION_VARS.length; i++) {
    let v = MASTER_EQUATION_VARS[i];
    elements.nodes.push({
      group: 'nodes',
      data: {
        id: opts.prefix + v.symbol,
        label: v.symbol + ' (' + v.name + ')',
        symbol: v.symbol,
        domain: v.domain,
        tpType: 'master-var'
      },
      classes: 'tp-master-var tp-domain-' + v.domain
    });
  }

  // Shannon base layer connects to all variables
  let shannonId = opts.prefix + 'shannon-base';
  elements.nodes.push({
    group: 'nodes',
    data: {
      id: shannonId,
      label: 'Shannon Base Layer',
      equation: SHANNON_BASE.equation,
      tpType: 'shannon-base'
    },
    classes: 'tp-shannon-base'
  });

  for (let i = 0; i < MASTER_EQUATION_VARS.length; i++) {
    let v = MASTER_EQUATION_VARS[i];
    elements.edges.push({
      group: 'edges',
      data: {
        id: opts.prefix + 'shannon-' + v.symbol,
        source: shannonId,
        target: opts.prefix + v.symbol,
        label: 'C_' + v.symbol,
        tpType: 'shannon-channel'
      },
      classes: 'tp-shannon-channel'
    });
  }

  // Love overlayer wraps the whole system
  elements.nodes.push({
    group: 'nodes',
    data: {
      id: opts.prefix + 'love-overlayer',
      label: 'ℒ — Love Overlayer',
      description: LOVE_OVERLAYER.description,
      tpType: 'love-overlayer'
    },
    classes: 'tp-love-overlayer'
  });

  cy.add(elements);
  return cy;
}

// --- Collection functions ---

// Filter to theophysics-typed elements
function tpType(type) {
  if (type) {
    return this.filter('[tpType = "' + type + '"]');
  }
  return this.filter('[tpType]');
}

// Get the law data for a law node
function tpLawData() {
  let ele = this[0];
  if (!ele) return null;
  let lawId = ele.data('lawId');
  if (lawId == null) return null;
  return LAWS[lawId - 1] || null;
}

// Get symmetry partner node
function tpSymmetryPartner() {
  let ele = this[0];
  if (!ele) return this.cy().collection();
  let lawId = ele.data('lawId');
  if (lawId == null) return this.cy().collection();
  let law = LAWS[lawId - 1];
  if (!law || !law.pair) return this.cy().collection();
  let prefix = ele.id().replace(/\d+$/, '');
  return this.cy().getElementById(prefix + law.pair);
}

// Get the domain (physical/bridge/spiritual) of an element
function tpDomain() {
  let ele = this[0];
  if (!ele) return null;
  return ele.data('domain') || null;
}

// Check if a node is in the constructive regime (W > 0)
function tpIsConstructive() {
  let ele = this[0];
  if (!ele) return false;
  let w = ele.data('W');
  return w != null && w > 0;
}

export let coreTheophysicsData = {
  tpLaws,
  tpFruits,
  tpSymmetryPairs,
  tpSevenQuestions,
  tpMasterEquationVars,
  tpShannonBase,
  tpGraceEquation,
  tpLoveOverlayer,
  tpBuildLawGraph,
  tpBuildMasterGraph
};

export let collectionTheophysicsData = {
  tpType,
  tpLawData,
  tpSymmetryPartner,
  tpDomain,
  tpIsConstructive
};
