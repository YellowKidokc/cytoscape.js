import layout from './layout/index.mjs';
import renderer from './renderer/index.mjs';
import theophysics from './theophysics/index.mjs';

export default [
  {
    type: 'layout',
    extensions: layout.concat(theophysics.layout)
  },

  {
    type: 'renderer',
    extensions: renderer
  },

  {
    type: 'core',
    extensions: Object.keys(theophysics.core).map(function(name) {
      return { name: name, impl: theophysics.core[name] };
    })
  },

  {
    type: 'collection',
    extensions: Object.keys(theophysics.collection).map(function(name) {
      return { name: name, impl: theophysics.collection[name] };
    })
  }
];
