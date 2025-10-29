const fs = require('fs');
const path = require('path');

const fixedPkg = {
  name: 'blockly',
  version: '12.3.1',
  main: 'index.js',
  browser: 'index.js',
  module: 'index.js',
  types: 'index.d.ts',
  exports: {
    '.': { types: './index.d.ts', browser: './index.js', import: './index.mjs', default: './index.js' },
    './core': { types: './core.d.ts', browser: './core/blockly.js', import: './core/blockly.mjs', default: './core/blockly.js' },
    './blocks': { types: './blocks.d.ts', browser: './blocks_compressed.js', import: './blocks.mjs', default: './blocks_compressed.js' },
    './generators/python': { types: './python.d.ts', browser: './python_compressed.js', import: './python.mjs', default: './python_compressed.js' },
    './msg/*': { browser: './msg/*.js', import: './msg/*.mjs', default: './msg/*.js' },
    './core/*': './core/*.js',
    './blocks/*': './blocks/*.js',
    './generators/*': './generators/*.js',
    './javascript': { browser: './javascript_compressed.js', import: './javascript.mjs', default: './javascript_compressed.js' },
    './lua': { browser: './lua_compressed.js', import: './lua.mjs', default: './lua_compressed.js' },
    './dart': { browser: './dart_compressed.js', import: './dart.mjs', default: './dart_compressed.js' },
    './php': { browser: './php_compressed.js', import: './php.mjs', default: './php_compressed.js' }
  },
  dependencies: {}
};

fs.writeFileSync(
  path.join(__dirname, '../dist/package.json'),
  JSON.stringify(fixedPkg, null, 2) + '\n'
);
console.log('dist/package.json fixed for Electron');