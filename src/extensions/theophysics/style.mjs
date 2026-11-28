// Stylesheet in the Theophysics dark/gold palette. Border colour encodes claim
// type, background tint encodes status. Usage: cy.style(cy.tpStylesheet()).

import { PALETTE } from './constants.mjs';

function tpStylesheet(overrides) {
  let p = Object.assign({}, PALETTE, overrides);

  return [
    {
      selector: 'node',
      style: {
        'background-color': p.surface,
        'border-width': 2,
        'border-color': p.golddim,
        'label': 'data(label)',
        'color': p.text,
        'font-family': 'Inter, sans-serif',
        'font-size': 10,
        'text-valign': 'bottom',
        'text-margin-y': 4,
        'text-wrap': 'ellipsis',
        'text-max-width': 120
      }
    },
    {
      selector: ':parent',
      style: {
        'background-color': p.deep,
        'background-opacity': 0.6,
        'border-color': p.golddim,
        'border-width': 1,
        'text-valign': 'top',
        'text-margin-y': -4,
        'font-family': 'Cinzel, serif',
        'font-size': 12,
        'color': p.gold
      }
    },
    { selector: '.tp-domain', style: { 'border-color': p.amber, 'font-size': 16 } },
    { selector: '.tp-series', style: { 'border-color': p.golddim, 'font-size': 14 } },
    { selector: '.tp-paper', style: { 'shape': 'round-rectangle' } },

    { selector: '.tp-claim-axiom', style: { 'border-color': p.gold, 'border-width': 3 } },
    { selector: '.tp-claim-presupposition', style: { 'border-color': p.purple } },
    { selector: '.tp-claim-empirical', style: { 'border-color': p.blue } },
    { selector: '.tp-claim-bridge', style: { 'border-color': p.amber } },

    { selector: '.tp-status-verified', style: { 'background-color': p.green, 'background-opacity': 0.35 } },
    { selector: '.tp-status-failed', style: { 'background-color': p.red, 'background-opacity': 0.35 } },
    { selector: '.tp-status-open', style: { 'background-color': p.yellow, 'background-opacity': 0.25 } },

    { selector: '.tp-law', style: { 'border-color': p.gold, 'width': 48, 'height': 48, 'font-family': 'Cinzel, serif' } },
    { selector: '.tp-sovereign', style: { 'width': 72, 'height': 72, 'border-width': 4, 'color': p.gold } },
    { selector: '.tp-noether', style: { 'shape': 'diamond', 'border-color': p.purple } },
    { selector: '.tp-fruit', style: { 'border-color': p.green, 'width': 24, 'height': 24 } },
    { selector: '.tp-anti-fruit', style: { 'border-color': p.red, 'width': 24, 'height': 24 } },
    { selector: '.tp-constructive', style: { 'background-color': p.green, 'background-opacity': 0.3 } },
    { selector: '.tp-destructive', style: { 'background-color': p.red, 'background-opacity': 0.3 } },

    {
      selector: 'edge',
      style: {
        'width': 1.5,
        'line-color': p.golddim,
        'curve-style': 'bezier',
        'opacity': 0.8
      }
    },
    {
      selector: '.tp-rel-derives',
      style: {
        'line-color': p.golddim,
        'target-arrow-color': p.golddim,
        'target-arrow-shape': 'triangle'
      }
    },
    {
      selector: '.tp-rel-contradicts',
      style: {
        'line-color': p.red,
        'line-style': 'dashed',
        'target-arrow-color': p.red,
        'target-arrow-shape': 'tee'
      }
    },
    {
      selector: '.tp-rel-extends',
      style: {
        'line-color': p.textdim,
        'line-style': 'dotted',
        'target-arrow-color': p.textdim,
        'target-arrow-shape': 'vee'
      }
    },
    { selector: '.tp-symmetry', style: { 'line-color': p.amber, 'line-style': 'dashed', 'width': 2 } },
    { selector: '.tp-shannon-channel', style: { 'line-color': p.teal, 'width': 1 } },

    { selector: ':selected', style: { 'border-color': p.gold, 'border-width': 4, 'line-color': p.gold } }
  ];
}

export let coreStyleFn = {
  tpStylesheet
};
