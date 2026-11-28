// 7-Question Scientific Method as graph traversal.
// Forward = classify anything. Reverse = prove anything by exhaustive elimination.
// Q0 (posture before inquiry) = humility/surrender, not logic.

import { SEVEN_QUESTIONS } from './constants.mjs';

// --- Core functions ---

// Classify a node through the 7-Question method
function tpClassify(nodeId, answers) {
  let cy = this;
  let node = cy.getElementById(nodeId);
  if (node.empty()) return null;

  let result = {
    nodeId: nodeId,
    questions: [],
    classification: null,
    complete: false,
    collapsePoint: null // which question collapsed the classification
  };

  for (let i = 0; i < SEVEN_QUESTIONS.length; i++) {
    let q = SEVEN_QUESTIONS[i];
    let answer = answers ? answers[q.q] : null;

    result.questions.push({
      q: q.q,
      label: q.label,
      description: q.description,
      answer: answer,
      passed: answer != null
    });

    // Q0 is posture — it doesn't filter, it orients
    if (q.q === 0) continue;

    // If this question has no answer, the classification is incomplete
    if (answer == null) {
      result.collapsePoint = q.q;
      break;
    }
  }

  // If all questions answered, classification is complete
  if (result.questions.every(function(q) { return q.passed; })) {
    result.complete = true;
    result.classification = {
      ontological: answers[1],
      epistemological: answers[2],
      axiological: answers[3],
      aesthetic: answers[4],
      pragmatic: answers[5],
      teleological: answers[6],
      systemic: answers[7]
    };
  }

  // Store classification data on the node
  node.data('tpClassification', result);

  return result;
}

// Run reverse 7Q — prove by exhaustive elimination
function tpProveByElimination(nodeId, hypothesis) {
  let cy = this;
  let node = cy.getElementById(nodeId);
  if (node.empty()) return null;

  let result = {
    nodeId: nodeId,
    hypothesis: hypothesis,
    eliminations: [],
    proven: false,
    failedAt: null
  };

  // Reverse order: start from Q7 (systemic coherence) and work backward
  for (let i = SEVEN_QUESTIONS.length - 1; i >= 0; i--) {
    let q = SEVEN_QUESTIONS[i];
    if (q.q === 0) continue; // Q0 is posture, not eliminable

    // Check if the hypothesis can be eliminated at this question
    let neighbors = node.neighborhood().nodes();
    let support = 0;
    let contradiction = 0;

    for (let j = 0; j < neighbors.length; j++) {
      let neighbor = neighbors[j];
      let nClass = neighbor.data('tpClassification');
      if (!nClass || !nClass.classification) continue;

      let key = q.description.toLowerCase().split(' ')[0];
      if (nClass.classification[key]) {
        support++;
      } else {
        contradiction++;
      }
    }

    let eliminated = contradiction > support;
    result.eliminations.push({
      q: q.q,
      label: q.label,
      support: support,
      contradiction: contradiction,
      eliminated: eliminated
    });

    if (eliminated) {
      result.failedAt = q.q;
      break;
    }
  }

  result.proven = result.failedAt === null;
  node.data('tpProof', result);

  return result;
}

// Build a 7Q classification subgraph for a node
function tpBuild7QGraph(nodeId, options) {
  let cy = this;
  let opts = Object.assign({ prefix: '7q-' }, options);
  let elements = { nodes: [], edges: [] };
  let rootId = opts.prefix + nodeId;

  // Create the subject node
  elements.nodes.push({
    group: 'nodes',
    data: {
      id: rootId,
      label: 'Subject: ' + nodeId,
      tpType: '7q-subject'
    },
    classes: 'tp-7q-subject'
  });

  // Create question nodes
  for (let i = 0; i < SEVEN_QUESTIONS.length; i++) {
    let q = SEVEN_QUESTIONS[i];
    let qId = opts.prefix + 'q' + q.q;

    elements.nodes.push({
      group: 'nodes',
      data: {
        id: qId,
        label: 'Q' + q.q + ': ' + q.label,
        description: q.description,
        questionNumber: q.q,
        tpType: '7q-question'
      },
      classes: 'tp-7q-question' + (q.q === 0 ? ' tp-7q-posture' : '')
    });

    // Link questions in sequence
    if (i > 0) {
      let prevId = opts.prefix + 'q' + SEVEN_QUESTIONS[i - 1].q;
      elements.edges.push({
        group: 'edges',
        data: {
          id: opts.prefix + 'seq-' + q.q,
          source: prevId,
          target: qId,
          tpType: '7q-sequence'
        },
        classes: 'tp-7q-sequence'
      });
    }

    // Connect subject to Q0
    if (q.q === 0) {
      elements.edges.push({
        group: 'edges',
        data: {
          id: opts.prefix + 'root-q0',
          source: rootId,
          target: qId,
          tpType: '7q-entry'
        },
        classes: 'tp-7q-entry'
      });
    }
  }

  cy.add(elements);
  return cy;
}

export let coreSevenQFn = {
  tpClassify,
  tpProveByElimination,
  tpBuild7QGraph
};
