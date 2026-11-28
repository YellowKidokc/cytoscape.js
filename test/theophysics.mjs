import { expect } from 'chai';
import cytoscape from '../src/test.mjs';

describe('Theophysics extensions', function(){

  var cy;

  beforeEach(function(){
    cy = cytoscape({ headless: true });
  });

  afterEach(function(){
    cy.destroy();
  });

  describe('Core data functions', function(){

    it('tpLaws returns all 10 laws', function(){
      var laws = cy.tpLaws();
      expect(laws).to.have.length(10);
      expect(laws[0].name).to.equal('Gravitation');
      expect(laws[9].name).to.equal('Coherence');
    });

    it('tpFruits returns all 9 fruits', function(){
      var fruits = cy.tpFruits();
      expect(fruits).to.have.length(9);
      expect(fruits[0].name).to.equal('Love');
      expect(fruits[0].greek).to.equal('agapē');
    });

    it('tpSymmetryPairs returns 5 pairs', function(){
      var pairs = cy.tpSymmetryPairs();
      expect(pairs).to.have.length(5);
      expect(pairs[0]).to.deep.equal([1, 8]);
    });

    it('tpSevenQuestions returns 8 questions (Q0-Q7)', function(){
      var questions = cy.tpSevenQuestions();
      expect(questions).to.have.length(8);
      expect(questions[0].q).to.equal(0);
      expect(questions[0].label).to.equal('Posture');
    });

    it('tpMasterEquationVars returns 10 variables', function(){
      var vars = cy.tpMasterEquationVars();
      expect(vars).to.have.length(10);
      expect(vars[9].symbol).to.equal('χ');
    });

    it('tpShannonBase returns the base layer equation', function(){
      var base = cy.tpShannonBase();
      expect(base.equation).to.include('log₂');
      expect(base.variables.T).to.equal('Truth/signal');
    });

  });

  describe('tpBuildLawGraph', function(){

    it('creates 10 law nodes and 5 symmetry edges', function(){
      cy.tpBuildLawGraph();
      var lawNodes = cy.nodes('.tp-law');
      expect(lawNodes.length).to.equal(10);

      var symEdges = cy.edges('.tp-symmetry');
      expect(symEdges.length).to.equal(5);
    });

    it('marks Law 10 as sovereign', function(){
      cy.tpBuildLawGraph();
      var law10 = cy.getElementById('law-10');
      expect(law10.data('sovereign')).to.be.true;
      expect(law10.hasClass('tp-sovereign')).to.be.true;
    });

    it('marks Law 9 as noether', function(){
      cy.tpBuildLawGraph();
      var law9 = cy.getElementById('law-9');
      expect(law9.data('noether')).to.be.true;
      expect(law9.hasClass('tp-noether')).to.be.true;
    });

    it('includes fruits when requested', function(){
      cy.tpBuildLawGraph({ includeFruits: true });
      var fruits = cy.nodes('.tp-fruit');
      expect(fruits.length).to.equal(9);
    });

    it('includes anti-fruits when requested', function(){
      cy.tpBuildLawGraph({ includeFruits: true, includeAnti: true });
      var antiFruits = cy.nodes('.tp-anti-fruit');
      expect(antiFruits.length).to.equal(9);
    });

  });

  describe('tpBuildMasterGraph', function(){

    it('creates master equation variable nodes', function(){
      cy.tpBuildMasterGraph();
      var vars = cy.nodes('.tp-master-var');
      expect(vars.length).to.equal(10);
    });

    it('creates Shannon base layer node', function(){
      cy.tpBuildMasterGraph();
      var base = cy.nodes('.tp-shannon-base');
      expect(base.length).to.equal(1);
    });

    it('creates Shannon channel edges to all variables', function(){
      cy.tpBuildMasterGraph();
      var channels = cy.edges('.tp-shannon-channel');
      expect(channels.length).to.equal(10);
    });

    it('creates love overlayer', function(){
      cy.tpBuildMasterGraph();
      var love = cy.nodes('.tp-love-overlayer');
      expect(love.length).to.equal(1);
    });

  });

  describe('Collection data functions', function(){

    it('tpType filters by theophysics type', function(){
      cy.tpBuildLawGraph();
      var laws = cy.elements().tpType('law');
      expect(laws.length).to.equal(10);
    });

    it('tpLawData returns law metadata', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      var data = law1.tpLawData();
      expect(data.name).to.equal('Gravitation');
      expect(data.pair).to.equal(8);
    });

    it('tpSymmetryPartner returns the paired law', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      var partner = law1.tpSymmetryPartner();
      expect(partner.data('lawId')).to.equal(8);
    });

  });

  describe('Shannon channel functions', function(){

    it('tpShannonCapacity computes correctly', function(){
      var cap = cy.tpShannonCapacity(1, 1, 1);
      expect(cap).to.equal(1); // 1 * log2(1 + 1/1) = log2(2) = 1
    });

    it('tpShannonCapacity returns Infinity when D=0', function(){
      var cap = cy.tpShannonCapacity(1, 1, 0);
      expect(cap).to.equal(Infinity);
    });

    it('tpApplyDrift increases noise', function(){
      cy.tpBuildMasterGraph();
      var channels = cy.edges('.tp-shannon-channel');
      var first = channels[0];
      first.data('D', 1);
      cy.collection().merge(first).tpApplyDrift(0.5);
      expect(first.data('D')).to.equal(1.5);
    });

    it('tpApplyTruth increases signal', function(){
      cy.tpBuildMasterGraph();
      var channels = cy.edges('.tp-shannon-channel');
      var first = channels[0];
      first.data('T', 1);
      cy.collection().merge(first).tpApplyTruth(2);
      expect(first.data('T')).to.equal(3);
    });

    it('tpSetFreeWill sets W on elements', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      cy.collection().merge(law1).tpSetFreeWill(1);
      expect(law1.data('W')).to.equal(1);
    });

  });

  describe('Phase transition functions', function(){

    it('tpPhase computes constructive regime for high chi', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      law1.data('chi', 0.9);
      var result = cy.collection().merge(law1).tpPhase();
      expect(result[0].regime).to.equal('constructive');
      expect(result[0].phi).to.be.above(0);
    });

    it('tpPhase computes destructive regime for low chi', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      law1.data('chi', 0.1);
      var result = cy.collection().merge(law1).tpPhase();
      expect(result[0].regime).to.equal('destructive');
      expect(result[0].phi).to.be.below(0);
    });

    it('tpSetCoherence updates chi and phi', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');
      cy.collection().merge(law1).tpSetCoherence(0.8);
      expect(law1.data('chi')).to.equal(0.8);
      expect(law1.data('phi')).to.be.above(0);
      expect(law1.hasClass('tp-constructive')).to.be.true;
    });

    it('tpJusticeMercy computes correctly', function(){
      cy.tpBuildLawGraph();
      var law5 = cy.getElementById('law-5');

      // Pure justice
      var justice = cy.collection().merge(law5).tpJusticeMercy(10, 1);
      expect(justice.justice).to.equal(10);
      expect(justice.mercy).to.equal(0);

      // Pure mercy
      var mercy = cy.collection().merge(law5).tpJusticeMercy(10, 0);
      expect(mercy.justice).to.equal(0);
      expect(mercy.mercy).to.equal(10);

      // The Cross: both maximal
      var cross = cy.collection().merge(law5).tpJusticeMercy(10, 0, { judgePays: true });
      expect(cross.isCross).to.be.true;
      expect(cross.justice).to.equal(10);
      expect(cross.mercy).to.equal(10);
    });

    it('tpGrace computes correctly', function(){
      cy.tpBuildLawGraph();
      var law1 = cy.getElementById('law-1');

      // No resistance, no accumulated rate → G₀
      var g = cy.collection().merge(law1).tpGrace({ G0: 5, resistance: 0, accumulatedRate: 0 });
      expect(g).to.equal(5);

      // Full resistance → 0
      g = cy.collection().merge(law1).tpGrace({ G0: 5, resistance: 1, accumulatedRate: 0 });
      expect(g).to.equal(0);
    });

    it('tpMoralConservation always conserves', function(){
      cy.tpBuildLawGraph();
      var law9 = cy.getElementById('law-9');
      var result = cy.collection().merge(law9).tpMoralConservation(100);
      expect(result.conserved).to.be.true;
      expect(result.psi_whole).to.equal(100);
    });

  });

  describe('Master Equation functions', function(){

    it('tpMasterState returns state object', function(){
      cy.tpBuildMasterGraph();
      var state = cy.tpMasterState();
      expect(state).to.have.property('variables');
      expect(state).to.have.property('domains');
      expect(state).to.have.property('shannonCapacity');
    });

    it('tpEnergyTensor has zero divergence', function(){
      cy.tpBuildMasterGraph();
      var tensor = cy.tpEnergyTensor();
      expect(tensor.divergence).to.equal(0);
    });

    it('tpPropagate propagates signal through graph', function(){
      cy.tpBuildMasterGraph();
      var base = cy.nodes('.tp-shannon-base');
      var results = cy.tpPropagate(base[0].id(), 10);
      expect(results.length).to.be.above(0);
      expect(results[0].signal).to.equal(10);
    });

  });

  describe('7-Question classifier', function(){

    it('tpClassify with all answers returns complete classification', function(){
      cy.tpBuildLawGraph();
      var result = cy.tpClassify('law-1', {
        0: 'humble', 1: 'force', 2: true, 3: true,
        4: true, 5: true, 6: true, 7: true
      });
      expect(result.complete).to.be.true;
      expect(result.classification.ontological).to.equal('force');
    });

    it('tpClassify with missing answers is incomplete', function(){
      cy.tpBuildLawGraph();
      var result = cy.tpClassify('law-1', { 0: 'humble', 1: 'force' });
      expect(result.complete).to.be.false;
    });

    it('tpBuild7QGraph creates question nodes', function(){
      cy.tpBuildLawGraph();
      cy.tpBuild7QGraph('law-1');
      var questions = cy.nodes('.tp-7q-question');
      expect(questions.length).to.equal(8);
    });

  });

  describe('Noether conservation', function(){

    it('tpCheckConservation detects conservation', function(){
      cy.tpBuildLawGraph();
      var nodes = cy.nodes('.tp-law');
      nodes.forEach(function(n) {
        n.data('moralEnergy', 10);
        n.data('moralEnergy_before', 10);
      });
      var result = nodes.tpCheckConservation();
      expect(result.conserved).to.be.true;
    });

    it('tpCheckConservation detects violations', function(){
      cy.tpBuildLawGraph();
      var nodes = cy.nodes('.tp-law');
      nodes.forEach(function(n, i) {
        n.data('moralEnergy_before', 10);
        n.data('moralEnergy', i === 0 ? 20 : 10);
      });
      var result = nodes.tpCheckConservation();
      expect(result.conserved).to.be.false;
      expect(result.violations.length).to.be.above(0);
    });

    it('tpParityCheck shows Law 9 breaks parity', function(){
      cy.tpBuildLawGraph();
      var law9 = cy.getElementById('law-9');
      var result = cy.collection().merge(law9).tpParityCheck();
      expect(result[0].parityPreserved).to.be.false;
      expect(result[0].timeTranslationPreserved).to.be.true;
    });

    it('tpAtonementTensor computes grace overcoming entropy', function(){
      cy.tpBuildLawGraph();
      var law9 = cy.getElementById('law-9');
      law9.data('moralEntropy', 5);
      law9.data('grace', 10);
      law9.data('T_moral', 1);
      var result = cy.collection().merge(law9).tpAtonementTensor();
      expect(result[0].graceOvercomes).to.be.true;
    });

  });

  describe('Fractal coherence', function(){

    it('tpCoherenceScore returns a score', function(){
      cy.tpBuildLawGraph();
      var result = cy.elements().tpCoherenceScore();
      expect(result).to.have.property('score');
      expect(result.score).to.be.a('number');
    });

  });

  describe('theophysics-laws layout', function(){

    it('runs without error', function(){
      cy.tpBuildLawGraph();
      cy.layout({ name: 'theophysics-laws' }).run();
      var law10 = cy.getElementById('law-10');
      expect(law10.position()).to.have.property('x');
      expect(law10.position()).to.have.property('y');
    });

    it('places Law 10 at center', function(){
      cy.tpBuildLawGraph();
      cy.layout({
        name: 'theophysics-laws',
        fit: false,
        boundingBox: { x1: 0, y1: 0, w: 800, h: 600 }
      }).run();
      var law10 = cy.getElementById('law-10');
      var pos = law10.position();
      // Center should be at 400, 300
      expect(pos.x).to.be.closeTo(400, 10);
      expect(pos.y).to.be.closeTo(300, 10);
    });

  });

});
