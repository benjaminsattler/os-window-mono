const fs = require('fs');
const path = require('path');

const IDENTIFIER_RE = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function getNamedExports(mod) {
  return Object.keys(mod).filter(
    (key) => key !== 'default' && key !== '__esModule' && IDENTIFIER_RE.test(key),
  );
}

function wrapCjsAsEsm(filePath, deps, exportNames) {
  const source = fs.readFileSync(filePath, 'utf8');
  const imports = Object.entries(deps).map(([specifier, url], index) => ({
    specifier,
    ident: `__dep_${index}`,
    line: `import __dep_${index} from ${JSON.stringify(url)};`,
  }));

  const depMapEntries = imports
    .map(({ specifier, ident }) => `${JSON.stringify(specifier)}: ${ident}`)
    .join(', ');

  const namedExportLine = exportNames.length > 0
    ? `export const { ${exportNames.join(', ')} } = __exports;`
    : '';

  return [
    ...imports.map((d) => d.line),
    'const process = { env: { NODE_ENV: "development" } };',
    'const module = { exports: {} };',
    'const exports = module.exports;',
    `const __deps = { ${depMapEntries} };`,
    'const require = (id) => {',
    '  if (Object.prototype.hasOwnProperty.call(__deps, id)) {',
    '    return __deps[id];',
    '  }',
    '  throw new Error(`Unsupported require in browser ESM shim: ${id}`);',
    '};',
    `(function (module, exports, require, process) {\n${source}\n})(module, exports, require, process);`,
    'const __exports = module.exports;',
    'export default __exports;',
    namedExportLine,
  ].join('\n');
}

function createReactEsmMiddleware() {
  const reactDir = path.dirname(require.resolve('react/package.json'));
  const reactDomDir = path.dirname(require.resolve('react-dom/package.json'));
  const schedulerDir = path.dirname(
    require.resolve('scheduler/package.json', { paths: [reactDomDir] }),
  );

  const files = new Map([
    [
      '/react.js',
      wrapCjsAsEsm(
        path.join(reactDir, 'cjs', 'react.development.js'),
        {},
        getNamedExports(require('react')),
      ),
    ],
    [
      '/scheduler.js',
      wrapCjsAsEsm(
        path.join(schedulerDir, 'cjs', 'scheduler.development.js'),
        {},
        [],
      ),
    ],
    [
      '/react-dom.js',
      wrapCjsAsEsm(
        path.join(reactDomDir, 'cjs', 'react-dom.development.js'),
        { react: './react.js' },
        getNamedExports(require('react-dom')),
      ),
    ],
    [
      '/react-dom-client.js',
      wrapCjsAsEsm(
        path.join(reactDomDir, 'cjs', 'react-dom-client.development.js'),
        {
          react: './react.js',
          'react-dom': './react-dom.js',
          scheduler: './scheduler.js',
        },
        getNamedExports(require('react-dom/client')),
      ),
    ],
  ]);

  return (req, res, next) => {
    const pathname = (req.url || '').split('?')[0];
    if (files.has(pathname)) {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.end(files.get(pathname));
      return;
    }
    next();
  };
}

module.exports = createReactEsmMiddleware;
