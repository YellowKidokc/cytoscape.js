// Standalone entry: registers the Theophysics suite on any Cytoscape.js 3.x,
// e.g. the stock CDN build. Usage: cytoscape.use(cytoscapeTheophysics).

import theophysics from './index.mjs';

function register(cytoscape) {
  if (!cytoscape) return;

  Object.keys(theophysics.core).forEach(function(name) {
    cytoscape('core', name, theophysics.core[name]);
  });

  Object.keys(theophysics.collection).forEach(function(name) {
    cytoscape('collection', name, theophysics.collection[name]);
  });

  theophysics.layout.forEach(function(layout) {
    cytoscape('layout', layout.name, layout.impl);
  });
}

if (typeof window !== 'undefined' && window.cytoscape) {
  register(window.cytoscape);
}

export default register;
