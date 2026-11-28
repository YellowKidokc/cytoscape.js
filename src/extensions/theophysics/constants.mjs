// Theophysics canonical constants — the 10 Universal Laws and their properties.
// Source: POF 2828 canonical reference.

export const LAWS = [
  {
    id: 1, name: 'Gravitation',
    physics: 'GR', theology: 'Sin ↔ Grace',
    symmetry: 8, symmetric: true,
    equation: 'Gμν + Λgμν = 8πTμν',
    spiritualFamily: 'Sin/Grace gravity terms',
    antiTerm: 'Unforgiveness',
    pair: 8 // symmetry partner
  },
  {
    id: 2, name: 'Motion',
    physics: 'F=ma', theology: 'Sin Nature ↔ Grace-as-Force',
    symmetry: 9, symmetric: true,
    equation: 'F = ma',
    spiritualFamily: 'Will, repentance, conversion',
    antiTerm: 'Stagnation',
    pair: 9
  },
  {
    id: 3, name: 'Electromagnetism',
    physics: 'EM', theology: 'Truth ↔ Deception',
    symmetry: 10, symmetric: true,
    equation: '∇·E = ρ/ε₀, ∇×B = μ₀J + μ₀ε₀∂E/∂t',
    spiritualFamily: 'Witness, glory, doxa',
    antiTerm: 'Deception',
    pair: 10
  },
  {
    id: 4, name: 'Strong Force',
    physics: 'QCD', theology: 'Love ↔ Captivity',
    symmetry: 7, symmetric: true,
    equation: 'V(r) = −αs/r + k·r',
    spiritualFamily: 'Fruits of Spirit (9 terms)',
    antiTerm: 'Captivity',
    pair: 7,
    derived: true
  },
  {
    id: 5, name: 'Thermodynamics',
    physics: 'Entropy', theology: 'Judgment ↔ Heat Death',
    symmetry: 6, symmetric: true,
    equation: 'F = E − TS, dS/dt ≥ 0',
    spiritualFamily: 'Justice/Mercy R(offense,α)',
    antiTerm: 'Heat Death',
    pair: 6,
    derived: true
  },
  {
    id: 6, name: 'Information/Shannon',
    physics: 'Shannon', theology: 'Logos ↔ Chaos',
    symmetry: 5, symmetric: true,
    equation: 'C = B·log₂(1 + S/N)',
    spiritualFamily: 'Sanctification, holiness, growth',
    antiTerm: 'Chaos',
    pair: 5
  },
  {
    id: 7, name: 'Quantum',
    physics: 'QM', theology: 'Faith ↔ Doubt/Control',
    symmetry: 4, symmetric: true,
    equation: 'iℏ∂ψ/∂t = Ĥψ',
    spiritualFamily: 'Armor of God (partial)',
    antiTerm: 'Doubt/Control',
    pair: 4
  },
  {
    id: 8, name: 'Relativity',
    physics: 'SR/GR', theology: 'Grace ↔ Frame Lock',
    symmetry: 1, symmetric: true,
    equation: 'ds² = −c²dt² + dx² + dy² + dz²',
    spiritualFamily: 'Truth/Logos/Revelation',
    antiTerm: 'Frame Lock',
    pair: 1
  },
  {
    id: 9, name: 'Weak Force',
    physics: 'Weak/CP', theology: 'Moral Conservation (directional)',
    symmetry: null, symmetric: false,
    equation: 'ψ_whole → ψ_broken + δ + ν_loss',
    spiritualFamily: 'Moral Conservation, Atonement tensor',
    antiTerm: null,
    pair: null,
    derived: true,
    noether: true
  },
  {
    id: 10, name: 'Coherence',
    physics: 'Coherence', theology: 'Christ ↔ Decoherence',
    symmetry: null, symmetric: false,
    equation: 'C IS χ',
    spiritualFamily: 'Kingdom, shalom, completion',
    antiTerm: 'Decoherence',
    pair: null,
    sovereign: true
  }
];

