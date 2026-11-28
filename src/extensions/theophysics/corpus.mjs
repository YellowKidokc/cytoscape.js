// Corpus model — the research corpus as a compound graph across five zoom levels:
// universe → domain → series → paper → atom. Domains, series and papers are
// compound parents; atoms are leaf claims. Relations connect any two nodes.

import { CLAIM_TYPES, CLAIM_STATUSES, RELATION_TYPES } from './constants.mjs';

function checkEnum(value, allowed, what, id) {
  if (value != null && allowed.indexOf(value) < 0) {
    throw new Error('Theophysics corpus: unknown ' + what + ' `' + value + '` on `' + id + '`; expected one of ' + allowed.join(', '));
  }
}

function nodeDef(item, level, parent, classes) {
  let data = Object.assign({}, item, { tpType: level, label: item.label || item.id });
  delete data.domain;
  delete data.series;
  delete data.paper;
  if (parent != null) data.parent = parent;
  return { group: 'nodes', data: data, classes: ['tp-' + level].concat(classes || []).join(' ') };
}

// --- Core functions ---

// data: { domains, series, papers, atoms, relations }
// series.domain, papers.series and atoms.paper name the parent;
// relations are { source, target, type } with type in RELATION_TYPES
function tpBuildCorpus(data) {
  let cy = this;
  let d = data || {};
  let defs = [];

  (d.domains || []).forEach(function(item) {
    defs.push(nodeDef(item, 'domain', null));
  });

  (d.series || []).forEach(function(item) {
    defs.push(nodeDef(item, 'series', item.domain));
  });

  (d.papers || []).forEach(function(item) {
    checkEnum(item.status, CLAIM_STATUSES, 'status', item.id);
    defs.push(nodeDef(item, 'paper', item.series, item.status ? ['tp-status-' + item.status] : []));
  });

  (d.atoms || []).forEach(function(item) {
    checkEnum(item.claimType, CLAIM_TYPES, 'claimType', item.id);
    checkEnum(item.status, CLAIM_STATUSES, 'status', item.id);
    let classes = [];
    if (item.claimType) classes.push('tp-claim-' + item.claimType);
    if (item.status) classes.push('tp-status-' + item.status);
    defs.push(nodeDef(item, 'atom', item.paper, classes));
  });

  (d.relations || []).forEach(function(rel) {
    let type = rel.type || 'derives';
    let id = rel.id || ('rel-' + rel.source + '-' + type + '-' + rel.target);
    checkEnum(type, RELATION_TYPES, 'relation type', id);
    defs.push({
      group: 'edges',
      data: Object.assign({}, rel, { id: id, relType: type }),
      classes: 'tp-relation tp-rel-' + type
    });
  });

  return cy.add(defs);
}

// --- Collection functions ---

// A compound node stands for everything inside it
function withDescendants(eles) {
  let nodes = eles.nodes();
  return nodes.union(nodes.descendants());
}

function walkDerives(eles, forward) {
  let start = withDescendants(eles);
  let seen = {};
  start.forEach(function(n) { seen[n.id()] = true; });

  let found = [];
  let queue = start.toArray();

  while (queue.length > 0) {
    let node = queue.shift();
    let edges = node.connectedEdges('.tp-rel-derives');

    for (let i = 0; i < edges.length; i++) {
      let edge = edges[i];
      let next = forward ? edge.target() : edge.source();
      let here = forward ? edge.source() : edge.target();
      if (here.id() !== node.id() || seen[next.id()]) continue;

      seen[next.id()] = true;
      found.push(next);
      queue.push(next);
    }
  }

  return eles.cy().collection(found);
}

// Everything these nodes transitively rest on
function tpProofChain() {
  return walkDerives(this, false);
}

// Everything that transitively rests on these nodes — what breaks if they fail
function tpBlastRadius() {
  return walkDerives(this, true);
}

function tpCompare(other) {
  let membersA = withDescendants(this);
  let membersB = withDescendants(other);
  let members = membersA.union(membersB);

  let crossEdges = membersA.edgesWith(membersB).filter('.tp-relation');

  let chainA = walkDerives(this, false).difference(members);
  let chainB = walkDerives(other, false).difference(members);
  let sharedPremises = chainA.intersection(chainB);

  let touched = crossEdges.connectedNodes();
  let leavesA = membersA.filter('.tp-atom');
  let leavesB = membersB.filter('.tp-atom');

  return {
    sharedPremises: sharedPremises,
    crossEdges: crossEdges,
    contradictions: crossEdges.filter('.tp-rel-contradicts'),
    uniqueA: leavesA.difference(touched),
    uniqueB: leavesB.difference(touched)
  };
}

// Topological order of these nodes by derivation. Relations between
// descendants are lifted to the member that contains them, so papers in a
// series are ordered by how their atoms derive from each other.
function tpDependencyOrder() {
  let members = this.nodes();
  let index = {};
  members.forEach(function(n) { index[n.id()] = true; });

  let memberOf = function(node) {
    if (index[node.id()]) return node.id();
    let anc = node.ancestors();
    for (let i = 0; i < anc.length; i++) {
      if (index[anc[i].id()]) return anc[i].id();
    }
    return null;
  };

  let indegree = {};
  let out = {};
  members.forEach(function(n) {
    indegree[n.id()] = 0;
    out[n.id()] = {};
  });

  withDescendants(members).connectedEdges('.tp-rel-derives').forEach(function(edge) {
    let s = memberOf(edge.source());
    let t = memberOf(edge.target());
    if (s == null || t == null || s === t || out[s][t]) return;
    out[s][t] = true;
    indegree[t]++;
  });

  let order = [];
  let ready = members.filter(function(n) { return indegree[n.id()] === 0; }).map(function(n) { return n.id(); });

  while (ready.length > 0) {
    let id = ready.shift();
    order.push(id);
    Object.keys(out[id]).forEach(function(t) {
      indegree[t]--;
      if (indegree[t] === 0) ready.push(t);
    });
  }

  let cycle = members.filter(function(n) { return indegree[n.id()] > 0; }).map(function(n) { return n.id(); });

  return { order: order, cycle: cycle, isAcyclic: cycle.length === 0 };
}

// Status tally of the atoms inside each node (or the node itself if it is an atom)
function tpStatusRollup() {
  return this.nodes().map(function(node) {
    let atoms = node.hasClass('tp-atom') ? node : node.descendants('.tp-atom');
    let tally = { id: node.id(), verified: 0, failed: 0, open: 0, unknown: 0, total: atoms.length };

    atoms.forEach(function(a) {
      let s = a.data('status');
      if (CLAIM_STATUSES.indexOf(s) >= 0) tally[s]++;
      else tally.unknown++;
    });

    tally.verifiedRatio = tally.total > 0 ? tally.verified / tally.total : 0;
    return tally;
  });
}

export let coreCorpusFn = {
  tpBuildCorpus
};

export let collectionCorpusFn = {
  tpProofChain,
  tpBlastRadius,
  tpCompare,
  tpDependencyOrder,
  tpStatusRollup
};
