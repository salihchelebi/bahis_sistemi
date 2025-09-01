const path = require('path');

const state = {
  varySeed: 0,
  altMode: false,
  reduced: false,
  fallback: false
};

async function clearCache() {
  Object.keys(require.cache).forEach(k => {
    if (k.includes(path.join('c:', 'codes', 'bahis'))) delete require.cache[k];
  });
}

async function varyParams() {
  state.varySeed++;
}

async function useAltModule() {
  state.altMode = true;
}

async function reduceDataset() {
  state.reduced = true;
}

async function fallbackMode() {
  state.fallback = true;
}

function applyOptions(opts = {}) {
  return Object.assign({}, opts, {
    sortAsc: (state.varySeed % 2) === 1 ? false : opts.sortAsc,
    altMode: state.altMode,
    reduced: state.reduced,
    fallback: state.fallback
  });
}

try { if (typeof module !== 'undefined' && module.exports) { module.exports.__iter='2025-08-31-11:30'; module.exports.__edited_by='iter-batch-45'; } } catch(e) {}

module.exports = {
  clearCache,
  varyParams,
  useAltModule,
  reduceDataset,
  fallbackMode,
  applyOptions
};
