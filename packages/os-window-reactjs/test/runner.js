#!/usr/bin/env node

const playwright = require('playwright');
const connect = require('connect');
const serveStatic = require('serve-static');
const http = require('http');
const hoistedInclude = require('hoisted-include');
const createReactEsmMiddleware = require('../dev/react-esm.js');

process.chdir(`${__dirname}/../`);
const product = process.env.BROWSER || 'chromium';
const port = process.argv[2] || 8000;
const app = connect();

app.use('/vendor', createReactEsmMiddleware());
app.use('/hoist/', hoistedInclude(['./', '../../'], '/hoist/'));
app.use(serveStatic('./', { index: ['index.html'] }));

const server = http.createServer(app).listen(port);

(async () => {
  const browser = await playwright[product].launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  page.on('console', async (msg) => {
    try {
      const args = await Promise.all(msg.args().map((arg) => arg.jsonValue()));
      console.log(...args);
    } catch {
      console.log(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    console.error(err);
  });

  const failures = await new Promise((resolve) => {
    page.exposeFunction('mochaFinished', async (arg) => {
      await browser.close();
      server.close();
      resolve(arg);
    }).then(() => page.goto(`http://localhost:${port}/test/`));
  });
  process.exit(failures ? 1 : 0);
})();
