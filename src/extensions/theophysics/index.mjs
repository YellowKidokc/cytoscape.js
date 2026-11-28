// Theophysics extension suite — registers all core functions, collection
// functions, and the Laws layout as built-in cytoscape extensions.

import TheophysicsLawsLayout from './layout-laws.mjs';
import { coreTheophysicsData, collectionTheophysicsData } from './data.mjs';
import { coreShannonFn, collectionShannonFn } from './shannon.mjs';
import { collectionPhaseFn } from './phase.mjs';
import { coreMasterFn } from './master-equation.mjs';
import { coreSevenQFn } from './seven-q.mjs';
import { collectionNoetherFn } from './noether.mjs';
import { collectionFractalFn } from './fractal.mjs';
import { coreCorpusFn, collectionCorpusFn } from './corpus.mjs';
import { coreStyleFn } from './style.mjs';

// All core (cy-level) functions
let coreFunctions = Object.assign({},
  coreTheophysicsData,
  coreShannonFn,
  coreMasterFn,
  coreSevenQFn,
  coreCorpusFn,
  coreStyleFn
);

// All collection (eles-level) functions
let collectionFunctions = Object.assign({},
  collectionTheophysicsData,
  collectionShannonFn,
  collectionPhaseFn,
  collectionNoetherFn,
  collectionFractalFn,
  collectionCorpusFn
);

export let theophysicsLayout = [
  { name: 'theophysics-laws', impl: TheophysicsLawsLayout }
];

export let theophysicsCore = coreFunctions;
export let theophysicsCollection = collectionFunctions;

export default {
  layout: theophysicsLayout,
  core: theophysicsCore,
  collection: theophysicsCollection
};
