#!/usr/bin/env node
'use strict';

const path = require('node:path');
const {
  loadConfig,
  collectBootContext,
  renderMarkdown,
} = require(path.join(__dirname, '..', 'lib', 'boot-context.js'));

async function main() {
  const config = loadConfig(process.env, process.argv.slice(2));
  const model = await collectBootContext(config);
  process.stdout.write(config.json ? `${JSON.stringify(model, null, 2)}\n` : `${renderMarkdown(model)}\n`);
  if (config.strict && model.truth_status === 'CRITICAL') process.exitCode = 2;
}

main().catch((error) => {
  console.error(`boot-context failed: ${error.message}`);
  process.exitCode = 1;
});