export const FRUITS = [
  { name: 'Love',         greek: 'agapē',       equation: 'V(r) at minimum' },
  { name: 'Joy',          greek: 'chara',        equation: 'ω = ω₀ (resonance)' },
  { name: 'Peace',        greek: 'eirēnē',      equation: 'ΣF = 0' },
  { name: 'Patience',     greek: 'hypomonē',     equation: 'C = dQ/dT (high)' },
  { name: 'Kindness',     greek: 'chrēstotēs',   equation: 'E_activation → min' },
  { name: 'Goodness',     greek: 'agathōsynē',   equation: 'W_out > W_in' },
  { name: 'Faithfulness', greek: 'pistis',       equation: '∂L/∂t = 0 (Noether)' },
  { name: 'Gentleness',   greek: 'prautēs',      equation: 'F = k·F_needed, k≤1' },
  { name: 'Self-Control', greek: 'enkrateia',    equation: 'u(t) = −K·e(t) PID' }
];

export const ANTI_FRUITS = [
  'Hatred', 'Despair', 'Anxiety', 'Impatience',
  'Cruelty', 'Corruption', 'Betrayal', 'Harshness', 'Addiction'
];

export const SYMMETRY_PAIRS = [
  [1, 8], [2, 9], [3, 10], [4, 7], [5, 6]
];

export const SEVEN_QUESTIONS = [
  { q: 0, label: 'Posture',      description: 'Humility/surrender before inquiry' },
  { q: 1, label: 'What is it?',  description: 'Ontological classification' },
  { q: 2, label: 'Is it true?',  description: 'Epistemological verification' },
  { q: 3, label: 'Is it good?',  description: 'Axiological evaluation' },
  { q: 4, label: 'Is it beautiful?', description: 'Aesthetic coherence' },
  { q: 5, label: 'Is it useful?', description: 'Pragmatic assessment' },
  { q: 6, label: 'Is it complete?', description: 'Teleological closure' },
  { q: 7, label: 'Does it cohere?', description: 'Systemic integration' }
];

export const SHANNON_BASE = {
  equation: 'C_i = A_i · log₂(1 + T_i/D_i)',
  variables: {
    T: 'Truth/signal',
    D: 'Drift/sin/noise',
    A: 'Soul bandwidth',
    W: 'Free will coupling'
  },
  noDriftCondition: 'D→0, channel capacity diverges'
};

export const MASTER_EQUATION_VARS = [
  { symbol: 'G', name: 'Gravitation',    domain: 'physical' },
  { symbol: 'F', name: 'Force/Motion',   domain: 'physical' },
  { symbol: 'E', name: 'EM Field',       domain: 'physical' },
  { symbol: 'S', name: 'Strong Coupling', domain: 'physical' },
  { symbol: 'Θ', name: 'Thermodynamic',  domain: 'physical' },
  { symbol: 'I', name: 'Information',    domain: 'bridge' },
  { symbol: 'Ψ', name: 'Quantum State',  domain: 'bridge' },
  { symbol: 'R', name: 'Relativistic',   domain: 'physical' },
  { symbol: 'W', name: 'Weak/Moral',     domain: 'spiritual' },
  { symbol: 'χ', name: 'Coherence',      domain: 'spiritual' }
];

export const GRACE_EQUATION = {
  formula: 'G = G₀ · e^(∫r(t\')dt\') · (1−R(t))',
  description: 'Grace as exponential accumulation diminished by resistance'
};

export const LOVE_OVERLAYER = {
  symbol: 'ℒ',
  description: 'Not a term IN the equation — the field the equation runs in'
};

export const PHASE_FUNCTION = {
  formula: 'Φ(χ) = tanh(β(χ − χ_c))',
  description: 'Universal phase transition between spiritual states'
};

// Corpus model — the five zoom levels of the mind map
export const CORPUS_LEVELS = ['universe', 'domain', 'series', 'paper', 'atom'];

export const CLAIM_TYPES = ['axiom', 'presupposition', 'empirical', 'bridge'];

export const CLAIM_STATUSES = ['verified', 'failed', 'open'];

// derives: source is a premise, target is what it supports (premises rank above conclusions in dagre/breadthfirst)
export const RELATION_TYPES = ['derives', 'contradicts', 'extends'];

export const PALETTE = {
  void: '#050505',
  deep: '#0a0a0a',
  surface: '#111111',
  gold: '#d4af37',
  golddim: '#8a7129',
  text: '#e8e6e1',
  textdim: '#9a9590',
  red: '#c94040',
  green: '#7fc77f',
  blue: '#5b9bd5',
  purple: '#a78bfa',
  amber: '#d7a94b',
  teal: '#3bb39a',
  yellow: '#e8d44d'
};
