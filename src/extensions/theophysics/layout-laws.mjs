// Theophysics Laws Layout — positions the 10 Laws in a geometry
// that reflects their symmetry pairs. Laws 1-8 form an octagonal
// ring with symmetry partners across the center. Law 9 (asymmetric,
// directional) sits offset. Law 10 (sovereign, C IS χ) sits at center.

import { SYMMETRY_PAIRS } from './constants.mjs';

let defaults = {
  fit: true,
  padding: 50,
  boundingBox: undefined,
  animate: false,
  animationDuration: 500,
  animationEasing: undefined,
  animateFilter: function() { return true; },
  ready: undefined,
  stop: undefined,
  transform: function(node, position) { return position; },
  // Theophysics-specific options
  ringRadius: 250,         // radius of the symmetry ring
  law9Offset: { x: 0, y: 180 }, // Law 9 offset from center (directional, breaks parity)
  centerLaw10: true,       // Law 10 (Coherence/Christ) at center
  symmetrySpacing: 1.0,    // multiplier for symmetry-pair opposition
  nonLawFallback: 'circle' // layout for non-law nodes
};

function TheophysicsLawsLayout(options) {
  this.options = Object.assign({}, defaults, options);
}

TheophysicsLawsLayout.prototype.run = function() {
  let options = this.options;
  let cy = options.cy;
  let eles = options.eles;
  let nodes = eles.nodes().not(':parent');

  // inlined bounding box so the standalone plugin bundle doesn't pull in core internals
  let rawBb = options.boundingBox || { x1: 0, y1: 0, w: cy.width(), h: cy.height() };
  let bb = {
    x1: rawBb.x1,
    y1: rawBb.y1,
    w: rawBb.w != null ? rawBb.w : rawBb.x2 - rawBb.x1,
    h: rawBb.h != null ? rawBb.h : rawBb.y2 - rawBb.y1
  };

  let centerX = bb.x1 + bb.w / 2;
  let centerY = bb.y1 + bb.h / 2;
  let radius = Math.min(bb.w, bb.h) / 2 * 0.7;
  if (options.ringRadius && options.ringRadius < radius) {
    radius = options.ringRadius;
  }

  // Build angle map for the 8 symmetric laws on the ring.
  // Symmetry partners are placed π apart so the visual axis
  // between them passes through the center.
  let lawAngles = {};
  let pairIndex = 0;
  for (let i = 0; i < SYMMETRY_PAIRS.length; i++) {
    let pair = SYMMETRY_PAIRS[i];
    let baseAngle = (pairIndex * Math.PI) / SYMMETRY_PAIRS.length - Math.PI / 2;
    lawAngles[pair[0]] = baseAngle;
    lawAngles[pair[1]] = baseAngle + Math.PI;
    pairIndex++;
  }

  let getPos = function(node) {
    let lawId = node.data('lawId');

    // Law 10 at center (sovereign)
    if (lawId === 10 && options.centerLaw10) {
      return { x: centerX, y: centerY };
    }

    // Law 9 offset (asymmetric, directional — breaks parity)
    if (lawId === 9) {
      return {
        x: centerX + options.law9Offset.x,
        y: centerY + options.law9Offset.y
      };
    }

    // Symmetric laws on the ring
    if (lawId != null && lawAngles[lawId] != null) {
      let angle = lawAngles[lawId];
      return {
        x: centerX + radius * Math.cos(angle) * options.symmetrySpacing,
        y: centerY + radius * Math.sin(angle) * options.symmetrySpacing
      };
    }

    // Non-law nodes: fruit/term nodes distribute around their parent law
    let parentLaw = node.data('parentLaw');
    if (parentLaw != null && lawAngles[parentLaw] != null) {
      let parentAngle = lawAngles[parentLaw];
      let siblings = nodes.filter('[parentLaw = ' + parentLaw + ']');
      let idx = 0;
      for (let j = 0; j < siblings.length; j++) {
        if (siblings[j].id() === node.id()) { idx = j; break; }
      }
      let spread = Math.PI / 6;
      let subAngle = parentAngle - spread / 2 + (spread * idx / Math.max(1, siblings.length - 1));
      let subRadius = radius * 0.5;
      return {
        x: centerX + subRadius * Math.cos(subAngle),
        y: centerY + subRadius * Math.sin(subAngle)
      };
    }

    // Fallback: evenly space remaining nodes in an outer ring
    let others = nodes.filter(function(n) {
      return n.data('lawId') == null && n.data('parentLaw') == null;
    });
    let otherIdx = 0;
    for (let j = 0; j < others.length; j++) {
      if (others[j].id() === node.id()) { otherIdx = j; break; }
    }
    let outerAngle = (2 * Math.PI * otherIdx) / Math.max(1, others.length);
    let outerRadius = radius * 1.4;
    return {
      x: centerX + outerRadius * Math.cos(outerAngle),
      y: centerY + outerRadius * Math.sin(outerAngle)
    };
  };

  nodes.layoutPositions(this, options, getPos);
  return this;
};

export default TheophysicsLawsLayout;
