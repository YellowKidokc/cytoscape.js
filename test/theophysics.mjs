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

  describe('Corpus model', function(){

    // a1 (axiom) → a2 → b1 → b2 ; a1 → c1 ; c1 contradicts b2
    var corpus = function(){
      return {
        domains: [ { id: 'physics' } ],
        series: [ { id: 'mim', domain: 'physics', label: 'MIM' } ],
        papers: [
          { id: 'pA', series: 'mim' },
          { id: 'pB', series: 'mim' },
          { id: 'pC', series: 'mim' }
        ],
        atoms: [
          { id: 'a1', paper: 'pA', claimType: 'axiom', status: 'verified' },
          { id: 'a2', paper: 'pA', claimType: 'empirical', status: 'verified' },
          { id: 'b1', paper: 'pB', claimType: 'bridge', status: 'open' },
          { id: 'b2', paper: 'pB', claimType: 'presupposition', status: 'failed' },
          { id: 'c1', paper: 'pC', claimType: 'empirical' }
        ],
        relations: [
          { source: 'a1', target: 'a2', type: 'derives' },
          { source: 'a2', target: 'b1', type: 'derives' },
          { source: 'b1', target: 'b2', type: 'derives' },
          { source: 'a1', target: 'c1', type: 'derives' },
          { source: 'c1', target: 'b2', type: 'contradicts' }
        ]
      };
    };

    it('tpBuildCorpus nests levels as compound nodes with classes', function(){
      cy.tpBuildCorpus(corpus());
      expect(cy.getElementById('mim').parent().id()).to.equal('physics');
      expect(cy.getElementById('pA').parent().id()).to.equal('mim');
      expect(cy.getElementById('a1').parent().id()).to.equal('pA');
      expect(cy.getElementById('a1').hasClass('tp-claim-axiom')).to.be.true;
      expect(cy.getElementById('b2').hasClass('tp-status-failed')).to.be.true;
      expect(cy.getElementById('mim').data('label')).to.equal('MIM');
      expect(cy.getElementById('a1').data('label')).to.equal('a1');
      expect(cy.edges('.tp-rel-derives').length).to.equal(4);
      expect(cy.edges('.tp-rel-contradicts').length).to.equal(1);
    });

    it('tpBuildCorpus rejects unknown claim types and relation types', function(){
      expect(function(){
        cy.tpBuildCorpus({ atoms: [ { id: 'x', claimType: 'vibes' } ] });
      }).to.throw(/claimType/);
      expect(function(){
        cy.tpBuildCorpus({ atoms: [ { id: 'x' }, { id: 'y' } ], relations: [ { source: 'x', target: 'y', type: 'likes' } ] });
      }).to.throw(/relation type/);
    });

    it('tpProofChain follows derives edges back to premises', function(){
      cy.tpBuildCorpus(corpus());
      var chain = cy.getElementById('b2').tpProofChain();
      expect(chain.map(function(n){ return n.id(); }).sort()).to.deep.equal(['a1', 'a2', 'b1']);
    });

    it('tpBlastRadius follows derives edges forward and ignores contradicts', function(){
      cy.tpBuildCorpus(corpus());
      var radius = cy.getElementById('a2').tpBlastRadius();
      expect(radius.map(function(n){ return n.id(); }).sort()).to.deep.equal(['b1', 'b2']);
      expect(cy.getElementById('c1').tpBlastRadius().length).to.equal(0);
    });

    it('tpProofChain on a paper covers its atoms', function(){
      cy.tpBuildCorpus(corpus());
      var chain = cy.getElementById('pB').tpProofChain();
      expect(chain.map(function(n){ return n.id(); }).sort()).to.deep.equal(['a1', 'a2']);
    });

    it('tpCompare finds shared premises, cross edges and contradictions', function(){
      cy.tpBuildCorpus(corpus());
      var result = cy.getElementById('pB').tpCompare(cy.getElementById('pC'));
      expect(result.sharedPremises.map(function(n){ return n.id(); })).to.deep.equal(['a1']);
      expect(result.crossEdges.length).to.equal(1);
      expect(result.contradictions.length).to.equal(1);
      expect(result.uniqueA.map(function(n){ return n.id(); })).to.deep.equal(['b1']);
      expect(result.uniqueB.length).to.equal(0);
    });

    it('tpDependencyOrder orders papers by lifted atom derivations', function(){
      cy.tpBuildCorpus(corpus());
      var result = cy.nodes('.tp-paper').tpDependencyOrder();
      expect(result.isAcyclic).to.be.true;
      expect(result.order[0]).to.equal('pA');
      expect(result.order.indexOf('pA')).to.be.below(result.order.indexOf('pB'));
      expect(result.order.indexOf('pA')).to.be.below(result.order.indexOf('pC'));
    });

    it('tpDependencyOrder reports cycles', function(){
      cy.tpBuildCorpus({
        atoms: [ { id: 'x' }, { id: 'y' }, { id: 'z' } ],
        relations: [
          { source: 'x', target: 'y' },
          { source: 'y', target: 'x' },
          { source: 'y', target: 'z' }
        ]
      });
      var result = cy.nodes().tpDependencyOrder();
      expect(result.isAcyclic).to.be.false;
      expect(result.cycle.sort()).to.deep.equal(['x', 'y', 'z']);
      expect(result.order).to.deep.equal([]);
    });

    it('tpStatusRollup tallies atom statuses per container', function(){
      cy.tpBuildCorpus(corpus());
      var rollup = cy.getElementById('mim').tpStatusRollup()[0];
      expect(rollup.total).to.equal(5);
      expect(rollup.verified).to.equal(2);
      expect(rollup.failed).to.equal(1);
      expect(rollup.open).to.equal(1);
      expect(rollup.unknown).to.equal(1);
      expect(rollup.verifiedRatio).to.equal(0.4);
    });

  });

  describe('tpStylesheet', function(){

    it('applies as a valid stylesheet', function(){
      var styled = cytoscape({ headless: true, styleEnabled: true });
      styled.tpBuildCorpus({ atoms: [ { id: 'x', claimType: 'axiom', status: 'verified' } ] });
      styled.style(styled.tpStylesheet());
      var x = styled.getElementById('x');
      expect(x.style('border-color')).to.equal('rgb(212,175,55)');
      expect(x.style('background-color')).to.equal('rgb(127,199,127)');
      styled.destroy();
    });

    it('accepts palette overrides', function(){
      var sheet = cy.tpStylesheet({ gold: '#ffffff' });
      var axiom = sheet.filter(function(s){ return s.selector === '.tp-claim-axiom'; })[0];
      expect(axiom.style['border-color']).to.equal('#ffffff');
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
